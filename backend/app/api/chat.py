import json
import uuid
import datetime
from fastapi import APIRouter, BackgroundTasks, HTTPException
from app.models.schemas import ChatRequest, ChatResponse, IncidentState, EscalationReport
from app.services.supabase_service import SupabaseService
from app.services.ai_service import AIService
from app.services.rag_service import RagService
from app.services.conversation_service import ConversationService, UserIntent, ConversationMemory, FirstMessageGuard
from app.services.orchestrator_service import OrchestratorService
from app.services.fallback_solutions import FallbackSolutions
from app.core.prompts import SALES_INFO_PROMPT, SUPPORT_ENGINEER_V2_PROMPT, BRAND_LOYALTY_INSTRUCTIONS, TECH_BRAIN_PROMPT, OUTPUT_SANITIZATION_RULES
from app.core.config import USE_MULTI_AGENT
from app.utils.arabic_helper import normalize_arabic
import re

def is_pure_english(text: str) -> bool:
    """Returns True if the text contains Latin characters and NO Arabic characters."""
    has_latin = bool(re.search(r'[a-zA-Z]', text))
    has_arabic = bool(re.search(r'[\u0600-\u06FF]', text))
    return has_latin and not has_arabic

def contains_arabic(text: str) -> bool:
    """Returns True if the text contains any Arabic characters."""
    return bool(re.search(r'[\u0600-\u06FF]', text))

def clean_ai_response(text: str) -> str:
    """
    Cleans the AI response from leaked JSON or logic tags.
    Ensures end-user only sees the actual response content.
    """
    if not text:
        return ""
    
    # 1. Strip Markdown JSON blocks ONLY if they are separate from content
    # We use a safer replacement that doesn't eat the whole string if it's mixed
    text = re.sub(r'```json\s*\{[\s\S]*?\}\s*```', '', text)
    
    # 2. Specifically target the logic tags we use in prompts
    forbidden_markers = [
        r'\{"INTENT":.*\}', 
        r'\{"worked":.*\}',
        r'INTENT:.*',
        r'LENGTH_RULE:.*',
        r'### 🌍 LANGUAGE RULE:.*',
        r'COMPETITOR_MENTION:.*',
        r'نوع الاستعلام:.*',
        r'المرحلة:.*',
        r'تصنيف:.*'
    ]
    for pattern in forbidden_markers:
        text = re.sub(pattern, '', text, flags=re.IGNORECASE)
    
    # 3. Final cleanup: Remove lingering backticks and leading/trailing whitespace
    text = text.replace('```', '').replace('`', '').strip()
    
    # EMERGENCY FALLBACK: If cleaning resulted in empty text but original had content,
    # return a safe portion of the original text instead of nothing.
    if not text and len(text.strip()) == 0:
        # This usually happens if the AI responded ONLY with the logic tags we filtered.
        return "أعتذر، حدث خطأ في معالجة الرد. هل يمكنك توضيح سؤالك؟" if not is_pure_english(text) else "I apologize, an error occurred while processing the response. Could you clarify your question?"

    return text

router = APIRouter()

@router.post("/rate")
async def submit_rating(payload: dict):
    # Expects: {"session_id": "...", "rating": 5, "message": "...", "history": [...], "user_email": "..."}
    try:
        session_id = payload.get("session_id")
        rating = payload.get("rating")
        message = payload.get("message", "")
        history = payload.get("history", [])
        user_email = payload.get("user_email")
        
        if session_id and rating is not None:
            SupabaseService.save_rating(
                rating=rating, 
                session_id=session_id, 
                user_email=user_email,
                message=message, 
                history=history
            )
            return {"status": "success", "message": "Rating saved to DB"}
        else:
             print("--- [RATING ERROR] Missing session_id or rating in payload")
             return {"status": "error", "message": "Missing required fields"}
    except Exception as e:
        print(f"--- [RATING EXCEPTION] {e}")
        return {"status": "error", "message": str(e)}

@router.post("/chat", response_model=ChatResponse)
async def chat_endpoint(request: ChatRequest, background_tasks: BackgroundTasks):
    user_msg = request.message
    
    # 0.5 ENSURE USER EXISTS (Data Integrity)
    # Save every user (Guest or Registered) to DB immediately
    # This ensures we capture emails/phones from the start
    if request.user_email:
        SupabaseService.ensure_user_exists(request.user_email, role="Guest")
    
    # 0. SESSION PERSISTENCE: Load existing session from DB if session_id provided
    state = None
    if request.session_id and not request.incident_state:
        # Try to load existing session from database
        loaded_state = SupabaseService.load_session(request.session_id)
        if loaded_state:
            state = loaded_state
            print(f"--- [SESSION LOADED] Restored session {request.session_id} with {len(state.history)} messages")
    
    # If no loaded state, use provided incident_state or create new
    if state is None:
        state = request.incident_state or IncidentState()
    
    # Link session to user email for long-term memory
    user_email_for_session = request.user_email  # Store for later save
    
    # 1. CRM: Fetch full user context
    user_mem = {"user_type": "Guest", "name": "Guest", "company": "Visitor", "enrolled_courses": [], "technical_profile": {}}
    if request.user_email and "@" in request.user_email:
        user_mem = SupabaseService.get_user_profile(request.user_email)
        
        # Merge real-time technical profile
        if request.technical_profile:
            user_mem["technical_profile"] = request.technical_profile
            # Save the live tech updates back to CRM metadata
            clean_mem = {k: v for k, v in user_mem.items() if k != "name"}
            SupabaseService.save_user_memory(request.user_email, clean_mem)
    elif request.technical_profile:
        # Guests also get their live device info used in the session
        user_mem["technical_profile"] = request.technical_profile

    # 2. Handle Ratings
    if request.rating is not None:
        SupabaseService.save_rating(
            rating=request.rating, 
            session_id=state.session_id, 
            user_email=request.user_email,
            message=user_msg, 
            history=state.history
        )

    # 3. Memory Architecture: Sliding Window & Summarization
    if len(state.history) > 20:
        state.summary = AIService.generate_conversation_summary(state.history, state.summary)
        state.history = state.history[-10:] 

    # ============================================================
    # 4. Intent Classification: LLM-based or Multi-Agent
    # ============================================================
    # 🧠 SEMANTIC FIRST: Let the LLM classify semantically
    # Keywords are now ONLY a safety net, not primary classification
    
    # Normalize message for logging
    normalized_msg = normalize_arabic(user_msg)
    print(f"--- [DEBUG] Normalized Message: '{normalized_msg}'")
    
    # 🛡️ SAFETY NET KEYWORDS: Only used if LLM fails
    # These are NOT for primary classification - the LLM should understand semantically
    safety_net_keywords = {
        "ISSUE": ["مشكلة", "باسورد", "password", "نسيت", "forgot", "مش شغال", "error", "help"],
        "SALES": ["سعر", "اشتراك", "بكم", "pricing", "subscription"]
    }
    
    forced_intent = None  # Let LLM decide first


    if USE_MULTI_AGENT:
        print("--- [ORCHESTRATION] Using Multi-Agent Architecture ---")
        orch_result = await OrchestratorService.process_interaction(
            user_msg, state.history, state.summary, state.entities.dict(), state.status, user_mem
        )
        # - [x] Revert aggressive `FirstMessageGuard` overrides [2026-02-02]
        # - [x] Clean up prompt leaks ("نوع الاستعلام") [2026-02-02]
        # - [x] Restore direct diagnostic/RAG flow for technical issues [2026-02-02]
        #
        # ## Phase 11: Final Quality Reversion ⚖️ [SUCCESS]
        # - [x] Revert to single high-quality model priority (Claude 3.5 lead) [2026-02-02]
        # - [x] Remove forced Discovery/Welcome menus for direct support [2026-02-02]
        # - [x] Strip internal classification/thought headers from responses [2026-02-02]
        # - [x] Implement RAG priority override for technical stability [2026-02-02]
        # Map Orchestrator output back to our pipeline variables
        intent = orch_result["intent"]
        original_intent = intent
        is_media_issue = orch_result["is_media"]
        optimized_query = orch_result["optimized_query"]
        brain_result = orch_result # For status sync later if needed
    else:
        brain_result = ConversationService.unified_strategic_brain(
            user_msg, state.history, state.summary, state.entities.dict(), state.status
        )
        intent = brain_result.get("intent", "INFO").upper()
        # Apply Shield if triggered
        if forced_intent:
            intent = forced_intent
            
        original_intent = intent
        is_media_issue = brain_result.get("is_media", False)
        optimized_query = user_msg # 🎯 STABILITY: Uses original message for embedding to avoid AI "optimizing" away keywords
        confidence = brain_result.get("confidence", 1.0)
        detected_lang = brain_result.get("detected_language", "ar")
        is_competitor = brain_result.get("is_competitor", False)
    
    # ============================================================
    # 🛡️ Intent Processing
    # ============================================================
    # Confidence and detected_lang are now straight from the brain/orchestrator

    # If intent protection already extracted these, it's fine.
    # We maintain this for standard flows.
    if not is_competitor: 
        is_competitor = brain_result.get("is_competitor", False)
    if not detected_lang:
        detected_lang = brain_result.get("detected_language", "ar")
    
    # 🕵️‍♂️ LANGUAGE OVERRIDE (Ultra-Stable):
    # If the message contains Arabic, force 'ar' to prevent AI misclassification on first turn.
    if contains_arabic(user_msg):
        detected_lang = "ar"
        print(f"--- [LANGUAGE OVERRIDE] Forced 'ar' for Arabic query: '{user_msg}'")
    elif is_pure_english(user_msg):
        detected_lang = "en"
        print(f"--- [LANGUAGE OVERRIDE] Forced 'en' for pure Latin query: '{user_msg}'")
    
    # =============================================================================
    # 🔒 LANGUAGE LOCKING: Set on first message, use it for ALL subsequent responses
    # =============================================================================
    if not state.language:
        # First message - lock the language for this session
        state.language = detected_lang
        print(f"--- [LANGUAGE LOCKED] Session language set to: {state.language}")
    else:
        # Use the locked language, don't let it flip-flop
        detected_lang = state.language
        print(f"--- [LANGUAGE STABLE] Using locked language: {detected_lang}")
    
    # =============================================================================
    # 🔄 FOLLOW-UP & AFFIRMATION DETECTION: (DialogFlow / Lex Pattern)
    # =============================================================================
    affirmative_patterns = ["yes", "yeah", "yep", "sure", "ok", "أه", "ايوه", "تمام", "نعم", "ماشي"]
    negative_patterns = ["no", "nope", "not now", "لا", "مش دلوقتي", "لأ"]
    
    is_affirmative = False
    is_negative = False
    is_follow_up = False
    
    msg_words = user_msg.lower().split()
    if len(msg_words) <= 3:
        is_affirmative = any(p in user_msg.lower() for p in affirmative_patterns)
        is_negative = any(p in user_msg.lower() for p in negative_patterns)

    # 🎯 CASE 1: Confirmation of a pending topic (e.g. ROI, Pricing)
    if state.current_phase == "awaiting_confirmation" and (is_affirmative or is_negative):
        is_follow_up = True
        if is_affirmative:
            # Continue the pending topic
            intent = UserIntent.SALES.value if "sales" in (state.pending_topic or "").lower() else UserIntent.INFO.value
            print(f"--- [AFFIRMATION] User confirmed interest in: {state.pending_topic}")
            # Inject context into query for RAG
            optimized_query = f"{state.pending_topic} details"
        else:
            # User said NO - go back to discovery
            state.current_phase = "discovery"
            state.pending_topic = None
            intent = UserIntent.GREETING.value
            print(f"--- [REJECTION] User declined topic. Resetting to discovery.")

    # 🎯 CASE 2: Technical follow-up (the "still" case)
    elif state.awaiting_clarification and len(msg_words) <= 6:
        follow_up_patterns = ["still", "لسه", "it's not working", "مش شغال", "same", "نفس المشكلة", "didn't work", "مفيش فايدة"]
        if any(p in user_msg.lower() for p in follow_up_patterns) or user_msg.isdigit():
            is_follow_up = True
            intent = UserIntent.ISSUE.value
            print(f"--- [TECH FOLLOW-UP] Detected as follow-up to {state.last_ai_question_type}")
    
    dont_repeat = brain_result.get("dont_repeat", [])
    
    # Update Category & State
    if intent == UserIntent.SALES.value:
        state.category = "Sales"
    elif intent == UserIntent.INFO.value:
        state.category = "General"
    elif intent == UserIntent.ISSUE.value:
        state.category = "Tech"
    
    # 🔒 STICKY TECH MODE: Prevent premature breakout when troubleshooting
    if state.status in ["diagnosing", "solution_offered"]:
        # 🎯 FEEDBACK DETECTION: Check if user is providing solution feedback
        feedback_patterns = [
            "جربت", "tried", "مشتغلش", "didn't work", "didn't help",
            "still", "لسه", "برضو", "same", "نفس", "مش", "not",
            "مانفعش", "failed", "فشل", "لم ينجح"
        ]
        is_feedback = any(p in user_msg.lower() for p in feedback_patterns)
        
        # Stay in ISSUE mode if feedback or forced ISSUE
        if is_feedback or forced_intent == UserIntent.ISSUE.value or intent == UserIntent.ISSUE.value:
            intent = UserIntent.ISSUE.value
            state.category = "Tech"
            if is_feedback:
                print(f"--- [STICKY TECH] Detected feedback, maintaining ISSUE mode")
        elif intent not in [UserIntent.INFO.value, UserIntent.SALES.value, UserIntent.OFF_TOPIC.value, UserIntent.GREETING.value]:
            intent = UserIntent.ISSUE.value
            state.category = "Tech"
        else:
            print(f"--- [BREAKOUT] User intent {intent} broke Sticky Tech Mode")

    # Status Sync
    state.status = brain_result.get("status", state.status)

    # 🚨 TECH KEYWORD DEFINITION (Expanded for better detection)
    tech_keywords = [
        "باسورد", "password", "نسيت", "forgot",
        "دخول", "login", "تسجيل",
        "فيديو", "video", "شاشة", "screen",
        "شهادة", "certificate", "كورس", "course"
    ]
    is_technical_content = any(k in user_msg.lower() for k in tech_keywords)

    # 🎯 SMART DISCOVERY PHASE: **DISABLED**
    # ============================================================
    # User requested to remove the numbered menu (1-6 options)
    # Users should describe their problem directly without seeing a checklist
    # The system will process raw input and provide solutions or ask clarifying questions
    should_show_discovery = False
    # Discovery phase is now completely disabled
    
    # If user responds to Discovery Menu, exit Discovery Phase
    if state.is_discovery_phase:
        state.is_discovery_phase = False


    # Merge Entities & Smart Lead Capture
    new_ents = brain_result.get("entities", {})
    if isinstance(new_ents, dict):
        # 0.6 AI-DRIVEN LEAD CAPTURE: If guest didn't provide email in payload, 
        # but AI found it in natural message, capture it now!
        if not user_email_for_session and new_ents.get("email"):
            extracted_email = str(new_ents.get("email"))
            if "@" in extracted_email:
                user_email_for_session = extracted_email
                SupabaseService.ensure_user_exists(user_email_for_session, role="Guest")
                print(f"--- [LEAD CAPTURED] Extracted email from talk: {user_email_for_session}")

        for k, v in new_ents.items():
            if v and v != "null" and hasattr(state.entities, k):
                setattr(state.entities, k, str(v))
    
    # ============================================================
    # RAG SEARCH: Unified knowledge retrieval
    # ============================================================
    rag_context = []
    context_str = ""
    
    # 🚨 CRITICAL: Check for LOCAL TECHNICAL SOLUTIONS first for high-intent keywords
    # (tech_keywords and is_technical_content are now defined above)
    
    if is_technical_content or intent == "ISSUE":
        print(f"--- [PRIORITY SEARCH] Technical content detected. Checking local solutions.")
        local_sol = RagService.search_local_solutions(user_msg, exclude_ids=state.tried_solution_ids)
        if local_sol:
            intent = "ISSUE" # FORCE UPGRADE
            print(f"--- [INTENT UPGRADE] Found local solution {local_sol['solution_id']}. Upgrading to ISSUE.")
            # We don't return yet, let the technical flow handle it below
    
    
    # ============================================================
    # 5. RAG RETRIEVAL (Intelligent Context)
    # ============================================================
    context_str = ""
    chunk_limit = 4 # Default
    # helper for dynamic chunk count
    def get_optimal_chunk_count(user_message: str) -> int:
        word_count = len(user_message.split())
        if word_count <= 5: return 2
        elif word_count <= 10: return 3
        return 4

    # ============================================================
    # 5. KNOWLEDGE RETRIEVAL (RAG)
    # ============================================================
    rag_context = []
    chunk_limit = 4
    context_str = ""

    # 🎯 RAG SCOPE: Include General intent to catch factual queries classified as General
    if intent in [UserIntent.INFO.value, UserIntent.SALES.value, "General"]:
        # 🚀 Apply RAG BOOST for factual queries (companies, clients, etc.)
        factual_keywords = ["شركات", "عملاء", "قطاعات", "sectors", "clients", "companies", "names", "اسماء"]
        active_threshold = 0.35 # Default
        
        # 🛡️ ROBUST MATCHING: Support both prefix and suffix variations (الشركات vs شركات)
        has_factual_intent = any(normalize_arabic(k) in normalized_msg for k in factual_keywords)
        
        if has_factual_intent:
            chunk_limit = 8
            active_threshold = 0.25 # 🎯 EVEN MORE AGGRESSIVE: Lower threshold for list-based factual queries
            print(f"--- [RAG BOOST] Factual query detected. Limit: {chunk_limit}, Threshold: {active_threshold}")

        # 🎯 Execute Search with the calculated limit and threshold
        rag_context = RagService.search_knowledge_base(optimized_query, limit=chunk_limit, threshold=active_threshold)
        
        if rag_context:
            context_str = "\n---\n".join(rag_context)
            print(f"\n🔥🔥🔥 [RAG HIT] Found {len(rag_context)} chunks for query!")
            print(f"--- [DEBUG] Intent: {intent}")
            print(f"--- [DEBUG] Optimized Query: {optimized_query}\n")
        else:
            print(f"\n💀💀💀 [RAG MISS] No context found for query: {optimized_query}")
            print(f"--- [DEBUG] Intent: {intent}\n")

    # ============================================================
    # 6. SYSTEM PROMPT PREPARATION (Non-Technical Trajectories)
    # ============================================================
    system_prompt = ""
    if intent in [UserIntent.SALES.value, UserIntent.INFO.value, UserIntent.GREETING.value]:
        # Greeting specific RAG override: Don't let greetings trigger generic "Who is Zedny" RAG
        if intent == UserIntent.GREETING.value:
            context_str = ""
            print("--- [RAG OMITTED] Clearing context for GREETING intent.")

        pivot_rule = ""
        if is_competitor:
            pivot_rule = f"\n!!! CRITICAL: User asked about COMPETITORS. Focus on Zedny's ROI and Arabic Excellence. Do not list other platforms.\n"

        # CONDITIONAL GREETING: Only mention the loyalty instructions if it's the very first message
        current_loyalty = BRAND_LOYALTY_INSTRUCTIONS if not state.history else "Skip all greetings. Start directly."

        # Language Rule Enforcement
        lang_name = "English" if detected_lang == "en" else "Modern Standard Arabic"
        language_rule = f"### 🌍 LANGUAGE RULE:\n- Respond ONLY in {lang_name}.\n- If context is in another language, translate the key info to {lang_name}."

        system_prompt = SALES_INFO_PROMPT.format(
            user_name=user_mem.get("name", "Guest"),
            company_name=user_mem.get("company", "Visitor"),
            user_type=user_mem.get("user_type", "Guest"),
            courses=user_mem.get("enrolled_courses", []),
            BRAND_LOYALTY_INSTRUCTIONS=current_loyalty,
            OUTPUT_SANITIZATION_RULES=OUTPUT_SANITIZATION_RULES,
            LANGUAGE_RULE=language_rule,
            pending_topic_context=state.pending_topic or "None",
            session_summary=state.summary or "New Interaction"
        ) + pivot_rule + f"\nSTRICT VARIETY: Do not repeat these points: {dont_repeat}\n"


    # 7. Trajectories: 🚨 COMPETITOR BLOCKING (Hard-Coded Defense)
    # If a competitor is detected, force the refusal path UNLESS it is a SALES comparison.
    if (is_competitor and intent != UserIntent.SALES.value) or "OFF_TOPIC" in intent:
        # 🔒 Use LOCKED language for refusal
        lang_instruction = "English" if detected_lang == "en" else "Modern Standard Arabic"
        
        # Determine specific refusal type
        refusal_type = "COMPETITOR_MENTION" if is_competitor else "STRICT_SCOPE_REFUSAL"
        
        refusal_prompt = f"""{refusal_type}: Speak as the Zedny Assistant. 
        {"NEVER mention other platforms like Udemy, Coursera, or Edraak. Stay loyal to Zedny." if is_competitor else "Politely refuse to answer anything unrelated to Zedny or corporate training."}
        ⚠️ MANDATORY: Respond ONLY in {lang_instruction}.
        Use this instruction from loyalty rules: {BRAND_LOYALTY_INSTRUCTIONS}"""
        
        answer = AIService.run_llm(refusal_prompt, user_msg)
        state.history.append(f"User: {user_msg}")
        state.history.append(f"AI: {answer}")
        SupabaseService.save_session(state, user_email_for_session)
        return ChatResponse(answer=answer, incident_state=state)

    # TRAJECTORY: SALES
    if intent == UserIntent.SALES.value:
        # 🏢 B2B Check: Immediate form for corporate leads
        b2b_keywords = ["موظفين", "موظف", "شركة", "شركات", "تعاقد", "employee", "corporate", "business", "company", "staff", "training for teams"]
        is_b2b = any(k in user_msg.lower() for k in b2b_keywords)
        
        print(f"--- [ROUTING] SALES Intent detected (B2B: {is_b2b})")
        
        if USE_MULTI_AGENT:
            answer = brain_result.get("answer", "أهلاً بك! كيف أقدر أساعدك النهادرى؟")
        else:
            # 🧠 INTELLIGENT RAG USAGE: Add explicit instruction when factual info is requested
            rag_instruction = ""
            factual_keywords = ["شركات", "companies", "اسماء", "names", "عملاء", "clients", "قطاعات", "sectors"]
            if any(k in user_msg.lower() for k in factual_keywords):
                rag_instruction = f"""
🚨 CRITICAL INSTRUCTION:
The user is asking for FACTUAL INFORMATION (companies, names, clients, etc.).
You MUST extract this information ONLY from the 'Context' provided below.
DO NOT hallucinate or make up names. If the Context has company names, list them.
If the Context doesn't have this info, say: "للحصول على القائمة الكاملة، يسعدنا تواصلك مع فريقنا."

Context from Knowledge Base:
{context_str}
---
"""
            # RESTORED: Use intent="Sales" to leverage the dynamic priority list in AIService
            # Claude 3.5 remains the lead in that list, but now we have failover
            user_prompt = f"User: {user_msg}\n{rag_instruction}\nContext: {context_str}"
            answer = AIService.run_llm(system_prompt, user_prompt, intent="Sales")
        
        # 🚨 AI-DRIVEN FALLBACK DETECTION: Detect NO_DIRECT_ANSWER tag before cleaning
        no_answer_signal = "[[NO_DIRECT_ANSWER]]" in answer or "NO_DIRECT_ANSWER" in answer
        answer = re.sub(r'\[\[\s*NO_DIRECT_ANSWER\s*\]\]', '', answer).strip()
        answer = clean_ai_response(answer)

        
        # 2. Generate Professional Executive Summary for Sales Team
        report_id = str(uuid.uuid4())
        user_email = request.user_email or "Guest (Waiting for registration)"
        
        # AI-Generated Professional Summary
        summary_prompt = """أنت الآن **محلل ذكاء المبيعات (Sales Intelligence Analyst)**. 
        مهمتك هي صياغة ملخص تنفيذي (Executive Summary) احترافي جداً ومقنع لفريق المبيعات بناءً على محادثة العميل.
        
        استخدم الهيكل التالي وmarkdown حصراً:
        
        📋 **تحليل الفرصة البيعية**
        [وصف دقيق في جملتين لما يبحث عنه العميل وما هي "نقطة الألم" التي لديه]
        
        🎯 **التصنيف النوعي**:
        - **مستوى الاهتمام**: [عالي جداً / متوسط / استكشافي]
        - **فئة العميل**: [B2B - مؤسسة كبيرة / شركة ناشئة / فرد]
        - **المنتج المستهدف**: [ذكر الكورسات أو الحلول المحددة]
        
        🚀 **خطة المتابعة المقترحة**:
        1. [توصية محددة لمندوب المبيعات ليبدأ بها كلامه]
        2. [ما هو العرض أو الحل الأنسب لهذا العميل]
        
        ⚠️ **ملاحظات استراتيجية**:
        - [أي ملاحظة عن تردده، ميزانيته، أو اهتمامه بميزة معينة]
        
        **القواعد:**
        - اللغة: عربية فصحى مهنية.
        - الطول: مختصر ومركز (أقل من 150 كلمة).
        - التنسيق: Markdown فقط."""

        customer_context = f"""
Customer Question: {user_msg}
Customer Profile: {json.dumps(user_mem, ensure_ascii=False)}
AI Response Given: {answer[:500]}...
Conversation History: {state.history[-4:] if state.history else 'New conversation'}
"""
        
        professional_summary = AIService.run_llm(summary_prompt, customer_context, model="gemini", intent="Sales")
        
        # Fallback if AI fails
        if not professional_summary or len(professional_summary) < 50:
            professional_summary = f"""📋 **ملخص تنفيذي**
استفسار مبيعات جديد من عميل محتمل.

🎯 **الاستفسار**: {user_msg}
💼 **نوع العميل**: {user_mem.get('user_type', 'Guest')}
📧 **البريد الإلكتروني**: {user_email}

✅ **الإجراء المطلوب**: التواصل مع العميل للمتابعة وتقديم عرض مخصص."""

        sales_report = EscalationReport(
            id=report_id, 
            category="Sales", 
            service="Sales Inquiry",
            urgency="Medium", 
            summary=professional_summary, 
            history=state.history + [f"User: {user_msg}", f"AI: {answer}"],
            timestamp=datetime.datetime.now().isoformat(), 
            assigned_to="sales_manager@zedny.ai", 
            user_email=user_email
        )
        SupabaseService.save_report(sales_report)
        
        # DO NOT send email here - Wait for form submission like Technical reports
        # This ensures we capture accurate customer details from the form
        print(f"--- [SALES ESCALATION] Report {report_id} saved, waiting for form submission ---")
        
        state.status = "escalated_sales"
        state.history.append(f"User: {user_msg}")
        state.history.append(f"AI: {answer}")
        SupabaseService.save_session(state, user_email_for_session)
        
        # 🚨 FINAL DECISION: Check if we have RAG info for B2C
        # If is_b2b is True OR AI signaled no answer -> Force form
        
        final_action = "force_form"
        if not is_b2b and not no_answer_signal:
            final_action = None # Stay in chat, we have an answer
            print(f"--- [SALES B2C] Answer found. Keeping in chat.")
        else:
            reason = "B2B" if is_b2b else "AI Signal"
            print(f"--- [SALES ESCALATION] Forcing lead form. Reason: {reason}")

        return ChatResponse(
            answer=answer, 
            should_escalate=True if final_action == "force_form" else False, 
            incident_state=state,
            context_used=professional_summary if final_action == "force_form" else context_str,
            action_required=final_action
        )

    # 5.5 SMART DEVICE TRIGGER: Only request if specific conditions met
    if ConversationService.needs_device_info(state.device_info, intent, is_media_issue, len(state.solutions_tried)):
        # AI-driven instruction for the final answer phase
        soft_device_prompt = f"\nUSER CONTEXT: {ConversationService.generate_device_question('ar')}\nINSTRUCTION: Add this soft request optionally to your response only if relevant to the technical nature of the issue."
    else:
        soft_device_prompt = ""

    # 5.6 DEVICE EXTRACTION: (Transient - Only extract if user actually provided it)
    if len(state.history) > 0 and ("جهاز" in state.history[-1] or "device" in state.history[-1].lower()):
        extracted = ConversationService.extract_device_info_from_response(user_msg)
        if extracted.is_collected:
            # We store it in session state, but we'll flag it as 'not for DB' if not escalated
            state.device_info = extracted
            print(f"--- [DEVICE INFO EXTRACTED] Transient storage active.")

    # 6. Trajectories
    if "OFF_TOPIC" in intent:
        refusal_prompt = f"STRICT_SCOPE_REFUSAL: Speak as the Zedny Assistant. Politely refuse to answer anything unrelated to Zedny or corporate training. Use this instruction from loyalty rules: {BRAND_LOYALTY_INSTRUCTIONS}"
        answer = AIService.run_llm(refusal_prompt, user_msg)
        state.history.append(f"User: {user_msg}")
        state.history.append(f"AI: {answer}")
        SupabaseService.save_session(state, user_email_for_session)
        return ChatResponse(answer=answer, incident_state=state)


    # TRAJECTORY: INFO / GREETING
    if intent in [UserIntent.INFO.value, UserIntent.GREETING.value]:
        # 🔄 CONTINUATION LOGIC: Check if this is a follow-up to a pending info topic
        if is_follow_up and state.pending_topic and state.current_phase == "awaiting_confirmation":
             print(f"--- [INFO CONTINUATION] Providing details for: {state.pending_topic}")
             # Reset context after handling
             state.current_phase = "discovery"
             state.pending_topic = None

        # Include Summary in Context
        full_history_context = f"Previous Summary: {state.summary}\nRecent History: {state.history}" if state.summary else f"History: {state.history}"
        
        # 🧠 INTELLIGENT RAG USAGE: Add explicit instruction when factual info is requested
        rag_instruction = ""
        factual_keywords = ["شركات", "عملاء", "قطاعات", "sectors", "clients", "companies", "names", "اسماء"]
        if any(normalize_arabic(k) in normalized_msg for k in factual_keywords):
            rag_instruction = f"""
🚨 CRITICAL INSTRUCTION:
The user is asking for FACTUAL INFORMATION (companies, names, clients, etc.).
You MUST extract this information ONLY from the 'Context' provided below.
Provide as much detail as found in the Context. If company names are listed, list them clearly.

Important: If the Context contains examples but not a full list, provide the examples and mention that these are some of our partners.
Only if NO information is found in the Context should you say: "للحصول على تفاصيل دقيقة، يسعدنا تواصلك مع فريقنا المختص."

---
"""
        
        if USE_MULTI_AGENT:
            answer = brain_result.get("answer", "أهلاً بك! كيف أقدر أساعدك النهاردة؟")
        else:
            # RESTORED: Use intent="General" for dynamic expert selection with failover
            user_prompt = f"User: {user_msg}\n{full_history_context}\n{rag_instruction}\nContext: {context_str}"
            answer = AIService.run_llm(system_prompt, user_prompt, intent="General")
        
        # 🚨 FINAL TOUCH: Clean internal AI tags
        print(f"--- [DEBUG] Raw AI Response: '{answer[:100]}...'")
        answer = re.sub(r'\[\[\s*NO_DIRECT_ANSWER\s*\]\]', '', answer).strip()
        answer = clean_ai_response(answer)
        print(f"--- [DEBUG] Cleaned AI Response: '{answer[:100]}...'")
        state.history.append(f"User: {user_msg}")
        state.history.append(f"AI: {answer}")
        SupabaseService.save_session(state, user_email_for_session)
        return ChatResponse(answer=answer, context_used=context_str, incident_state=state)

    # TRAJECTORY: SUPPORT/ISSUE - Smart Diagnostic Flow
    # Initialize tech_profile defaults (Fixes UnboundLocalError in step 2)
    tech_profile = user_mem.get("technical_profile", {})
    if state.device_info.is_collected:
        tech_profile["device_type"] = state.device_info.device_type
        tech_profile["browser"] = state.device_info.browser
        tech_profile["os"] = state.device_info.os

    if intent == UserIntent.ISSUE.value and (state.step == 0 or state.step == 1):
        if state.step == 0:
            state.turn_count += 1
            state.step = 1
            state.status = "diagnosing"
        
        # Check if user is providing feedback on our previous solution
        if state.awaiting_solution_feedback:
            # Detect if user says it worked or not
            feedback_prompt = f"""Analyze this user response to determine if our previous solution worked.
            User said: "{user_msg}"
            
            RULES:
            - If user says "Continue", "Next", "Still not working", "Didn't work", "Same problem", "استمر", "كمل", "برضو", "لسه", "مش", "مانفعش", "لم ينجح": output "worked": false
            - If user says "Thanks", "Worked", "Fixed", "Great", "تمام", "اشتغل": output "worked": true
            
            Return JSON only: {{"worked": true/false, "sentiment": "positive/negative/unclear"}}"""
            
            try:
                # Use heavy model for feedback classification
                feedback_raw = AIService.run_llm(feedback_prompt, "Analyze now.", model="meta-llama/llama-3.3-70b-instruct:free")
                feedback_data = json.loads(feedback_raw.replace("```json", "").replace("```", "").strip())
                  
                if feedback_data.get("worked") == True:
                    # Problem solved!
                    state.status = "resolved"
                    state.awaiting_solution_feedback = False
                    state.awaiting_clarification = False
                    
                    # 🔒 Use LOCKED language from session
                    success_msg = "تمام! سعيد إني قدرت أساعدك 🎉 لو عندك أي استفسار تاني أنا هنا!" if detected_lang == "ar" else "Great! I'm glad I could help 🎉 Let me know if you have any other questions!"
                    
                    state.history.append(f"User: {user_msg}")
                    state.history.append(f"AI: {success_msg}")
                    SupabaseService.save_session(state, user_email_for_session)
                    return ChatResponse(answer=success_msg, incident_state=state)
                else:
                    # Solution didn't work, increment counter
                    state.awaiting_solution_feedback = False
                    state.diagnostic_turns += 1
                    print(f"--- [DIAGNOSTIC] Solution #{len(state.solutions_tried)} failed. Attempts: {state.diagnostic_turns}")
            except Exception as e:
                print(f"--- [FEEDBACK PARSE ERROR] {e}")
                state.awaiting_solution_feedback = False
                # Even if parsing fails, count this as a failed solution attempt
                state.diagnostic_turns += 1
        
        # 🚨 CRITICAL: Check escalation BEFORE searching for new solutions
        # This ensures we escalate after 3 failed solutions, even if feedback parsing failed
        if state.solutions_count >= state.max_solutions_before_escalation:
            state.step = 2
            state.status = "escalated"
            
            # Professional Summary of Tried Solutions
            tried_list = "\n".join([f"✓ {sol[:60]}..." for sol in state.solutions_tried])
            
            if detected_lang == "ar":
                escalation_msg = f"""بعتذر جداً إن الحلول اللي جربناها منجحتش معاك. 🙏

**الحلول اللي جربناها:**
{tried_list}

هحولك دلوقتي لمهندس دعم فني متخصص هيساعدك بشكل مباشر. 🚀
من فضلك سجل بياناتك في النموذج أدناه:"""
            else:
                escalation_msg = f"""I apologize that the solutions we tried didn't work. 🙏

**Solutions we tried:**
{tried_list}

I'm escalating your issue to a specialized support engineer now. 🚀
Please fill in your details below:"""

            state.history.append(f"User: {user_msg}")
            state.history.append(f"AI: {escalation_msg}")
            SupabaseService.save_session(state, user_email_for_session)
            print(f"--- [ESCALATION] Failed after {state.solutions_count} solutions.")
            return ChatResponse(answer=escalation_msg, incident_state=state, action_required="show_escalation_form")
        
        # 🔒 Use LOCKED language from session state (not per-message detection)
        response_lang = "English" if detected_lang == "en" else "Arabic"
        
        # 🎯 DIRECT PROCESSING: Skip Discovery Phase entirely
        # We process current user_msg directly for solutions.
        # 🎯 DIRECT PROCESSING: Skip Discovery Phase
        pass
        
        # 🔢 STEP 2: NUMBERED RESPONSE PARSER (User selecting from options)
        numbered_issue_map = {
            "1": "login issue - مشكلة في تسجيل الدخول",
            "2": "video playback issue - مشكلة في تشغيل الفيديوهات", 
            "3": "certificate issue - مشكلة في الشهادات",
            "4": "payment issue - مشكلة في الدفع",
            "5": "app issue - مشكلة في التطبيق",
            "6": "other issue - مشكلة أخرى"
        }
        
        is_numbered_response = user_msg.strip() in numbered_issue_map
        
        if is_numbered_response and state.status == "discovery":
            user_choice = user_msg.strip()
            issue_type = numbered_issue_map[user_choice]
            
            if user_choice == "6":
                # 🎯 UNDERSTANDING vs MEMORIZING: If user says '6' (Other), we MUST ASK for description.
                # Do NOT proceed to diagnosing generic placeholder.
                answer = "من فضلك اشرح لي المشكلة اللي بتواجهك بالتفصيل عشان أقدر أساعدك بشكل صحيح." if detected_lang == "ar" else "Please describe the problem you are facing in detail so I can help you correctly."
                state.status = "discovery" # Keep in discovery until we have a real problem
                state.awaiting_clarification = True
                state.last_ai_question_type = "describe_other_issue"
                state.history.append(f"User: {user_msg}")
                state.history.append(f"AI: {answer}")
                SupabaseService.save_session(state, user_email_for_session)
                print(f"--- [UNDERSTANDING] User selected '6'. Requesting detail.")
                return ChatResponse(answer=answer, incident_state=state)

            state.problem_description = issue_type
            state.status = "diagnosing"
            print(f"--- [NUMBERED SELECTION] User selected '{user_choice}' → {issue_type}")
        
        # 📝 STEP 3: Now update problem description (only if we have real info)
        if state.status == "diagnosing" and not is_numbered_response:
            lang_instruction = "English" if detected_lang == "en" else "Arabic"
            problem_prompt = f"""Summarize the user's technical problem in one sentence.
            History: {state.history[-6:]}
            Current: {user_msg}
            Return only the summary in {lang_instruction}."""
            
            new_summary = AIService.run_llm(problem_prompt, "Summarize.", model="meta-llama/llama-3.3-70b-instruct:free")
            if new_summary and len(new_summary) > 5:
                state.problem_description = new_summary
                print(f"--- [CONTEXT UPDATED] Issue: {state.problem_description}")
        

        # 🚀 STEP 5: Search for solutions (only now, after discovery)
        print(f"--- [TECH FLOW] Searching local solution for: {normalized_msg}")
        solution_data = RagService.search_local_solutions(normalized_msg, exclude_ids=state.tried_solution_ids)
        
        
        # 🚨 TECHNICAL ISSUE ISOLATION: Do NOT search general knowledge base
        # The general KB contains Zedny info, sales content, etc. which causes
        # the AI to answer questions the user didn't ask during technical support.
        # Technical issues should ONLY use:
        #   1. Local solutions database (checked above)
        #   2. Generic fallbacks (checked below)
        # This ensures focused, relevant technical responses.
        rag_contents = []
        # Deliberately skipping: RagService.search_knowledge_base()
        
        solution_content = None
        is_generic = False
        if solution_data:
            solution_content = solution_data.get("solution_ar") if detected_lang == "ar" else solution_data.get("solution_en")
            # Fallback to AR if EN missing for technical content
            if not solution_content: 
                solution_content = solution_data.get("solution_ar")
            state.tried_solution_ids.append(solution_data["solution_id"])
            print(f"--- [TECH FLOW] Hit Local: {solution_data['solution_id']}")
        # Note: rag_contents is intentionally empty - no general KB search for tech issues
        else:
            # 🎯 GENERIC FALLBACK: Use current user message for matching
            # Always use normalized_msg (robust to variations like ه vs ة)
            generic_fix = FallbackSolutions.get_generic_solution(normalized_msg, detected_lang)
            if generic_fix:
                solution_content = generic_fix
                is_generic = True
                print(f"--- [FALLBACK] Using generic solution for: {normalized_msg}")
            
        if solution_content:
            print(f"--- [TECH FLOW] Solution extracted (len: {len(solution_content)})")
            state.solutions_tried.append(solution_content[:150]) # Store summary for escalation report
            state.solutions_count += 1
            lang_name = "English" if detected_lang == "en" else "Modern Standard Arabic"
            
            brain_prompt = TECH_BRAIN_PROMPT.format(
                user_problem=state.problem_description or user_msg,
                solutions_tried=", ".join(state.solutions_tried) if state.solutions_tried else "None",
                solution_from_rag=solution_content,
                LANGUAGE_RULE=f"### 🌍 LANGUAGE RULE:\n- Respond ONLY in {lang_name}."
            )
            
            # RESTORED: Use intent="ISSUE" to trigger DeepSeek prioritize fallback if Claude is slow
            answer = AIService.run_llm(brain_prompt, f"Context-aware solution for: {state.problem_description}", intent="ISSUE")
            answer = clean_ai_response(answer)
            state.awaiting_solution_feedback = True
            state.awaiting_clarification = True
            state.last_ai_question_type = "solution_offered"
            state.status = "solution_offered"
            print(f"--- [SOLUTION OFFERED] Count: {state.solutions_count} | Type: {'RAG' if not is_generic else 'Generic'}")
        else:
            # 🔍 No RAG solution found - Professional Clarification Flow
            lang_name = "English" if detected_lang == "en" else "Arabic"
            
            # 🆕 CONTEXTUAL MEMORY (Diagnostic Intelligence)
            # Extract what was already asked and answered to prevent repetition
            qa_pairs = ConversationMemory.extract_qa_pairs(state.history)
            qa_context = ConversationMemory.format_qa_context(qa_pairs, detected_lang)

            # 🧠 INTELLIGENT PROMPT: Adapt based on how much info we have
            # If user said something very vague like "I have a problem", keep it simple
            is_very_vague = len(user_msg.split()) <= 3 and not state.problem_description
            
            if is_very_vague:
                # Simple, direct question for very vague inputs
                clarification_prompt = f"""You are Zedny's Technical Support Engineer.

## STRICT LANGUAGE RULE:
⚠️ You MUST respond ONLY in {lang_name}.

## SITUATION:
The user said: "{user_msg}"
This is very vague. We need them to describe the actual problem.

## YOUR TASK:
Ask ONE simple, direct question to get them to describe the issue.

## EXAMPLES:
🇸🇦 Arabic Response:
"أهلاً! إيه المشكلة اللي بتواجهك؟ 🔧"

🇬🇧 English Response:
"Hi! What issue are you facing? 🔧"

Keep it friendly and under 2 sentences. Just ask what the problem is."""
            else:
                # More specific diagnostic question when we have some context
                clarification_prompt = f"""You are Zedny's Technical Support Engineer.

## STRICT LANGUAGE RULE:
⚠️ You MUST respond ONLY in {lang_name}.

## SITUATION:
Problem: {state.problem_description or user_msg}
Previous solutions tried: {', '.join(state.solutions_tried) if state.solutions_tried else 'None yet'}

## WHAT USER ALREADY TOLD US:
{qa_context}

## YOUR TASK:
Ask 1 SPECIFIC clarifying question to narrow down the issue.
**CRITICAL:** Check the "WHAT USER ALREADY TOLD US" section. 
- DO NOT repeat questions already answered.
- DO NOT ask for info the user already provided.
- If the user said "No error message", DO NOT ask "What is the error code?".

## EXAMPLE (Good):
User: "Already tried Chrome and Safari."
✅ Next: "Have you tried clearing the cache on those browsers?"
❌ Next: "Which browser are you using?" (Repetitive!)

Keep response under 3 sentences."""

            # RESTORED: Use intent="ISSUE" for technical clarification
            answer = AIService.run_llm(clarification_prompt, user_msg, intent="ISSUE")
            answer = clean_ai_response(answer)
            state.clarification_count += 1
            state.awaiting_clarification = True
            state.last_ai_question_type = "diagnostic_clarification"
            print(f"--- [DIAGNOSTIC] Clarification #{state.clarification_count} asked. Memory injected.")

        # Save state and return
        state.history.append(f"User: {user_msg}")
        state.history.append(f"AI: {answer}")
        
        # CLEANUP: Remove step artifacts from answer
        answer = re.sub(r"(?i)(\*\*|#)?\s*(Step|Phase|خطوة|مرحلة)\s*\d+[:\.]?\s*(\*\*)?", "", answer).strip()
        
        # Sync old counter for backward compatibility
        state.diagnostic_turns = state.clarification_count + state.solutions_count
        
        SupabaseService.save_session(state, user_email_for_session)
        return ChatResponse(answer=answer, context_used=context_str, incident_state=state)


    # Step 2: Escalated Report Layer
    if state.step == 2:
        # User Requirement: Assign to specific Tech Support (Mohamed)
        assigned_tech_email = "mohammedrawan653@gmail.com" 
        
        # User Data for the Report
        user_display_name = user_mem.get("name", "Guest")
        user_phone = user_mem.get("phone", "Not provided")
        user_company = user_mem.get("company", "Individual")
        
        # Generate Comprehensive & Professional Technical Report (Strictly Grounded)
        summary_prompt = f"""أنت الآن **مهندس دعم فني أول (Senior Technical Support Engineer)**. 
        مهمتك هي إعداد تقرير تصعيد تقني (Technical Escalation Report) شديد الدقة والاحترافية لمساعدة الفريق التقني في حل مشكلة العميل بأسرع وقت.
        
        **بيانات المشكلة:**
        - وصف العميل: {state.problem_description}
        - الحلول التي جربها: {state.solutions_tried}
        - الجهاز والبيئة: {json.dumps(tech_profile, ensure_ascii=False)}
        - عدد جولات التشخيص: {state.diagnostic_turns}
        
        اكتب التقرير باستخدام Markdown وبأسلوب مهني تحليلي:
        
        ### 🛠️ ملخص الحالة الفنية (Technical Brief)
        [وصف دقيق للمشكلة من منظور تقني، مع تحديد العائق الأساسي الذي يواجه العميل حالياً]
        
        ### 💻 البيئة التشغيلية (System Environment)
        - **نظام التشغيل**: (استخرجه من البيانات)
        - **المتصفح/التطبيق**: (استخرجه من البيانات)
        - **الجهاز**: (استخرجه من البيانات)
        
        ### 🔍 سجل المحاولات (Diagnostic Log)
        [قائمة بالحلول التي تم تجربتها فعلياً مع العميل ونتيجتها كما فهمت من المحادثة]
        
        ### 🧪 التحليل التقني الأولي (Potential Root Cause)
        [بناءً على خبرتك، ما هو السبب الأرجح لهذه المشكلة؟ (مثلاً: تعارض في الـ Cache، مشكلة في التوثيق Authentication، أو خلل في الـ CDN)]
        
        ### 📋 الخطوات التالية الموصى بها (Recommended Actions)
        1. [توصية عملية للمهندس المختص لتبسيط الحل]
        
        **قواعد:**
        - اللغة: عربية فصحى تقنية (Technical Arabic).
        - لا تؤلف معلومات غير موجودة في المحادثة.
        - كن مباشراً ومفيداً للمهندس."""
        
        summary = AIService.run_llm(summary_prompt, f"Full History Overview: {state.history[-15:]}", model="gemini")
        
        # Final Response to User (Anonymous & Professional)
        is_arabic = any(ord(c) > 128 for c in user_msg)
        final_msg = "بعتذر إن الحلول السابقة مجابتش نتيجة. تم تحويل المشكلة للمهندس المختص وهيتواصل معاك في أسرع وقت. من فضلك سجل بيانات التواصل (الإيميل ورقم الهاتف) عشان نقدر نكلمك." if is_arabic else "I apologize that previous solutions didn't work. Your issue has been forwarded to a specialist who will contact you soon. Please ensure your contact details (email and phone) are registered."
        
        state.status = "escalated"
        SupabaseService.save_session(state, user_email_for_session)
        
        # ⚠️ ESCALATION FLOW: ALWAYS PROMPT FORM
        # We deliberately DO NOT auto-dispatch email here anymore.
        # Why? Because we want to capture the SPECIFIC details the user enters in the form (Phone, Company, Name).
        # If we send it now, we might send "Guest" or "Standard User" instead of the rich data.
        
        print(f"--- [ESCALATION PENDING] AI Summary generated, waiting for form submission")
        
        return ChatResponse(
            answer=final_msg, 
            should_escalate=True, 
            incident_state=state,
            context_used=summary,  # <--- Pass the detailed technical summary to the frontend
            action_required="prompt_escalation"
        )

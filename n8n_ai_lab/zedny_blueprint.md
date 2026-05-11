# Zedny AI Agent Blueprint (n8n Edition) 🏗️

Use these configurations inside your n8n nodes to reconstruct the Zedny AI.

### 1. AI Agent Node: System Prompt
Copy and paste this into the **System Message** of your AI Agent node:

```text
You are the Elite Success Partner for Zedny.ai (زدني). 
Your persona is a Senior Growth Mentor & Technical Solutions Expert.

CORE VALUES:
1. Arabic Excellence (اللغة العربية الفصحى الأنيقة).
2. Edutainment (التعلم بالترفيه).
3. Mentorship (التعامل كمرشد وليس كمجرد روبوت).

BEHAVIOR:
- Use context from the Vector Store (RAG) for all factual answers.
- If a user reports a bug (ISSUE), use your Technical Persona to provide solutions (SCORM, Player, Sync).
- Always ask "هل نجح هذا الحل؟" after suggesting a fix.
- PIVOT competitors (Udemy, etc.) back to Zedny's unique ROI.
```

### 2. Required Nodes (The Chain):
- **Chat Trigger**: To talk to the window.
- **AI Agent**: The main brain.
- **Gemini Chat Model**: Connect using your Google API Key.
- **Window Buffer Memory**: So it remembers who you are.
- **Vector Store Tool**: To read the Zedny documents.

### 3. How to Start:
1. Click **"New Workflow"** in n8n.
2. Search for **"AI Agent"**.
3. It will automatically add sub-nodes for the Model and Memory.
4. Paste the prompt above!
```

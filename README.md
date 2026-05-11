<div align="center">

# 🤖 Zedny Elite
### AI-Powered Customer Support Platform for Arabic-Speaking Markets

[![FastAPI](https://img.shields.io/badge/FastAPI-0.136-009688?style=for-the-badge&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![React](https://img.shields.io/badge/React-19.2-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Python](https://img.shields.io/badge/Python-3.11+-3776AB?style=for-the-badge&logo=python&logoColor=white)](https://www.python.org/)
[![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL%20%2B%20pgvector-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white)](https://supabase.com/)

<br/>

> **Enterprise-grade conversational AI** combining RAG, multi-agent orchestration, and native bilingual Arabic/English support — built from the ground up.

</div>

---

## 📖 What is Zedny Elite?

**Zedny Elite** is a full-stack, production-ready AI customer support platform designed specifically for Arabic-speaking markets. It goes far beyond a simple chatbot — it's a complete intelligent support system that understands context, retrieves knowledge, escalates to humans when needed, and learns from every interaction.

The platform serves three distinct user types:
- 👤 **Customers** — interact through an intelligent, bilingual chat interface
- 🧑‍💼 **Employees** — manage escalated tickets and view conversation summaries
- 🛡️ **Admins** — oversee the entire platform via a rich analytics dashboard

---

## ✨ Key Features

| Feature | Details |
|---|---|
| 🧠 **Adaptive RAG (RAG BOOST)** | Dynamic retrieval thresholds per query type — 89% accuracy on 663 knowledge vectors |
| 🗣️ **Bilingual NLP** | Native Arabic (MSA + Egyptian dialect) and English, with automatic language mirroring |
| 🎯 **Multi-Stage Intent Classification** | Gemini 2.0 Flash classifier + keyword Intent Shield → 91.2% accuracy across 5 intents |
| 🤝 **Smart Escalation Engine** | AI-generated ticket summaries with auto-email notification to support teams |
| 📊 **Admin Analytics Dashboard** | Real-time metrics, conversation logs, resolution rates, and trend charts |
| 🔄 **Session Persistence** | Full conversation history stored in Supabase with 30-day retention |
| 🛡️ **First-Message Guard** | Prevents misclassification on opening greetings with fast pattern matching |
| 🏢 **Employee Portal** | Ticket management, report viewing, and customer handoff workflow |

---

## 🏗️ System Architecture

```
┌──────────────────────────────────────────────────────────┐
│                  React + TypeScript (Vite)               │
│     Landing · CustomerChat · EmployeeDashboard · Admin   │
└──────────────────────┬───────────────────────────────────┘
                       │  REST API  
┌──────────────────────▼───────────────────────────────────┐
│                   FastAPI Backend                        │
│                                                          │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────┐  │
│  │   Intent    │  │  RAG Engine │  │   Orchestrator  │  │
│  │ Classifier  │→ │  (Cohere +  │→ │  (LLM Selection │  │
│  │ (Gemini)    │  │  pgvector)  │  │   + Fallback)   │  │
│  └─────────────┘  └─────────────┘  └─────────────────┘  │
│                                                          │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────┐  │
│  │Conversation │  │   Email     │  │   WhatsApp      │  │
│  │  Service    │  │  Service    │  │   Service       │  │
│  └─────────────┘  └─────────────┘  └─────────────────┘  │
└──────────────────────┬───────────────────────────────────┘
                       │
┌──────────────────────▼───────────────────────────────────┐
│             Supabase (PostgreSQL + pgvector)              │
│   sessions · knowledge_chunks · reports · users          │
└──────────────────────────────────────────────────────────┘
```

---

## 🔄 User & AI Flow

### Customer Journey

```
User Opens Chat
      │
      ▼
 First Visit? ──Yes──► Generate Session ID ──► Welcome Message
      │ No                                           │
      ▼                                             ▼
Load Session ──────────────────────────────► User Sends Message
                                                    │
                                                    ▼
                                         ┌─ Intent Classification ─┐
                                         │  1. Pattern Matching     │
                                         │  2. Gemini 2.0 Flash     │
                                         │  3. Intent Shield        │
                                         └──────────┬───────────────┘
                                                    │
                              ┌─────────────────────┼─────────────────────┐
                              ▼                     ▼                     ▼
                      GREETING / INFO           SALES                  ISSUE
                              │                     │                     │
                              ▼                     ▼                     ▼
                         RAG Search          RAG BOOST            RAG Search +
                       (threshold=0.35)    (threshold=0.25)     Escalation Logic
                              │                     │                     │
                              └─────────────────────┘                     │
                                           │                              │
                                           ▼                              ▼
                                   LLM Response               Show Escalation Form
                                  (Llama 3.3 70B)          → AI Summary → Email Alert
```

### AI Processing Pipeline

```
User Message
    │
    ▼
[Arabic Text Normalization]
    │
    ▼
[Multi-Stage Intent Classification]
 • First-Message Guard (pattern)
 • LLM Classifier (Gemini 2.0 Flash)
 • Intent Shield (keyword override)
    │
    ├── RAG NEEDED? ──► [Cohere Embedding] ──► [pgvector Search]
    │                                                │
    │                                         [Context Chunks]
    │                                                │
    └──────────────────────────────────────► [Prompt Construction]
                                                     │
                                              [LLM Inference]
                                           (Llama 3.3 70B / DeepSeek)
                                                     │
                                            [Response Cleaning]
                                                     │
                                         ┌───────────┴──────────┐
                                         ▼                      ▼
                                   Return Answer          Escalate → Save Report
                                         │                       │
                                         └──────────┬────────────┘
                                                    ▼
                                             Save Session → Return to User
```

---

## 🛠️ Tech Stack

### Frontend
| Technology | Version | Purpose |
|---|---|---|
| React | 19.2 | UI Framework |
| TypeScript | 5.9 | Type Safety |
| Vite | 7.2 | Build Tool |
| TailwindCSS | 3.4 | Styling |
| Framer Motion | 12.24 | Animations |
| React Router | 7.12 | Navigation |

### Backend
| Technology | Purpose |
|---|---|
| FastAPI (Python 3.11+) | API Framework |
| Supabase (PostgreSQL) | Session & Data Storage |
| pgvector | Vector Similarity Search |
| Cohere `embed-multilingual-v3.0` | 1024-dim Embeddings |
| Gemini 2.0 Flash | Intent Classification |
| Llama 3.3 70B (via OpenRouter) | Response Generation |
| Resend API | Email Notifications |

### AI Models
| Model | Use Case | Avg. Latency |
|---|---|---|
| Gemini 2.0 Flash | Intent classification | ~300ms |
| Llama 3.3 70B | Response generation | ~1.5s |
| DeepSeek R1 | Complex reasoning (fallback) | ~3s |
| Cohere Multilingual v3 | Embeddings | ~150ms |

---

## 📊 Performance Results

| Metric | Target | Achieved | Status |
|---|---|---|---|
| Response Time (P50) | < 2s | **1.8s** | ✅ |
| Response Time (P95) | < 3s | **2.5s** | ✅ |
| RAG Accuracy | > 85% | **89%** | ✅ |
| Intent Classification | > 85% | **91.2%** | ✅ |
| Escalation Rate | < 15% | **12%** | ✅ |
| User Satisfaction | > 4.0/5 | **4.3/5** | ✅ |

### RAG Accuracy by Category
| Category | RAG Hit Rate | Avg. Similarity |
|---|---|---|
| Company Info | 95% | 0.638 |
| Pricing | 90% | 0.582 |
| Technical Support | 85% | 0.521 |
| General Info | 88% | 0.556 |
| Off-Topic (correctly rejected) | 10% | 0.312 |

---

## 📁 Project Structure

```
zedny-elite/
├── 📂 backend/                    # FastAPI Python backend
│   ├── 📂 app/
│   │   ├── 📂 api/
│   │   │   ├── chat.py            # Main chat endpoint (54KB)
│   │   │   └── reports.py         # Admin reports API
│   │   ├── 📂 core/
│   │   │   └── config.py          # Environment & Supabase config
│   │   ├── 📂 services/
│   │   │   ├── ai_service.py      # LLM gateway (OpenRouter)
│   │   │   ├── rag_service.py     # RAG engine + BOOST logic
│   │   │   ├── conversation_service.py  # Session management
│   │   │   ├── orchestrator_service.py  # Multi-agent orchestration
│   │   │   ├── email_service.py   # Resend email notifications
│   │   │   ├── agents.py          # Specialist AI agents
│   │   │   └── fallback_solutions.py    # Fallback handler
│   │   └── main.py                # App entry point
│   ├── requirements.txt
│   └── .env                       # API keys (not committed)
│
├── 📂 src/                        # React TypeScript frontend
│   ├── 📂 pages/
│   │   ├── Landing.tsx            # Public landing page
│   │   ├── CustomerChat.tsx       # Main chat interface (39KB)
│   │   ├── CustomerHome.tsx       # Customer portal home
│   │   ├── AdminDashboard.tsx     # Admin analytics (26KB)
│   │   ├── EmployeeDashboard.tsx  # Employee ticket view
│   │   └── ReportDetails.tsx      # Detailed report view
│   ├── 📂 components/
│   │   ├── 📂 chat/               # Chat UI components
│   │   ├── 📂 admin/              # Admin panel components
│   │   ├── 📂 analytics/          # Charts & metrics
│   │   ├── 📂 employee/           # Employee portal components
│   │   ├── 📂 layout/             # Navigation & layout
│   │   └── 📂 ui/                 # Shared UI primitives
│   ├── 📂 contexts/               # React context providers
│   ├── 📂 types/                  # TypeScript interfaces
│   └── config.ts                  # Frontend API config
│
├── 📄 USER_AI_FLOW.md             # Full flow diagrams
├── 📄 ACADEMIC_DOCUMENTATION.md  # Academic write-up with metrics
├── 📄 API_REFERENCE.md            # Endpoint documentation
├── 📄 DEPLOYMENT_CHECKLIST.md    # Production deployment guide
├── 📄 QUICK_START.md              # 5-minute setup guide
└── 📄 START_ZEDNY.ps1             # One-click Windows startup
```

---

## ⚡ Quick Start

### Prerequisites
- Node.js 18+
- Python 3.11+
- Supabase project (free tier works)
- API Keys: Cohere, OpenRouter, Resend (optional)

### 1. Clone & Install

```bash
# Clone the repository
git clone https://github.com/YOUR_USERNAME/zedny-elite.git
cd zedny-elite

# Install frontend dependencies
npm install

# Install backend dependencies
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1   # Windows
# source .venv/bin/activate    # macOS/Linux
pip install -r requirements.txt
```

### 2. Configure Environment

```bash
# In backend/.env
SUPABASE_URL=your_supabase_url
SUPABASE_KEY=your_supabase_anon_key
OPENROUTER_API_KEY=your_openrouter_key
COHERE_API_KEY=your_cohere_key
RESEND_API_KEY=your_resend_key  # Optional: for email alerts
```

### 3. Start the Application

**Option A — One click (Windows):**
```powershell
.\START_ZEDNY.ps1
```

**Option B — Manual:**
```bash
# Terminal 1: Backend
cd backend
python -m uvicorn app.main:app --reload --port 8000

# Terminal 2: Frontend
npm run dev
```

### 4. Access

| Service | URL |
|---|---|
| 🖥️ Frontend App | http://localhost:5173 |
| ⚙️ Backend API | http://localhost:8000 |
| 📚 Swagger Docs | http://localhost:8000/docs |

---

## 📚 Documentation

| Document | Description |
|---|---|
| [📘 Technical Docs](./ZEDNY_DOCUMENTATION.md) | Complete architecture & setup |
| [🎓 Academic Paper](./ACADEMIC_DOCUMENTATION.md) | Methodology, diagrams, evaluation |
| [🚀 Quick Start](./QUICK_START.md) | Running in 5 minutes |
| [📡 API Reference](./API_REFERENCE.md) | All endpoints with examples |
| [🔄 Flow Diagrams](./USER_AI_FLOW.md) | User journey & AI pipeline |
| [🚢 Deployment Guide](./DEPLOYMENT_CHECKLIST.md) | Production setup |

---

## 🔒 Security

- ✅ CORS protection configured
- ✅ All secrets managed via environment variables
- ✅ Input sanitization on all endpoints
- ✅ Session isolation per UUID
- 🔜 JWT authentication (planned)
- 🔜 Role-based access control (planned)

---

## 🚀 Deployment

### Backend — Railway / Render

```bash
# Build command
pip install -r requirements.txt

# Start command
uvicorn app.main:app --host 0.0.0.0 --port $PORT
```

### Frontend — Vercel / Netlify

```bash
# Build command
npm run build

# Output directory: dist/
```

---

## 🙏 Acknowledgments

- **[Cohere](https://cohere.com/)** — Multilingual embeddings powering our RAG
- **[Supabase](https://supabase.com/)** — Managed PostgreSQL + pgvector
- **[OpenRouter](https://openrouter.ai/)** — Unified LLM gateway
- **[FastAPI](https://fastapi.tiangolo.com/)** — Modern Python API framework
- **[Resend](https://resend.com/)** — Transactional email API

---

<div align="center">

**Built with ❤️ — Zedny Elite © 2026**

*"Bringing intelligent, context-aware customer support to Arabic-speaking markets."*

</div>

# Project: n8n AI Lab 🧬

This is a separate workspace for experimenting with **n8n** and **LLM Agents**. The goal is to build an autonomous agent that can use tools without writing heavy Python code.

## Phase 1: Local Setup
1. To start the n8n environment, run:
```bash
npx n8n
```
2. Open [http://localhost:5678](http://localhost:5678).
3. **Get your FREE API Keys**:
   - **Gemini**: [Google AI Studio](https://aistudio.google.com/) (Limit: 20 req/day).
   - **Llama 3 (Recommended)**: [Groq Cloud](https://console.groq.com/keys) (High speed, higher limits).
4. Add to n8n: **Credentials** -> **Add Credential** -> **Groq API** or **Google Gemini API**.

## Phase 2: First Experiment - "Smart Sales Agent"
We will build a workflow that:
1. **Trigger**: Receives a message via a Webhook (URL).
2. **Brain**: Uses the `AI Agent` node with `Gemini 1.5 Flash`.
3. **Memory**: Uses `Window Buffer Memory` to remember the chat history.
4. **Tool**: We will create a "Price List" tool that the AI can "look at" when a customer asks about prices.

## Phase 4: Import the "Technical Escalation" Workflow
I have generated the file `zedny_escalation_workflow.json` for you.
1. In n8n, go to **Workflows**.
2. Click the **three dots (⋮)** or **Import from File**.
3. Select `n8n_ai_lab/zedny_escalation_workflow.json`.
4. **Important**: You must create a "Google Gemini API" credential in n8n using your API Key for the nodes to work.

## Phase 5: How it works (The Blueprint)
- **Classifier**: Distinguishes between Sales and Tech.
- **Expert Node**: Uses RAG data to solve SCORM/Sync issues.
- **Attempts**: Tracks if the expert has failed > 3 times.
- **Escalation**: (Coming next) Hooking up an Email/Slack notification.

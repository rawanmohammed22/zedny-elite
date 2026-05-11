# Zedny.ai: Technical Escalation Blueprint (n8n Edition) 🚀

This document maps your high-level blueprint into specific **n8n Nodes** and logic.

## 1️⃣ Logic Flow Mapping

| Blueprint Step | n8n Node Type | Configuration Details |
| :--- | :--- | :--- |
| **Trigger** | `Chat Trigger` | Provides the UI for testing. |
| **Classification** | `AI Agent` (Classifier) | System Prompt: "Classify this as TECH or NON_TECH". |
| **Decision** | `If Node` | Routes based on classification result. |
| **Tech Expert** | `AI Agent` (Expert) | Advanced AI node with RAG (Vector Store) and Tools. |
| **Attempts Tracker**| `Code Node` | Simple JS to increment `attempts` in the workflow state. |
| **Escalation** | `Gmail` / `Slack` | Triggers when `attempts >= N`. |
| **Human Agent** | `Webhook` / `Form` | Sends full context to the employee dashboard. |
| **Logging** | `PostgreSQL` / `JSON` | Saves interaction results for analytics. |

## 2️⃣ DSPy-Style Prompالخبيرting (Implementation)

In n8n, you can implement DSPy logic within the **AI Agent** node using placeholders:

### **Prompt Template:**
```text
Role: Technical Expert for Zedny.ai
Context: {{ $node["Vector Store"].json["content"] }}
User Query: {{ $json.message }}
Constraint: You are attempt #{{ $workflow.attempts }}. If you cannot solve this, explicitly say "ESCALATE_NOW".
```

## 3️⃣ Handling State (Attempts Tracker)
Since n8n workflows are stateless by default for individual nodes, we use the `Execute Workflow` or `Wait` nodes, or simply pass the `attempts` variable in the **Chat Memory** to keep track.

### **Logic for the "Decision Node":**
- **Condition 1**: `{{ $json.intent }}` equals `NON_TECH` -> Route to General.
- **Condition 2**: `{{ $json.intent }}` equals `TECH` and `{{ $json.attempts }}` < 3 -> Route to Tech Expert.
- **Condition 3**: `{{ $json.attempts }}` >= 3 -> Route to Human Escalation.

---
**Status**: Ready for build. Run `npx n8n` to begin mapping.

# 🤖 AI Powered Smart Service Desk

An AI-powered enterprise support platform that automates IT, HR, and Facilities support using **Retrieval-Augmented Generation (RAG)**, **Generative AI**,**Agentic AI**, **AI Agent Assist**, **NLP-based ticket classification**, **department-based agent access control** and **feedback analytics**.

This project demonstrates how modern AI can improve enterprise support operations by reducing manual workload, improving response speed, increasing support accuracy, and providing better visibility for administrators.

---

## 🚀 Features

### 🎯 AI-Powered Support
- Retrieval-Augmented Generation (RAG)
- Context-aware knowledge base search
- LLM-powered response generation
- Semantic search using embeddings
- ChromaDB vector database integration

### 🎫 Ticket Management
- Create, update, and track tickets
- Automatic priority assignment
- Status tracking
- Agent assignment
- Escalation handling
- Ticket history

### 👥 Role-Based Access
- Admin
- Support Agent
- Customer

### 🏢 Department Support
- IT
- Human Resources
- Facilities

### 📊 SLA Monitoring
- Automatic SLA calculation
- Escalation tracking
- Priority-based response times
- Notification system

### 🔐 Authentication
- JWT Authentication
- Protected APIs
- Role-based authorization

---

## Project Overview

Smart Service Desk is an enterprise-level support management system where employees can raise issues, search FAQs, ask AI-powered knowledge base questions, create tickets and track issue resolution.

The platform provides separate portals for:

- **Users** – employees who raise issues.
- **Agents** – support staff who resolve tickets.
- **Admins** – management users who control employees, agents, FAQs, knowledge base, analytics, and reports.

---

# 🛠 Tech Stack

## Backend
- Python
- FastAPI
- SQLAlchemy
- SQLite
- JWT Authentication
- ChromaDB
- Groq LLaMA

## Frontend
- React
- Vite
- Tailwind CSS
- Axios

## AI Technologies
- Retrieval-Augmented Generation (RAG)
- Large Language Models (LLMs)
- Vector Embeddings
- Semantic Search

---

## Problem Statement

In many organizations, internal support requests are handled through emails, calls, chat messages, or basic ticketing tools. These traditional systems create several problems:

- Employees wait longer for simple issue resolutions.
- Agents manually read and classify every ticket.
- Tickets may be assigned to the wrong department.
- Multiple agents may work on the same ticket accidentally.
- Repeated issues require repeated manual replies.
- Knowledge base documents are not used effectively.
- Admins do not get clear analytics about agent performance.
- Former employees may still access support systems if access is not controlled properly.

Smart Service Desk solves these problems by introducing AI automation, secure access control, intelligent ticket routing, RAG-based self-service support, and feedback analytics.

---

## Why This Project

This project was created to demonstrate how AI can improve real enterprise service desk operations.

The main reasons for building this project are:

1. **Reduce manual support workload**  
   AI handles classification, summarization, answer generation, and reply suggestions.

2. **Improve support response time**  
   Users can get instant answers from FAQ and RAG before creating a ticket.

3. **Improve ticket routing accuracy**  
   NLP and LLM-based classification identify whether a ticket belongs to IT, HR, or Facilities.

4. **Avoid duplicate agent handling**  
   Ticket ownership locking ensures only one agent handles a ticket at a time.

5. **Improve enterprise security**  
   Employee ID-based registration ensures only active employees can access the system.

6. **Improve management visibility**  
   Admin dashboards and reports show ticket analytics, AI logs, KB gaps, and agent feedback performance.

---

## Core Features

### User Features

- User registration with Employee ID.
- Secure login using JWT authentication.
- FAQ search for common issues.
- RAG-based AI knowledge assistant.
- Continuous chat memory for better follow-up questions.
- Auto ticket draft generation from unresolved AI chat.
- Ticket creation.
- Ticket list and ticket detail view.
- Ticket conversation thread.
- Feedback submission after ticket closure.

### Agent Features

- Agent login.
- Agent dashboard.
- Department-based queue.
- Ticket auto-claim when opened.
- Ticket ownership lock.
- User-agent ticket chat.
- AI Assist Panel.
- AI-generated ticket summary.
- Priority reason explanation.
- Sentiment explanation.
- Suggested reply generation.
- Suggested troubleshooting steps.
- Ticket escalation.
- Ticket closure.
- Agent feedback summary.

### Admin Features

- Admin dashboard.
- User management.
- Agent management.
- Employee roster upload.
- Active/inactive employee control.
- FAQ management.
- Knowledge base document upload.
- AI classification log view.
- KB gap detection.
- Ticket analytics.
- Agent-wise feedback analytics.
- Report summary export.

---

## Generative AI Implementation

Generative AI is used to create useful human-like text outputs.

In this project, Generative AI is used for:

- RAG-based answer generation.
- Ticket summary generation.
- Suggested solution generation.
- Agent reply generation.
- Priority explanation.
- Escalation suggestion.

### How Generative AI Works Here

The system sends structured prompts to an LLM. The prompt contains:

- User query or ticket description.
- Retrieved knowledge base context.
- Required output format.
- Role instructions.
- Safety and formatting rules.

The LLM then generates a professional response.

### Example Use Cases

| Use Case | Generated Output |
|---|---|
| User asks a support question | AI generates step-by-step answer |
| Ticket is created | AI generates summary and solution |
| Agent opens ticket | AI generates suggested reply |
| Ticket is urgent | AI suggests escalation |
| Admin reviews reports | AI helps identify support patterns |

---

## AI Agent Concept

An AI Agent is an intelligent assistant that can understand context, use available information, and support decision-making.

In this project, the AI Agent concept is mainly used in the **Agent Assist Panel**.

The AI Agent helps the support agent by:

- Reading ticket subject and description.
- Explaining priority.
- Summarizing the issue.
- Searching related knowledge.
- Suggesting a professional reply.
- Suggesting troubleshooting steps.
- Recommending escalation if needed.

The AI Agent does not replace the human support agent. Instead, it acts as a productivity assistant that helps the agent respond faster and more accurately.

---

## Agentic AI Concept

Agentic AI means AI that supports a workflow through multiple steps instead of only answering one question.

This project applies Agentic AI in the ticket handling process.

### Agentic AI Workflow

```text
Ticket Created
↓
AI Classifies Department, Priority, and Sentiment
↓
Agent Opens Ticket
↓
AI Summarizes Issue
↓
AI Finds Related Knowledge
↓
AI Suggests Reply
↓
Agent Reviews and Sends Response
↓
Ticket is Closed or Escalated
```

### Why This Is Agentic AI

The AI performs multiple support tasks:

- Understands the problem.
- Retrieves useful information.
- Generates summaries.
- Recommends next action.
- Supports human decision-making.

This makes the system more than a chatbot. It becomes an AI-assisted workflow system.

---

## RAG Implementation

RAG stands for **Retrieval-Augmented Generation**.

RAG is used to answer user questions based on uploaded knowledge base documents.

A normal LLM may generate generic answers, but RAG improves accuracy by retrieving relevant company knowledge before generating the answer.

### RAG Pipeline

```text
Admin Uploads Knowledge Document
↓
Backend Extracts Text
↓
Text Cleaning
↓
Smart Chunking
↓
Embedding Generation
↓
Vector Storage in ChromaDB
↓
User Asks Question
↓
Question Embedding Generated
↓
Semantic Search Finds Relevant Chunks
↓
LLM Generates Final Answer
```

### RAG Components

| Component | Purpose |
|---|---|
| Text Extraction | Extract text from PDF, DOCX, or TXT |
| Text Cleaning | Remove unwanted symbols, markdown, duplicate text |
| Chunking | Split large text into smaller meaningful sections |
| Embeddings | Convert text into numerical vectors |
| Vector Database | Store and search embeddings |
| Semantic Search | Retrieve chunks based on meaning |
| LLM | Generate final answer using retrieved context |

### Why RAG Is Used

RAG is used because enterprise support answers must be based on company knowledge, policies, and uploaded documents.

Benefits of RAG:

- Reduces hallucination.
- Improves answer accuracy.
- Supports company-specific knowledge.
- Allows knowledge base updates without retraining the LLM.
- Provides better self-service support.

---

## Ticket Workflow

```text
User asks FAQ/RAG question
↓
AI gives answer from knowledge base
↓
If unresolved, user creates ticket
↓
AI classifies ticket
↓
Ticket goes to correct department queue
↓
First valid agent opens ticket
↓
Ticket is locked to that agent
↓
Agent uses AI Assist
↓
Agent replies, escalates, or closes ticket
↓
User submits feedback
↓
Admin reviews analytics
```

---

## Role-Based Modules

### User Module

Users can ask questions, create tickets, upload attachments, chat with agents, and submit feedback.

### Agent Module

Agents can handle tickets only from their own department. The first agent who opens an unassigned ticket becomes the assigned owner of that ticket.

### Admin Module

Admins can manage the entire platform, including users, agents, employee rosters, FAQs, KB documents, reports, and analytics.

---

## Security Features

### JWT Authentication

The system uses JWT authentication to protect APIs.

### Role-Based Access Control

Three roles are supported:

- USER
- AGENT
- ADMIN

Each role has different permissions.

### Department-Based Agent Access

Agents can access only tickets matching their department.

Example:

| Agent Department | Allowed Tickets |
|---|---|
| IT | IT tickets only |
| HR | HR tickets only |
| Facilities | Facilities tickets only |

### Ticket Ownership Lock

When an agent opens an unassigned ticket:

- The ticket is automatically assigned to that agent.
- Other agents cannot work on the same ticket.
- Only the assigned agent can reply, close, or escalate it.
- Admin can still view all tickets.

---

# 📁 Project Structure

```
AI_SMART_SERVICE_DESK/
│
├── backend/
│   ├── app/
│   │   ├── ai/
│   │   ├── api/
│   │   ├── models/
│   │   ├── rag/
│   │   ├── schemas/
│   │   ├── services/
│   │   ├── uploads/
│   │   ├── utils/
│   │   ├── config.py
│   │   ├── database.py
│   │   ├── dependencies.py
│   │   └── main.py
│   │
│   ├── requirements.txt
│   └── .env.example
│   
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── api/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── routes/
│   │   ├── utils/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── main.jsx
│   │   └── index.css
│   │
│   ├── package.json
│   └── package-lock.json
│   
│
├── .gitignore
├── README.md     ⭐
└── LICENSE

```

---

# ⚙️ Installation

## Clone Repository

```bash
git clone https://github.com/GokulRaj10hzdedn/AI-Powered-Smart-Service-Desk.git

cd AI_SMART_SERVICE_DESK
```

---

## Backend

```bash
cd backend

python -m venv myvenv

myvenv\Scripts\activate

pip install -r requirements.txt
```

Create a `.env` file.

Example:

```env
GROQ_API_KEY=your_api_key
SECRET_KEY=your_secret_key
```

Run backend

```bash
uvicorn app.main:app --reload
```

---

## Frontend

```bash
cd frontend

npm install

npm run dev
```

---

## Testing Flow

### User Flow

```text
Register
↓
Login
↓
Ask FAQ/RAG question
↓
Create ticket if issue is not solved
↓
Track ticket
↓
Chat with agent
↓
Submit feedback after closure
```

### Agent Flow

```text
Login as agent
↓
Open department queue
↓
Open ticket
↓
Ticket gets assigned automatically
↓
Use AI Assist
↓
Reply / Escalate / Close ticket
↓
View feedback summary
```

### Admin Flow

```text
Login as admin
↓
Upload employee roster
↓
Manage users and agents
↓
Upload FAQ and KB documents
↓
Monitor ticket analytics
↓
Review AI logs and KB gaps
↓
View agent feedback analytics
↓
Export report summary
```


# Future Enhancements

- Multi-language support
- Email notifications
- Analytics dashboard
- Voice-based AI assistant
- Multi-model LLM support
- Docker deployment

---

# Author

**Gokul Raj K**

Python Full Stack Developer | AI & ML Enthusiast

LinkedIn:
https://www.linkedin.com/in/gokul-raj-k-5673982a8

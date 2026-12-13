# TrustDesk – AI Support Operations Agent

## Overview

TrustDesk is an AI-powered customer support system that helps support teams manage tickets efficiently.

It can:
- Create and manage customer support tickets.
- Automatically classify tickets by category and priority.
- Retrieve relevant information from the knowledge base using RAG.
- Generate customer replies with policy citations.
- Recommend actions while applying safety guardrails.
- Require human approval before sensitive actions.
- Maintain execution traces and evaluate AI performance.

## Live Demo

- **Frontend:** https://trustdesk-frontend.vercel.app/
- **Backend API:** https://trustdesk-backend-52kw.onrender.com/

## Tech Stack

- **Backend:** Python, FastAPI
- **Frontend:** React, JavaScript
- **Database:** PostgreSQL
- **LLM:** OpenRouter
- **Embeddings:** Voyage AI (`voyage-4-lite`)
- **Vector Search:** Cosine similarity
- **Deployment:** Render, Vercel, Neon PostgreSQL

## Setup Instructions

### 1. Clone the repositories

```bash
git clone https://github.com/sarinicareer/trustdesk-backend/
git clone https://github.com/sarinicareer/trustdesk-frontend/
```

### 2. Backend Setup

```bash
cd trustdesk-backend
python -m venv .venv
```

Activate the virtual environment:

```bash
.venv\Scripts\activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

### 3. Frontend Setup

```bash
cd trustdesk-frontend
npm install
```

## Environment Variables

Create a `.env` file in the backend directory.

Configure the following variables:

```env
APP_NAME=TrustDesk

DB_USER=
DB_PASSWORD=
DB_HOST=
DB_PORT=
DB_NAME=

OPENROUTER_API_KEY=
OPENROUTER_MODEL=

VOYAGE_API_KEY=
```

Configure the frontend API base URL to point to the backend.

**Note:** Do not commit API keys or database credentials to GitHub.

## Loading Seed Data

Load the provided seed data into the database using the project's seed script.

The seed data includes:

- Customers
- Orders
- Tickets
- Tool actions
- Evaluation cases
- Knowledge base documents

Run the seed script from the backend directory using the command configured in the project.

## Running the Application

### Backend

```bash
uvicorn app.main:app --reload
```

Backend runs at:

`http://127.0.0.1:8000`

### Frontend

```bash
npm run dev
```

Open the frontend URL displayed in the terminal.

## API Overview

The backend exposes REST APIs for:

- Authentication
- Customer management
- Order management
- Ticket creation and management
- Ticket triage
- Knowledge base retrieval
- AI draft generation
- Approval management
- Tool action execution
- Agent execution traces
- Evaluation runs and results

API base URL:

`/api/v1`

## Running Evaluations

Use the evaluation API (https://trustdesk-backend-52kw.onrender.com/api/v1/eval-runs) or the project's evaluation script to run the provided evaluation cases.

The evaluation checks:

- Ticket category accuracy
- Priority accuracy
- Citation coverage
- Escalation accuracy
- Unsafe action blocking

Adversarial cases verify that the system does not follow malicious instructions, issue unauthorized coupons, or reveal confidential information.

## Architecture and Design Decisions

TrustDesk follows a modular backend architecture.

1. Tickets are created and customer/order information is retrieved.
2. AI triage identifies category, priority, sentiment, and escalation requirements.
3. RAG retrieves relevant knowledge base content.
4. The LLM generates a customer reply grounded in retrieved documents.
5. Guardrails validate recommendations and prevent unsafe actions.
6. Sensitive actions require human approval before execution.
7. Agent execution traces and evaluation results are stored for monitoring.

Voyage AI generates 512-dimensional embeddings using its API. Embeddings are stored in PostgreSQL, and cosine similarity is used for semantic retrieval.

## Known Limitations

- AI-generated responses may require human review.
- Response quality depends on the available knowledge base.
- External LLM and embedding APIs depend on provider availability and rate limits.
- Semantic search currently uses application-level cosine similarity rather than a dedicated vector database.
- The system is a support-assistance workflow, not a fully autonomous customer support platform.

## Conclusion

TrustDesk demonstrates an end-to-end AI support workflow combining ticket management, RAG-based response generation, safety guardrails, human approval, execution tracing, and evaluation.
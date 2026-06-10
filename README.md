# SkillBridge — AI-Powered Student Skill & Micro-Job Ecosystem

> Bridge skills to real opportunities. An AI-native career growth platform connecting students, freelancers, startups, recruiters, local businesses, and creators.

SkillBridge feels like **LinkedIn + Upwork + Notion AI + Discord for students**. It analyzes resumes, generates personalized career roadmaps, matches students to micro-jobs and internships, builds portfolios, and provides AI mentoring — all wrapped in a futuristic, glassmorphic UI.

---

## ✨ Highlights

- **AI Skill Analyzer** — Resume + GitHub + portfolio → skill scores, radar charts, growth gaps.
- **AI Career Roadmap** — Personalized step-by-step learning + project plan toward a target role.
- **Micro-Job Marketplace** — Startups post gigs, students apply with one click.
- **AI Job Matching Engine** — Compatibility score per opportunity ("92% Match — Frontend Internship").
- **Portfolio Builder** — AI-generated case studies, project descriptions, resume bullets.
- **AI Resume & Proposal Assistant** — ATS-optimized résumés, cover letters, freelance proposals.
- **AI Mock Interview Coach** — HR + technical + coding interviews with structured feedback.
- **AI Study Assistant** — Notes summarization, flashcards, quizzes, concept explainer.
- **Collaboration Hub** — Team rooms, hackathon matching, idea boards.
- **Gamification** — XP, badges, streaks, leaderboards, achievements.

---

## 🧱 Tech Stack

| Layer | Tech |
| --- | --- |
| Frontend | Next.js 15 (App Router) · TypeScript · Tailwind CSS · Framer Motion · ShadCN UI · Lucide · Recharts |
| Backend | Python 3.11 · FastAPI · SQLAlchemy 2 · Alembic · Pydantic v2 |
| Database | PostgreSQL 16 |
| Auth | Custom JWT · bcrypt · HTTP-only cookies |
| AI | Groq (`llama-3.3-70b-versatile`) via OpenAI-compatible REST |
| Storage | Cloudinary |
| Deploy | Vercel (frontend) · Railway / Render (backend + Postgres) |

---

## 📁 Repository Layout

```
.
├── backend/                  # FastAPI service
│   ├── app/
│   │   ├── api/v1/           # Route modules
│   │   ├── core/             # Config, security, database
│   │   ├── models/           # SQLAlchemy models
│   │   ├── schemas/          # Pydantic schemas
│   │   ├── services/         # AI + business logic
│   │   ├── prompts/          # AI prompt templates
│   │   └── main.py
│   ├── alembic/
│   ├── requirements.txt
│   └── .env.example
├── frontend/                 # Next.js 15 app
│   ├── app/
│   │   ├── (marketing)/      # Landing
│   │   ├── (auth)/           # Login / Signup / Reset
│   │   ├── (dashboard)/      # Authenticated app
│   │   └── api/
│   ├── components/
│   ├── lib/
│   ├── hooks/
│   ├── package.json
│   └── tailwind.config.ts
└── README.md
```

---

## 🚀 Quick Start

### 1. Clone

```bash
git clone https://github.com/shriram-rz/p5_skillbridge-ai-powered-student-skill-micro-job-ecosystem.git
cd p5_skillbridge-ai-powered-student-skill-micro-job-ecosystem
```

### 2. Backend

```bash
cd backend
python -m venv .venv
source .venv/bin/activate          # Windows: .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env               # fill values (DB url, JWT secret, Groq key)

# Initialize Postgres (create a DB called `skillbridge`)
alembic upgrade head               # or run app once — tables auto-create on startup

uvicorn app.main:app --reload --port 8000
```

API will be live at `http://localhost:8000`. Interactive docs at `/docs`.

### 3. Frontend

```bash
cd frontend
npm install
cp .env.example .env.local         # set NEXT_PUBLIC_API_URL=http://localhost:8000
npm run dev
```

Open `http://localhost:3000`.

---

## 🔐 Environment Variables

### Backend (`backend/.env`)

```
DATABASE_URL=postgresql+psycopg://user:pass@localhost:5432/skillbridge
JWT_SECRET=change-me-to-a-long-random-string
JWT_ALGORITHM=HS256
JWT_ACCESS_EXPIRES_MIN=60
JWT_REFRESH_EXPIRES_DAYS=14
GROQ_API_KEY=your-groq-api-key
CLOUDINARY_URL=cloudinary://key:secret@cloud-name
CORS_ORIGINS=http://localhost:3000
```

### Frontend (`frontend/.env.local`)

```
NEXT_PUBLIC_API_URL=http://localhost:8000
NEXT_PUBLIC_APP_NAME=SkillBridge
```

---

## 🧠 AI Integration

All AI calls go through `backend/app/services/ai_service.py`, which wraps the Groq OpenAI-compatible chat completions endpoint:

```
POST https://api.groq.com/openai/v1/chat/completions
```

Features:
- Retry with exponential backoff
- Structured JSON output enforcement
- Streaming for chat experiences
- Token-aware truncation
- Centralized prompt registry in `backend/app/prompts/`

---

## 🗃️ Database Schema (high level)

`users`, `student_profiles`, `resumes`, `portfolios`, `skill_analysis`, `career_roadmaps`, `micro_jobs`, `internships`, `applications`, `ai_recommendations`, `collaborations`, `chat_history`, `notifications`, `achievements`, `learning_progress`, `startup_profiles`.

See `backend/app/models/` for SQLAlchemy definitions.

---

## 📦 Deployment

### Frontend → Vercel
- Import the `frontend/` directory.
- Set `NEXT_PUBLIC_API_URL` to the deployed backend URL.

### Backend → Railway / Render
- Add PostgreSQL plugin.
- Set env vars from `.env.example`.
- Start command: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`.

---

## 📜 License

MIT © SkillBridge contributors

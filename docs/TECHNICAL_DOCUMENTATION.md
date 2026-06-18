# SkillBridge — Technical Documentation

> AI-Powered Student Skill & Micro-Job Ecosystem

---

## Table of Contents

1. [Project Overview](#1-project-overview)
2. [System Architecture](#2-system-architecture)
3. [Technology Stack](#3-technology-stack)
4. [Database Schema (ERD)](#4-database-schema-erd)
5. [Authentication Flow](#5-authentication-flow)
6. [API Reference](#6-api-reference)
7. [AI Feature Pipeline](#7-ai-feature-pipeline)
8. [Frontend Architecture](#8-frontend-architecture)
9. [User Journey Flows](#9-user-journey-flows)
10. [Deployment Architecture](#10-deployment-architecture)
11. [Environment Configuration](#11-environment-configuration)
12. [Developer Setup](#12-developer-setup)

---

## 1. Project Overview

SkillBridge is a full-stack AI-powered platform that bridges the gap between students and the professional world. It combines a skill-analysis engine, personalized career roadmaps, a micro-job marketplace, AI mentoring, portfolio building, and a gamified learning dashboard — all running on a single unified backend.

### Key User Roles

| Role | Description |
|------|-------------|
| **Student** | Primary user — analyzes skills, applies to jobs, gets AI mentoring |
| **Startup** | Posts micro-jobs and internships, matches with student talent |
| **Recruiter** | Browses student profiles and skill assessments |
| **Business** | Posts freelance gigs and projects |
| **Admin** | Platform management |

---

## 2. System Architecture

### High-Level Architecture

```mermaid
graph TB
    subgraph Client["Client Layer"]
        Browser["Browser / Mobile"]
    end

    subgraph Frontend["Frontend — Next.js 15 (Vercel)"]
        AppRouter["App Router"]
        AuthGuard["AuthGuard"]
        ZustandStore["Zustand Auth Store"]
        APIClient["API Client (lib/api.ts)"]
    end

    subgraph Backend["Backend — FastAPI (Railway / Render)"]
        Router["API Router /api/v1"]
        AuthMiddleware["JWT Auth Middleware"]
        RouteHandlers["Route Handlers (11 modules)"]
        AIService["AI Service Layer"]
        ORM["SQLAlchemy ORM"]
    end

    subgraph External["External Services"]
        GroqAPI["Groq API\n(llama-3.3-70b-versatile)"]
        Cloudinary["Cloudinary CDN\n(File Storage)"]
        PostgreSQL["PostgreSQL 16\n(Railway / Render)"]
    end

    Browser --> AppRouter
    AppRouter --> AuthGuard
    AuthGuard --> ZustandStore
    ZustandStore --> APIClient
    APIClient -->|"HTTP + JWT / Cookie"| Router
    Router --> AuthMiddleware
    AuthMiddleware --> RouteHandlers
    RouteHandlers --> AIService
    RouteHandlers --> ORM
    AIService -->|"REST (OpenAI-compat)"| GroqAPI
    RouteHandlers -->|"Upload / Fetch"| Cloudinary
    ORM -->|"psycopg3"| PostgreSQL
```

### Request Lifecycle

```mermaid
sequenceDiagram
    participant U as User Browser
    participant FE as Next.js Frontend
    participant BE as FastAPI Backend
    participant DB as PostgreSQL
    participant AI as Groq API

    U->>FE: Interaction (click / form submit)
    FE->>FE: Zustand state check (auth token)
    FE->>BE: HTTP Request (Authorization: Bearer <token> + Cookie)
    BE->>BE: JWT decode & user lookup (deps.py)
    BE->>DB: Query via SQLAlchemy ORM
    DB-->>BE: Result rows
    alt Feature requires AI
        BE->>AI: POST /chat/completions (JSON prompt)
        AI-->>BE: Structured JSON response
        BE->>BE: Parse & validate (regex + Pydantic)
        BE->>DB: Persist AI result
    end
    BE-->>FE: JSON response (Pydantic schema)
    FE-->>U: Render updated UI
```

---

## 3. Technology Stack

```mermaid
graph LR
    subgraph FrontendStack["Frontend"]
        NextJS["Next.js 15\n(App Router)"]
        TypeScript["TypeScript"]
        TailwindCSS["Tailwind CSS"]
        FramerMotion["Framer Motion"]
        ShadCN["ShadCN UI"]
        Recharts["Recharts\n(Charts)"]
        Zustand["Zustand\n(State)"]
        Zod["Zod\n(Validation)"]
    end

    subgraph BackendStack["Backend"]
        FastAPI["FastAPI\n(Python 3.11)"]
        SQLAlchemy["SQLAlchemy 2\n(ORM)"]
        Pydantic["Pydantic v2\n(Schemas)"]
        Alembic["Alembic\n(Migrations)"]
        JOSE["python-jose\n(JWT)"]
        Passlib["passlib / bcrypt\n(Passwords)"]
        Tenacity["tenacity\n(Retry)"]
        HTTPX["httpx\n(HTTP client)"]
    end

    subgraph Infra["Infrastructure"]
        PostgreSQL16["PostgreSQL 16\n+ JSONB"]
        GroqLLM["Groq LLM\nllama-3.3-70b"]
        CloudinaryCDN["Cloudinary CDN"]
        Docker["Docker Compose\n(Local Dev)"]
    end

    NextJS --- TypeScript
    NextJS --- TailwindCSS
    NextJS --- FramerMotion
    NextJS --- ShadCN
    NextJS --- Recharts
    NextJS --- Zustand
    NextJS --- Zod

    FastAPI --- SQLAlchemy
    FastAPI --- Pydantic
    FastAPI --- Alembic
    FastAPI --- JOSE
    FastAPI --- Passlib
    FastAPI --- Tenacity
    FastAPI --- HTTPX

    SQLAlchemy --- PostgreSQL16
    FastAPI --- GroqLLM
    FastAPI --- CloudinaryCDN
```

---

## 4. Database Schema (ERD)

### Core Tables

```mermaid
erDiagram
    users {
        uuid id PK
        string email UK
        string hashed_password
        string full_name
        enum role
        int xp
        int level
        int streak_days
        bool is_active
        datetime created_at
    }

    student_profiles {
        uuid id PK
        uuid user_id FK
        string headline
        string bio
        string university
        string major
        int grad_year
        string location
        json skills
        json interests
        string target_role
        string github_url
        string linkedin_url
        string website_url
        string avatar_url
    }

    startup_profiles {
        uuid id PK
        uuid user_id FK
        string company_name
        string tagline
        string industry
        enum stage
        string website
        string logo_url
        int team_size
    }

    micro_jobs {
        uuid id PK
        uuid posted_by FK
        string title
        text description
        float budget_min
        float budget_max
        string duration
        json skills_required
        bool is_remote
        enum status
        datetime deadline
        datetime created_at
    }

    internships {
        uuid id PK
        uuid posted_by FK
        string title
        string company_name
        float stipend
        int duration_months
        json perks
        bool is_remote
        enum status
        datetime created_at
    }

    applications {
        uuid id PK
        uuid applicant_id FK
        string target_type
        uuid target_id
        enum status
        text proposal_text
        string portfolio_url
        float match_score
        datetime created_at
    }

    users ||--o| student_profiles : "has"
    users ||--o| startup_profiles : "has"
    users ||--o{ micro_jobs : "posts"
    users ||--o{ internships : "posts"
    users ||--o{ applications : "submits"
```

### Skill & Career Tables

```mermaid
erDiagram
    skill_analysis {
        uuid id PK
        uuid user_id FK
        float overall_score
        float technical_score
        float soft_score
        float project_score
        float job_readiness
        json radar_data
        json strengths
        json weaknesses
        json missing_skills
        json growth_recommendations
        datetime created_at
    }

    resumes {
        uuid id PK
        uuid user_id FK
        string file_url
        text raw_text
        json parsed_data
        datetime uploaded_at
    }

    portfolios {
        uuid id PK
        uuid user_id FK
        string title
        string template
        json projects
        json case_studies
        text summary
        string public_slug UK
        bool is_published
        datetime created_at
    }

    career_roadmaps {
        uuid id PK
        uuid user_id FK
        string target_role
        int timeframe_months
        json milestones
        json recommended_skills
        json recommended_projects
        datetime created_at
    }

    roadmap_steps {
        uuid id PK
        uuid roadmap_id FK
        int order
        string title
        enum category
        string duration
        json resources
        bool is_completed
        datetime completed_at
    }

    users ||--o{ skill_analysis : "has"
    users ||--o{ resumes : "uploads"
    users ||--o{ portfolios : "creates"
    users ||--o{ career_roadmaps : "generates"
    career_roadmaps ||--o{ roadmap_steps : "contains"
```

### Social & Communication Tables

```mermaid
erDiagram
    chat_sessions {
        uuid id PK
        uuid user_id FK
        string title
        enum kind
        datetime created_at
    }

    chat_messages {
        uuid id PK
        uuid session_id FK
        enum role
        text content
        datetime created_at
    }

    collaborations {
        uuid id PK
        uuid owner_id FK
        string name
        text description
        enum kind
        json looking_for
        json tags
        datetime created_at
    }

    collaboration_members {
        uuid id PK
        uuid collaboration_id FK
        uuid user_id FK
        string role
        datetime joined_at
    }

    achievements {
        uuid id PK
        uuid user_id FK
        string code
        string title
        string icon
        int xp_reward
        datetime unlocked_at
    }

    notifications {
        uuid id PK
        uuid user_id FK
        string title
        text body
        enum kind
        bool is_read
        datetime created_at
    }

    ai_recommendations {
        uuid id PK
        uuid user_id FK
        enum kind
        float score
        json payload
        datetime created_at
    }

    learning_progress {
        uuid id PK
        uuid user_id FK
        string skill_name
        float progress_pct
        int minutes_spent
        datetime updated_at
    }

    chat_sessions ||--o{ chat_messages : "contains"
    collaborations ||--o{ collaboration_members : "has"
```

---

## 5. Authentication Flow

### Registration & Login

```mermaid
flowchart TD
    A([User]) -->|POST /api/v1/auth/signup| B{Role?}
    B -->|student| C[Create users row\n+ StudentProfile row]
    B -->|startup / recruiter / business| D[Create users row\n+ StartupProfile row]
    C --> E[Hash password\nbcrypt]
    D --> E
    E --> F[Issue JWT pair\naccess 60 min · refresh 14 days]
    F --> G[Set HTTP-only cookies\nsb_access · sb_refresh]
    G --> H[Return TokenOut JSON]
    H --> I[Frontend stores token\nin localStorage + Zustand]

    J([Returning User]) -->|POST /api/v1/auth/login| K[Lookup user by email]
    K --> L{Password\nvalid?}
    L -->|No| M[401 Unauthorized]
    L -->|Yes| F
```

### Request Authentication Middleware

```mermaid
flowchart LR
    A[Incoming Request] --> B{Token source?}
    B -->|Authorization header| C["Bearer <token>"]
    B -->|Cookie| D["sb_access cookie"]
    C --> E[Decode JWT\nHS256 verify]
    D --> E
    E --> F{Valid &\nnot expired?}
    F -->|No| G[401 Unauthorized]
    F -->|Yes| H[Load user from DB]
    H --> I{User\nactive?}
    I -->|No| J[403 Forbidden]
    I -->|Yes| K[Inject CurrentUser\ninto route handler]
```

### Token Refresh Flow

```mermaid
sequenceDiagram
    participant FE as Frontend
    participant BE as FastAPI

    FE->>BE: GET /api/v1/auth/me (expired access token)
    BE-->>FE: 401 Unauthorized
    FE->>BE: POST /api/v1/auth/refresh (refresh token via cookie)
    BE->>BE: Validate refresh token
    BE-->>FE: New access_token + refresh_token
    FE->>FE: Update localStorage + Zustand
    FE->>BE: Retry original request
    BE-->>FE: 200 OK
```

### Password Reset Flow

```mermaid
flowchart TD
    A([User]) -->|POST /forgot-password\nemail| B[Lookup user by email]
    B --> C[Generate reset_token\nexpires 30 min]
    C --> D[Store token in DB\nor in-memory]
    D --> E[Return token in response\ndev mode]
    E --> F([User receives token])
    F -->|POST /reset-password\ntoken + new_password| G{Token valid\n& not expired?}
    G -->|No| H[400 Bad Request]
    G -->|Yes| I[Hash new password]
    I --> J[Update users table]
    J --> K[200 OK]
```

---

## 6. API Reference

### Route Map

```mermaid
graph LR
    API["/api/v1"] --> Auth["/auth\n7 endpoints"]
    API --> Users["/users\n4 endpoints"]
    API --> Skills["/skills\n3 endpoints"]
    API --> Roadmap["/roadmap\n5 endpoints"]
    API --> Jobs["/jobs\n9 endpoints"]
    API --> Portfolio["/portfolio\n4 endpoints"]
    API --> Collab["/collaborations\n3 endpoints"]
    API --> Chat["/chat\n5 endpoints"]
    API --> AIRoutes["/ai\n6 endpoints"]
    API --> Dashboard["/dashboard\n1 endpoint"]

    Auth --> A1["POST /signup"]
    Auth --> A2["POST /login"]
    Auth --> A3["POST /logout"]
    Auth --> A4["POST /refresh"]
    Auth --> A5["POST /forgot-password"]
    Auth --> A6["POST /reset-password"]
    Auth --> A7["GET /me"]

    Jobs --> J1["GET / — list jobs"]
    Jobs --> J2["POST / — create job"]
    Jobs --> J3["GET /{id}"]
    Jobs --> J4["GET /internships/list"]
    Jobs --> J5["POST /internships"]
    Jobs --> J6["GET /internships/{id}"]
    Jobs --> J7["POST /{id}/match — AI match"]
    Jobs --> J8["POST /apply"]
    Jobs --> J9["GET /applications"]
```

### AI-Powered Endpoints

```mermaid
graph TD
    AIEndpoints["/api/v1/ai"] --> Q["POST /interview/question\nGenerate interview question"]
    AIEndpoints --> F["POST /interview/feedback\nScore interview answer"]
    AIEndpoints --> S["POST /startup-idea\nGenerate 3 startup ideas"]
    AIEndpoints --> H["POST /hackathon-match\nSuggest ideal teammate"]
    AIEndpoints --> C["POST /coding-challenge\nGenerate coding challenge"]
    AIEndpoints --> P["POST /proposal\nGenerate freelance proposal"]

    SkillsAI["/api/v1/skills"] --> SA["POST /analyze\nFull skill analysis"]

    RoadmapAI["/api/v1/roadmap"] --> RA["POST /\nGenerate career roadmap"]

    JobsAI["/api/v1/jobs"] --> JM["POST /{id}/match\nAI compatibility score"]

    PortfolioAI["/api/v1/portfolio"] --> PA["POST /\nAI case study generation"]

    ChatAI["/api/v1/chat"] --> CM["POST /sessions/{id}/messages\nAI chat response"]
    ChatAI --> CS["POST /sessions/{id}/stream\nStreaming AI response"]
```

---

## 7. AI Feature Pipeline

### AI Service Architecture

```mermaid
flowchart TD
    Route["Route Handler\n(FastAPI)"] --> Service["AIService\n(app/services/ai_service.py)"]
    Service --> Prompt["Load Prompt Template\n(app/prompts/*.py)"]
    Prompt --> Build["Build Messages Array\n[system, user]"]
    Build --> Truncate["Token-aware Truncation\n(24K char limit)"]
    Truncate --> Call["POST to Groq API\n(OpenAI-compatible)"]
    Call --> Retry{Success?}
    Retry -->|No — retryable| Wait["Exponential Backoff\n(tenacity)"]
    Wait --> Call
    Retry -->|No — fatal| Error["AIServiceError\n502 response"]
    Retry -->|Yes| Extract["Extract JSON\nfrom markdown fences"]
    Extract --> Validate["Pydantic Validation\n(schema check)"]
    Validate --> Persist["Persist to DB\n(SQLAlchemy)"]
    Persist --> Return["Return Pydantic Schema\nto Frontend"]
```

### Skill Analysis Pipeline

```mermaid
flowchart LR
    Input["Student Input\nresume_text\ngithub_url\nportfolio_url\nlinkedin_summary\ntarget_role\nprojects"] --> Prompt["skill_analysis prompt\n(app/prompts/skill_analysis.py)"]
    Prompt --> LLM["Groq LLM\nllama-3.3-70b-versatile"]
    LLM --> JSON["Structured JSON Output"]
    JSON --> Schema["SkillAnalysisOut\n- overall_score\n- technical_score\n- soft_score\n- project_score\n- job_readiness\n- radar_data\n- strengths[]\n- weaknesses[]\n- missing_skills[]\n- growth_recommendations[]"]
    Schema --> DB["Saved to\nskill_analysis table"]
    Schema --> Chart["Radar Chart\n(Recharts — Frontend)"]
```

### Career Roadmap Generation

```mermaid
flowchart LR
    Input2["Student Input\ntarget_role\ntimeframe_months\ncurrent_skills[]\ninterests[]"] --> Prompt2["roadmap prompt\n(app/prompts/roadmap.py)"]
    Prompt2 --> LLM2["Groq LLM"]
    LLM2 --> RoadmapJSON["Roadmap JSON\n8-14 steps"]
    RoadmapJSON --> RoadmapRow["career_roadmaps row"]
    RoadmapJSON --> StepRows["roadmap_steps rows\n(one per milestone)"]
    StepRows --> Timeline["RoadmapTimeline\nComponent (Frontend)"]
```

### Chat AI Flow

```mermaid
flowchart TD
    User["User message"] --> Session{Session kind?}
    Session -->|study| StudyPrompt["Study Assistant\nsystem prompt"]
    Session -->|mentor| MentorPrompt["Career Mentor\nsystem prompt"]
    Session -->|interview| InterviewPrompt["Interview Coach\nsystem prompt"]
    Session -->|proposal| ProposalPrompt["Proposal Writer\nsystem prompt"]
    StudyPrompt --> History["Load chat history\nfrom chat_messages"]
    MentorPrompt --> History
    InterviewPrompt --> History
    ProposalPrompt --> History
    History --> Compose["Compose full\nmessages array"]
    Compose --> Streaming{Streaming?}
    Streaming -->|Yes POST /stream| SSE["Server-Sent Events\nstreamed chunks"]
    Streaming -->|No POST /messages| Full["Full JSON response"]
    SSE --> FE["ChatInterface\ncomponent"]
    Full --> FE
    FE --> Save["Save assistant message\nto chat_messages"]
```

---

## 8. Frontend Architecture

### Next.js App Router Structure

```mermaid
graph TD
    Root["app/"] --> Marketing["(marketing)/\nPublic landing pages"]
    Root --> Auth["(auth)/\nLogin · Signup\nForgot · Reset"]
    Root --> Dashboard["(dashboard)/\nProtected routes"]
    Root --> Public["p/[slug]/\nPublic portfolio viewer"]

    Dashboard --> DashHome["/dashboard\nOverview & stats"]
    Dashboard --> SkillAnalyzer["/skill-analyzer\nRadar charts · Scores"]
    Dashboard --> CareerRoadmap["/career-roadmap\nMilestone timeline"]
    Dashboard --> MicroJobs["/micro-jobs\nJob cards · Apply"]
    Dashboard --> Internships["/internships\nInternship board"]
    Dashboard --> Portfolio["/portfolio\nBuilder · Publish"]
    Dashboard --> StudyAssistant["/study-assistant\nAI chat interface"]
    Dashboard --> Collaboration["/collaboration\nTeam rooms"]
    Dashboard --> Settings["/settings\nProfile edit"]
    Dashboard --> Analytics["/analytics\nProgress dashboard"]
```

### Component Hierarchy

```mermaid
graph TD
    Layout["RootLayout\n(app/layout.tsx)"] --> AuthGuard["AuthGuard"]
    AuthGuard --> DashboardLayout["DashboardLayout"]
    DashboardLayout --> Sidebar["Sidebar\n(navigation)"]
    DashboardLayout --> Topbar["Topbar\n(user menu · notifications)"]
    DashboardLayout --> PageContent["Page Content"]

    PageContent --> SkillCharts["SkillChart\nRadarChart\n(Recharts)"]
    PageContent --> JobComponents["JobCard\nApplicationCard\nInternshipCard"]
    PageContent --> ChatUI["ChatInterface\nMessageBubble\nStreamingIndicator"]
    PageContent --> PortfolioComponents["PortfolioBuilder\nProjectCard\nCaseStudyCard"]
    PageContent --> RoadmapComponents["RoadmapTimeline\nMilestoneCard\nStepToggle"]
    PageContent --> CollabComponents["CollabCard\nTeamMemberBadge"]
    PageContent --> GamificationUI["XPBar\nAchievementBadge\nLeaderboard"]
```

### State Management

```mermaid
flowchart LR
    ZustandStore["Zustand Auth Store\n(lib/auth-store.ts)"] --> User["user: User | null"]
    ZustandStore --> Token["token: string | null"]
    ZustandStore --> Loading["isLoading: boolean"]
    ZustandStore --> Error["error: string | null"]

    ZustandStore --> Login["login(email, password)"]
    ZustandStore --> Signup["signup(data)"]
    ZustandStore --> Logout["logout()"]
    ZustandStore --> Bootstrap["bootstrap()\ncall /auth/me on load"]

    Bootstrap --> APIClient["lib/api.ts\nfetch wrapper"]
    Login --> APIClient
    Signup --> APIClient
    APIClient --> BackendAPI["FastAPI Backend"]
```

---

## 9. User Journey Flows

### Student Onboarding & Skill Analysis

```mermaid
journey
    title Student First-Time Experience
    section Register
      Visit landing page: 5: Student
      Click Sign Up: 5: Student
      Fill registration form: 4: Student
      Account created: 5: Student, System
    section Profile Setup
      Complete student profile: 4: Student
      Add skills & interests: 4: Student
      Set target role: 5: Student
    section Skill Analysis
      Navigate to Skill Analyzer: 5: Student
      Paste resume text: 3: Student
      Add GitHub URL: 4: Student
      Submit for analysis: 5: Student
      View radar chart & scores: 5: Student, AI
      Read growth recommendations: 5: Student, AI
    section Career Roadmap
      Go to Career Roadmap: 5: Student
      Select target role: 5: Student
      Set timeframe: 4: Student
      Generate roadmap: 5: Student, AI
      View milestone timeline: 5: Student
      Mark steps complete: 4: Student
```

### Job Application Flow

```mermaid
flowchart TD
    A([Student]) --> B[Browse /micro-jobs]
    B --> C[Filter by skill / remote]
    C --> D[View JobCard]
    D --> E[Click 'AI Match Score']
    E --> F{Match score\n≥ threshold?}
    F -->|Yes| G[Click 'Apply']
    F -->|No| H[Explore other jobs]
    G --> I[Write proposal or\nuse AI proposal generator]
    I --> J[Add portfolio URL]
    J --> K[POST /jobs/apply]
    K --> L[Application saved\nwith match_score]
    L --> M[Notification sent]
    M --> N([Startup receives\napplication])
```

### Portfolio Build & Publish

```mermaid
flowchart TD
    A([Student]) --> B[Go to /portfolio]
    B --> C[Click 'New Portfolio']
    C --> D[Enter title & summary]
    D --> E[Add projects\nname · description · tech stack · links]
    E --> F[POST /portfolio/]
    F --> G{AI generates\ncase studies}
    G --> H[Review AI-written\ncase studies]
    H --> I[Edit if needed]
    I --> J[POST /portfolio/id/publish]
    J --> K[Public slug generated\ne.g. /p/john-doe-xyz]
    K --> L[Share public URL]
    L --> M([Recruiters view\npublic portfolio])
```

---

## 10. Deployment Architecture

### Production Setup

```mermaid
graph TB
    subgraph Internet["Internet"]
        Users["Users (Browser / Mobile)"]
    end

    subgraph VercelEdge["Vercel Edge Network (CDN)"]
        NextJSApp["Next.js 15 App\n(SSR + Static)"]
    end

    subgraph RailwayRender["Railway / Render (Container)"]
        FastAPIApp["FastAPI App\n(uvicorn + gunicorn)"]
        PostgreSQLDB["PostgreSQL 16\n(managed instance)"]
    end

    subgraph ExternalAPIs["External Services"]
        GroqCloud["Groq Cloud\nllama-3.3-70b-versatile"]
        CloudinaryCDN["Cloudinary CDN\n(file uploads)"]
    end

    Users -->|"HTTPS"| NextJSApp
    NextJSApp -->|"HTTPS API calls\n(NEXT_PUBLIC_API_URL)"| FastAPIApp
    FastAPIApp -->|"TCP + SSL\n(DATABASE_URL)"| PostgreSQLDB
    FastAPIApp -->|"HTTPS REST"| GroqCloud
    FastAPIApp -->|"HTTPS REST"| CloudinaryCDN
```

### Docker Local Development

```mermaid
graph LR
    subgraph DockerCompose["docker-compose.yml"]
        PG["postgres:16\nport 5432\n(health check)"]
        BE["backend\nport 8000\ndepends_on: postgres"]
        FE["frontend\nport 3000\ndepends_on: backend"]
    end

    Dev["Developer\nbrowser"] -->|"http://localhost:3000"| FE
    Dev -->|"http://localhost:8000/docs"| BE
    FE -->|"internal network"| BE
    BE -->|"internal network"| PG
```

### CI/CD Pipeline

```mermaid
flowchart LR
    Push["git push\n(main branch)"] --> Vercel["Vercel\nauto-deploy frontend"]
    Push --> Railway["Railway\nauto-deploy backend"]
    Railway --> Migrate["alembic upgrade head\n(migration on startup)"]
    Migrate --> Health["Health check\nGET /health"]
    Health -->|OK| Live["Live Traffic"]
    Health -->|Fail| Rollback["Rollback to\nprevious deployment"]
```

---

## 11. Environment Configuration

### Backend (`backend/.env`)

```env
# Database
DATABASE_URL=postgresql+psycopg://user:password@host:5432/skillbridge

# JWT
JWT_SECRET=<256-bit-random-string>
JWT_ALGORITHM=HS256
JWT_ACCESS_EXPIRES_MIN=60
JWT_REFRESH_EXPIRES_DAYS=14

# AI
GROQ_API_KEY=gsk_...
GROQ_MODEL=llama-3.3-70b-versatile
GROQ_BASE_URL=https://api.groq.com/openai/v1

# Storage
CLOUDINARY_URL=cloudinary://api_key:api_secret@cloud_name

# CORS
CORS_ORIGINS=http://localhost:3000,https://your-production-domain.vercel.app
```

### Frontend (`frontend/.env.local`)

```env
NEXT_PUBLIC_API_URL=http://localhost:8000
NEXT_PUBLIC_APP_NAME=SkillBridge
```

---

## 12. Developer Setup

### Prerequisites

- Python 3.11+
- Node.js 20+
- PostgreSQL 16 (or Docker)
- Groq API key (free tier available)

### Backend Setup

```bash
cd backend
python -m venv .venv
source .venv/bin/activate          # Windows: .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env               # fill in values
alembic upgrade head               # create all tables
uvicorn app.main:app --reload --port 8000
```

Interactive API docs: `http://localhost:8000/docs`

### Frontend Setup

```bash
cd frontend
npm install
cp .env.example .env.local         # set NEXT_PUBLIC_API_URL
npm run dev
```

App available at: `http://localhost:3000`

### Docker (Full Stack)

```bash
# Clone and configure env files first, then:
docker-compose up --build
```

Services started:
- PostgreSQL: `localhost:5432`
- FastAPI: `localhost:8000`
- Next.js: `localhost:3000`

### Database Migrations

```bash
cd backend

# Create a new migration after model changes
alembic revision --autogenerate -m "add_new_column"

# Apply all pending migrations
alembic upgrade head

# Roll back one migration
alembic downgrade -1
```

---

## Appendix — Gamification System

```mermaid
flowchart TD
    Action["User completes action\n(apply, skill analysis,\nroadmap step, chat)"] --> XP["XP awarded\n(stored on users.xp)"]
    XP --> Level{Level up?}
    Level -->|"xp >= threshold"| LevelUp["Increment users.level"]
    LevelUp --> Notification["Push notification\n'Level Up!'"]
    Action --> AchievementCheck{Achievement\ntriggered?}
    AchievementCheck -->|Yes| Badge["Create achievement row\n(code, title, icon, xp_reward)"]
    Badge --> XP
    Badge --> Notification2["Push notification\n'Achievement unlocked!'"]
    Users["users table"] --> Leaderboard["Leaderboard query\nORDER BY xp DESC"]
```

---

*Documentation generated for SkillBridge v1.0 — Last updated: June 2026*

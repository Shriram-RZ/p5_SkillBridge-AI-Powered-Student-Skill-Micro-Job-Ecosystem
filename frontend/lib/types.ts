export type UserRole = "student" | "startup" | "recruiter" | "business" | "admin";

export interface User {
  id: string;
  email: string;
  full_name: string;
  role: UserRole;
  avatar_url?: string | null;
  is_active: boolean;
  is_verified: boolean;
  xp: number;
  streak_days: number;
  level: number;
  created_at: string;
}

export interface AuthTokens {
  access_token: string;
  refresh_token: string;
  token_type: string;
}

export interface AuthResponse {
  user: User;
  tokens: AuthTokens;
}

export interface SkillAnalysis {
  id: string;
  user_id: string;
  overall_score: number;
  technical_score: number;
  soft_score: number;
  project_score: number;
  job_readiness: number;
  radar: Record<string, number> | null;
  strengths: string[];
  weaknesses: string[];
  missing_skills: string[];
  growth_recommendations: Array<{
    title: string;
    why: string;
    action: string;
    duration_weeks?: number;
  }>;
  summary: string | null;
  created_at: string;
}

export interface RoadmapStep {
  id: string;
  order_index: number;
  title: string;
  description: string | null;
  category: string | null;
  duration_weeks: number | null;
  resources: Array<{ label: string; url?: string }>;
  completed: boolean;
}

export interface CareerRoadmap {
  id: string;
  user_id: string;
  target_role: string;
  timeframe_months: number;
  summary: string | null;
  milestones: Array<{ month: number; title: string; outcome: string }>;
  recommended_skills: Array<{ skill: string; priority: string; why: string }>;
  recommended_projects: Array<{ title: string; stack: string[]; difficulty: string; outcome: string }>;
  steps: RoadmapStep[];
  created_at: string;
}

export interface MicroJob {
  id: string;
  posted_by: string;
  title: string;
  description: string;
  job_type: string;
  status: string;
  compensation_type: string;
  budget_min: number | null;
  budget_max: number | null;
  currency: string;
  duration_weeks: number | null;
  skills_required: string[];
  location: string | null;
  remote: boolean;
  company_name: string | null;
  tags: string[];
  deadline: string | null;
  created_at: string;
}

export interface JobMatch {
  job: MicroJob;
  score: number;
  reasons: string[];
}

export interface DashboardOverview {
  user: { id: string; full_name: string; xp: number; level: number; streak_days: number };
  skill: {
    overall_score: number;
    job_readiness: number;
    radar: Record<string, number> | null;
  };
  applications_sent: number;
  achievements: Array<{ code: string; title: string; icon?: string; unlocked_at: string }>;
  learning_progress: Array<{ skill: string; progress: number; minutes_spent: number }>;
  notifications: Array<{ id: string; title: string; body?: string; kind: string; created_at: string }>;
}

export interface ChatSession {
  id: string;
  user_id: string;
  title: string;
  kind: string;
  created_at: string;
  messages: ChatMessage[];
}

export interface ChatMessage {
  id: string;
  session_id: string;
  role: "user" | "assistant" | "system";
  content: string;
  created_at: string;
}

export interface Portfolio {
  id: string;
  user_id: string;
  title: string;
  summary: string | null;
  template: string;
  projects: Array<Record<string, unknown>>;
  case_studies: Array<Record<string, unknown>>;
  public_slug: string | null;
  is_published: boolean;
  created_at: string;
}

export interface Collaboration {
  id: string;
  owner_id: string;
  name: string;
  description: string | null;
  kind: string;
  looking_for: string[];
  tags: string[];
  member_count: number;
}

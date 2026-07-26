export type UserPlan = "FREE" | "DEMO" | "PREMIUM";
export type SessionStatus = "ACTIVE" | "COMPLETED" | "EXPIRED";
export type QuestionType = "TECHNICAL" | "BEHAVIORAL" | "SYSTEM_DESIGN";

export interface CreateInterviewSessionInput {
  role: string;
  jobDescription: string;
}

export interface InterviewQuestion {
  id: string;
  text: string;
  type: QuestionType;
  createdAt: string;
}

export interface InterviewSessionSummary {
  id: string;
  role: string;
  status: SessionStatus;
  score: number | null;
  createdAt: string;
  completedAt: string | null;
  latestQuestion: InterviewQuestion | null;
}

export interface InterviewSessionDetail extends InterviewSessionSummary {
  jobDescription: string;
  feedbacks: InterviewFeedback[];
}

export interface CreateInterviewSessionResponse {
  session: InterviewSessionSummary;
}

export interface GenerateQuestionResponse {
  question: InterviewQuestion;
}

export interface FeedbackStreamInput {
  sessionId: string;
  questionId: string;
  role: string;
  jobDescription: string;
  question: string;
  answer: string;
}

export interface CreditsStatus {
  plan: UserPlan;
  limit: number | null;
  used: number;
  remaining: number | null;
  resetAt: string | null;
}

export interface InterviewSessionFormState {
  role: string;
  jobDescription: string;
}

export interface InterviewSessionRouteResponse {
  sessions: InterviewSessionSummary[];
}

export interface InterviewSessionDetailRouteResponse {
  session: InterviewSessionDetail;
}

export interface InterviewFeedback {
  score: number;
  strengths: string[];
  improvements: string[];
  modelAnswer: string;
  nextStep: string;
}
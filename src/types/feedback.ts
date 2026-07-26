export interface InterviewFeedback {
  score: number;
  strengths: string[];
  improvements: string[];
  modelAnswer: string;
  nextStep: string;
}

export interface InterviewFeedbackStreamState {
  text: string;
  parsedFeedback: InterviewFeedback | null;
  status: "idle" | "streaming" | "success" | "error";
  error: string | null;
}
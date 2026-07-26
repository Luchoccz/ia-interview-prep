import { generateText } from "ai";
import { openai } from "@ai-sdk/openai";
import { buildQuestionSystemPrompt, buildQuestionUserPrompt } from "@/services/ai/interview-prompts";

export async function generateInterviewQuestion(params: {
  role: string;
  jobDescription: string;
}): Promise<string> {
  const result = await generateText({
    model: openai("gpt-4o-mini"),
    system: buildQuestionSystemPrompt(),
    prompt: buildQuestionUserPrompt(params.role, params.jobDescription),
    temperature: 0.3,
  });

  return result.text.trim();
}
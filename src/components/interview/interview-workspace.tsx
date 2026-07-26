"use client";

import { useState } from "react";
import { BrainCircuit, Loader2, Send, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  completeSession,
  createDemoSession,
  generateDemoFeedback,
  generateDemoQuestion,
  saveQuestionInSession,
  streamText,
} from "@/lib/demo-interview";
import type { InterviewFeedback, InterviewSessionFormState, InterviewSessionSummary } from "@/types/interview";

const initialForm: InterviewSessionFormState = {
  role: "Senior Frontend Developer",
  jobDescription:
    "Buscamos una persona con experiencia en Next.js, React, TypeScript, accesibilidad, performance y arquitectura frontend.",
};

export function InterviewWorkspace() {
  const [formState, setFormState] = useState<InterviewSessionFormState>(initialForm);
  const [session, setSession] = useState<InterviewSessionSummary | null>(null);
  const [questionText, setQuestionText] = useState("");
  const [questionId, setQuestionId] = useState("");
  const [answer, setAnswer] = useState("");
  const [feedback, setFeedback] = useState<InterviewFeedback | null>(null);
  const [isGeneratingQuestion, setIsGeneratingQuestion] = useState(false);
  const [feedbackStatus, setFeedbackStatus] = useState<"idle" | "streaming" | "success" | "error">("idle");
  const [feedbackText, setFeedbackText] = useState("");

  async function handleCreateSession() {
    setIsGeneratingQuestion(true);
    setFeedback(null);
    setAnswer("");
    setQuestionText("");
    setQuestionId("");
    setFeedbackText("");
    setFeedbackStatus("idle");

    const createdSession = createDemoSession(formState.role);
    setSession(createdSession);

    const generatedQuestion = generateDemoQuestion(formState.role, formState.jobDescription);
    saveQuestionInSession(createdSession.id, generatedQuestion);
    setQuestionText(generatedQuestion.text);
    setQuestionId(generatedQuestion.id);
    setIsGeneratingQuestion(false);
  }

  async function handleSubmitAnswer() {
    if (!session || !questionText || !questionId) {
      return;
    }

    const parsedFeedback = generateDemoFeedback(answer);
    const serializedFeedback = JSON.stringify(parsedFeedback, null, 2);

    setFeedbackStatus("streaming");
    setFeedbackText("");
    await streamText(serializedFeedback, (chunk) => {
      setFeedbackText((current) => current + chunk);
    });

    setFeedbackStatus("success");
    try {
      setFeedback(JSON.parse(serializedFeedback) as InterviewFeedback);
    } catch {
      setFeedback(parsedFeedback);
    }

    completeSession(session.id, parsedFeedback.score);
    setSession((current) =>
      current
        ? {
            ...current,
            status: "COMPLETED",
            score: parsedFeedback.score,
            completedAt: new Date().toISOString(),
          }
        : current,
    );
  }

  const isBusy = isGeneratingQuestion || feedbackStatus === "streaming";

  return (
    <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
      <Card className="shadow-soft">
        <CardHeader>
          <Badge variant="secondary" className="w-fit">
            Experiencia de entrevista
          </Badge>
          <CardTitle className="text-3xl">Entrevista asistida por IA</CardTitle>
          <CardDescription>
            Genera una pregunta personalizada, responde y recibe feedback en streaming.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700">Rol objetivo</label>
              <Input
                value={formState.role}
                onChange={(event) => setFormState((current) => ({ ...current, role: event.target.value }))}
                placeholder="Senior Frontend Developer"
              />
            </div>
            <div className="space-y-2 md:col-span-2">
              <label className="text-sm font-medium text-slate-700">Descripcion de la vacante</label>
              <Textarea
                value={formState.jobDescription}
                onChange={(event) => setFormState((current) => ({ ...current, jobDescription: event.target.value }))}
                placeholder="Pega aqui la vacante"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <Button onClick={handleCreateSession} disabled={isBusy}>
              {isGeneratingQuestion ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
              Generar pregunta
            </Button>
            <Badge variant="outline" className="gap-2 px-3 py-2 text-sm">
              <BrainCircuit className="h-4 w-4" />
              {session ? "Sesion activa" : "Sin sesion activa"}
            </Badge>
          </div>

          <div className="space-y-2 rounded-2xl border bg-slate-50 p-4">
            <p className="text-sm font-medium text-slate-700">Pregunta generada</p>
            {isGeneratingQuestion ? (
              <Skeleton className="h-24 w-full" />
            ) : (
              <p className="text-sm leading-7 text-slate-700">
                {questionText || "La pregunta aparecerá aqui despues de crear la sesion."}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700">Tu respuesta</label>
            <Textarea
              value={answer}
              onChange={(event) => setAnswer(event.target.value)}
              placeholder="Escribe tu respuesta aqui"
              disabled={!session || feedbackStatus === "streaming"}
            />
          </div>

          <Button onClick={handleSubmitAnswer} disabled={!session || !questionText || !answer || isBusy}>
            {feedbackStatus === "streaming" ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Send className="h-4 w-4" />
            )}
            Enviar respuesta
          </Button>
        </CardContent>
      </Card>

      <Card className="shadow-soft">
        <CardHeader>
          <CardTitle>Feedback en tiempo real</CardTitle>
          <CardDescription>El texto se actualiza mientras el modelo responde.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="rounded-2xl border bg-slate-950 p-4 text-sm text-slate-50">
            <p className="mb-3 text-xs uppercase tracking-[0.2em] text-slate-300">
              Estado: {feedbackStatus}
            </p>
            <pre className="whitespace-pre-wrap leading-7 text-slate-100">
              {feedbackText || "Aun no se ha generado feedback."}
            </pre>
          </div>

          {feedback ? (
            <div className="space-y-3 rounded-2xl border bg-white p-4">
              <p className="font-semibold text-slate-950">Puntaje: {feedback.score}/10</p>
              <SectionList title="Fortalezas" items={feedback.strengths} />
              <SectionList title="Areas de mejora" items={feedback.improvements} />
              <div>
                <p className="text-sm font-medium text-slate-700">Respuesta modelo</p>
                <p className="mt-1 text-sm leading-6 text-slate-600">{feedback.modelAnswer}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-slate-700">Siguiente paso</p>
                <p className="mt-1 text-sm leading-6 text-slate-600">{feedback.nextStep}</p>
              </div>
            </div>
          ) : null}
        </CardContent>
      </Card>
    </div>
  );
}

function SectionList({ title, items }: Readonly<{ title: string; items: string[] }>) {
  return (
    <div>
      <p className="text-sm font-medium text-slate-700">{title}</p>
      <ul className="mt-2 space-y-2 text-sm text-slate-600">
        {items.map((item) => (
          <li key={item} className="rounded-lg bg-slate-50 px-3 py-2">
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}
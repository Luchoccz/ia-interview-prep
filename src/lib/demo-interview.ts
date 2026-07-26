import type { InterviewFeedback } from "@/types/feedback";
import type { InterviewQuestion, InterviewSessionSummary, SessionStatus } from "@/types/interview";

const DEMO_STORAGE_KEY = "ai-interview-prep-demo-sessions";

function createId(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

export function loadDemoSessions(): InterviewSessionSummary[] {
  if (typeof window === "undefined") {
    return [];
  }

  const raw = window.localStorage.getItem(DEMO_STORAGE_KEY);
  if (!raw) {
    return [];
  }

  try {
    const parsed = JSON.parse(raw) as InterviewSessionSummary[];
    if (!Array.isArray(parsed)) {
      return [];
    }

    return parsed;
  } catch {
    return [];
  }
}

function saveDemoSessions(sessions: InterviewSessionSummary[]) {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(sessions));
}

export function createDemoSession(role: string): InterviewSessionSummary {
  const session: InterviewSessionSummary = {
    id: createId("ses"),
    role,
    status: "ACTIVE",
    score: null,
    createdAt: new Date().toISOString(),
    completedAt: null,
    latestQuestion: null,
  };

  const currentSessions = loadDemoSessions();
  saveDemoSessions([session, ...currentSessions]);
  return session;
}

export function saveQuestionInSession(sessionId: string, question: InterviewQuestion) {
  const updated = loadDemoSessions().map((session) => {
    if (session.id !== sessionId) {
      return session;
    }

    return {
      ...session,
      latestQuestion: question,
    };
  });

  saveDemoSessions(updated);
}

export function completeSession(sessionId: string, score: number, status: SessionStatus = "COMPLETED") {
  const updated = loadDemoSessions().map((session) => {
    if (session.id !== sessionId) {
      return session;
    }

    return {
      ...session,
      score,
      status,
      completedAt: new Date().toISOString(),
    };
  });

  saveDemoSessions(updated);
}

export function generateDemoQuestion(role: string, jobDescription: string): InterviewQuestion {
  const normalizedRole = role.trim() || "Frontend Developer";
  const keyword = jobDescription
    .split(/\s+/)
    .find((word) => word.length >= 8)
    ?.replace(/[^a-zA-Z0-9]/g, "")
    .toLowerCase();

  const focus = keyword ? `enfocada en ${keyword}` : "enfocada en arquitectura frontend";

  return {
    id: createId("q"),
    text: `Para el rol de ${normalizedRole}, describe una decision tecnica compleja que tomaste recientemente y como mediste su impacto en performance, accesibilidad y mantenibilidad. Incluye una mejora ${focus}.`,
    type: "TECHNICAL",
    createdAt: new Date().toISOString(),
  };
}

export function generateDemoFeedback(answer: string): InterviewFeedback {
  const wordCount = answer.trim().split(/\s+/).filter(Boolean).length;
  const score = Math.min(10, Math.max(5, Math.round(wordCount / 18) + 5));

  return {
    score,
    strengths: [
      "Contextualizas bien el problema antes de proponer la solucion.",
      "Muestras criterio tecnico con foco en impacto de negocio.",
      "Estructuras la respuesta en pasos que facilitan el seguimiento.",
    ],
    improvements: [
      "Incluye una metrica concreta de antes vs. despues para reforzar credibilidad.",
      "Agrega trade-offs explicitos para demostrar pensamiento critico.",
      "Cierra con una leccion aprendida transferible a otros proyectos.",
    ],
    modelAnswer:
      "En mi ultimo proyecto rediseñe la carga inicial dividiendo bundles por ruta, optimice rendering con memoizacion selectiva y estableci auditorias de Lighthouse en CI para evitar regresiones.",
    nextStep: "Practica respuestas STAR de 90 segundos con una metrica por historia (latencia, conversion o errores).",
  };
}

export async function streamText(text: string, onChunk: (chunk: string) => void): Promise<void> {
  const chunkSize = 20;

  for (let index = 0; index < text.length; index += chunkSize) {
    const chunk = text.slice(index, index + chunkSize);
    onChunk(chunk);
    await new Promise((resolve) => setTimeout(resolve, 35));
  }
}

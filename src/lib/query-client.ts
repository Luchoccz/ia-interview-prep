import { QueryClient } from "@tanstack/react-query";

export const interviewKeys = {
  all: ["interviews"] as const,
  sessions: () => [...interviewKeys.all, "sessions"] as const,
  session: (sessionId: string) => [...interviewKeys.all, "session", sessionId] as const,
  credits: () => ["credits"] as const,
};

export function createAppQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 30_000,
        refetchOnWindowFocus: false,
        retry: 1,
      },
      mutations: {
        retry: 0,
      },
    },
  });
}
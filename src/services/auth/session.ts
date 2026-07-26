import type { UserPlan } from "@/types/interview";

export interface RequestUserContext {
  authProviderId: string;
  email: string;
  isDemo: boolean;
  plan: UserPlan;
}

export function getRequestUserContext(): RequestUserContext {
  return {
    authProviderId: "demo-user",
    email: "demo@local",
    isDemo: true,
    plan: "DEMO",
  };
}
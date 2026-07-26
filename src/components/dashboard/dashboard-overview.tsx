"use client";

import { useEffect, useMemo, useState } from "react";
import { LineChart, BadgeInfo, CreditCard } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { loadDemoSessions } from "@/lib/demo-interview";
import type { InterviewSessionSummary } from "@/types/interview";

export function DashboardOverview() {
  const [sessions, setSessions] = useState<InterviewSessionSummary[]>([]);

  useEffect(() => {
    setSessions(loadDemoSessions());
  }, []);

  const usedCredits = sessions.length;
  const availableCredits = 20;
  const remainingCredits = Math.max(availableCredits - usedCredits, 0);

  const averageScore = useMemo(() => {
    const scores = sessions.flatMap((session) => (session.score ? [session.score] : []));
    if (scores.length === 0) {
      return null;
    }

    return Math.round(scores.reduce((total, score) => total + score, 0) / scores.length);
  }, [sessions]);

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Badge variant="secondary" className="w-fit">
          Dashboard
        </Badge>
        <h1 className="text-3xl font-semibold tracking-tight text-slate-950">Seguimiento de progreso</h1>
        <p className="text-slate-600">Historial de entrevistas, credenciales y metricas acumuladas.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <StatCard
          icon={LineChart}
          title="Puntaje promedio"
          value={averageScore ? `${averageScore}/10` : "Sin datos"}
          description="Basado en entrevistas completadas"
        />
        <StatCard
          icon={CreditCard}
          title="Creditos"
          value={`${remainingCredits} restantes`}
          description={`Demo local: ${usedCredits}/${availableCredits} usados`}
        />
        <StatCard
          icon={BadgeInfo}
          title="Sesiones"
          value={sessions.length}
          description="Entrevistas guardadas en localStorage"
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Entrevistas recientes</CardTitle>
          <CardDescription>Ultimas sesiones guardadas localmente en tu navegador.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {sessions.length ? (
            sessions.map((session) => (
              <div key={session.id} className="flex items-center justify-between rounded-xl border bg-white px-4 py-3">
                <div>
                  <p className="font-medium text-slate-950">{session.role}</p>
                  <p className="text-sm text-slate-600">{new Date(session.createdAt).toLocaleString()}</p>
                </div>
                <div className="text-right text-sm text-slate-600">
                  <p>{session.score ? `${session.score}/10` : "Pendiente"}</p>
                  <p>{session.status}</p>
                </div>
              </div>
            ))
          ) : (
            <p className="text-sm text-slate-600">Aun no hay entrevistas registradas.</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function StatCard({
  icon: Icon,
  title,
  value,
  description,
}: Readonly<{
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  value: string | number;
  description: string;
}>) {
  return (
    <Card>
      <CardContent className="p-6">
        <Icon className="mb-3 h-5 w-5 text-teal-700" />
        <p className="text-sm text-slate-600">{title}</p>
        <p className="mt-1 text-2xl font-semibold text-slate-950">{value}</p>
        <p className="mt-2 text-sm text-slate-600">{description}</p>
      </CardContent>
    </Card>
  );
}
import Link from "next/link";
import { ArrowRight, Brain, LineChart, Sparkles } from "lucide-react";

export default function HomePage() {
  return (
    <section className="page-shell py-10 sm:py-16">
      <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
        <div className="space-y-6">
          <span className="inline-flex rounded-full border bg-white/70 px-4 py-1 text-xs font-medium uppercase tracking-[0.24em] text-slate-600">
            Portfolio Micro-SaaS
          </span>
          <h1 className="max-w-3xl text-4xl font-semibold tracking-tight text-slate-950 sm:text-6xl">
            Preparador de entrevistas con IA, streaming y analitica real.
          </h1>
          <p className="max-w-2xl text-lg leading-8 text-slate-600">
            Diseñado para impresionar a reclutadores tecnicos: Next.js App Router, TanStack Query v5,
            Vercel AI SDK, Prisma y una UX lista para escalar.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/interview"
              className="inline-flex items-center gap-2 rounded-full bg-slate-950 px-5 py-3 text-sm font-medium text-white transition hover:bg-slate-800"
            >
              Empezar demo <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-2 rounded-full border border-slate-300 bg-white/80 px-5 py-3 text-sm font-medium text-slate-700 transition hover:bg-white"
            >
              Ver dashboard
            </Link>
          </div>
        </div>

        <div className="glass-card p-6 sm:p-8">
          <div className="grid gap-4 sm:grid-cols-2">
            <MetricCard icon={Brain} title="IA Streaming" description="Feedback palabra por palabra con Vercel AI SDK." />
            <MetricCard icon={Sparkles} title="TanStack Query" description="Queries, mutaciones e invalidacion precisa de caché." />
            <MetricCard icon={LineChart} title="Dashboard" description="Historial de entrevistas y progreso acumulado." />
            <MetricCard icon={ArrowRight} title="Demo User" description="Flujo accesible sin bloquear onboarding." />
          </div>
        </div>
      </div>
    </section>
  );
}

function MetricCard({
  icon: Icon,
  title,
  description,
}: Readonly<{
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  description: string;
}>) {
  return (
    <div className="rounded-2xl border bg-white/80 p-4 shadow-sm">
      <Icon className="mb-3 h-5 w-5 text-teal-700" />
      <h2 className="font-semibold text-slate-950">{title}</h2>
      <p className="mt-1 text-sm leading-6 text-slate-600">{description}</p>
    </div>
  );
}
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { P } from "@/lib/permissions";
import { useDemoMode } from "@/contexts/DemoModeContext";
import { useAdminStatus, useLtiConfig } from "@/hooks/use-api";
import { Skeleton } from "@/components/ui/skeleton";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import {
  Building2,
  Server,
  GraduationCap,
  BookOpen,
  Key,
  Activity,
  CheckCircle2,
  XCircle,
  Database,
  Copy,
  Presentation,
} from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { launchesPerDay, topDisciplines } from "@/data/mockData";

const demoKpis = [
  { label: "Taxa de Conclusão", value: "67%", sub: "Média geral" },
  { label: "Tempo Médio/Sessão", value: "42 min", sub: "↑12% vs mês anterior" },
  { label: "Engajamento", value: "78%", sub: "Alunos ativos/matriculados" },
  { label: "Nota Média", value: "7.4", sub: "Escala 0-10" },
];

const chartColors = {
  grid: "hsl(var(--chart-grid))",
  axis: "hsl(var(--chart-axis))",
  primary: "hsl(var(--primary))",
  success: "hsl(var(--success))",
};

const tooltipStyle = {
  backgroundColor: "hsl(var(--chart-tooltip-bg))",
  border: "1px solid hsl(var(--chart-tooltip-border))",
  borderRadius: "8px",
  fontSize: 12,
  color: "hsl(var(--foreground))",
};

export default function Dashboard() {
  const { hasPermission } = useAuth();
  const { isDemoMode } = useDemoMode();
  const { data: status, isLoading, error } = useAdminStatus();
  const { data: ltiConfig } = useLtiConfig();
  const [testStatus, setTestStatus] = useState<"idle" | "loading" | "success" | "error">("idle");

  const handleTestAcervo = async () => {
    setTestStatus("loading");
    if (isDemoMode) {
      setTimeout(() => { setTestStatus("success"); setTimeout(() => setTestStatus("idle"), 4000); }, 500);
      return;
    }
    try {
      const baseUrl = import.meta.env.VITE_API_BASE_URL || "http://localhost:5079";
      const res = await fetch(`${baseUrl}/health`, { signal: AbortSignal.timeout(5000) });
      setTestStatus(res.ok ? "success" : "error");
    } catch {
      setTestStatus("error");
    }
    setTimeout(() => setTestStatus("idle"), 4000);
  };

  const copyToClipboard = (value: string) => {
    navigator.clipboard.writeText(value);
    toast({ title: "Copiado!" });
  };

  const metrics = status
    ? [
        { label: "Instituicoes", value: status.totalInstitutions, icon: Building2 },
        { label: "Plataformas", value: status.totalPlatforms, icon: Server },
        { label: "Cursos", value: status.totalCourses, icon: GraduationCap },
        { label: "Disciplinas", value: status.totalDisciplines, icon: BookOpen },
        { label: "Matriculas", value: status.totalEnrollments, icon: Database },
        { label: "Ofertas", value: status.totalOfferings, icon: Key },
      ]
    : [];

  return (
    <div className="space-y-6 animate-fade-in">
      {isDemoMode && (
        <div className="rounded-lg border border-amber-500/50 bg-amber-500/10 px-4 py-2 text-sm text-amber-800 dark:text-amber-200 flex items-center gap-2">
          <Presentation className="h-4 w-4 shrink-0" />
          <span>Modo demo ativo — dados mockados para visualização. Desative no ícone ao lado do tema.</span>
        </div>
      )}
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
        {hasPermission(P.PLATFORMS_VIEW) && (
          <Button onClick={handleTestAcervo} disabled={testStatus === "loading"}>
            {testStatus === "loading" && <Activity className="h-4 w-4 mr-2 animate-spin" />}
            {testStatus === "success" && <CheckCircle2 className="h-4 w-4 mr-2" />}
            {testStatus === "error" && <XCircle className="h-4 w-4 mr-2" />}
            Testar API
          </Button>
        )}
      </div>

      {/* Status cards */}
      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-24 w-full rounded-lg" />
          ))}
        </div>
      ) : error ? (
        <Card className="border-destructive/50">
          <CardContent className="pt-6">
            <p className="text-destructive text-sm">Erro ao carregar status: {(error as Error).message}</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {metrics.map((m) => (
            <Card key={m.label}>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">{m.label}</p>
                    <p className="text-2xl font-bold mt-1">{m.value}</p>
                  </div>
                  <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                    <m.icon className="h-5 w-5 text-primary" />
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* KPIs + Charts (demo mode — visão completa) */}
      {isDemoMode && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {demoKpis.map((m) => (
              <Card key={m.label}>
                <CardContent className="pt-6">
                  <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">{m.label}</p>
                  <p className="text-2xl font-bold mt-1">{m.value}</p>
                  <p className="text-xs text-muted-foreground mt-1">{m.sub}</p>
                </CardContent>
              </Card>
            ))}
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Launches LTI por Dia</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={launchesPerDay}>
                      <CartesianGrid strokeDasharray="3 3" stroke={chartColors.grid} />
                      <XAxis dataKey="date" tick={{ fontSize: 11 }} stroke={chartColors.axis} />
                      <YAxis tick={{ fontSize: 11 }} stroke={chartColors.axis} />
                      <Tooltip contentStyle={tooltipStyle} />
                      <Line type="monotone" dataKey="launches" stroke={chartColors.primary} strokeWidth={2} dot={false} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Acessos por Disciplina</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={topDisciplines}>
                      <CartesianGrid strokeDasharray="3 3" stroke={chartColors.grid} />
                      <XAxis dataKey="name" tick={{ fontSize: 10 }} stroke={chartColors.axis} />
                      <YAxis tick={{ fontSize: 11 }} stroke={chartColors.axis} />
                      <Tooltip contentStyle={tooltipStyle} />
                      <Bar dataKey="acessos" fill={chartColors.primary} radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </div>
        </>
      )}

      {/* DB + Environment info */}
      {status && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Banco de Dados</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Conectado</span>
                <span className={status.databaseConnected ? "text-success font-medium" : "text-destructive font-medium"}>
                  {status.databaseConnected ? "Sim" : "Nao"}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Ambiente</span>
                <code className="bg-muted px-2 py-0.5 rounded text-xs">{status.environment}</code>
              </div>
            </CardContent>
          </Card>

          {ltiConfig && (
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">URLs LTI (copiar p/ Moodle)</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {[
                  { label: "Tool URL", value: ltiConfig.toolUrl },
                  { label: "Login URL", value: ltiConfig.loginUrl },
                  { label: "JWKS URL", value: ltiConfig.jwksUrl },
                ].map((item) => (
                  <div key={item.label} className="flex items-center justify-between bg-muted/30 rounded-md px-3 py-1.5">
                    <div className="min-w-0 flex-1">
                      <span className="text-[10px] text-muted-foreground uppercase">{item.label}</span>
                      <p className="text-xs font-mono truncate">{item.value}</p>
                    </div>
                    <Button variant="ghost" size="icon" className="h-7 w-7 shrink-0" onClick={() => copyToClipboard(item.value)}>
                      <Copy className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useAuth } from "@/contexts/AuthContext";
import { P } from "@/lib/permissions";
import { useDemoMode } from "@/contexts/DemoModeContext";
import { Presentation } from "lucide-react";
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
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";

const accessData = Array.from({ length: 14 }, (_, i) => ({
  date: `${String(i + 10).padStart(2, "0")}/02`,
  acessos: Math.floor(Math.random() * 300) + 100,
}));

const progressionData = [
  { name: "Direito Civil", media: 72 },
  { name: "Administração", media: 65 },
  { name: "Pedagogia", media: 78 },
  { name: "Eng. Software", media: 58 },
  { name: "Marketing", media: 82 },
];

const studentsByInstitution = [
  { name: "C.U. do Sul", value: 2400, color: "hsl(217, 70%, 45%)" },
  { name: "U. Vale Horizonte", value: 1800, color: "hsl(200, 60%, 45%)" },
  { name: "Fac. Nova Era", value: 1200, color: "hsl(215, 50%, 55%)" },
  { name: "Inst. Paranaense", value: 900, color: "hsl(230, 50%, 55%)" },
  { name: "U. Planalto Central", value: 600, color: "hsl(190, 55%, 45%)" },
  { name: "Fac. Metro Curitiba", value: 1550, color: "hsl(210, 45%, 60%)" },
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

export default function Metrics() {
  const { user, hasPermission } = useAuth();
  const canViewAllInstitutions = hasPermission(P.INSTITUTIONS_VIEW);
  const { isDemoMode } = useDemoMode();

  return (
    <div className="space-y-6 animate-fade-in">
      {isDemoMode && (
        <div className="rounded-lg border border-amber-500/50 bg-amber-500/10 px-4 py-2 text-sm text-amber-800 dark:text-amber-200 flex items-center gap-2">
          <Presentation className="h-4 w-4 shrink-0" />
          <span>Modo demo — métricas com dados de exemplo.</span>
        </div>
      )}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Métricas e Dashboards</h1>
          {!canViewAllInstitutions && (
            <p className="text-sm text-muted-foreground mt-0.5">{user.institutionName}</p>
          )}
        </div>
        {canViewAllInstitutions && (
          <div className="flex gap-2">
            <Select defaultValue="all">
              <SelectTrigger className="w-44"><SelectValue placeholder="Instituição" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todas</SelectItem>
                <SelectItem value="inst-001">Universidade IESDE Parceira</SelectItem>
                <SelectItem value="inst-002">Centro Universitário do Sul</SelectItem>
                <SelectItem value="inst-003">Faculdade Vale Horizonte</SelectItem>
              </SelectContent>
            </Select>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[
          { label: "Taxa de Conclusão", value: "67%", sub: "Média geral" },
          { label: "Tempo Médio/Sessão", value: "42 min", sub: "↑12% vs mês anterior" },
          { label: "Engajamento", value: "78%", sub: "Alunos ativos/matriculados" },
          { label: "Nota Média", value: "7.4", sub: "Escala 0-10" },
        ].map((m) => (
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
          <CardHeader className="pb-2"><CardTitle className="text-sm font-medium text-muted-foreground">Acessos por Dia</CardTitle></CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={accessData}>
                  <CartesianGrid strokeDasharray="3 3" stroke={chartColors.grid} />
                  <XAxis dataKey="date" tick={{ fontSize: 11 }} stroke={chartColors.axis} />
                  <YAxis tick={{ fontSize: 11 }} stroke={chartColors.axis} />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Line type="monotone" dataKey="acessos" stroke={chartColors.primary} strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm font-medium text-muted-foreground">Progressão Média por Disciplina</CardTitle></CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={progressionData}>
                  <CartesianGrid strokeDasharray="3 3" stroke={chartColors.grid} />
                  <XAxis dataKey="name" tick={{ fontSize: 10 }} stroke={chartColors.axis} />
                  <YAxis tick={{ fontSize: 11 }} stroke={chartColors.axis} domain={[0, 100]} />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Bar dataKey="media" fill={chartColors.primary} radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {isDemoMode && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Alunos por Instituição</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={studentsByInstitution}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  >
                    {studentsByInstitution.map((entry, i) => (
                      <Cell key={i} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={tooltipStyle} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

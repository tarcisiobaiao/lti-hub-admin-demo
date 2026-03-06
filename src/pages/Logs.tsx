import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { useAdminStatus } from "@/hooks/use-api";
import { useDemoMode } from "@/contexts/DemoModeContext";
import { Skeleton } from "@/components/ui/skeleton";
import { logs as mockLogs } from "@/data/mockData";
import { ChevronDown, ChevronRight } from "lucide-react";
import { useState } from "react";

const levelVariant: Record<string, "success" | "warning" | "error" | "default"> = {
  info: "success",
  warning: "warning",
  error: "error",
};

function LogEntryRow({
  log,
  levelVariant: lv,
}: {
  log: (typeof mockLogs)[0];
  levelVariant: Record<string, "success" | "warning" | "error" | "default">;
}) {
  const [expanded, setExpanded] = useState(false);
  const borderColor = log.level === "error" ? "border-l-destructive" : log.level === "warning" ? "border-l-amber-500" : "border-l-primary";
  return (
    <Card className={`border-l-4 ${borderColor}`}>
      <CardContent
        className="py-3 cursor-pointer hover:bg-muted/30 transition-colors"
        onClick={() => setExpanded((e) => !e)}
      >
        <div className="flex items-start gap-3">
          {expanded ? <ChevronDown className="h-4 w-4 mt-0.5 shrink-0" /> : <ChevronRight className="h-4 w-4 mt-0.5 shrink-0" />}
          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs text-muted-foreground font-mono">
                {new Date(log.timestamp).toLocaleString("pt-BR")}
              </span>
              <StatusBadge status={log.level} variant={lv[log.level] ?? "default"} />
              <code className="text-[10px] bg-muted px-1.5 py-0.5 rounded">{log.correlationId}</code>
            </div>
            <p className="text-sm mt-1">{log.message}</p>
            <p className="text-xs text-muted-foreground mt-0.5">{log.source}</p>
            {expanded && log.payload && (
              <pre className="text-xs bg-muted/50 rounded p-2 overflow-x-auto mt-2">
                {JSON.stringify(log.payload, null, 2)}
              </pre>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export default function Logs() {
  const { isDemoMode } = useDemoMode();
  const { data: status, isLoading, error } = useAdminStatus();

  return (
    <div className="space-y-6 animate-fade-in">
      <h1 className="text-2xl font-bold tracking-tight">Logs de Integracao</h1>

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-16 w-full rounded-lg" />
          ))}
        </div>
      ) : error ? (
        <Card className="border-destructive/50">
          <CardContent className="pt-6">
            <p className="text-destructive text-sm">Erro ao carregar: {(error as Error).message}</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Status do Sistema</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Banco de Dados</span>
                <StatusBadge
                  status={status?.databaseConnected ? "Conectado" : "Desconectado"}
                  variant={status?.databaseConnected ? "success" : "error"}
                />
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Ambiente</span>
                <code className="bg-muted px-2 py-0.5 rounded text-xs">{status?.environment}</code>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Instituicoes</span>
                <span className="font-medium">{status?.totalInstitutions}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Plataformas</span>
                <span className="font-medium">{status?.totalPlatforms}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Deployments</span>
                <span className="font-medium">{status?.totalDeployments}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Ofertas</span>
                <span className="font-medium">{status?.totalOfferings}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Cursos</span>
                <span className="font-medium">{status?.totalCourses}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Disciplinas</span>
                <span className="font-medium">{status?.totalDisciplines}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Matriculas</span>
                <span className="font-medium">{status?.totalEnrollments}</span>
              </div>
            </CardContent>
          </Card>

          {isDemoMode ? (
            <div className="space-y-4">
              <h3 className="text-sm font-medium">Logs de Integração (demo)</h3>
              <div className="space-y-2 max-h-[500px] overflow-y-auto">
                {mockLogs.map((log) => (
                  <LogEntryRow key={log.id} log={log} levelVariant={levelVariant} />
                ))}
              </div>
            </div>
          ) : (
            <div className="text-center py-8 text-sm text-muted-foreground">
              Logs detalhados de integracao serao exibidos aqui quando o endpoint de logs estiver implementado na API.
              <br />
              Use o Swagger em <code className="bg-muted px-1.5 py-0.5 rounded text-xs">/swagger</code> para acessar os endpoints de ETL.
            </div>
          )}
        </div>
      )}
    </div>
  );
}

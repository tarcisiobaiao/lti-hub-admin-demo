import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Separator } from "@/components/ui/separator";
import { useAdminStatus, useLtiConfig } from "@/hooks/use-api";
import { Activity, CheckCircle2, XCircle, Copy } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { Skeleton } from "@/components/ui/skeleton";

export default function Settings() {
  const { data: status, isLoading: statusLoading } = useAdminStatus();
  const { data: ltiConfig, isLoading: configLoading } = useLtiConfig();
  const [testResult, setTestResult] = useState<"idle" | "loading" | "success" | "error">("idle");

  const handleTestConnection = async () => {
    setTestResult("loading");
    try {
      const baseUrl = import.meta.env.VITE_API_BASE_URL || "http://localhost:5079";
      const res = await fetch(`${baseUrl}/health`, { signal: AbortSignal.timeout(5000) });
      setTestResult(res.ok ? "success" : "error");
    } catch {
      setTestResult("error");
    }
    setTimeout(() => setTestResult("idle"), 4000);
  };

  const copyToClipboard = (value: string) => {
    navigator.clipboard.writeText(value);
    toast({ title: "Copiado!" });
  };

  const isLoading = statusLoading || configLoading;

  if (isLoading) {
    return (
      <div className="space-y-6 animate-fade-in max-w-2xl">
        <h1 className="text-2xl font-bold tracking-tight">Configuracoes</h1>
        {Array.from({ length: 3 }).map((_, i) => (
          <Skeleton key={i} className="h-40 w-full rounded-lg" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in max-w-2xl">
      <h1 className="text-2xl font-bold tracking-tight">Configuracoes</h1>

      <Card>
        <CardHeader><CardTitle className="text-base">Conexao com a API</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">URL Base</span>
            <code className="bg-muted px-2 py-0.5 rounded text-xs">{import.meta.env.VITE_API_BASE_URL || "http://localhost:5079"}</code>
          </div>
          <Button variant="outline" onClick={handleTestConnection} disabled={testResult === "loading"}>
            {testResult === "loading" && <Activity className="h-4 w-4 mr-2 animate-spin" />}
            {testResult === "success" && <CheckCircle2 className="h-4 w-4 mr-2 text-success" />}
            {testResult === "error" && <XCircle className="h-4 w-4 mr-2 text-destructive" />}
            Testar Conexao
          </Button>
        </CardContent>
      </Card>

      {ltiConfig && (
        <Card>
          <CardHeader><CardTitle className="text-base">LTI 1.3</CardTitle></CardHeader>
          <CardContent className="space-y-2">
            {[
              { label: "Tool URL", value: ltiConfig.toolUrl },
              { label: "Login URL", value: ltiConfig.loginUrl },
              { label: "Callback URL", value: ltiConfig.callbackUrl },
              { label: "Deep Link URL", value: ltiConfig.deepLinkUrl },
              { label: "JWKS URL", value: ltiConfig.jwksUrl },
            ].map((item) => (
              <div key={item.label} className="flex items-center justify-between bg-muted/30 rounded-md px-3 py-2">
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

      <Card>
        <CardHeader><CardTitle className="text-base">Sistema</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Status do Banco de Dados</span>
            <StatusBadge
              status={status?.databaseConnected ? "Conectado" : "Desconectado"}
              variant={status?.databaseConnected ? "success" : "error"}
            />
          </div>
          <Separator />
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Ambiente</span>
            <StatusBadge status={status?.environment ?? "unknown"} variant="warning" />
          </div>
          <Separator />
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Total Deployments</span>
            <span className="font-medium">{status?.totalDeployments ?? 0}</span>
          </div>
          <Separator />
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Ofertas</span>
            <span className="font-medium">{status?.totalOfferings ?? 0}</span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

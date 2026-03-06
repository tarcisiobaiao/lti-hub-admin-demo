import { useState, useEffect, useCallback } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Video, FileText, AlertTriangle, RefreshCw } from "lucide-react";
import { cn } from "@/lib/utils";

interface EmbedWrapperProps {
  src: string;
  type: "video" | "pdf" | "text";
  className?: string;
  variant?: "theater" | "adaptive";
}

export function EmbedWrapper({ src, type, className, variant = "theater" }: EmbedWrapperProps) {
  const [status, setStatus] = useState<"loading" | "loaded" | "error">("loading");

  const isTheater = variant === "theater";

  const handleLoad = useCallback(() => setStatus("loaded"), []);

  useEffect(() => {
    setStatus("loading");
    const timeout = setTimeout(() => {
      setStatus((prev) => (prev === "loading" ? "error" : prev));
    }, 15000);
    return () => clearTimeout(timeout);
  }, [src]);

  const retry = () => {
    setStatus("loading");
  };

  const Icon = type === "video" ? Video : FileText;

  return (
    <div className={cn("relative h-full w-full overflow-hidden rounded-2xl", className)}>
      {/* Skeleton loader */}
      {status === "loading" && (
        <div
          className={cn(
            "absolute inset-0 z-10 flex flex-col items-center justify-center gap-4",
            isTheater
              ? "bg-slate-900 border border-white/[0.06]"
              : "bg-card border border-border"
          )}
        >
          <div
            className={cn(
              "h-16 w-16 rounded-2xl flex items-center justify-center border animate-pulse",
              isTheater
                ? "bg-white/[0.03] border-white/[0.06]"
                : "bg-muted border-border"
            )}
          >
            <Icon className={cn("h-7 w-7", isTheater ? "text-slate-600" : "text-muted-foreground")} />
          </div>
          <div className="flex flex-col items-center gap-2">
            <Skeleton className={cn("h-4 w-48", isTheater ? "bg-white/[0.04]" : "bg-muted")} />
            <Skeleton className={cn("h-3 w-32", isTheater ? "bg-white/[0.04]" : "bg-muted")} />
          </div>
          <p className={cn("text-xs", isTheater ? "text-slate-600" : "text-muted-foreground")}>
            Carregando conteúdo...
          </p>
        </div>
      )}

      {/* Error fallback */}
      {status === "error" && (
        <div
          className={cn(
            "absolute inset-0 z-10 flex flex-col items-center justify-center gap-4",
            isTheater
              ? "bg-slate-900 border border-white/[0.06]"
              : "bg-card border border-border"
          )}
        >
          <div
            className={cn(
              "h-16 w-16 rounded-2xl flex items-center justify-center border",
              isTheater
                ? "bg-red-500/10 border-red-500/20"
                : "bg-destructive/10 border-destructive/20"
            )}
          >
            <AlertTriangle className={cn("h-7 w-7", isTheater ? "text-red-400" : "text-destructive")} />
          </div>
          <div className="text-center">
            <p className={cn("text-sm font-medium", isTheater ? "text-slate-300" : "text-foreground")}>
              Falha ao carregar conteúdo
            </p>
            <p className={cn("text-xs mt-1", isTheater ? "text-slate-500" : "text-muted-foreground")}>
              Verifique sua conexão ou tente novamente
            </p>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={retry}
            className={cn(
              "gap-2",
              isTheater && "border-white/[0.1] text-slate-300 hover:bg-white/[0.06] hover:text-slate-100"
            )}
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Tentar Novamente
          </Button>
        </div>
      )}

      {/* Iframe */}
      <iframe
        key={src}
        src={src}
        className={cn(
          "h-full w-full border-0 transition-opacity duration-300",
          status === "loaded" ? "opacity-100" : "opacity-0"
        )}
        onLoad={handleLoad}
        title={type === "video" ? "Player de Vídeo" : "Visualizador de Documento"}
        allow="autoplay; fullscreen; encrypted-media"
        sandbox="allow-scripts allow-same-origin allow-popups"
      />
    </div>
  );
}

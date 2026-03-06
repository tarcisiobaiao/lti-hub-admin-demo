import { useState, useEffect, useCallback } from "react";
import {
  Panel,
  PanelGroup,
  PanelResizeHandle,
} from "react-resizable-panels";
import {
  Play,
  Pause,
  BookOpen,
  Columns,
  ChevronLeft,
  ChevronRight,
  FileText,
  Video,
  Menu,
  CheckCircle2,
  Circle,
  Volume2,
  Settings,
  Maximize,
  PictureInPicture2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from "@/components/ui/sheet";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tooltip, TooltipTrigger, TooltipContent } from "@/components/ui/tooltip";
import { EmbedWrapper } from "./EmbedWrapper";
import { MiniPlayer } from "./MiniPlayer";
import type { Lesson } from "@/data/studentMockData";

type FocusMode = "split" | "video" | "text";

export interface ImmersiveSplitPlayerProps {
  lessons: Lesson[];
  currentLessonId: string;
  onLessonChange: (id: string) => void;
  disciplineName: string;
  moduleName: string;
  variant?: "theater" | "adaptive";
  headerExtra?: React.ReactNode;
}

export function ImmersiveSplitPlayer({
  lessons,
  currentLessonId,
  onLessonChange,
  disciplineName,
  moduleName,
  variant = "theater",
  headerExtra,
}: ImmersiveSplitPlayerProps) {
  const [focusMode, setFocusMode] = useState<FocusMode>("split");
  const [loading, setLoading] = useState(true);
  const [showMiniPlayer, setShowMiniPlayer] = useState(false);

  const isTheater = variant === "theater";

  const currentLesson = lessons.find((l) => l.id === currentLessonId) || lessons[0];
  const currentIndex = lessons.findIndex((l) => l.id === currentLessonId);

  useEffect(() => {
    setLoading(true);
    const t = setTimeout(() => setLoading(false), 600);
    return () => clearTimeout(t);
  }, [currentLessonId]);

  // When entering text focus mode, show mini player
  useEffect(() => {
    if (focusMode === "text") {
      setShowMiniPlayer(true);
    } else {
      setShowMiniPlayer(false);
    }
  }, [focusMode]);

  const goToLesson = useCallback(
    (id: string) => onLessonChange(id),
    [onLessonChange]
  );

  const goPrev = () => {
    if (currentIndex > 0) goToLesson(lessons[currentIndex - 1].id);
  };
  const goNext = () => {
    if (currentIndex < lessons.length - 1) goToLesson(lessons[currentIndex + 1].id);
  };

  const handleMiniPlayerExpand = () => {
    setFocusMode("split");
    setShowMiniPlayer(false);
  };

  const handleMiniPlayerClose = () => {
    setShowMiniPlayer(false);
  };

  return (
    <div
      className={cn(
        "flex-1 flex flex-col overflow-hidden",
        isTheater
          ? "bg-slate-950 text-slate-200"
          : "bg-background text-foreground"
      )}
    >
      {/* ─── Glassmorphism Header ─── */}
      <header
        className={cn(
          "relative z-10 h-12 flex items-center justify-between px-4 border-b backdrop-blur-xl",
          isTheater
            ? "border-white/[0.06] bg-slate-900/60"
            : "border-border bg-card/60"
        )}
      >
        <div className="flex items-center gap-3 min-w-0">
          <LessonDrawer
            lessons={lessons}
            currentId={currentLessonId}
            onSelect={goToLesson}
            moduleName={moduleName}
            variant={variant}
          />
          <div className="min-w-0">
            <p
              className={cn(
                "text-[11px] truncate tracking-wide uppercase",
                isTheater ? "text-slate-500" : "text-muted-foreground"
              )}
            >
              {disciplineName} — {moduleName}
            </p>
            <p
              className={cn(
                "text-sm font-semibold truncate",
                isTheater ? "text-slate-100" : "text-foreground"
              )}
            >
              {currentLesson.title}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Focus mode toolbar */}
          <FocusModeToolbar
            focusMode={focusMode}
            onFocusModeChange={setFocusMode}
            variant={variant}
          />

          {headerExtra}
        </div>
      </header>

      {/* ─── Content Area ─── */}
      <div className="flex-1 min-h-0 flex flex-col p-1.5 sm:p-2">
        {loading ? (
          <LoadingSkeleton variant={variant} />
        ) : focusMode === "split" ? (
          <PanelGroup direction="horizontal" className="flex-1 min-h-0 gap-1.5 sm:gap-2">
            <Panel defaultSize={35} minSize={20}>
              <TextPanel lesson={currentLesson} variant={variant} />
            </Panel>
            <PanelResizeHandle
              className={cn(
                "w-1 rounded-full transition-colors duration-200 mx-0.5",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500",
                isTheater
                  ? "bg-white/[0.04] hover:bg-white/[0.12]"
                  : "bg-border hover:bg-primary/30"
              )}
              aria-label="Redimensionar painéis"
              role="separator"
              aria-orientation="vertical"
            />
            <Panel defaultSize={65} minSize={25}>
              <VideoPanel lesson={currentLesson} variant={variant} />
            </Panel>
          </PanelGroup>
        ) : focusMode === "text" ? (
          <div className="flex-1 min-h-0 animate-fade-in">
            <TextPanel lesson={currentLesson} variant={variant} />
          </div>
        ) : (
          <div className="flex-1 min-h-0 animate-fade-in">
            <VideoPanel lesson={currentLesson} variant={variant} />
          </div>
        )}
      </div>

      {/* ─── Navigation Footer ─── */}
      <footer
        className={cn(
          "h-12 flex items-center justify-between px-4 border-t backdrop-blur-xl",
          isTheater
            ? "border-white/[0.06] bg-slate-900/60"
            : "border-border bg-card/60"
        )}
      >
        <Button
          variant="ghost"
          size="sm"
          onClick={goPrev}
          disabled={currentIndex === 0}
          aria-label="Aula anterior"
          className={cn(
            "disabled:opacity-30 focus:ring-2 focus:ring-blue-500",
            isTheater
              ? "text-slate-400 hover:text-slate-100"
              : "text-muted-foreground hover:text-foreground"
          )}
        >
          <ChevronLeft className="h-4 w-4 mr-1" /> Anterior
        </Button>
        <span
          className={cn(
            "text-xs",
            isTheater ? "text-slate-500" : "text-muted-foreground"
          )}
        >
          Aula {currentIndex + 1} de {lessons.length}
        </span>
        <Button
          variant="ghost"
          size="sm"
          onClick={goNext}
          disabled={currentIndex === lessons.length - 1}
          aria-label="Próxima aula"
          className={cn(
            "disabled:opacity-30 focus:ring-2 focus:ring-blue-500",
            isTheater
              ? "text-slate-400 hover:text-slate-100"
              : "text-muted-foreground hover:text-foreground"
          )}
        >
          Próxima <ChevronRight className="h-4 w-4 ml-1" />
        </Button>
      </footer>

      {/* ─── PiP Mini Player ─── */}
      {showMiniPlayer && focusMode === "text" && (
        <MiniPlayer
          lesson={currentLesson}
          onExpand={handleMiniPlayerExpand}
          onClose={handleMiniPlayerClose}
        />
      )}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   Sub-components
   ═══════════════════════════════════════════════════════════════ */

/* ─── Focus Mode Toolbar ─── */

function FocusModeToolbar({
  focusMode,
  onFocusModeChange,
  variant,
}: {
  focusMode: FocusMode;
  onFocusModeChange: (mode: FocusMode) => void;
  variant?: "theater" | "adaptive";
}) {
  const isTheater = variant === "theater";

  const modes = [
    { mode: "text" as FocusMode, icon: BookOpen, label: "Material", hint: "Foco no material com mini-player" },
    { mode: "split" as FocusMode, icon: Columns, label: "Lado a Lado", hint: "Painéis lado a lado redimensionáveis" },
    { mode: "video" as FocusMode, icon: Play, label: "Vídeo", hint: "Foco na videoaula" },
  ];

  return (
    <div
      className={cn(
        "flex gap-0.5 rounded-lg p-0.5 border",
        isTheater
          ? "bg-slate-800/80 border-white/[0.06]"
          : "bg-muted border-border"
      )}
      role="toolbar"
      aria-label="Controles de layout"
    >
      {modes.map(({ mode, icon: Icon, label, hint }) => (
        <Tooltip key={mode}>
          <TooltipTrigger asChild>
            <Button
              variant="ghost"
              size="sm"
              className={cn(
                "h-7 text-xs gap-1.5 rounded-md transition-all duration-200",
                "focus:ring-2 focus:ring-blue-500 focus:ring-offset-0",
                isTheater
                  ? cn(
                      "hover:bg-white/[0.06] hover:text-slate-100",
                      focusMode === mode
                        ? "bg-white/[0.1] text-slate-100 shadow-sm"
                        : "text-slate-400"
                    )
                  : cn(
                      "hover:bg-accent hover:text-accent-foreground",
                      focusMode === mode
                        ? "bg-accent text-accent-foreground shadow-sm"
                        : "text-muted-foreground"
                    )
              )}
              onClick={() => onFocusModeChange(mode)}
              aria-label={`Focar em ${label}`}
              aria-pressed={focusMode === mode}
            >
              <Icon className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{label}</span>
              {mode === "text" && focusMode === mode && (
                <PictureInPicture2 className="h-3 w-3 ml-0.5 opacity-60" />
              )}
            </Button>
          </TooltipTrigger>
          <TooltipContent side="bottom">{hint}</TooltipContent>
        </Tooltip>
      ))}
    </div>
  );
}

/* ─── Lesson Drawer ─── */

function LessonDrawer({
  lessons,
  currentId,
  onSelect,
  moduleName,
  variant,
}: {
  lessons: Lesson[];
  currentId: string;
  onSelect: (id: string) => void;
  moduleName: string;
  variant?: "theater" | "adaptive";
}) {
  const isTheater = variant === "theater";
  const completedCount = lessons.filter((l) => l.completed).length;

  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className={cn(
            "h-8 w-8 shrink-0 focus:ring-2 focus:ring-blue-500",
            isTheater
              ? "text-slate-400 hover:text-slate-100"
              : "text-muted-foreground hover:text-foreground"
          )}
          aria-label="Abrir trilha de aulas"
        >
          <Menu className="h-4 w-4" />
        </Button>
      </SheetTrigger>
      <SheetContent
        side="left"
        className={cn(
          "w-80 p-0",
          isTheater
            ? "bg-slate-900 border-white/[0.06]"
            : "bg-card border-border"
        )}
      >
        <SheetTitle
          className={cn(
            "px-5 pt-5 pb-1 text-sm font-semibold",
            isTheater ? "text-slate-100" : "text-foreground"
          )}
        >
          Trilha de Aulas
        </SheetTitle>
        <div className="px-5 pb-4 flex items-center gap-2">
          <p className={cn("text-xs", isTheater ? "text-slate-500" : "text-muted-foreground")}>
            {moduleName}
          </p>
          <span
            className={cn(
              "text-[10px] px-1.5 py-0.5 rounded-full font-medium",
              isTheater
                ? "bg-emerald-500/10 text-emerald-400"
                : "bg-primary/10 text-primary"
            )}
          >
            {completedCount}/{lessons.length}
          </span>
        </div>
        <ScrollArea className="h-full">
          <div className="flex flex-col gap-0.5 px-3 pb-6">
            {lessons.map((lesson) => {
              const isCurrent = lesson.id === currentId;
              return (
                <button
                  key={lesson.id}
                  onClick={() => onSelect(lesson.id)}
                  className={cn(
                    "flex items-center gap-3 w-full text-left px-3 py-3 rounded-xl text-sm transition-all duration-200",
                    "focus:outline-none focus:ring-2 focus:ring-blue-500",
                    isTheater
                      ? cn(
                          isCurrent
                            ? "bg-white/[0.08] text-slate-100"
                            : "hover:bg-white/[0.04] text-slate-400 hover:text-slate-200"
                        )
                      : cn(
                          isCurrent
                            ? "bg-accent text-accent-foreground"
                            : "hover:bg-accent/50 text-muted-foreground hover:text-foreground"
                        )
                  )}
                  aria-label={`${lesson.title}${lesson.completed ? " (concluída)" : ""}`}
                  aria-current={isCurrent ? "page" : undefined}
                >
                  {/* Status indicator */}
                  <div className="shrink-0">
                    {lesson.completed ? (
                      <div className="h-6 w-6 rounded-full bg-emerald-500/20 flex items-center justify-center">
                        <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                      </div>
                    ) : isCurrent ? (
                      <div className="h-6 w-6 rounded-full border-2 border-blue-400 flex items-center justify-center animate-pulse">
                        <div className="h-2 w-2 rounded-full bg-blue-400" />
                      </div>
                    ) : (
                      <div
                        className={cn(
                          "h-6 w-6 rounded-full border flex items-center justify-center",
                          isTheater ? "border-slate-700" : "border-border"
                        )}
                      >
                        <Circle
                          className={cn(
                            "h-3 w-3",
                            isTheater ? "text-slate-600" : "text-muted-foreground/40"
                          )}
                        />
                      </div>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <span className="block truncate font-medium">
                      {lesson.order}. {lesson.title}
                    </span>
                    <span
                      className={cn(
                        "text-[11px]",
                        isTheater ? "text-slate-500" : "text-muted-foreground"
                      )}
                    >
                      {lesson.durationMinutes} min
                      {lesson.resources.length > 0 && (
                        <> · {lesson.resources.map((r) => r === "video" ? "Vídeo" : r === "pdf" ? "PDF" : "Texto").join(", ")}</>
                      )}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </ScrollArea>
      </SheetContent>
    </Sheet>
  );
}

/* ─── Text Panel ─── */

function TextPanel({
  lesson,
  variant,
}: {
  lesson: Lesson;
  variant?: "theater" | "adaptive";
}) {
  const isTheater = variant === "theater";

  // If lesson has a resolved pdfUrl (absolute URL from Acervo), render EmbedWrapper
  if (lesson.pdfUrl) {
    return (
      <EmbedWrapper
        src={lesson.pdfUrl}
        type="pdf"
        variant={variant}
        className="h-full"
      />
    );
  }

  return (
    <div
      className={cn(
        "h-full rounded-2xl overflow-hidden",
        isTheater
          ? "bg-slate-900 border border-white/[0.06] shadow-[inset_0_1px_0_0_rgba(255,255,255,0.03)]"
          : "bg-card border border-border shadow-sm"
      )}
    >
      <ScrollArea className="h-full [&_[data-radix-scroll-area-scrollbar]]:w-1.5 [&_[data-radix-scroll-area-thumb]]:bg-foreground/10 [&_[data-radix-scroll-area-thumb]]:rounded-full">
        {lesson.textContent ? (
          <article
            className={cn(
              "prose prose-lg max-w-none px-8 py-8 prose-p:leading-[1.8]",
              isTheater
                ? "prose-invert prose-headings:text-slate-100 prose-p:text-slate-300 prose-strong:text-slate-200"
                : "prose-headings:text-foreground prose-p:text-muted-foreground prose-strong:text-foreground"
            )}
          >
            <h2
              className={cn(
                "text-xl font-semibold mb-6 tracking-tight",
                isTheater ? "text-slate-100" : "text-foreground"
              )}
            >
              {lesson.title}
            </h2>
            {lesson.textContent.split("\n\n").map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </article>
        ) : (
          <div className="h-full flex flex-col items-center justify-center py-20">
            <div
              className={cn(
                "h-16 w-16 rounded-2xl flex items-center justify-center mb-4 border",
                isTheater
                  ? "bg-white/[0.03] border-white/[0.06]"
                  : "bg-muted border-border"
              )}
            >
              <FileText
                className={cn(
                  "h-7 w-7",
                  isTheater ? "text-slate-600" : "text-muted-foreground"
                )}
              />
            </div>
            <p
              className={cn(
                "text-sm font-medium",
                isTheater ? "text-slate-400" : "text-muted-foreground"
              )}
            >
              Visualizador de PDF
            </p>
            <p
              className={cn(
                "text-xs mt-1.5",
                isTheater ? "text-slate-600" : "text-muted-foreground/60"
              )}
            >
              O conteúdo será renderizado aqui
            </p>
          </div>
        )}
      </ScrollArea>
    </div>
  );
}

/* ─── Video Panel ─── */

function VideoPanel({
  lesson,
  variant,
}: {
  lesson: Lesson;
  variant?: "theater" | "adaptive";
}) {
  const [playing, setPlaying] = useState(false);
  const elapsed = "12:04";
  const total = `${lesson.durationMinutes}:00`;
  const progressPercent = 26.7;

  // If lesson has a resolved videoUrl (absolute URL from Acervo), use EmbedWrapper
  if (lesson.videoUrl) {
    return (
      <EmbedWrapper
        src={lesson.videoUrl}
        type="video"
        variant={variant}
        className="h-full"
      />
    );
  }

  return (
    <div className="h-full bg-black rounded-2xl ring-1 ring-white/[0.08] overflow-hidden relative group">
      {/* Video area */}
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-black/20" />

        {!playing && (
          <button
            onClick={() => setPlaying(true)}
            className="relative z-10 h-20 w-20 rounded-full bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center hover:bg-white/20 hover:scale-105 transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
            aria-label="Reproduzir vídeo"
          >
            <Play className="h-8 w-8 text-white ml-1" fill="white" />
          </button>
        )}
      </div>

      {/* Video controls bar */}
      <div
        className={cn(
          "absolute bottom-0 left-0 right-0 z-20 transition-opacity duration-300",
          "opacity-100 group-hover:opacity-100",
          playing && "opacity-0 group-hover:opacity-100"
        )}
      >
        {/* Progress bar */}
        <div className="px-4">
          <div className="h-1 bg-white/10 rounded-full overflow-hidden cursor-pointer group/progress hover:h-1.5 transition-all duration-200">
            <div
              className="h-full bg-emerald-400 rounded-full transition-all duration-200 relative"
              style={{ width: `${progressPercent}%` }}
            >
              <div className="absolute right-0 top-1/2 -translate-y-1/2 h-3 w-3 bg-emerald-400 rounded-full opacity-0 group-hover/progress:opacity-100 transition-opacity shadow-lg shadow-emerald-400/30" />
            </div>
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center justify-between px-4 py-2.5 bg-gradient-to-t from-black/80 via-black/50 to-transparent backdrop-blur-sm">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setPlaying(!playing)}
              className="h-8 w-8 flex items-center justify-center rounded-full hover:bg-white/10 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500"
              aria-label={playing ? "Pausar" : "Reproduzir"}
            >
              {playing ? (
                <Pause className="h-4 w-4 text-white" fill="white" />
              ) : (
                <Play className="h-4 w-4 text-white ml-0.5" fill="white" />
              )}
            </button>
            <button
              className="h-8 w-8 flex items-center justify-center rounded-full hover:bg-white/10 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500"
              aria-label="Volume"
            >
              <Volume2 className="h-4 w-4 text-white/80" />
            </button>
            <span className="text-xs text-white/60 font-mono tabular-nums tracking-wide">
              {elapsed} / {total}
            </span>
          </div>

          <div className="flex items-center gap-1">
            <button
              className="h-8 w-8 flex items-center justify-center rounded-full hover:bg-white/10 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500"
              aria-label="Configurações de vídeo"
            >
              <Settings className="h-4 w-4 text-white/60" />
            </button>
            <button
              className="h-8 w-8 flex items-center justify-center rounded-full hover:bg-white/10 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500"
              aria-label="Tela cheia"
            >
              <Maximize className="h-4 w-4 text-white/60" />
            </button>
          </div>
        </div>
      </div>

      {/* Duration badge */}
      <div className="absolute top-3 right-3 z-10 bg-black/60 backdrop-blur-sm rounded-md px-2 py-0.5 text-[11px] text-white/50 font-mono">
        {total}
      </div>
    </div>
  );
}

/* ─── Loading Skeleton ─── */

function LoadingSkeleton({ variant }: { variant?: "theater" | "adaptive" }) {
  const isTheater = variant === "theater";

  return (
    <div className="flex flex-1 min-h-0 gap-4">
      <div
        className={cn(
          "w-[35%] p-8 space-y-5 rounded-2xl border",
          isTheater
            ? "bg-slate-900 border-white/[0.06]"
            : "bg-card border-border"
        )}
      >
        <Skeleton className={cn("h-6 w-3/4", isTheater ? "bg-white/[0.04]" : "bg-muted")} />
        <Skeleton className={cn("h-4 w-full", isTheater ? "bg-white/[0.04]" : "bg-muted")} />
        <Skeleton className={cn("h-4 w-full", isTheater ? "bg-white/[0.04]" : "bg-muted")} />
        <Skeleton className={cn("h-4 w-5/6", isTheater ? "bg-white/[0.04]" : "bg-muted")} />
        <Skeleton className={cn("h-4 w-full", isTheater ? "bg-white/[0.04]" : "bg-muted")} />
        <Skeleton className={cn("h-4 w-2/3", isTheater ? "bg-white/[0.04]" : "bg-muted")} />
      </div>
      <div className="flex-1 flex items-center justify-center bg-black rounded-2xl ring-1 ring-white/[0.08]">
        <Skeleton className="w-[60%] aspect-video rounded-xl bg-white/[0.04]" />
      </div>
    </div>
  );
}

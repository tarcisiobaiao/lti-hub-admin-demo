import { useState, useCallback, useMemo, useEffect } from "react";
import {
  BookOpen,
  Search,
  ArrowLeft,
  ExternalLink,
  GraduationCap,
  Eye,
  Loader2,
  AlertCircle,
  RefreshCw,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Tooltip, TooltipTrigger, TooltipContent } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { useDisciplines, useDiscipline, useResolvedResourceUrls } from "@/hooks/use-api";
import { usePreviewPlayer } from "@/contexts/PreviewPlayerContext";
import { ImmersiveSplitPlayer } from "@/components/player/ImmersiveSplitPlayer";
import { enrollmentDetail } from "@/data/studentMockData";
import type { Lesson } from "@/data/studentMockData";
import { normalizeResourceType } from "@/lib/api";
import type { DisciplineDto, LessonResourceDto } from "@/lib/api";

/** Strip HTML tags and collapse whitespace for plain-text display */
function stripHtml(html: string): string {
  return html.replace(/<br\s*\/?>/gi, " ").replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
}

interface PreviewProps {
  isFullscreen?: boolean;
}

/** Map backend LessonDto[] + resolved URLs → player Lesson[] */
function mapLessonsToPlayer(
  backendLessons: { id: string; name: string; lessonOrder: number; duration?: number; active: boolean; resources: LessonResourceDto[] }[],
  urlMap: Record<string, string | null>,
): Lesson[] {
  return backendLessons
    .filter((l) => l.active)
    .sort((a, b) => a.lessonOrder - b.lessonOrder)
    .map((l) => {
      const videoResource = l.resources.find((r) => normalizeResourceType(r.type) === "Video" && r.active);
      const pdfResource = l.resources.find((r) => normalizeResourceType(r.type) === "Pdf" && r.active);

      const videoUrl = videoResource ? (urlMap[videoResource.acervoFileUuid] ?? undefined) : undefined;
      const pdfUrl = pdfResource ? (urlMap[pdfResource.acervoFileUuid] ?? undefined) : undefined;

      const resourceTypes: ("video" | "pdf" | "text")[] = [];
      if (videoResource) resourceTypes.push("video");
      if (pdfResource) resourceTypes.push("pdf");

      return {
        id: l.id,
        title: l.name,
        order: l.lessonOrder,
        resources: resourceTypes,
        durationMinutes: l.duration ?? 30,
        completed: false,
        pdfUrl,
        videoUrl,
      };
    });
}

export default function Preview({ isFullscreen }: PreviewProps = {}) {
  const [selectedDiscipline, setSelectedDiscipline] = useState<DisciplineDto | null>(null);
  const { setPlayerMode } = usePreviewPlayer();

  useEffect(() => {
    setPlayerMode(!!selectedDiscipline);
    return () => setPlayerMode(false);
  }, [selectedDiscipline, setPlayerMode]);
  const [searchQuery, setSearchQuery] = useState("");
  const [currentLessonId, setCurrentLessonId] = useState<string | null>(null);

  const { data: disciplines, isLoading, isError, refetch } = useDisciplines();

  // Fetch discipline detail when one is selected
  const { data: disciplineDetail, isLoading: isLoadingDetail } = useDiscipline(
    selectedDiscipline?.id ?? ""
  );

  // Collect all resources from all lessons for parallel URL resolution
  const allResources = useMemo(() => {
    if (!disciplineDetail?.lessons) return [];
    return disciplineDetail.lessons.flatMap((l) => l.resources ?? []);
  }, [disciplineDetail]);

  // Resolve all file UUIDs → real URLs in parallel
  const { urlMap, isLoading: isResolvingUrls } = useResolvedResourceUrls(allResources);

  // Map backend lessons to player format with resolved URLs
  const playerLessons = useMemo(() => {
    if (!disciplineDetail?.lessons?.length) return null;
    return mapLessonsToPlayer(disciplineDetail.lessons, urlMap);
  }, [disciplineDetail, urlMap]);

  // Use first lesson id as default when discipline loads
  const effectiveLessonId = currentLessonId ?? playerLessons?.[0]?.id ?? "";

  const filteredDisciplines = useMemo(() => {
    if (!disciplines) return [];
    if (!searchQuery.trim()) return disciplines;
    const q = searchQuery.toLowerCase();
    return disciplines.filter(
      (d) =>
        d.name.toLowerCase().includes(q) ||
        (d.courseName ?? "").toLowerCase().includes(q) ||
        stripHtml(d.description ?? "").toLowerCase().includes(q)
    );
  }, [disciplines, searchQuery]);

  const handleSelectDiscipline = useCallback((d: DisciplineDto) => {
    setSelectedDiscipline(d);
    setCurrentLessonId(null); // reset — will pick first lesson from detail
  }, []);

  const handleBackToCatalog = useCallback(() => {
    setSelectedDiscipline(null);
    setCurrentLessonId(null);
  }, []);

  const handleLessonChange = useCallback((id: string) => {
    setCurrentLessonId(id);
  }, []);

  // ─── If fullscreen (StudentPreview), go directly to player (mock) ───
  if (isFullscreen) {
    return (
      <ImmersiveSplitPlayer
        lessons={enrollmentDetail.lessons}
        currentLessonId={enrollmentDetail.lessons[0].id}
        onLessonChange={handleLessonChange}
        disciplineName={enrollmentDetail.disciplineName}
        moduleName={enrollmentDetail.moduleName}
        variant="theater"
      />
    );
  }

  // ─── View 2: Player (after selecting discipline) ───
  if (selectedDiscipline) {
    // Still loading discipline detail or resolving URLs
    const isPlayerLoading = isLoadingDetail || isResolvingUrls;
    // Use real lessons if available, fallback to mock
    const lessons = playerLessons ?? enrollmentDetail.lessons;
    const lessonId = effectiveLessonId || lessons[0]?.id || "";

    return (
      <div className="flex-1 min-h-0 flex flex-col bg-background text-foreground">
        {/* Context bar */}
        <div className="h-10 flex items-center justify-between px-4 border-b border-border bg-muted/50">
          <div className="flex items-center gap-3 min-w-0">
            <Button
              variant="ghost"
              size="sm"
              onClick={handleBackToCatalog}
              className="h-7 text-xs gap-1.5 text-muted-foreground hover:text-foreground"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Catálogo
            </Button>
            <span className="text-xs text-muted-foreground truncate">
              Visualização prévia do Aluno — <strong className="text-foreground">{selectedDiscipline.name}</strong>
            </span>
            <Badge variant="outline" className="text-[10px] h-5 gap-1">
              <Eye className="h-3 w-3" /> Preview
            </Badge>
            {isPlayerLoading && (
              <Loader2 className="h-3.5 w-3.5 animate-spin text-muted-foreground" />
            )}
          </div>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="outline"
                size="sm"
                className="h-7 text-xs gap-1.5"
                onClick={() => window.open("/student-preview", "_blank")}
              >
                <ExternalLink className="h-3.5 w-3.5" />
                Experiência real do aluno
              </Button>
            </TooltipTrigger>
            <TooltipContent>Abre /student-preview em nova aba (sem sidebar admin)</TooltipContent>
          </Tooltip>
        </div>

        {/* Immersive player embedded — adaptive variant follows admin theme */}
        <div className="flex-1 min-h-0">
          <ImmersiveSplitPlayer
            lessons={lessons}
            currentLessonId={lessonId}
            onLessonChange={handleLessonChange}
            disciplineName={selectedDiscipline.name}
            moduleName={disciplineDetail?.syllabus ?? selectedDiscipline.name}
            variant="adaptive"
          />
        </div>
      </div>
    );
  }

  // ─── View 1: Streaming-style Catalog ───
  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Showroom de Conteúdo</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Explore as disciplinas disponíveis e visualize a experiência do aluno em tempo real
        </p>
      </div>

      {/* Search */}
      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Buscar disciplinas..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-9"
        />
      </div>

      {/* Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="rounded-xl border border-border bg-card p-5 space-y-3">
              <Skeleton className="h-5 w-3/4" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-1/2" />
              <div className="flex gap-2 pt-1">
                <Skeleton className="h-5 w-16 rounded-full" />
                <Skeleton className="h-5 w-20 rounded-full" />
              </div>
            </div>
          ))}
        </div>
      ) : isError ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="h-16 w-16 rounded-2xl bg-destructive/10 flex items-center justify-center mb-4">
            <AlertCircle className="h-7 w-7 text-destructive" />
          </div>
          <p className="text-sm font-medium text-muted-foreground">
            Erro ao carregar disciplinas
          </p>
          <p className="text-xs text-muted-foreground/70 mt-1">
            Verifique se o backend esta rodando em localhost:5079
          </p>
          <Button variant="outline" size="sm" className="mt-4 gap-1.5" onClick={() => refetch()}>
            <RefreshCw className="h-3.5 w-3.5" />
            Tentar novamente
          </Button>
        </div>
      ) : filteredDisciplines.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="h-16 w-16 rounded-2xl bg-muted flex items-center justify-center mb-4">
            <BookOpen className="h-7 w-7 text-muted-foreground" />
          </div>
          <p className="text-sm font-medium text-muted-foreground">
            {searchQuery ? "Nenhuma disciplina encontrada" : "Nenhuma disciplina cadastrada"}
          </p>
          {searchQuery && (
            <p className="text-xs text-muted-foreground/70 mt-1">
              Tente um termo diferente
            </p>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filteredDisciplines.map((d) => (
            <DisciplineCard
              key={d.id}
              discipline={d}
              onSelect={handleSelectDiscipline}
            />
          ))}
        </div>
      )}
    </div>
  );
}

/* ─── Discipline Card ─── */

function DisciplineCard({
  discipline,
  onSelect,
}: {
  discipline: DisciplineDto;
  onSelect: (d: DisciplineDto) => void;
}) {
  return (
    <button
      onClick={() => onSelect(discipline)}
      className={cn(
        "group relative w-full text-left rounded-xl border border-border bg-card p-5",
        "transition-all duration-200",
        "hover:shadow-lg hover:scale-[1.02] hover:border-primary/30",
        "focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2",
        "active:scale-[0.99]"
      )}
    >
      {/* Subtle gradient overlay on hover */}
      <div className="absolute inset-0 rounded-xl bg-gradient-to-br from-primary/[0.03] to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />

      <div className="relative space-y-2">
        {/* Title */}
        <h3 className="text-sm font-semibold text-foreground group-hover:text-primary transition-colors line-clamp-2">
          {discipline.name}
        </h3>

        {/* Description */}
        {discipline.description && (
          <p className="text-xs text-muted-foreground line-clamp-2">
            {stripHtml(discipline.description)}
          </p>
        )}

        {/* Badges */}
        <div className="flex items-center gap-2 pt-1 flex-wrap">
          {discipline.courseName && (
            <Badge variant="secondary" className="text-[10px] h-5 gap-1">
              <GraduationCap className="h-3 w-3" />
              {discipline.courseName}
            </Badge>
          )}
          <Badge
            variant="outline"
            className={cn(
              "text-[10px] h-5",
              discipline.active
                ? "border-emerald-200 text-emerald-700 dark:border-emerald-800 dark:text-emerald-400"
                : "border-amber-200 text-amber-700 dark:border-amber-800 dark:text-amber-400"
            )}
          >
            {discipline.active ? "Ativa" : "Inativa"}
          </Badge>
        </div>
      </div>
    </button>
  );
}

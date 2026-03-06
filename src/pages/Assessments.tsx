import { useState } from "react";
import { Button } from "@/components/ui/button";
import { DataTable, Column } from "@/components/shared/DataTable";
import { StatusBadge } from "@/components/shared/StatusBadge";
import {
  useDisciplines,
  useCourseOfferings,
  useAssessmentsByDiscipline,
  useDisciplineQuestions,
  useCreateAssessment,
} from "@/hooks/use-api";
import type {
  AssessmentSummaryDto,
  CreateAssessmentRequest,
  DisciplineQuestionDto,
} from "@/lib/api";
import {
  Plus,
  FileQuestion,
  ChevronDown,
  ChevronRight,
  Loader2,
  CheckSquare,
  Square,
  AlertCircle,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

const columns: Column<AssessmentSummaryDto>[] = [
  {
    key: "title",
    header: "Nome da Prova",
    render: (item) => <span className="font-medium">{item.title}</span>,
  },
  {
    key: "strategy",
    header: "Regra",
    render: (item) => (
      <StatusBadge
        status={item.strategy === "RandomPool" ? "Randomizada" : "Manual"}
        variant={item.strategy === "RandomPool" ? "warning" : "info"}
      />
    ),
  },
  {
    key: "questionCount",
    header: "Questoes",
    render: (item) =>
      item.strategy === "RandomPool"
        ? `${item.questionCount} / ${item.poolSize}`
        : `${item.questionCount}`,
  },
  {
    key: "maxScore",
    header: "Nota Max",
    render: (item) => item.maxScore,
  },
  {
    key: "dueDate",
    header: "Data Limite",
    render: (item) =>
      item.dueDate
        ? new Date(item.dueDate).toLocaleDateString("pt-BR")
        : "\u2014",
  },
  {
    key: "createdAt",
    header: "Criada em",
    render: (item) => new Date(item.createdAt).toLocaleDateString("pt-BR"),
  },
];

export default function Assessments() {
  const [selectedDisciplineId, setSelectedDisciplineId] = useState("");
  const [createOpen, setCreateOpen] = useState(false);

  const { data: disciplines, isLoading: loadingDisciplines } = useDisciplines();
  const {
    data: assessments,
    isLoading: loadingAssessments,
    error: assessmentsError,
  } = useAssessmentsByDiscipline(selectedDisciplineId);

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold tracking-tight">
          Gestao de Provas e Avaliacoes
        </h1>
        <Button
          onClick={() => setCreateOpen(true)}
          disabled={!selectedDisciplineId}
        >
          <Plus className="h-4 w-4 mr-2" /> Criar Prova
        </Button>
      </div>

      {/* Discipline selector */}
      <div className="flex items-center gap-3">
        <label className="text-sm font-medium text-muted-foreground">
          Disciplina:
        </label>
        <Select
          value={selectedDisciplineId}
          onValueChange={setSelectedDisciplineId}
        >
          <SelectTrigger className="w-80">
            <SelectValue placeholder="Selecione uma disciplina..." />
          </SelectTrigger>
          <SelectContent>
            {loadingDisciplines && (
              <SelectItem value="_loading" disabled>
                Carregando...
              </SelectItem>
            )}
            {disciplines?.map((d) => (
              <SelectItem key={d.id} value={d.id}>
                {d.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {!selectedDisciplineId && (
        <div className="flex flex-col items-center justify-center py-16 text-muted-foreground">
          <FileQuestion className="h-12 w-12 mb-3 opacity-40" />
          <p>Selecione uma disciplina para ver as provas.</p>
        </div>
      )}

      {selectedDisciplineId && loadingAssessments && (
        <div className="flex items-center justify-center py-16">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </div>
      )}

      {selectedDisciplineId && assessmentsError && (
        <div className="rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800 flex items-center gap-2">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>Erro ao carregar provas: {(assessmentsError as Error).message}</span>
        </div>
      )}

      {selectedDisciplineId && assessments && assessments.length > 0 && (
        <DataTable
          data={assessments}
          columns={columns}
          searchKey="title"
          searchPlaceholder="Buscar prova..."
        />
      )}

      {selectedDisciplineId && assessments?.length === 0 && !loadingAssessments && (
        <div className="text-center py-8 text-muted-foreground text-sm">
          Nenhuma prova criada para esta disciplina.
        </div>
      )}

      {/* Create Assessment Dialog */}
      <CreateAssessmentDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        disciplineId={selectedDisciplineId}
        disciplines={disciplines}
      />
    </div>
  );
}

// ── Create Assessment Dialog ────────────────────────────────

interface CreateDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  disciplineId: string;
  disciplines?: { id: string; name: string; courseId: string }[];
}

function CreateAssessmentDialog({
  open,
  onOpenChange,
  disciplineId,
  disciplines,
}: CreateDialogProps) {
  const [title, setTitle] = useState("");
  const [maxScore, setMaxScore] = useState("100");
  const [dueDate, setDueDate] = useState("");
  const [strategy, setStrategy] = useState<"Manual" | "RandomPool">("Manual");
  const [randomCount, setRandomCount] = useState("5");
  const [shuffleAlts, setShuffleAlts] = useState(false);
  const [selectedQIds, setSelectedQIds] = useState<Set<string>>(new Set());
  const [expandedLessons, setExpandedLessons] = useState<Set<string>>(new Set());
  const [offeringId, setOfferingId] = useState("");

  const discipline = disciplines?.find((d) => d.id === disciplineId);
  const courseId = discipline?.courseId || "";

  const { data: questionsData, isLoading: loadingQuestions } =
    useDisciplineQuestions(open ? disciplineId : "");
  const { data: offerings } = useCourseOfferings(open ? courseId : "");
  const createMutation = useCreateAssessment();

  const toggleLesson = (lessonId: string) => {
    setExpandedLessons((prev) => {
      const next = new Set(prev);
      if (next.has(lessonId)) next.delete(lessonId);
      else next.add(lessonId);
      return next;
    });
  };

  const toggleQuestion = (qId: string) => {
    setSelectedQIds((prev) => {
      const next = new Set(prev);
      if (next.has(qId)) next.delete(qId);
      else next.add(qId);
      return next;
    });
  };

  const toggleAllInLesson = (
    questions: DisciplineQuestionDto[],
    allSelected: boolean
  ) => {
    setSelectedQIds((prev) => {
      const next = new Set(prev);
      for (const q of questions) {
        if (allSelected) next.delete(q.id);
        else next.add(q.id);
      }
      return next;
    });
  };

  const handleCreate = async () => {
    if (!offeringId || !title.trim()) return;

    const payload: CreateAssessmentRequest = {
      disciplineId,
      courseOfferingId: offeringId,
      title: title.trim(),
      maxScore: parseFloat(maxScore) || 100,
      dueDate: dueDate || undefined,
      strategy,
      shuffleAlternatives: shuffleAlts,
    };

    if (strategy === "Manual") {
      payload.questionIds = Array.from(selectedQIds);
    } else {
      payload.questionIds = selectedQIds.size > 0 ? Array.from(selectedQIds) : undefined;
      payload.questionCount = parseInt(randomCount) || 5;
    }

    await createMutation.mutateAsync(payload);
    setTitle("");
    setMaxScore("100");
    setDueDate("");
    setStrategy("Manual");
    setSelectedQIds(new Set());
    setOfferingId("");
    onOpenChange(false);
  };

  const poolSize = selectedQIds.size;
  const canSubmit =
    title.trim() &&
    offeringId &&
    (strategy === "Manual"
      ? poolSize > 0
      : poolSize > 0 && parseInt(randomCount) > 0 && parseInt(randomCount) <= poolSize);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileQuestion className="h-5 w-5" />
            Criar Prova — {discipline?.name}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-5 mt-2">
          {/* Basic info */}
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <label className="text-sm font-medium">Titulo da Prova *</label>
              <input
                className="mt-1 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                placeholder="Ex: Prova 1 — Modulo Introdutorio"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>
            <div>
              <label className="text-sm font-medium">Nota Maxima</label>
              <input
                type="number"
                className="mt-1 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                value={maxScore}
                onChange={(e) => setMaxScore(e.target.value)}
              />
            </div>
            <div>
              <label className="text-sm font-medium">Data Limite</label>
              <input
                type="date"
                className="mt-1 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
              />
            </div>
          </div>

          {/* Offering selector */}
          <div>
            <label className="text-sm font-medium">Turma (Offering) *</label>
            <Select value={offeringId} onValueChange={setOfferingId}>
              <SelectTrigger className="mt-1 w-full">
                <SelectValue placeholder="Selecione a turma..." />
              </SelectTrigger>
              <SelectContent>
                {offerings?.map((o) => (
                  <SelectItem key={o.id} value={o.id}>
                    {o.code || o.id} {o.period ? `\u2014 ${o.period}` : ""}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Strategy */}
          <div>
            <label className="text-sm font-medium">Estrategia de Selecao</label>
            <div className="mt-2 flex gap-3">
              <button
                onClick={() => setStrategy("Manual")}
                className={cn(
                  "flex-1 rounded-md border px-4 py-3 text-left text-sm transition-colors",
                  strategy === "Manual"
                    ? "border-primary bg-primary/5 font-medium"
                    : "border-muted hover:bg-muted/50"
                )}
              >
                <div className="font-medium">Manual (Questoes Fixas)</div>
                <p className="text-xs text-muted-foreground mt-1">
                  Todos os alunos recebem as mesmas questoes na mesma ordem.
                </p>
              </button>
              <button
                onClick={() => setStrategy("RandomPool")}
                className={cn(
                  "flex-1 rounded-md border px-4 py-3 text-left text-sm transition-colors",
                  strategy === "RandomPool"
                    ? "border-primary bg-primary/5 font-medium"
                    : "border-muted hover:bg-muted/50"
                )}
              >
                <div className="font-medium">Banco Aleatorio (RandomPool)</div>
                <p className="text-xs text-muted-foreground mt-1">
                  Sistema sorteia N questoes do pool por aluno (idempotente).
                </p>
              </button>
            </div>
          </div>

          {strategy === "RandomPool" && (
            <div className="flex items-center gap-3">
              <label className="text-sm font-medium whitespace-nowrap">
                Questoes por aluno:
              </label>
              <input
                type="number"
                min="1"
                max={poolSize || 999}
                className="w-24 rounded-md border border-input bg-background px-3 py-2 text-sm"
                value={randomCount}
                onChange={(e) => setRandomCount(e.target.value)}
              />
              <span className="text-sm text-muted-foreground">
                de {poolSize} no pool
              </span>
            </div>
          )}

          {/* Shuffle */}
          <label className="flex items-center gap-2 text-sm cursor-pointer">
            <input
              type="checkbox"
              checked={shuffleAlts}
              onChange={(e) => setShuffleAlts(e.target.checked)}
              className="h-4 w-4 rounded border-gray-300"
            />
            Embaralhar ordem das alternativas por aluno
          </label>

          {/* Question selection — THE BIFURCATION */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-sm font-medium">
                Selecao de Questoes *
              </label>
              <span className="text-xs text-muted-foreground">
                {poolSize} selecionada(s)
                {questionsData ? ` de ${questionsData.totalQuestions} disponiveis` : ""}
              </span>
            </div>

            {loadingQuestions && (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
                <span className="ml-2 text-sm text-muted-foreground">
                  Carregando questoes...
                </span>
              </div>
            )}

            {questionsData && questionsData.totalQuestions === 0 && (
              <div className="rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-800 flex items-center gap-2">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <div>
                  <p className="font-medium">Nenhuma questao importada</p>
                  <p className="mt-0.5">
                    Esta disciplina ainda nao tem questoes no banco local.
                    E necessario importar questoes do Acervo antes de criar provas.
                  </p>
                </div>
              </div>
            )}

            {questionsData && questionsData.lessons.length > 0 && (
              <div className="border rounded-md divide-y max-h-80 overflow-y-auto">
                {questionsData.lessons.map((lesson) => {
                  const isExpanded = expandedLessons.has(lesson.lessonId);
                  const allSelected = lesson.questions.every((q) =>
                    selectedQIds.has(q.id)
                  );
                  const someSelected =
                    !allSelected &&
                    lesson.questions.some((q) => selectedQIds.has(q.id));
                  return (
                    <div key={lesson.lessonId}>
                      {/* Lesson header */}
                      <div
                        className="flex items-center gap-2 px-3 py-2.5 bg-muted/30 hover:bg-muted/50 cursor-pointer select-none"
                        onClick={() => toggleLesson(lesson.lessonId)}
                      >
                        {isExpanded ? (
                          <ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground" />
                        ) : (
                          <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" />
                        )}
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleAllInLesson(lesson.questions, allSelected);
                          }}
                          className="shrink-0"
                          aria-label={allSelected ? "Desmarcar todas" : "Selecionar todas"}
                        >
                          {allSelected ? (
                            <CheckSquare className="h-4 w-4 text-primary" />
                          ) : someSelected ? (
                            <CheckSquare className="h-4 w-4 text-muted-foreground" />
                          ) : (
                            <Square className="h-4 w-4 text-muted-foreground" />
                          )}
                        </button>
                        <span className="text-sm font-medium truncate">
                          {lesson.lessonName}
                        </span>
                        <span className="text-xs text-muted-foreground ml-auto shrink-0">
                          {lesson.questions.length} questao(oes)
                        </span>
                      </div>

                      {/* Questions */}
                      {isExpanded && (
                        <div className="divide-y divide-muted/50">
                          {lesson.questions.map((q) => {
                            const isSelected = selectedQIds.has(q.id);
                            return (
                              <label
                                key={q.id}
                                className="flex items-start gap-3 px-4 pl-10 py-2 text-sm cursor-pointer hover:bg-muted/20"
                              >
                                <input
                                  type="checkbox"
                                  checked={isSelected}
                                  onChange={() => toggleQuestion(q.id)}
                                  className="mt-0.5 h-4 w-4 rounded border-gray-300"
                                />
                                <div className="min-w-0 flex-1">
                                  <p className="text-sm leading-snug">
                                    {q.descriptionPreview || "(Sem descricao)"}
                                  </p>
                                  <div className="flex gap-3 mt-1 text-xs text-muted-foreground">
                                    <span>Tipo: {q.type || "Objetivo"}</span>
                                    <span>{q.alternativesCount} alternativa(s)</span>
                                    {q.hasVideoResponse && (
                                      <span className="text-blue-600">Video-resposta</span>
                                    )}
                                  </div>
                                </div>
                              </label>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Summary + Submit */}
          <div className="flex items-center justify-between pt-3 border-t">
            <div className="text-sm text-muted-foreground">
              {strategy === "Manual" ? (
                <span>{poolSize} questao(oes) fixas</span>
              ) : (
                <span>Pool: {poolSize} | Por aluno: {randomCount}</span>
              )}
              {" | "}Nota: {maxScore}
            </div>
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => onOpenChange(false)}>
                Cancelar
              </Button>
              <Button
                onClick={handleCreate}
                disabled={!canSubmit || createMutation.isPending}
              >
                {createMutation.isPending && (
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                )}
                Criar Prova
              </Button>
            </div>
          </div>

          {createMutation.isError && (
            <div className="rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800">
              Erro: {(createMutation.error as Error).message}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

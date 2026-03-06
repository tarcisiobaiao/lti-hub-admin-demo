import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { ChevronLeft, ChevronRight, Flag, Send, CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAssessmentTake, useSubmitAssessment } from "@/hooks/use-api";
import { mockAssessmentTake, generateDemoResult } from "@/data/assessmentMockData";

export default function LtiAssessment() {
  const { enrollmentId, assessmentId } = useParams();
  const navigate = useNavigate();
  const [currentQ, setCurrentQ] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [flagged, setFlagged] = useState<Set<string>>(new Set());
  const [submitting, setSubmitting] = useState(false);

  const isDemo = enrollmentId === "demo" && assessmentId === "demo";

  const { data: apiTake, isLoading: apiLoading, error: apiError } = useAssessmentTake(
    isDemo ? "" : (assessmentId ?? ""),
    isDemo ? "" : (enrollmentId ?? "")
  );
  const submitMutation = useSubmitAssessment();

  const take = isDemo ? mockAssessmentTake : apiTake;
  const isLoading = isDemo ? false : apiLoading;
  const error = isDemo ? null : apiError;

  // Already submitted — show summary
  if (take?.alreadySubmitted) {
    return (
      <div className="flex-1 bg-slate-50 flex flex-col items-center justify-center p-8">
        <div className="bg-white border border-slate-200 rounded-md shadow-sm p-8 max-w-md text-center">
          <CheckCircle2 className="h-12 w-12 text-green-600 mx-auto mb-4" />
          <h2 className="text-lg font-semibold text-slate-800 mb-2">Prova já entregue</h2>
          <p className="text-sm text-slate-500 mb-1">
            Nota: <span className="font-semibold text-slate-800">{take.scoreGiven}</span> / {take.scoreMaximum}
          </p>
          {take.comment && <p className="text-xs text-slate-400 mt-2">{take.comment}</p>}
          <Button
            className="mt-6"
            onClick={() => navigate(`/lti/assessment-result/${enrollmentId}/${assessmentId}`)}
          >
            Ver Resultado Detalhado
          </Button>
        </div>
      </div>
    );
  }

  // Loading
  if (isLoading) {
    return (
      <div className="flex-1 bg-slate-50 flex flex-col items-center justify-center p-8 gap-4">
        <Skeleton className="h-4 w-48" />
        <Skeleton className="h-3 w-full max-w-lg" />
        <Skeleton className="h-40 w-full max-w-lg rounded" />
      </div>
    );
  }

  // Error
  if (error || !take || !take.questions) {
    return (
      <div className="flex-1 bg-slate-50 flex flex-col items-center justify-center p-8">
        <p className="text-red-600 text-sm">Erro ao carregar prova: {(error as Error)?.message ?? "Dados indisponíveis"}</p>
      </div>
    );
  }

  const questions = take.questions!;
  const question = questions[currentQ];
  const totalQuestions = take.questionCount ?? questions.length;
  const allAnswered = questions.every((q) => answers[q.studentQuestionId] !== undefined);

  const selectAnswer = (alternativeId: number) => {
    setAnswers((prev) => ({ ...prev, [question.studentQuestionId]: alternativeId }));
  };

  const toggleFlag = () => {
    setFlagged((prev) => {
      const next = new Set(prev);
      if (next.has(question.studentQuestionId)) {
        next.delete(question.studentQuestionId);
      } else {
        next.add(question.studentQuestionId);
      }
      return next;
    });
  };

  const handleSubmit = async () => {
    if (!assessmentId || !enrollmentId) return;
    setSubmitting(true);
    try {
      if (isDemo) {
        const result = generateDemoResult(answers);
        sessionStorage.setItem("demo-assessment-result", JSON.stringify(result));
      } else {
        await submitMutation.mutateAsync({
          assessmentId,
          data: {
            enrollmentId,
            answers: questions.map((q) => ({
              studentQuestionId: q.studentQuestionId,
              selectedAlternativeId: answers[q.studentQuestionId],
            })),
          },
        });
      }
      navigate(`/lti/assessment-result/${enrollmentId}/${assessmentId}`);
    } catch {
      setSubmitting(false);
    }
  };

  const letters = ["A", "B", "C", "D", "E", "F", "G", "H", "I", "J"];

  return (
    <div className="flex-1 bg-slate-50 text-slate-900 overflow-auto">
      {/* Exam title bar */}
      <div className="border-b border-slate-200 bg-white px-6 py-3">
        <h1 className="text-base font-semibold text-slate-800">{take.title}</h1>
        <p className="text-xs text-slate-500">{totalQuestions} questões</p>
      </div>

      <div className="max-w-6xl mx-auto flex gap-6 px-6 py-6">
        {/* Main question area */}
        <div className="flex-1 min-w-0">
          <div className="bg-white border border-slate-200 rounded-md shadow-sm">
            {/* Question header */}
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-3">
              <span className="text-sm font-medium text-slate-600">
                Questão {currentQ + 1} de {totalQuestions}
              </span>
              <Button
                variant="ghost"
                size="sm"
                onClick={toggleFlag}
                className={cn(
                  "text-xs gap-1.5",
                  flagged.has(question.studentQuestionId)
                    ? "text-amber-600 hover:text-amber-700"
                    : "text-slate-400 hover:text-slate-600"
                )}
              >
                <Flag className="h-3.5 w-3.5" />
                {flagged.has(question.studentQuestionId) ? "Marcada" : "Marcar para revisão"}
              </Button>
            </div>

            {/* Statement (HTML from Acervo) */}
            <div className="px-6 py-5">
              <div
                className="text-base leading-relaxed text-slate-900 prose prose-sm max-w-none"
                dangerouslySetInnerHTML={{ __html: question.description }}
              />
            </div>

            {/* Alternatives */}
            <div className="px-6 pb-6 divide-y divide-slate-100">
              {question.alternatives.map((alt, i) => {
                const isSelected = answers[question.studentQuestionId] === alt.id;
                const letter = i < letters.length ? letters[i] : String(i + 1);
                return (
                  <label
                    key={alt.id}
                    htmlFor={`alt-${question.studentQuestionId}-${alt.id}`}
                    className={cn(
                      "flex items-start gap-3 py-3.5 cursor-pointer transition-colors",
                      isSelected ? "text-slate-900" : "text-slate-700 hover:text-slate-900"
                    )}
                  >
                    <input
                      type="radio"
                      id={`alt-${question.studentQuestionId}-${alt.id}`}
                      name={`q-${question.studentQuestionId}`}
                      checked={isSelected}
                      onChange={() => selectAnswer(alt.id)}
                      className="mt-1 h-4 w-4 shrink-0 accent-slate-700"
                    />
                    <span className="text-base leading-relaxed">
                      <span className="font-semibold mr-1">{letter})</span>
                      <span dangerouslySetInnerHTML={{ __html: alt.description }} />
                    </span>
                  </label>
                );
              })}
            </div>

            {/* Bottom navigation */}
            <div className="flex items-center justify-between border-t border-slate-100 px-6 py-3">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentQ((v) => v - 1)}
                disabled={currentQ === 0}
                className="text-slate-600 border-slate-300"
              >
                <ChevronLeft className="h-4 w-4 mr-1" /> Anterior
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentQ((v) => v + 1)}
                disabled={currentQ >= totalQuestions - 1}
                className="text-slate-600 border-slate-300"
              >
                Próxima <ChevronRight className="h-4 w-4 ml-1" />
              </Button>
            </div>
          </div>
        </div>

        {/* Sidebar — Exam navigation */}
        <aside className="w-64 shrink-0 hidden md:block">
          <div className="bg-white border border-slate-200 rounded-md shadow-sm sticky top-6">
            <div className="px-4 py-3 border-b border-slate-100">
              <h2 className="text-sm font-semibold text-slate-700">Navegação da Prova</h2>
            </div>
            <div className="p-4">
              <div className="grid grid-cols-5 gap-2">
                {questions.map((q, i) => {
                  const answered = answers[q.studentQuestionId] !== undefined;
                  const isFlagged = flagged.has(q.studentQuestionId);
                  const isCurrent = i === currentQ;
                  return (
                    <button
                      key={q.studentQuestionId}
                      onClick={() => setCurrentQ(i)}
                      className={cn(
                        "relative h-9 w-9 rounded text-xs font-medium transition-colors border",
                        "focus:outline-none focus:ring-2 focus:ring-blue-500",
                        isCurrent
                          ? "border-slate-900 bg-slate-900 text-white"
                          : answered
                            ? "border-slate-300 bg-slate-600 text-white"
                            : "border-slate-200 bg-white text-slate-500 hover:bg-slate-50"
                      )}
                    >
                      {i + 1}
                      {isFlagged && (
                        <Flag className="absolute -top-1 -right-1 h-3 w-3 text-amber-500 fill-amber-500" />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Legend */}
              <div className="mt-4 space-y-1.5 text-xs text-slate-500">
                <div className="flex items-center gap-2">
                  <span className="h-3 w-3 rounded border border-slate-200 bg-white inline-block" />
                  Não respondida
                </div>
                <div className="flex items-center gap-2">
                  <span className="h-3 w-3 rounded bg-slate-600 inline-block" />
                  Respondida
                </div>
                <div className="flex items-center gap-2">
                  <Flag className="h-3 w-3 text-amber-500 fill-amber-500" />
                  Marcada para revisão
                </div>
              </div>
            </div>

            {/* Submit */}
            <div className="p-4 border-t border-slate-100">
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button
                    className="w-full bg-slate-900 hover:bg-slate-800 text-white"
                    disabled={!allAnswered || submitting}
                  >
                    <Send className="h-4 w-4 mr-2" />
                    {submitting ? "Enviando..." : "Finalizar e Entregar"}
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Entregar Prova?</AlertDialogTitle>
                    <AlertDialogDescription>
                      Você respondeu todas as {totalQuestions} questões.
                      {flagged.size > 0 && ` Atenção: ${flagged.size} questão(ões) marcada(s) para revisão.`}
                      {" "}Após a entrega, não será possível alterar suas respostas.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Revisar</AlertDialogCancel>
                    <AlertDialogAction onClick={handleSubmit} disabled={submitting}>
                      Confirmar Entrega
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
              {!allAnswered && (
                <p className="text-xs text-slate-400 mt-2 text-center">
                  Responda todas as questões para entregar
                </p>
              )}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

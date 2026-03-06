import { useMemo } from "react";
import { useParams } from "react-router-dom";
import { CheckCircle2, XCircle } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { useAssessmentResults } from "@/hooks/use-api";
import { mockAssessmentResult } from "@/data/assessmentMockData";
import type { AssessmentResultResponse } from "@/lib/api";

export default function LtiAssessmentResult() {
  const { assessmentId, enrollmentId } = useParams();

  const isDemo = enrollmentId === "demo" && assessmentId === "demo";

  const { data: apiResult, isLoading: apiLoading, error: apiError } = useAssessmentResults(
    isDemo ? "" : (assessmentId ?? ""),
    isDemo ? "" : (enrollmentId ?? "")
  );

  const demoResult = useMemo<AssessmentResultResponse | null>(() => {
    if (!isDemo) return null;
    const stored = sessionStorage.getItem("demo-assessment-result");
    if (stored) {
      try { return JSON.parse(stored); } catch { /* ignore */ }
    }
    return mockAssessmentResult;
  }, [isDemo]);

  const result = isDemo ? demoResult : apiResult;
  const isLoading = isDemo ? false : apiLoading;
  const error = isDemo ? null : apiError;

  if (isLoading) {
    return (
      <div className="flex-1 bg-slate-50 flex flex-col items-center justify-center p-8 gap-4">
        <Skeleton className="h-4 w-48" />
        <Skeleton className="h-3 w-full max-w-lg" />
        <Skeleton className="h-40 w-full max-w-lg rounded" />
      </div>
    );
  }

  if (error || !result) {
    return (
      <div className="flex-1 bg-slate-50 flex flex-col items-center justify-center p-8">
        <p className="text-red-600 text-sm">
          Erro ao carregar resultado: {(error as Error)?.message ?? "Dados indisponíveis"}
        </p>
      </div>
    );
  }

  const pct = result.percentage;
  const correctCount = result.answers.filter((a) => a.isCorrect).length;
  const total = result.answers.length;
  const submittedDate = new Date(result.submittedAt).toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  const letters = ["A", "B", "C", "D", "E", "F", "G", "H", "I", "J"];

  return (
    <div className="flex-1 bg-slate-50 text-slate-900 overflow-auto">
      {/* Executive header */}
      <div className="border-b border-slate-200 bg-white">
        <div className="max-w-4xl mx-auto px-6 py-5">
          <h1 className="text-lg font-semibold text-slate-800 mb-1">Resultado da Avaliação</h1>

          <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div>
              <span className="text-xs text-slate-400 uppercase tracking-wide">Percentual</span>
              <p className={cn(
                "text-sm font-semibold mt-0.5",
                pct >= 70 ? "text-green-700" : pct >= 50 ? "text-amber-700" : "text-red-700"
              )}>
                {pct.toFixed(1)}%
              </p>
            </div>
            <div>
              <span className="text-xs text-slate-400 uppercase tracking-wide">Pontuação</span>
              <p className="text-sm font-semibold text-slate-800 mt-0.5">
                {result.scoreGiven.toFixed(1)} / {result.scoreMaximum}
              </p>
            </div>
            <div>
              <span className="text-xs text-slate-400 uppercase tracking-wide">Acertos</span>
              <p className="text-sm font-semibold text-slate-800 mt-0.5">
                {correctCount} de {total}
              </p>
            </div>
            <div>
              <span className="text-xs text-slate-400 uppercase tracking-wide">Data de Entrega</span>
              <p className="text-sm font-semibold text-slate-800 mt-0.5">{submittedDate}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Questions review */}
      <div className="max-w-4xl mx-auto px-6 py-6 space-y-4">
        <h2 className="text-sm font-semibold text-slate-600 uppercase tracking-wide mb-2">
          Revisão das Respostas
        </h2>

        {result.answers.map((answer, idx) => (
          <div key={idx} className="bg-white border border-slate-200 rounded-md shadow-sm">
            {/* Question header */}
            <div className={cn(
              "flex items-start gap-3 px-5 py-4 border-b border-slate-100",
              answer.isCorrect ? "bg-green-50/50" : "bg-red-50/50"
            )}>
              <div className="mt-0.5 shrink-0">
                {answer.isCorrect ? (
                  <CheckCircle2 className="h-5 w-5 text-green-600" />
                ) : (
                  <XCircle className="h-5 w-5 text-red-600" />
                )}
              </div>
              <div className="min-w-0">
                <div className="text-base font-medium leading-relaxed text-slate-900">
                  <span className="text-slate-400 mr-1.5">{answer.questionOrder}.</span>
                  <span dangerouslySetInnerHTML={{ __html: answer.description }} />
                </div>
              </div>
            </div>

            {/* Alternatives review */}
            <div className="px-5 py-3 divide-y divide-slate-50">
              {answer.alternatives.map((alt, i) => {
                const isSelected = alt.id === answer.selectedAlternativeId;
                const isCorrectAlt = alt.isCorrect;
                const letter = i < letters.length ? letters[i] : String(i + 1);
                return (
                  <div
                    key={alt.id}
                    className={cn(
                      "flex items-start gap-2.5 py-2.5 text-sm",
                      isCorrectAlt && "text-green-700 font-medium",
                      isSelected && !isCorrectAlt && "text-red-600 line-through",
                      !isSelected && !isCorrectAlt && "text-slate-500"
                    )}
                  >
                    {isCorrectAlt && <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />}
                    {isSelected && !isCorrectAlt && <XCircle className="h-4 w-4 shrink-0 mt-0.5" />}
                    {!isSelected && !isCorrectAlt && <span className="h-4 w-4 shrink-0" />}
                    <span className="leading-relaxed">
                      <span className="font-semibold mr-1">{letter})</span>
                      <span dangerouslySetInnerHTML={{ __html: alt.description }} />
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Video response link */}
            {answer.videoResponseUuid && (
              <div className="px-5 py-3 bg-slate-50 border-t border-slate-100">
                <a
                  href={`${import.meta.env.VITE_API_BASE_URL || "http://localhost:5079"}/api/lti/file-url/${answer.videoResponseUuid}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-blue-600 hover:underline"
                >
                  Ver vídeo-resposta
                </a>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

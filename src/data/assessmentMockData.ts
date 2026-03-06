import type { AssessmentTakeResponse, AssessmentResultResponse } from "@/lib/api";

/**
 * Mock data para preview das telas de assessment do aluno.
 * Usa os tipos reais da API para garantir compatibilidade.
 * Ativado quando enrollmentId === "demo" e assessmentId === "demo".
 */

export const mockAssessmentTake: AssessmentTakeResponse = {
  alreadySubmitted: false,
  id: "demo",
  title: "Avaliação Parcial — Direito Civil I",
  description: "Avaliação sobre os fundamentos do Direito Civil brasileiro.",
  strategy: "Manual",
  maxScore: 100,
  dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
  questionCount: 5,
  questions: [
    {
      studentQuestionId: "sq-001",
      order: 1,
      weight: 1,
      description:
        "<p>Segundo o Código Civil Brasileiro, a personalidade civil da pessoa natural começa:</p>",
      type: "MultipleChoice",
      alternatives: [
        { id: 1, description: "Com a concepção.", isCorrect: null },
        { id: 2, description: "Do nascimento com vida.", isCorrect: null },
        { id: 3, description: "Aos 18 anos completos.", isCorrect: null },
        { id: 4, description: "Com o registro civil.", isCorrect: null },
      ],
    },
    {
      studentQuestionId: "sq-002",
      order: 2,
      weight: 1,
      description:
        "<p>São absolutamente incapazes de exercer pessoalmente os atos da vida civil, <strong>EXCETO</strong>:</p>",
      type: "MultipleChoice",
      alternatives: [
        { id: 5, description: "Os menores de 16 anos.", isCorrect: null },
        {
          id: 6,
          description: "Os que não puderem exprimir sua vontade.",
          isCorrect: null,
        },
        {
          id: 7,
          description: "Os maiores de 16 e menores de 18 anos.",
          isCorrect: null,
        },
        {
          id: 8,
          description: "Nenhuma das alternativas anteriores.",
          isCorrect: null,
        },
      ],
    },
    {
      studentQuestionId: "sq-003",
      order: 3,
      weight: 1,
      description:
        "<p>Qual das alternativas abaixo <strong>NÃO</strong> é considerada fonte formal do Direito?</p>",
      type: "MultipleChoice",
      alternatives: [
        { id: 9, description: "Legislação.", isCorrect: null },
        { id: 10, description: "Costumes.", isCorrect: null },
        { id: 11, description: "Fatos econômicos.", isCorrect: null },
        { id: 12, description: "Jurisprudência.", isCorrect: null },
      ],
    },
    {
      studentQuestionId: "sq-004",
      order: 4,
      weight: 1,
      description: "<p>Os bens fungíveis são aqueles que:</p>",
      type: "MultipleChoice",
      alternatives: [
        {
          id: 13,
          description:
            "Não podem ser substituídos por outros da mesma espécie.",
          isCorrect: null,
        },
        {
          id: 14,
          description:
            "Podem ser substituídos por outros da mesma espécie, qualidade e quantidade.",
          isCorrect: null,
        },
        {
          id: 15,
          description: "Perdem a substância com o uso.",
          isCorrect: null,
        },
        {
          id: 16,
          description: "São acessórios de bens principais.",
          isCorrect: null,
        },
      ],
    },
    {
      studentQuestionId: "sq-005",
      order: 5,
      weight: 1,
      description:
        "<p>A prescrição extintiva se diferencia da decadência porque:</p>",
      type: "MultipleChoice",
      alternatives: [
        {
          id: 17,
          description:
            "A prescrição extingue a pretensão, enquanto a decadência extingue o próprio direito.",
          isCorrect: null,
        },
        {
          id: 18,
          description:
            "A prescrição não pode ser interrompida, ao contrário da decadência.",
          isCorrect: null,
        },
        {
          id: 19,
          description:
            "A decadência só se aplica a direitos patrimoniais.",
          isCorrect: null,
        },
        {
          id: 20,
          description:
            "Ambas extinguem o direito de ação de forma idêntica.",
          isCorrect: null,
        },
      ],
    },
  ],
};

/** Gabarito: usado para gerar resultado no modo demo */
const demoCorrectAnswers: Record<string, number> = {
  "sq-001": 2,
  "sq-002": 7,
  "sq-003": 11,
  "sq-004": 14,
  "sq-005": 17,
};

/**
 * Gera resultado mock a partir das respostas dadas no modo demo.
 * Se nenhuma resposta for fornecida, usa o gabarito com 4 de 5 certas.
 */
export function generateDemoResult(
  answers?: Record<string, number>
): AssessmentResultResponse {
  const finalAnswers = answers ?? {
    "sq-001": 2, // correta
    "sq-002": 7, // correta
    "sq-003": 11, // correta
    "sq-004": 14, // correta
    "sq-005": 20, // errada
  };

  const questions = mockAssessmentTake.questions!;
  const maxScore = mockAssessmentTake.maxScore ?? 100;

  const resultAnswers = questions.map((q) => {
    const selected = finalAnswers[q.studentQuestionId];
    const correct = demoCorrectAnswers[q.studentQuestionId];
    const isCorrect = selected === correct;

    return {
      questionOrder: q.order,
      description: q.description,
      selectedAlternativeId: selected,
      isCorrect,
      alternatives: q.alternatives.map((alt) => ({
        id: alt.id,
        description: alt.description,
        isCorrect: alt.id === correct,
      })),
      videoResponseUuid: undefined,
    };
  });

  const correctCount = resultAnswers.filter((a) => a.isCorrect).length;
  const scoreGiven = (correctCount / questions.length) * maxScore;

  return {
    scoreGiven,
    scoreMaximum: maxScore,
    percentage: (scoreGiven / maxScore) * 100,
    submittedAt: new Date().toISOString(),
    answers: resultAnswers,
  };
}

/** Resultado mock pré-gerado (4 de 5 acertos = 80%) */
export const mockAssessmentResult: AssessmentResultResponse =
  generateDemoResult();

export interface Lesson {
  id: string;
  title: string;
  order: number;
  resources: ("video" | "pdf" | "text")[];
  durationMinutes: number;
  completed: boolean;
  pdfUrl?: string;
  videoUrl?: string;
  textContent?: string;
}

export interface EnrollmentDetail {
  enrollmentId: string;
  disciplineName: string;
  moduleName: string;
  lessons: Lesson[];
}

export const enrollmentDetail: EnrollmentDetail = {
  enrollmentId: "enr-001",
  disciplineName: "Direito Civil I",
  moduleName: "Módulo 1 — Fundamentos",
  lessons: [
    { id: "l1", title: "Introdução ao Direito Civil", order: 1, resources: ["video", "pdf"], durationMinutes: 45, completed: true, textContent: "O Direito Civil é o ramo do direito privado que trata das relações jurídicas entre particulares. Nesta aula, exploraremos as bases históricas e filosóficas que fundamentam o ordenamento civil brasileiro, desde o Código Civil de 1916 até as reformas contemporâneas.\n\nO estudo do Direito Civil pressupõe a compreensão de conceitos fundamentais como personalidade jurídica, capacidade civil, e os princípios da boa-fé objetiva e da função social do contrato.\n\nAo longo desta disciplina, analisaremos como esses princípios se aplicam na prática forense e nas relações cotidianas, preparando o aluno para uma atuação profissional sólida e ética." },
    { id: "l2", title: "Fontes do Direito", order: 2, resources: ["video", "pdf", "text"], durationMinutes: 40, completed: true, textContent: "As fontes do Direito são os meios pelos quais as normas jurídicas se manifestam. Distinguem-se em fontes formais (lei, costumes, jurisprudência, doutrina) e fontes materiais (fatos sociais, econômicos e políticos).\n\nA hierarquia das fontes no ordenamento brasileiro segue a pirâmide normativa de Kelsen, tendo a Constituição Federal no topo." },
    { id: "l3", title: "Sujeitos de Direito", order: 3, resources: ["video", "text"], durationMinutes: 50, completed: false, textContent: "Os sujeitos de direito são as pessoas naturais e jurídicas que participam das relações jurídicas. A personalidade civil da pessoa natural começa com o nascimento com vida, mas a lei assegura os direitos do nascituro desde a concepção.\n\nA capacidade civil divide-se em capacidade de direito (titularidade) e capacidade de fato (exercício). São absolutamente incapazes os menores de 16 anos." },
    { id: "l4", title: "Bens Jurídicos", order: 4, resources: ["video", "pdf"], durationMinutes: 35, completed: false, textContent: "Bens jurídicos são os objetos das relações jurídicas que possuem valor econômico ou moral. Classificam-se em bens móveis e imóveis, fungíveis e infungíveis, consumíveis e inconsumíveis, divisíveis e indivisíveis." },
    { id: "l5", title: "Fatos Jurídicos", order: 5, resources: ["video", "pdf", "text"], durationMinutes: 55, completed: false },
    { id: "l6", title: "Negócio Jurídico", order: 6, resources: ["video", "pdf"], durationMinutes: 60, completed: false },
    { id: "l7", title: "Prescrição e Decadência", order: 7, resources: ["video"], durationMinutes: 45, completed: false },
    { id: "l8", title: "Obrigações", order: 8, resources: ["video", "pdf", "text"], durationMinutes: 50, completed: false },
  ],
};

// ─── Assessment Mock Data ───

export interface Alternative {
  id: string;
  text: string;
}

export interface AssessmentQuestion {
  id: string;
  studentQuestionId: string;
  order: number;
  statement: string;
  alternatives: Alternative[];
  correctAlternativeId: string;
  justification?: string;
}

export interface AssessmentTake {
  assessmentId: string;
  assessmentName: string;
  disciplineName: string;
  totalQuestions: number;
  timeLimitMinutes: number | null;
  questions: AssessmentQuestion[];
}

export interface AssessmentResult {
  assessmentId: string;
  assessmentName: string;
  disciplineName: string;
  scoreGiven: number;
  scoreMaximum: number;
  approved: boolean;
  minimumScore: number;
  submittedAt: string;
  answers: {
    question: AssessmentQuestion;
    selectedAlternativeId: string;
    isCorrect: boolean;
  }[];
}

export const assessmentTake: AssessmentTake = {
  assessmentId: "asmt-001",
  assessmentName: "Avaliação Parcial — Direito Civil I",
  disciplineName: "Direito Civil I",
  totalQuestions: 5,
  timeLimitMinutes: 60,
  questions: [
    {
      id: "q1", studentQuestionId: "sq-001", order: 1,
      statement: "Segundo o Código Civil Brasileiro, a personalidade civil da pessoa natural começa:",
      alternatives: [
        { id: "a1", text: "Com a concepção." },
        { id: "a2", text: "Do nascimento com vida." },
        { id: "a3", text: "Aos 18 anos completos." },
        { id: "a4", text: "Com o registro civil." },
      ],
      correctAlternativeId: "a2",
      justification: "Art. 2º do Código Civil: 'A personalidade civil da pessoa começa do nascimento com vida; mas a lei põe a salvo, desde a concepção, os direitos do nascituro.'",
    },
    {
      id: "q2", studentQuestionId: "sq-002", order: 2,
      statement: "São absolutamente incapazes de exercer pessoalmente os atos da vida civil, EXCETO:",
      alternatives: [
        { id: "a5", text: "Os menores de 16 anos." },
        { id: "a6", text: "Os que não puderem exprimir sua vontade." },
        { id: "a7", text: "Os maiores de 16 e menores de 18 anos." },
        { id: "a8", text: "Nenhuma das alternativas anteriores." },
      ],
      correctAlternativeId: "a7",
      justification: "Os maiores de 16 e menores de 18 são relativamente incapazes (Art. 4º, CC), não absolutamente incapazes.",
    },
    {
      id: "q3", studentQuestionId: "sq-003", order: 3,
      statement: "Qual das alternativas abaixo NÃO é considerada fonte formal do Direito?",
      alternatives: [
        { id: "a9", text: "Legislação." },
        { id: "a10", text: "Costumes." },
        { id: "a11", text: "Fatos econômicos." },
        { id: "a12", text: "Jurisprudência." },
      ],
      correctAlternativeId: "a11",
      justification: "Fatos econômicos são fontes materiais do Direito, não fontes formais. As fontes formais incluem a lei, os costumes, a jurisprudência e a doutrina.",
    },
    {
      id: "q4", studentQuestionId: "sq-004", order: 4,
      statement: "Os bens fungíveis são aqueles que:",
      alternatives: [
        { id: "a13", text: "Não podem ser substituídos por outros da mesma espécie." },
        { id: "a14", text: "Podem ser substituídos por outros da mesma espécie, qualidade e quantidade." },
        { id: "a15", text: "Perdem a substância com o uso." },
        { id: "a16", text: "São acessórios de bens principais." },
      ],
      correctAlternativeId: "a14",
      justification: "Art. 85 do CC: 'São fungíveis os móveis que podem substituir-se por outros da mesma espécie, qualidade e quantidade.'",
    },
    {
      id: "q5", studentQuestionId: "sq-005", order: 5,
      statement: "A prescrição extintiva se diferencia da decadência porque:",
      alternatives: [
        { id: "a17", text: "A prescrição extingue a pretensão, enquanto a decadência extingue o próprio direito." },
        { id: "a18", text: "A prescrição não pode ser interrompida, ao contrário da decadência." },
        { id: "a19", text: "A decadência só se aplica a direitos patrimoniais." },
        { id: "a20", text: "Ambas extinguem o direito de ação de forma idêntica." },
      ],
      correctAlternativeId: "a17",
      justification: "A prescrição atinge a pretensão (direito subjetivo de exigir), enquanto a decadência atinge o próprio direito potestativo. Art. 189, CC.",
    },
  ],
};

export function generateAssessmentResult(
  take: AssessmentTake,
  answers: Record<string, string>
): AssessmentResult {
  const results = take.questions.map((q) => ({
    question: q,
    selectedAlternativeId: answers[q.studentQuestionId] || "",
    isCorrect: answers[q.studentQuestionId] === q.correctAlternativeId,
  }));

  const correctCount = results.filter((r) => r.isCorrect).length;
  const scoreMax = 100;
  const scoreGiven = Math.round((correctCount / take.totalQuestions) * scoreMax);

  return {
    assessmentId: take.assessmentId,
    assessmentName: take.assessmentName,
    disciplineName: take.disciplineName,
    scoreGiven,
    scoreMaximum: scoreMax,
    approved: scoreGiven >= 60,
    minimumScore: 60,
    submittedAt: new Date().toISOString(),
    answers: results,
  };
}

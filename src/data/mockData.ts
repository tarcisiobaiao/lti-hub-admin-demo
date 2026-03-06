export interface Institution {
  id: string;
  name: string;
  slug: string;
  status: "active" | "inactive";
  platformCount: number;
  studentCount: number;
  description?: string;
}

export interface Platform {
  id: string;
  name: string;
  type: "LTI 1.3" | "Google Classroom";
  status: "active" | "inactive";
  institution: string;
  issuer?: string;
  clientId?: string;
}

export interface Discipline {
  id: string;
  name: string;
  contentUuid: string;
  status: "active" | "inactive";
  updatePolicy: string;
  lessonCount: number;
}

export interface Course {
  id: string;
  name: string;
  code: string;
  institution: string;
  status: "active" | "inactive";
  offeringCount: number;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  institution: string;
  enrollmentCount: number;
  lastAccess: string;
}

export interface Grade {
  id: string;
  label: string;
  scoreMaximum: number;
  offering: string;
  scoreCount: number;
}

export interface LogEntry {
  id: string;
  timestamp: string;
  level: "info" | "warning" | "error";
  message: string;
  correlationId: string;
  source: string;
  payload?: Record<string, unknown>;
}

export interface Student {
  id: string;
  name: string;
  email: string;
  enrollmentDate: string;
  lastAccess: string;
  avgGrade: number;
  institution: string;
}

export interface Assessment {
  id: string;
  name: string;
  discipline: string;
  status: "draft" | "published" | "closed";
  rule: "Manual" | "Randomizada";
  questionCount: number;
}
export interface InstitutionAdmin {
  id: string;
  name: string;
  email: string;
  role: "Reitor" | "Gestor";
  status: "active" | "pending";
  lastAccess: string | null;
  institutionId: string;
}

export const institutionAdmins: InstitutionAdmin[] = [
  { id: "ia-1", name: "Dra. Marina Costa", email: "marina.costa@unisul.edu.br", role: "Reitor", status: "active", lastAccess: "2025-02-24T16:30:00", institutionId: "1" },
  { id: "ia-2", name: "Prof. Roberto Maia", email: "roberto.maia@unisul.edu.br", role: "Gestor", status: "active", lastAccess: "2025-02-23T10:15:00", institutionId: "1" },
  { id: "ia-3", name: "Dra. Patrícia Lemos", email: "patricia.lemos@univale.edu.br", role: "Reitor", status: "active", lastAccess: "2025-02-24T09:00:00", institutionId: "2" },
  { id: "ia-4", name: "Carlos Braga", email: "carlos.braga@univale.edu.br", role: "Gestor", status: "pending", lastAccess: null, institutionId: "2" },
  { id: "ia-5", name: "Profa. Lúcia Dantas", email: "lucia.dantas@fne.edu.br", role: "Reitor", status: "active", lastAccess: "2025-02-22T14:00:00", institutionId: "3" },
  { id: "ia-6", name: "Dr. Marcos Tavares", email: "marcos.tavares@ipe.edu.br", role: "Reitor", status: "active", lastAccess: "2025-02-24T11:00:00", institutionId: "4" },
  { id: "ia-7", name: "Ana Paula Ribeiro", email: "anapaula.ribeiro@upc.edu.br", role: "Gestor", status: "pending", lastAccess: null, institutionId: "5" },
  { id: "ia-8", name: "Prof. Fernando Dias", email: "fernando.dias@fmc.edu.br", role: "Reitor", status: "active", lastAccess: "2025-02-23T08:45:00", institutionId: "6" },
];

export const institutions: Institution[] = [
  { id: "1", name: "Centro Universitário do Sul", slug: "unisul", status: "active", platformCount: 3, studentCount: 2400, description: "Instituição parceira desde 2021" },
  { id: "2", name: "Universidade Vale do Horizonte", slug: "univale", status: "active", platformCount: 2, studentCount: 1800, description: "Referência em EAD" },
  { id: "3", name: "Faculdade Nova Era", slug: "fne", status: "active", platformCount: 1, studentCount: 1200, description: "Especializada em tecnologia" },
  { id: "4", name: "Instituto Paranaense de Educação", slug: "ipe", status: "active", platformCount: 2, studentCount: 900, description: "Foco em pós-graduação" },
  { id: "5", name: "Universidade Planalto Central", slug: "upc", status: "inactive", platformCount: 1, studentCount: 600, description: "Em processo de migração" },
  { id: "6", name: "Faculdade Metropolitana de Curitiba", slug: "fmc", status: "active", platformCount: 2, studentCount: 1550, description: "Forte em cursos presenciais" },
];

export const platforms: Platform[] = [
  { id: "1", name: "Moodle UniSul", type: "LTI 1.3", status: "active", institution: "Centro Universitário do Sul", issuer: "https://moodle.unisul.edu.br", clientId: "unisul-lti-001" },
  { id: "2", name: "GC UniSul", type: "Google Classroom", status: "active", institution: "Centro Universitário do Sul" },
  { id: "3", name: "Moodle UniVale", type: "LTI 1.3", status: "active", institution: "Universidade Vale do Horizonte", issuer: "https://moodle.univale.edu.br", clientId: "univale-lti-001" },
  { id: "4", name: "Moodle FNE", type: "LTI 1.3", status: "inactive", institution: "Faculdade Nova Era", issuer: "https://moodle.fne.edu.br", clientId: "fne-lti-001" },
  { id: "5", name: "GC IPE", type: "Google Classroom", status: "active", institution: "Instituto Paranaense de Educação" },
];

export const disciplines: Discipline[] = [
  { id: "1", name: "Direito Civil I", contentUuid: "a1b2c3d4-e5f6-7890-abcd-ef1234567890", status: "active", updatePolicy: "Automática", lessonCount: 24 },
  { id: "2", name: "Administração Estratégica", contentUuid: "b2c3d4e5-f6a7-8901-bcde-f12345678901", status: "active", updatePolicy: "Manual", lessonCount: 18 },
  { id: "3", name: "Pedagogia Contemporânea", contentUuid: "c3d4e5f6-a7b8-9012-cdef-123456789012", status: "active", updatePolicy: "Automática", lessonCount: 20 },
  { id: "4", name: "Engenharia de Software", contentUuid: "d4e5f6a7-b8c9-0123-defa-234567890123", status: "active", updatePolicy: "Manual", lessonCount: 32 },
  { id: "5", name: "Contabilidade Gerencial", contentUuid: "e5f6a7b8-c9d0-1234-efab-345678901234", status: "inactive", updatePolicy: "Automática", lessonCount: 16 },
  { id: "6", name: "Psicologia Organizacional", contentUuid: "f6a7b8c9-d0e1-2345-fabc-456789012345", status: "active", updatePolicy: "Automática", lessonCount: 22 },
  { id: "7", name: "Marketing Digital", contentUuid: "a7b8c9d0-e1f2-3456-abcd-567890123456", status: "active", updatePolicy: "Manual", lessonCount: 15 },
  { id: "8", name: "Direito Constitucional", contentUuid: "b8c9d0e1-f2a3-4567-bcde-678901234567", status: "active", updatePolicy: "Automática", lessonCount: 28 },
];

export const courses: Course[] = [
  { id: "1", name: "Bacharelado em Direito", code: "DIR-2024", institution: "Centro Universitário do Sul", status: "active", offeringCount: 4 },
  { id: "2", name: "Administração de Empresas", code: "ADM-2024", institution: "Universidade Vale do Horizonte", status: "active", offeringCount: 3 },
  { id: "3", name: "Licenciatura em Pedagogia", code: "PED-2024", institution: "Faculdade Nova Era", status: "active", offeringCount: 2 },
  { id: "4", name: "Engenharia de Software", code: "ENG-2024", institution: "Instituto Paranaense de Educação", status: "active", offeringCount: 5 },
  { id: "5", name: "Ciências Contábeis", code: "CON-2024", institution: "Centro Universitário do Sul", status: "inactive", offeringCount: 1 },
];

export const users: User[] = [
  { id: "1", name: "Ana Clara Mendes", email: "ana.mendes@unisul.edu.br", role: "Learner", institution: "Centro Universitário do Sul", enrollmentCount: 3, lastAccess: "2025-02-24T14:30:00" },
  { id: "2", name: "Carlos Eduardo Silva", email: "carlos.silva@univale.edu.br", role: "Learner", institution: "Universidade Vale do Horizonte", enrollmentCount: 2, lastAccess: "2025-02-24T11:15:00" },
  { id: "3", name: "Prof. Maria Souza", email: "maria.souza@unisul.edu.br", role: "Instructor", institution: "Centro Universitário do Sul", enrollmentCount: 5, lastAccess: "2025-02-24T16:00:00" },
  { id: "4", name: "João Pedro Santos", email: "joao.santos@fne.edu.br", role: "Learner", institution: "Faculdade Nova Era", enrollmentCount: 4, lastAccess: "2025-02-23T09:45:00" },
  { id: "5", name: "Beatriz Costa", email: "beatriz.costa@ipe.edu.br", role: "Learner", institution: "Instituto Paranaense de Educação", enrollmentCount: 2, lastAccess: "2025-02-22T13:20:00" },
  { id: "6", name: "Prof. Ricardo Lima", email: "ricardo.lima@univale.edu.br", role: "Instructor", institution: "Universidade Vale do Horizonte", enrollmentCount: 6, lastAccess: "2025-02-24T17:30:00" },
  { id: "7", name: "Fernanda Oliveira", email: "fernanda.oliveira@unisul.edu.br", role: "Learner", institution: "Centro Universitário do Sul", enrollmentCount: 3, lastAccess: "2025-02-24T10:00:00" },
  { id: "8", name: "Lucas Almeida", email: "lucas.almeida@fne.edu.br", role: "Learner", institution: "Faculdade Nova Era", enrollmentCount: 1, lastAccess: "2025-02-21T15:10:00" },
];

export const grades: Grade[] = [
  { id: "1", label: "Prova 1 - Direito Civil", scoreMaximum: 100, offering: "DIR-2024-T1", scoreCount: 45 },
  { id: "2", label: "Trabalho Final - Administração", scoreMaximum: 100, offering: "ADM-2024-T2", scoreCount: 32 },
  { id: "3", label: "Seminário - Pedagogia", scoreMaximum: 50, offering: "PED-2024-T1", scoreCount: 28 },
  { id: "4", label: "Projeto de Software", scoreMaximum: 100, offering: "ENG-2024-T3", scoreCount: 55 },
  { id: "5", label: "Exercícios - Contabilidade", scoreMaximum: 30, offering: "CON-2024-T1", scoreCount: 18 },
];

export const logs: LogEntry[] = [
  { id: "1", timestamp: "2025-02-24T17:45:23", level: "info", message: "Launch LTI 1.3 bem-sucedido — Moodle UniSul", correlationId: "corr-001", source: "LtiController", payload: { userId: "ana.mendes", platform: "Moodle UniSul", resourceLinkId: "rl-001" } },
  { id: "2", timestamp: "2025-02-24T17:40:11", level: "warning", message: "Token JWT próximo da expiração — UniVale", correlationId: "corr-002", source: "AuthMiddleware", payload: { platform: "Moodle UniVale", expiresIn: "120s" } },
  { id: "3", timestamp: "2025-02-24T17:35:05", level: "error", message: "Falha ao sincronizar Acervo — timeout na conexão", correlationId: "corr-003", source: "AcervoService", payload: { url: "https://acervo.iesde.com.br/api/v2/sync", timeout: "30s", statusCode: 504 } },
  { id: "4", timestamp: "2025-02-24T17:30:00", level: "info", message: "Roster NRPS atualizado — 45 alunos importados", correlationId: "corr-004", source: "NrpsService", payload: { institutionId: "1", count: 45 } },
  { id: "5", timestamp: "2025-02-24T17:25:33", level: "info", message: "Score AGS enviado com sucesso — Prova 1 Direito Civil", correlationId: "corr-005", source: "AgsService" },
  { id: "6", timestamp: "2025-02-24T17:20:18", level: "warning", message: "Deployment não encontrado para issuer desconhecido", correlationId: "corr-006", source: "LtiController", payload: { issuer: "https://unknown.lms.br" } },
  { id: "7", timestamp: "2025-02-24T17:15:42", level: "error", message: "Erro ao gerar chave RSA — permissão negada no KeyStore", correlationId: "corr-007", source: "KeyService" },
  { id: "8", timestamp: "2025-02-24T17:10:00", level: "info", message: "Google Classroom sync concluído — IPE", correlationId: "corr-008", source: "GCService" },
  { id: "9", timestamp: "2025-02-24T17:05:55", level: "info", message: "Novo deployment criado — FNE Moodle", correlationId: "corr-009", source: "DeploymentService" },
  { id: "10", timestamp: "2025-02-24T17:00:30", level: "warning", message: "Rate limit atingido para API do Acervo (429)", correlationId: "corr-010", source: "AcervoService" },
  { id: "11", timestamp: "2025-02-24T16:55:12", level: "info", message: "Prova randomizada gerada — 20 questões de Marketing Digital", correlationId: "corr-011", source: "AssessmentEngine" },
  { id: "12", timestamp: "2025-02-24T16:50:00", level: "info", message: "Launch LTI 1.3 bem-sucedido — GC IPE", correlationId: "corr-012", source: "LtiController" },
];

export const students: Student[] = [
  { id: "1", name: "Ana Clara Mendes", email: "ana.mendes@unisul.edu.br", enrollmentDate: "2024-03-01", lastAccess: "2025-02-24", avgGrade: 87.5, institution: "Centro Universitário do Sul" },
  { id: "2", name: "Carlos Eduardo Silva", email: "carlos.silva@univale.edu.br", enrollmentDate: "2024-03-15", lastAccess: "2025-02-24", avgGrade: 72.3, institution: "Universidade Vale do Horizonte" },
  { id: "3", name: "João Pedro Santos", email: "joao.santos@fne.edu.br", enrollmentDate: "2024-04-01", lastAccess: "2025-02-23", avgGrade: 91.0, institution: "Faculdade Nova Era" },
  { id: "4", name: "Beatriz Costa", email: "beatriz.costa@ipe.edu.br", enrollmentDate: "2024-05-10", lastAccess: "2025-02-22", avgGrade: 65.8, institution: "Instituto Paranaense de Educação" },
  { id: "5", name: "Fernanda Oliveira", email: "fernanda.oliveira@unisul.edu.br", enrollmentDate: "2024-03-01", lastAccess: "2025-02-24", avgGrade: 78.2, institution: "Centro Universitário do Sul" },
  { id: "6", name: "Lucas Almeida", email: "lucas.almeida@fne.edu.br", enrollmentDate: "2024-06-01", lastAccess: "2025-02-21", avgGrade: 45.0, institution: "Faculdade Nova Era" },
  { id: "7", name: "Mariana Ferreira", email: "mariana.ferreira@upc.edu.br", enrollmentDate: "2024-07-15", lastAccess: "2025-02-20", avgGrade: 82.7, institution: "Universidade Planalto Central" },
  { id: "8", name: "Rafael Gomes", email: "rafael.gomes@fmc.edu.br", enrollmentDate: "2024-03-20", lastAccess: "2025-02-24", avgGrade: 55.3, institution: "Faculdade Metropolitana de Curitiba" },
];

export const assessments: Assessment[] = [
  { id: "1", name: "Avaliação Parcial - Direito Civil I", discipline: "Direito Civil I", status: "published", rule: "Manual", questionCount: 30 },
  { id: "2", name: "Prova Final - Administração Estratégica", discipline: "Administração Estratégica", status: "draft", rule: "Randomizada", questionCount: 25 },
  { id: "3", name: "Seminário Avaliativo - Pedagogia", discipline: "Pedagogia Contemporânea", status: "published", rule: "Manual", questionCount: 15 },
  { id: "4", name: "Projeto Prático - Eng. Software", discipline: "Engenharia de Software", status: "closed", rule: "Manual", questionCount: 10 },
  { id: "5", name: "Quiz Semanal - Marketing", discipline: "Marketing Digital", status: "published", rule: "Randomizada", questionCount: 20 },
];

// Chart data
export const launchesPerDay = Array.from({ length: 30 }, (_, i) => ({
  date: `${String(i + 1).padStart(2, "0")}/02`,
  launches: Math.floor(Math.random() * 180) + 40 + (i > 20 ? 50 : 0),
}));

export const topDisciplines = [
  { name: "Direito Civil", acessos: 1240 },
  { name: "Administração", acessos: 980 },
  { name: "Pedagogia", acessos: 870 },
  { name: "Eng. Software", acessos: 650 },
  { name: "Contabilidade", acessos: 520 },
];

export const studentsByInstitution = [
  { name: "C.U. do Sul", value: 2400 },
  { name: "U. Vale Horizonte", value: 1800 },
  { name: "Fac. Nova Era", value: 1200 },
  { name: "Inst. Paranaense", value: 900 },
  { name: "U. Planalto Central", value: 600 },
  { name: "Fac. Metro Curitiba", value: 1550 },
];

/**
 * Dados mockados para o modo demo — visualização do sistema sem API/banco real.
 */

const now = new Date().toISOString();
const past = new Date(Date.now() - 86400000 * 30).toISOString();

// ── Admin Status (raw format para adminApi.status) ────────────
export const mockAdminStatus = {
  databaseConnected: true,
  pendingMigrations: [] as string[],
  appliedMigrations: ["20240101000000_Initial"] as string[],
  recordCounts: {
    institutions: 3,
    platforms: 4,
    deployments: 5,
    courses: 8,
    offerings: 12,
    users: 156,
    disciplines: 24,
    enrollments: 892,
  },
  environment: "Development (Demo)",
};

// ── LTI Config ───────────────────────────────────────────────
export const mockLtiConfig = {
  toolUrl: "https://lti-hub.example.com",
  loginUrl: "https://lti-hub.example.com/api/lti/login",
  callbackUrl: "https://lti-hub.example.com/api/lti/callback",
  deepLinkUrl: "https://lti-hub.example.com/api/lti/deep-link",
  jwksUrl: "https://lti-hub.example.com/.well-known/jwks",
};

// ── Institutions ─────────────────────────────────────────────
export const mockInstitutions = {
  items: [
    { id: "inst-001", name: "Universidade IESDE Parceira", externalCode: "IESDE-001", active: true, defaultUpdatePolicy: "Automatic", createdAt: past, updatedAt: now },
    { id: "inst-002", name: "Centro Universitário do Sul", externalCode: "CUS-002", active: true, defaultUpdatePolicy: "Manual", createdAt: past, updatedAt: now },
    { id: "inst-003", name: "Faculdade Vale Horizonte", externalCode: "FVH-003", active: false, defaultUpdatePolicy: "Manual", createdAt: past, updatedAt: now },
  ],
  page: 1,
  pageSize: 50,
  totalItems: 3,
  totalPages: 1,
};

// ── Platforms ────────────────────────────────────────────────
export const mockPlatforms = [
  { id: "plat-001", institutionId: "inst-001", institutionName: "Universidade IESDE Parceira", name: "Moodle IESDE Homologação", issuer: "https://moodle.iesde.com.br", clientId: "moodle-iesde-001", authorizationEndpoint: "https://moodle.iesde.com.br/mod/lti/auth.php", tokenEndpoint: "https://moodle.iesde.com.br/mod/lti/token.php", jwksEndpoint: "https://moodle.iesde.com.br/mod/lti/certs.php", active: true, createdAt: past, updatedAt: now },
  { id: "plat-002", institutionId: "inst-002", institutionName: "Centro Universitário do Sul", name: "Moodle CUS", issuer: "https://ava.cus.edu.br", clientId: "moodle-cus-002", authorizationEndpoint: "https://ava.cus.edu.br/mod/lti/auth.php", tokenEndpoint: "https://ava.cus.edu.br/mod/lti/token.php", jwksEndpoint: "https://ava.cus.edu.br/mod/lti/certs.php", active: true, createdAt: past, updatedAt: now },
  { id: "plat-003", institutionId: "inst-002", institutionName: "Centro Universitário do Sul", name: "Google Classroom CUS", issuer: "https://classroom.google.com", clientId: "google-cus-003", authorizationEndpoint: "https://accounts.google.com/o/oauth2/v2/auth", tokenEndpoint: "https://oauth2.googleapis.com/token", jwksEndpoint: "https://www.googleapis.com/oauth2/v3/certs", active: true, createdAt: past, updatedAt: now },
];

export const mockPlatformDetail = {
  ...mockPlatforms[0],
  deployments: [
    { id: "dep-001", deploymentId: "1", displayName: "Produção", active: true, createdAt: past },
    { id: "dep-002", deploymentId: "2", displayName: "Homologação", active: true, createdAt: past },
  ],
};

// ── Courses ──────────────────────────────────────────────────
export const mockCourses = [
  { id: "course-001", institutionId: "inst-001", institutionName: "Universidade IESDE Parceira", code: "DIR-2025", name: "Direito Civil — 2025/1", description: "Disciplina de Direito Civil", active: true, createdAt: past, updatedAt: now },
  { id: "course-002", institutionId: "inst-001", institutionName: "Universidade IESDE Parceira", code: "ADM-2025", name: "Administração — 2025/1", description: "Fundamentos de Administração", active: true, createdAt: past, updatedAt: now },
  { id: "course-003", institutionId: "inst-002", institutionName: "Centro Universitário do Sul", code: "PED-2025", name: "Pedagogia — 2025/1", description: "Metodologias de Ensino", active: true, createdAt: past, updatedAt: now },
  { id: "course-004", institutionId: "inst-002", institutionName: "Centro Universitário do Sul", code: "ENG-2025", name: "Engenharia de Software — 2025/1", description: "Desenvolvimento de Sistemas", active: true, createdAt: past, updatedAt: now },
];

export const mockOfferings = [
  { id: "off-001", courseId: "course-001", ltiDeploymentId: "dep-001", code: "2025-1", period: "2025/1", ltiContextId: "ctx-001", active: true, createdAt: past },
  { id: "off-002", courseId: "course-001", ltiDeploymentId: "dep-001", code: "2025-2", period: "2025/2", ltiContextId: "ctx-002", active: true, createdAt: past },
];

// ── Disciplines ──────────────────────────────────────────────
export const mockDisciplines = [
  { id: "disc-001", courseId: "course-001", courseName: "Direito Civil — 2025/1", acervoContentUuid: "a1b2c3d4-e5f6-7890-abcd-ef1234567890", name: "Direito das Obrigações", description: "Teoria geral das obrigações", snapshotDate: now, hasDivergence: false, updatePolicy: "Automatic", active: true },
  { id: "disc-002", courseId: "course-001", courseName: "Direito Civil — 2025/1", acervoContentUuid: "b2c3d4e5-f6a7-8901-bcde-f12345678901", name: "Direito Contratual", description: "Contratos em espécie", snapshotDate: now, hasDivergence: true, updatePolicy: "Manual", active: true },
  { id: "disc-003", courseId: "course-002", courseName: "Administração — 2025/1", acervoContentUuid: "c3d4e5f6-a7b8-9012-cdef-123456789012", name: "Gestão de Pessoas", description: "RH e comportamento organizacional", snapshotDate: now, hasDivergence: false, updatePolicy: "Automatic", active: true },
  { id: "disc-004", courseId: "course-003", courseName: "Pedagogia — 2025/1", acervoContentUuid: "d4e5f6a7-b8c9-0123-def0-234567890123", name: "Didática Geral", description: "Metodologias de ensino", snapshotDate: now, hasDivergence: false, updatePolicy: "Automatic", active: true },
];

// ── Memberships (NRPS) ──────────────────────────────────────
export const mockMemberships = {
  id: "ctx-001",
  context: { id: "ctx-001", label: "Direito Civil 2025/1", title: "Turma A" },
  members: [
    { userId: "user-001", userName: "João Silva", userEmail: "joao.silva@email.com", role: "Learner", ltiRoles: ["http://purl.imsglobal.org/vocab/lis/v2/membership#Learner"], status: "Active", lastSyncAt: now },
    { userId: "user-002", userName: "Maria Santos", userEmail: "maria.santos@email.com", role: "Learner", ltiRoles: ["http://purl.imsglobal.org/vocab/lis/v2/membership#Learner"], status: "Active", lastSyncAt: now },
    { userId: "user-003", userName: "Pedro Oliveira", userEmail: "pedro.oliveira@email.com", role: "Instructor", ltiRoles: ["http://purl.imsglobal.org/vocab/lis/v2/membership#Instructor"], status: "Active", lastSyncAt: now },
    { userId: "user-004", userName: "Ana Costa", userEmail: "ana.costa@email.com", role: "Learner", ltiRoles: ["http://purl.imsglobal.org/vocab/lis/v2/membership#Learner"], status: "Active", lastSyncAt: now },
    { userId: "user-005", userName: "Carlos Mendes", userEmail: "carlos.mendes@email.com", role: "Learner", ltiRoles: ["http://purl.imsglobal.org/vocab/lis/v2/membership#Learner"], status: "Inactive", lastSyncAt: past },
  ],
  pagination: { page: 1, pageSize: 50, totalItems: 5, totalPages: 1 },
};

// ── Enrollments ──────────────────────────────────────────────
export const mockEnrollments = {
  enrollments: [
    { id: "enr-001", userId: "user-001", userName: "João Silva", userEmail: "joao.silva@email.com", courseOfferingId: "off-001", courseName: "Direito Civil — 2025/1", offeringCode: "2025-1", disciplineId: "disc-001", disciplineName: "Direito das Obrigações", status: "Active", startDate: "2025-01-15", endDate: "2025-06-30" },
    { id: "enr-002", userId: "user-002", userName: "Maria Santos", userEmail: "maria.santos@email.com", courseOfferingId: "off-001", courseName: "Direito Civil — 2025/1", offeringCode: "2025-1", disciplineId: "disc-001", disciplineName: "Direito das Obrigações", status: "Active", startDate: "2025-01-15", endDate: "2025-06-30" },
    { id: "enr-003", userId: "user-004", userName: "Ana Costa", userEmail: "ana.costa@email.com", courseOfferingId: "off-001", courseName: "Direito Civil — 2025/1", offeringCode: "2025-1", disciplineId: "disc-001", disciplineName: "Direito das Obrigações", status: "Active", startDate: "2025-01-15", endDate: "2025-06-30" },
  ],
  pagination: { page: 1, pageSize: 50, totalItems: 3, totalPages: 1 },
};

// ── Line Items (AGS) ─────────────────────────────────────────
export const mockLineItems = [
  { id: "https://api.example.com/lineitems/li-001", scoreMaximum: 10, label: "Prova 1 — Direito das Obrigações", tag: "assessment", resourceId: "res-001", resourceLinkId: "rlink-001" },
  { id: "https://api.example.com/lineitems/li-002", scoreMaximum: 10, label: "Prova 2 — Contratos", tag: "assessment", resourceId: "res-002", resourceLinkId: "rlink-002" },
  { id: "https://api.example.com/lineitems/li-003", scoreMaximum: 100, label: "Progresso do Conteúdo", tag: "progress", resourceId: "res-003", resourceLinkId: "rlink-003" },
];

// ── Results (Scores) ──────────────────────────────────────────
export const mockResults = [
  { id: "score-001", scoreOf: "https://api.example.com/lineitems/li-001", userId: "user-001", resultScore: 8.5, resultMaximum: 10, comment: "Bom desempenho", timestamp: now },
  { id: "score-002", scoreOf: "https://api.example.com/lineitems/li-001", userId: "user-002", resultScore: 7.0, resultMaximum: 10, comment: undefined, timestamp: now },
  { id: "score-003", scoreOf: "https://api.example.com/lineitems/li-001", userId: "user-004", resultScore: 9.2, resultMaximum: 10, comment: "Excelente", timestamp: now },
];

// ── Health ───────────────────────────────────────────────────
export const mockHealth = { status: "Healthy", timestamp: now };

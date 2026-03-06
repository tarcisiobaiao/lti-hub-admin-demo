import { getDemoMode } from "./demo-mode";
import {
  mockAdminStatus,
  mockLtiConfig,
  mockInstitutions,
  mockPlatforms,
  mockPlatformDetail,
  mockCourses,
  mockOfferings,
  mockDisciplines,
  mockMemberships,
  mockEnrollments,
  mockLineItems,
  mockResults,
  mockHealth,
} from "./mock-data";

const BASE = import.meta.env.VITE_API_BASE_URL || "";

function getMockResponse<T>(path: string, method: string): T | null {
  if (!getDemoMode()) return null;
  const p = path.split("?")[0];
  const methodUpper = (method || "GET").toUpperCase();

  // Admin
  if (p === "/api/admin/status") return mockAdminStatus as T;
  if (p === "/api/admin/lti-config") return { toolConfiguration: { toolUrl: mockLtiConfig.toolUrl, loginInitiationUrl: mockLtiConfig.loginUrl, redirectUri: mockLtiConfig.callbackUrl, deepLinkingUrl: mockLtiConfig.deepLinkUrl, jwksUrl: mockLtiConfig.jwksUrl, openidConfigUrl: "", publicKeysetUrl: mockLtiConfig.jwksUrl, contentSelectionUrl: mockLtiConfig.deepLinkUrl } } as T;

  // Institutions
  if (p.startsWith("/v1/institutions") && methodUpper === "GET") {
    if (p.match(/\/v1\/institutions\/[^/]+$/)) return mockInstitutions.items[0] as T;
    return mockInstitutions as T;
  }
  if (p.startsWith("/v1/institutions") && (methodUpper === "POST" || methodUpper === "PUT")) return mockInstitutions.items[0] as T;

  // Platforms
  if (p === "/api/LtiPlatforms" && methodUpper === "GET") return mockPlatforms as T;
  if (p.match(/^\/api\/LtiPlatforms\/[^/]+$/) && methodUpper === "GET") return mockPlatformDetail as T;
  if (p.includes("/LtiPlatforms") && (methodUpper === "POST" || methodUpper === "PUT")) return mockPlatforms[0] as T;
  if (p.includes("/deployments") && methodUpper === "POST") return mockPlatformDetail.deployments![0] as T;

  // Courses
  if (p === "/api/Courses" && methodUpper === "GET") return mockCourses as T;
  if (p.match(/^\/api\/Courses\/[^/]+$/) && methodUpper === "GET") return mockCourses[0] as T;
  if (p.includes("/offerings") && methodUpper === "GET") return mockOfferings as T;
  if (p.includes("/Courses") && (methodUpper === "POST" || methodUpper === "PUT")) return mockCourses[0] as T;
  if (p.includes("/offerings") && methodUpper === "POST") return mockOfferings[0] as T;

  // Content - file-url resolver (demo returns null)
  if (p.match(/^\/api\/lti\/file-url\//) && methodUpper === "GET") return { url: null } as T;

  // Disciplines
  if (p.startsWith("/api/Disciplines") && methodUpper === "GET") {
    if (p.match(/\/api\/Disciplines\/[^/]+$/)) return { ...mockDisciplines[0], lessons: [
      { id: "l1", acervoLessonUuid: "00000000-0000-0000-0000-000000000001", name: "Aula 1 — Introdução", lessonOrder: 1, duration: 45, active: true, resources: [
        { id: "r1a", acervoFileUuid: "file-001", name: "Videoaula 1", type: "Video", resourceOrder: 1, active: true },
        { id: "r1b", acervoFileUuid: "file-002", name: "Material PDF", type: "Pdf", resourceOrder: 2, active: true },
      ]},
      { id: "l2", acervoLessonUuid: "00000000-0000-0000-0000-000000000002", name: "Aula 2 — Fontes do Direito", lessonOrder: 2, duration: 40, active: true, resources: [
        { id: "r2a", acervoFileUuid: "file-003", name: "Videoaula 2", type: "Video", resourceOrder: 1, active: true },
        { id: "r2b", acervoFileUuid: "file-004", name: "Apostila PDF", type: "Pdf", resourceOrder: 2, active: true },
      ]},
    ], materials: [] } as T;
    return mockDisciplines as T;
  }
  if (p.includes("/Disciplines") && (methodUpper === "PATCH" || methodUpper === "POST")) return undefined as T;

  // Memberships
  if (p.includes("/memberships") && methodUpper === "GET") return mockMemberships as T;

  // Enrollments
  if (p.includes("/enrollments") && methodUpper === "GET") return mockEnrollments as T;

  // AGS Line Items & Results
  if (p.includes("/lineitems") && methodUpper === "GET") {
    if (p.includes("/results")) return mockResults as T;
    return mockLineItems as T;
  }
  if (p.includes("/lineitems") && (methodUpper === "POST" || methodUpper === "PUT")) return mockLineItems[0] as T;

  // Admin keys
  if (p.includes("/keys") && methodUpper === "GET") return [] as T;
  if (p.includes("/keys") && methodUpper === "POST") return { kid: "demo-key-1" } as T;

  // Roles (RBAC)
  if (p === "/api/v1/roles/available-permissions" && methodUpper === "GET") {
    return [
      { permission: "dashboard:view", category: "Dashboard", description: "Visualizar o dashboard" },
      { permission: "institutions:view", category: "Instituicoes", description: "Visualizar instituicoes" },
      { permission: "institutions:manage", category: "Instituicoes", description: "Gerenciar instituicoes" },
      { permission: "partners:view", category: "Parceiros", description: "Visualizar parceiros" },
      { permission: "partners:manage", category: "Parceiros", description: "Gerenciar parceiros" },
      { permission: "platforms:view", category: "Plataformas", description: "Visualizar plataformas LTI" },
      { permission: "platforms:manage", category: "Plataformas", description: "Gerenciar plataformas LTI" },
      { permission: "disciplines:view", category: "Disciplinas", description: "Visualizar disciplinas" },
      { permission: "disciplines:manage", category: "Disciplinas", description: "Gerenciar disciplinas" },
      { permission: "courses:view", category: "Cursos", description: "Visualizar cursos" },
      { permission: "courses:manage", category: "Cursos", description: "Gerenciar cursos" },
      { permission: "enrollments:view", category: "Matriculas", description: "Visualizar matriculas" },
      { permission: "enrollments:manage", category: "Matriculas", description: "Gerenciar matriculas" },
      { permission: "grades:view", category: "Notas", description: "Visualizar notas" },
      { permission: "grades:manage", category: "Notas", description: "Gerenciar notas" },
      { permission: "students:view", category: "Alunos", description: "Visualizar alunos" },
      { permission: "assessments:view", category: "Provas", description: "Visualizar provas" },
      { permission: "assessments:create", category: "Provas", description: "Criar provas" },
      { permission: "assessments:manage", category: "Provas", description: "Gerenciar provas" },
      { permission: "metrics:view", category: "Metricas", description: "Visualizar metricas" },
      { permission: "logs:view", category: "Logs", description: "Visualizar logs de integracao" },
      { permission: "preview:view", category: "Preview", description: "Visualizar preview de conteudo" },
      { permission: "settings:manage", category: "Configuracoes", description: "Gerenciar configuracoes" },
      { permission: "roles:view", category: "Roles", description: "Visualizar roles" },
      { permission: "roles:manage", category: "Roles", description: "Gerenciar roles" },
    ] as T;
  }
  if (p === "/api/v1/roles" && methodUpper === "GET") {
    return [
      { id: "a0000000-0000-0000-0000-000000000001", name: "Administrador IESDE", description: "Acesso total ao sistema", isSystem: true, permissions: ["dashboard:view","institutions:view","institutions:manage","partners:view","partners:manage","platforms:view","platforms:manage","disciplines:view","disciplines:manage","courses:view","courses:manage","enrollments:view","enrollments:manage","grades:view","grades:manage","students:view","assessments:view","assessments:create","assessments:manage","metrics:view","logs:view","preview:view","settings:manage","roles:view","roles:manage"], userCount: 1, createdAt: "2026-03-04T00:00:00Z", updatedAt: "2026-03-04T00:00:00Z" },
      { id: "a0000000-0000-0000-0000-000000000002", name: "Admin Instituicao", description: "Gestao da instituicao parceira", isSystem: true, institutionId: "inst-001", permissions: ["dashboard:view","disciplines:view","courses:view","courses:manage","enrollments:view","enrollments:manage","grades:view","grades:manage","students:view","assessments:view","assessments:create","assessments:manage","metrics:view","preview:view"], userCount: 1, createdAt: "2026-03-04T00:00:00Z", updatedAt: "2026-03-04T00:00:00Z" },
      { id: "a0000000-0000-0000-0000-000000000003", name: "Professor", description: "Professor vinculado a uma instituicao", isSystem: true, institutionId: "inst-001", permissions: ["dashboard:view","disciplines:view","grades:view","students:view","assessments:view","assessments:create","preview:view"], userCount: 1, createdAt: "2026-03-04T00:00:00Z", updatedAt: "2026-03-04T00:00:00Z" },
    ] as T;
  }
  if (p.startsWith("/api/v1/roles") && (methodUpper === "POST" || methodUpper === "PUT")) {
    return { id: crypto.randomUUID(), name: "Novo Role", isSystem: false, permissions: [], userCount: 0, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() } as T;
  }
  if (p.startsWith("/api/v1/roles") && methodUpper === "DELETE") return {} as T;

  // Health
  if (p === "/health") return mockHealth as T;

  return null;
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const method = init?.method ?? "GET";
  const mock = getMockResponse<T>(path, method);
  if (mock !== null) {
    await new Promise((r) => setTimeout(r, 300));
    return mock;
  }

  const headers: Record<string, string> = { ...(init?.headers as Record<string, string>) };
  if (method !== "GET") {
    headers["Content-Type"] = headers["Content-Type"] ?? "application/json";
  }

  const res = await fetch(`${BASE}${path}`, {
    ...init,
    headers,
    signal: init?.signal ?? AbortSignal.timeout(15000),
  });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`${res.status} ${res.statusText}: ${text}`);
  }
  const ct = res.headers.get("content-type") ?? "";
  if (ct.includes("application/json")) return res.json();
  return {} as T;
}

// ── Generic ─────────────────────────────────────────────────
export interface PagedResponse<T> {
  items: T[];
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
}

// ── Institutions ────────────────────────────────────────────
// Swagger: InstitutionDto
export interface InstitutionDto {
  id: string;
  name: string;
  externalCode: string;
  active: boolean;
  defaultUpdatePolicy: string;
  createdAt: string;
  updatedAt: string;
}

export const institutionsApi = {
  list: (page = 1, pageSize = 50, active?: boolean) =>
    request<PagedResponse<InstitutionDto>>(
      `/v1/institutions?page=${page}&pageSize=${pageSize}${active !== undefined ? `&active=${active}` : ""}`
    ),
  get: (id: string) => request<InstitutionDto>(`/v1/institutions/${id}`),
  // Swagger: CreateInstitutionRequest { name, externalCode, active?, defaultUpdatePolicy? }
  create: (data: { name: string; externalCode: string; active?: boolean; defaultUpdatePolicy?: string }) =>
    request<InstitutionDto>("/v1/institutions", { method: "POST", body: JSON.stringify(data) }),
  // Swagger: UpdateInstitutionRequest { name?, externalCode?, active?, defaultUpdatePolicy? }
  update: (id: string, data: { name?: string; externalCode?: string; active?: boolean; defaultUpdatePolicy?: string }) =>
    request<InstitutionDto>(`/v1/institutions/${id}`, { method: "PUT", body: JSON.stringify(data) }),
};

// ── LTI Platforms ───────────────────────────────────────────
// Swagger: LtiPlatformDto
export interface LtiPlatformDto {
  id: string;
  institutionId: string;
  institutionName?: string;
  name: string;
  issuer: string;
  clientId: string;
  authorizationEndpoint: string;
  tokenEndpoint: string;
  jwksEndpoint: string;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

// Swagger: LtiPlatformDetailDto (extends LtiPlatformDto + deployments)
export interface LtiPlatformDetailDto extends LtiPlatformDto {
  deployments?: LtiDeploymentDto[];
}

// Swagger: LtiDeploymentDto
export interface LtiDeploymentDto {
  id: string;
  deploymentId: string;
  displayName?: string;
  active: boolean;
  createdAt: string;
}

export const platformsApi = {
  list: (institutionId?: string) =>
    request<LtiPlatformDto[]>(
      `/api/LtiPlatforms${institutionId ? `?institutionId=${institutionId}` : ""}`
    ),
  get: (id: string) => request<LtiPlatformDetailDto>(`/api/LtiPlatforms/${id}`),
  // Swagger: CreateLtiPlatformRequest
  create: (data: {
    institutionId: string; name: string; issuer: string; clientId: string;
    authorizationEndpoint: string; tokenEndpoint: string; jwksEndpoint: string;
  }) =>
    request<LtiPlatformDto>("/api/LtiPlatforms", { method: "POST", body: JSON.stringify(data) }),
  update: (id: string, data: Record<string, unknown>) =>
    request<void>(`/api/LtiPlatforms/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  delete: (id: string) =>
    request<void>(`/api/LtiPlatforms/${id}`, { method: "DELETE" }),
  // Swagger: CreateLtiDeploymentRequest { deploymentId, displayName? }
  createDeployment: (platformId: string, data: { deploymentId: string; displayName?: string }) =>
    request<LtiDeploymentDto>(`/api/LtiPlatforms/${platformId}/deployments`, {
      method: "POST",
      body: JSON.stringify(data),
    }),
};

// ── Admin ───────────────────────────────────────────────────
interface AdminStatusRaw {
  databaseConnected: boolean;
  pendingMigrations: string[];
  appliedMigrations: string[];
  recordCounts: {
    institutions: number;
    platforms: number;
    deployments: number;
    courses: number;
    offerings: number;
    users: number;
    enrollments: number;
    disciplines: number;
  };
  environment: string;
}

export interface AdminStatusDto {
  databaseConnected: boolean;
  totalInstitutions: number;
  totalPlatforms: number;
  totalDeployments: number;
  totalCourses: number;
  totalOfferings: number;
  totalUsers: number;
  totalDisciplines: number;
  totalEnrollments: number;
  environment: string;
}

interface LtiConfigRaw {
  toolConfiguration: {
    toolUrl: string;
    loginInitiationUrl: string;
    redirectUri: string;
    deepLinkingUrl: string;
    jwksUrl: string;
    openidConfigUrl: string;
    publicKeysetUrl: string;
    contentSelectionUrl: string;
  };
}

export interface LtiConfigDto {
  toolUrl: string;
  loginUrl: string;
  callbackUrl: string;
  deepLinkUrl: string;
  jwksUrl: string;
}

export const adminApi = {
  status: async (): Promise<AdminStatusDto> => {
    const raw = await request<AdminStatusRaw>("/api/admin/status");
    const rc = raw.recordCounts;
    return {
      databaseConnected: raw.databaseConnected,
      totalInstitutions: rc.institutions,
      totalPlatforms: rc.platforms,
      totalDeployments: rc.deployments,
      totalCourses: rc.courses,
      totalOfferings: rc.offerings,
      totalUsers: rc.users,
      totalDisciplines: rc.disciplines,
      totalEnrollments: rc.enrollments,
      environment: raw.environment,
    };
  },
  ltiConfig: async (): Promise<LtiConfigDto> => {
    const raw = await request<LtiConfigRaw>("/api/admin/lti-config");
    const tc = raw.toolConfiguration;
    return {
      toolUrl: tc.toolUrl,
      loginUrl: tc.loginInitiationUrl,
      callbackUrl: tc.redirectUri,
      deepLinkUrl: tc.deepLinkingUrl,
      jwksUrl: tc.jwksUrl,
    };
  },
  platformKeys: (platformId: string) =>
    request<unknown[]>(`/api/admin/platforms/${platformId}/keys`),
  // Swagger: GenerateKeyRequest { kid? }
  generateKey: (platformId: string, data: { kid?: string }) =>
    request<unknown>(`/api/admin/platforms/${platformId}/keys`, {
      method: "POST",
      body: JSON.stringify(data),
    }),
};

// ── Disciplines ─────────────────────────────────────────────
// Swagger: DisciplineDto
export interface DisciplineDto {
  id: string;
  courseId: string;
  courseName?: string;
  acervoContentUuid: string;
  name: string;
  description?: string;
  snapshotDate: string;
  acervoUpdatedAt?: string;
  hasDivergence: boolean;
  updatePolicy: string; // enum DisciplineUpdatePolicy (0=Manual, 1=Automatic)
  active: boolean;
}

// Swagger: DisciplineDetailDto (extends DisciplineDto + lessons, materials, etc.)
export interface DisciplineDetailDto extends DisciplineDto {
  syllabus?: string;
  duration?: number;
  lessons?: LessonDto[];
  materials?: MaterialDto[];
}

// Backend may send string ("Video") or numeric (1) depending on JsonStringEnumConverter config
export type ResourceType = "Video" | "Pdf" | "Audio" | "Image" | "Other";

const RESOURCE_TYPE_MAP: Record<number, ResourceType> = {
  1: "Video",
  2: "Pdf",
  3: "Audio",
  4: "Image",
  5: "Other",
};

/** Normalizes resource type from number (1) or string ("Video") to ResourceType */
export function normalizeResourceType(raw: string | number): ResourceType {
  if (typeof raw === "number") return RESOURCE_TYPE_MAP[raw] ?? "Other";
  if (typeof raw === "string" && /^\d+$/.test(raw)) return RESOURCE_TYPE_MAP[Number(raw)] ?? "Other";
  return (raw as ResourceType) || "Other";
}

export interface LessonResourceDto {
  id: string;
  acervoFileUuid: string;
  name: string;
  type: ResourceType | number;
  resourceOrder: number;
  active: boolean;
}

export interface LessonDto {
  id: string;
  acervoLessonUuid: string;
  name: string;
  lessonOrder: number;
  duration?: number;
  active: boolean;
  resources: LessonResourceDto[];
}

export interface MaterialDto {
  id: string;
  acervoCompleteMaterialUuid: string;
  acervoFileUuid?: string;
  name: string;
  type: ResourceType;
  materialOrder: number;
  active: boolean;
}

export const contentApi = {
  resolveFileUrl: (fileUuid: string) =>
    request<{ url: string | null; error?: string }>(`/api/lti/file-url/${fileUuid}`),
};

export const disciplinesApi = {
  list: (courseId?: string, activeOnly = false, page = 1, pageSize = 50) =>
    request<DisciplineDto[]>(
      `/api/Disciplines?page=${page}&pageSize=${pageSize}${courseId ? `&courseId=${courseId}` : ""}${activeOnly ? "&activeOnly=true" : ""}`
    ),
  get: (id: string) => request<DisciplineDetailDto>(`/api/Disciplines/${id}`),
  // Swagger: SetActiveRequest { isActive }
  setActive: (id: string, isActive: boolean) =>
    request<void>(`/api/Disciplines/${id}/active`, {
      method: "PATCH",
      body: JSON.stringify({ isActive }),
    }),
  // Swagger: UpdatePolicyRequest { updatePolicy }
  updatePolicy: (id: string, updatePolicy: string) =>
    request<void>(`/api/Disciplines/${id}/update-policy`, {
      method: "PATCH",
      body: JSON.stringify({ updatePolicy }),
    }),
};

// ── Courses ─────────────────────────────────────────────────
// Swagger: CourseDto
export interface CourseDto {
  id: string;
  institutionId: string;
  institutionName?: string;
  code: string;
  name: string;
  description?: string;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

// Swagger: CourseOfferingDto
export interface CourseOfferingDto {
  id: string;
  courseId: string;
  ltiDeploymentId?: string;
  code?: string;
  period?: string;
  ltiContextId?: string;
  active: boolean;
  createdAt: string;
}

export const coursesApi = {
  list: (institutionId?: string, activeOnly = false, page = 1, pageSize = 50) =>
    request<CourseDto[]>(
      `/api/Courses?page=${page}&pageSize=${pageSize}${institutionId ? `&institutionId=${institutionId}` : ""}${activeOnly ? "&activeOnly=true" : ""}`
    ),
  get: (id: string) => request<CourseDto>(`/api/Courses/${id}`),
  // Swagger: CreateCourseRequest { institutionId, code, name, description? }
  create: (data: { institutionId?: string; code: string; name: string; description?: string }) =>
    request<CourseDto>("/api/Courses", { method: "POST", body: JSON.stringify(data) }),
  update: (id: string, data: Record<string, unknown>) =>
    request<void>(`/api/Courses/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  delete: (id: string) =>
    request<void>(`/api/Courses/${id}`, { method: "DELETE" }),
  offerings: (courseId: string, activeOnly = false) =>
    request<CourseOfferingDto[]>(
      `/api/Courses/${courseId}/offerings${activeOnly ? "?activeOnly=true" : ""}`
    ),
  createOffering: (courseId: string, data: Record<string, unknown>) =>
    request<CourseOfferingDto>(`/api/Courses/${courseId}/offerings`, {
      method: "POST",
      body: JSON.stringify(data),
    }),
};

// ── Enrollments ─────────────────────────────────────────────
// From EnrollmentsController (record type)
export interface EnrollmentDto {
  id: string;
  userId: string;
  userName?: string;
  userEmail?: string;
  courseOfferingId: string;
  courseName?: string;
  offeringCode?: string;
  disciplineId?: string;
  disciplineName?: string;
  status: string;
  startDate?: string;
  endDate?: string;
}

export interface PaginationInfo {
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
}

export interface EnrollmentsResponse {
  enrollments: EnrollmentDto[];
  pagination: PaginationInfo;
}

export const enrollmentsApi = {
  byOffering: (offeringId: string, status?: string, page = 1, pageSize = 50) =>
    request<EnrollmentsResponse>(
      `/api/v1/offerings/${offeringId}/enrollments?page=${page}&pageSize=${pageSize}${status ? `&status=${status}` : ""}`
    ),
  byUser: (userId: string, status?: string) =>
    request<EnrollmentDto[]>(
      `/api/v1/users/${userId}/enrollments${status ? `?status=${status}` : ""}`
    ),
  create: (data: Record<string, unknown>) =>
    request<unknown>("/api/v1/enrollments", { method: "POST", body: JSON.stringify(data) }),
};

// ── AGS (Line Items + Scores) ───────────────────────────────
// From AgsController (record type)
export interface LineItemDto {
  id: string;        // full URL
  scoreMaximum: number;
  label: string;
  tag?: string;
  resourceId?: string;
  resourceLinkId?: string;
}

export interface ResultDto {
  id: string;        // full URL
  scoreOf: string;   // full URL
  userId: string;
  resultScore: number;
  resultMaximum: number;
  comment?: string;
  timestamp: string;
}

export const agsApi = {
  lineItems: (contextId: string) =>
    request<LineItemDto[]>(`/api/v1/lti/contexts/${contextId}/lineitems`),
  createLineItem: (contextId: string, data: { label: string; scoreMaximum: number; tag?: string; resourceLinkId?: string }) =>
    request<LineItemDto>(`/api/v1/lti/contexts/${contextId}/lineitems`, {
      method: "POST",
      body: JSON.stringify(data),
    }),
  results: (lineItemId: string) =>
    request<ResultDto[]>(`/api/v1/lti/lineitems/${lineItemId}/results`),
  postScore: (lineItemId: string, data: Record<string, unknown>) =>
    request<unknown>(`/api/v1/lti/lineitems/${lineItemId}/scores`, {
      method: "POST",
      body: JSON.stringify(data),
    }),
};

// ── Memberships (NRPS) ─────────────────────────────────────
// From MembershipsController (record types)
export interface MembershipDto {
  userId: string;
  userName?: string;
  userEmail?: string;
  role: string;
  ltiRoles: string[];
  status: string;
  lastSyncAt?: string;
}

export interface NrpsContext {
  id: string;
  label?: string;
  title?: string;
}

export interface NrpsMembershipResponse {
  id: string;
  context: NrpsContext;
  members: MembershipDto[];
  pagination: PaginationInfo;
}

export const membershipsApi = {
  list: (offeringId: string, role?: string, page = 1, pageSize = 50) =>
    request<NrpsMembershipResponse>(
      `/api/v1/offerings/${offeringId}/memberships?page=${page}&pageSize=${pageSize}${role ? `&role=${role}` : ""}`
    ),
};

// ── Assessments ─────────────────────────────────────────────

export interface DisciplineQuestionDto {
  id: string;
  acervoUuid: string;
  order: number;
  type: string;
  weight: number;
  descriptionPreview: string;
  hasDescription: boolean;
  hasAlternatives: boolean;
  alternativesCount: number;
  hasVideoResponse: boolean;
}

export interface LessonWithQuestionsDto {
  lessonId: string;
  lessonName: string;
  sequence: number;
  questions: DisciplineQuestionDto[];
}

export interface DisciplineQuestionsResponse {
  disciplineId: string;
  disciplineName: string;
  totalQuestions: number;
  lessons: LessonWithQuestionsDto[];
}

export interface AssessmentSummaryDto {
  id: string;
  title: string;
  description?: string;
  strategy: string;
  maxScore: number;
  dueDate?: string;
  poolSize: number;
  questionCount: number;
  shuffleAlternatives: boolean;
  lineItemId?: string;
  createdAt: string;
}

export interface AssessmentAlternativeDto {
  id: number;
  description: string;
  isCorrect: boolean;
}

export interface AssessmentQuestionDetailDto {
  id: string;
  order: number;
  weight: number;
  lessonQuestionId: string;
  description: string;
  type: string;
  alternatives: AssessmentAlternativeDto[];
  hasVideoResponse: boolean;
}

export interface AssessmentDetailDto {
  id: string;
  title: string;
  description?: string;
  strategy: string;
  maxScore: number;
  dueDate?: string;
  questionCount: number;
  poolSize: number;
  shuffleAlternatives: boolean;
  questions: AssessmentQuestionDetailDto[];
}

export interface CreateAssessmentRequest {
  disciplineId: string;
  courseOfferingId: string;
  title: string;
  description?: string;
  maxScore?: number;
  dueDate?: string;
  strategy?: "Manual" | "RandomPool";
  questionIds?: string[];
  questionCount?: number;
  shuffleAlternatives?: boolean;
}

export interface CreateAssessmentResponse {
  id: string;
  title: string;
  strategy: string;
  poolSize: number;
  questionCount: number;
  maxScore: number;
  shuffleAlternatives: boolean;
  lineItemId: string;
  dueDate?: string;
}

export interface StudentAlternativeDto {
  id: number;
  description: string;
  isCorrect: null | boolean;
}

export interface StudentQuestionDto {
  studentQuestionId: string;
  order: number;
  weight: number;
  description: string;
  type: string;
  alternatives: StudentAlternativeDto[];
}

export interface AssessmentTakeResponse {
  alreadySubmitted: boolean;
  scoreGiven?: number;
  scoreMaximum?: number;
  comment?: string;
  id?: string;
  title?: string;
  description?: string;
  strategy?: string;
  maxScore?: number;
  dueDate?: string;
  questionCount?: number;
  questions?: StudentQuestionDto[];
}

export interface SubmitAssessmentRequest {
  enrollmentId: string;
  answers: {
    studentQuestionId: string;
    selectedAlternativeId?: number;
    textAnswer?: string;
  }[];
  resourceLinkDbId?: string;
}

export interface SubmitAssessmentResponse {
  scoreGiven: number;
  scoreMaximum: number;
  percentage: number;
  correctCount: number;
  totalQuestions: number;
  lineItemId: string;
  scoreId: string;
}

export interface AssessmentResultAnswer {
  questionOrder: number;
  description: string;
  selectedAlternativeId?: number;
  isCorrect: boolean;
  alternatives: AssessmentAlternativeDto[];
  videoResponseUuid?: string;
}

export interface AssessmentResultResponse {
  scoreGiven: number;
  scoreMaximum: number;
  percentage: number;
  submittedAt: string;
  answers: AssessmentResultAnswer[];
}

export const assessmentsApi = {
  questionsByDiscipline: (disciplineId: string) =>
    request<DisciplineQuestionsResponse>(`/api/v1/disciplines/${disciplineId}/questions`),

  listByDiscipline: (disciplineId: string) =>
    request<AssessmentSummaryDto[]>(`/api/v1/disciplines/${disciplineId}/assessments`),

  get: (assessmentId: string) =>
    request<AssessmentDetailDto>(`/api/v1/assessments/${assessmentId}`),

  create: (data: CreateAssessmentRequest) =>
    request<CreateAssessmentResponse>("/api/v1/assessments", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  take: (assessmentId: string, enrollmentId: string) =>
    request<AssessmentTakeResponse>(
      `/api/v1/assessments/${assessmentId}/take?enrollmentId=${enrollmentId}`
    ),

  submit: (assessmentId: string, data: SubmitAssessmentRequest) =>
    request<SubmitAssessmentResponse>(`/api/v1/assessments/${assessmentId}/submit`, {
      method: "POST",
      body: JSON.stringify(data),
    }),

  results: (assessmentId: string, enrollmentId: string) =>
    request<AssessmentResultResponse>(
      `/api/v1/assessments/${assessmentId}/results/${enrollmentId}`
    ),
};

// ── ETL ─────────────────────────────────────────────────────
export const etlApi = {
  snapshotDiscipline: (contentUuid: string, courseId?: string, forceUpdate = false) =>
    request<unknown>(
      `/v1/etl/acervo/snapshot-discipline/${contentUuid}?forceUpdate=${forceUpdate}${courseId ? `&courseId=${courseId}` : ""}`,
      { method: "POST" }
    ),
  checkDivergence: (disciplineId: string) =>
    request<unknown>(`/v1/etl/acervo/check-divergence/${disciplineId}`),
};

// ── Roles (RBAC) ───────────────────────────────────────────
export interface RoleDto {
  id: string;
  name: string;
  description?: string;
  isSystem: boolean;
  institutionId?: string;
  institutionName?: string;
  permissions: string[];
  userCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface PermissionInfoDto {
  permission: string;
  category: string;
  description: string;
}

export interface CreateRoleRequest {
  name: string;
  description?: string;
  institutionId?: string;
  permissions?: string[];
}

export interface UpdateRoleRequest {
  name?: string;
  description?: string;
  institutionId?: string;
  permissions?: string[];
}

export const rolesApi = {
  list: () => request<RoleDto[]>("/api/v1/roles"),
  get: (id: string) => request<RoleDto>(`/api/v1/roles/${id}`),
  create: (data: CreateRoleRequest) =>
    request<RoleDto>("/api/v1/roles", { method: "POST", body: JSON.stringify(data) }),
  update: (id: string, data: UpdateRoleRequest) =>
    request<RoleDto>(`/api/v1/roles/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  delete: (id: string) =>
    request<void>(`/api/v1/roles/${id}`, { method: "DELETE" }),
  availablePermissions: () =>
    request<PermissionInfoDto[]>("/api/v1/roles/available-permissions"),
};

// ── Health ──────────────────────────────────────────────────
export const healthApi = {
  check: () => request<{ status: string; timestamp: string }>("/health"),
};

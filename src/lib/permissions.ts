// ---------------------------------------------------------------------------
// RBAC — Permissoes granulares do sistema
// ---------------------------------------------------------------------------

export const P = {
  // Visualizacao geral
  DASHBOARD_VIEW: "dashboard:view",

  // Recursos IESDE (infra)
  INSTITUTIONS_VIEW: "institutions:view",
  INSTITUTIONS_MANAGE: "institutions:manage",
  PARTNERS_VIEW: "partners:view",
  PARTNERS_MANAGE: "partners:manage",
  PLATFORMS_VIEW: "platforms:view",
  PLATFORMS_MANAGE: "platforms:manage",

  // Academico
  DISCIPLINES_VIEW: "disciplines:view",
  DISCIPLINES_MANAGE: "disciplines:manage",
  COURSES_VIEW: "courses:view",
  COURSES_MANAGE: "courses:manage",
  ENROLLMENTS_VIEW: "enrollments:view",
  ENROLLMENTS_MANAGE: "enrollments:manage",

  // Notas e alunos
  GRADES_VIEW: "grades:view",
  GRADES_MANAGE: "grades:manage",
  STUDENTS_VIEW: "students:view",

  // Provas
  ASSESSMENTS_VIEW: "assessments:view",
  ASSESSMENTS_CREATE: "assessments:create",
  ASSESSMENTS_MANAGE: "assessments:manage",

  // Operacional
  METRICS_VIEW: "metrics:view",
  LOGS_VIEW: "logs:view",
  PREVIEW_VIEW: "preview:view",
  SETTINGS_MANAGE: "settings:manage",

  // RBAC admin
  ROLES_VIEW: "roles:view",
  ROLES_MANAGE: "roles:manage",
} as const;

export type Permission = (typeof P)[keyof typeof P];

// ---------------------------------------------------------------------------
// Role definitions (mock — sera substituido por dados do backend)
// ---------------------------------------------------------------------------

export interface RoleDefinition {
  id: string;
  name: string;
  description: string;
  isSystem: boolean;
  institutionId?: string;
  permissions: Permission[];
}

export const SYSTEM_ROLES: RoleDefinition[] = [
  {
    id: "role-iesde-admin",
    name: "Administrador IESDE",
    description: "Acesso total ao sistema",
    isSystem: true,
    permissions: Object.values(P),
  },
  {
    id: "role-institution-admin",
    name: "Admin Instituicao",
    description: "Gestao da instituicao parceira",
    isSystem: true,
    institutionId: "inst-001",
    permissions: [
      P.DASHBOARD_VIEW,
      P.DISCIPLINES_VIEW,
      P.COURSES_VIEW,
      P.COURSES_MANAGE,
      P.ENROLLMENTS_VIEW,
      P.ENROLLMENTS_MANAGE,
      P.GRADES_VIEW,
      P.GRADES_MANAGE,
      P.STUDENTS_VIEW,
      P.ASSESSMENTS_VIEW,
      P.ASSESSMENTS_CREATE,
      P.ASSESSMENTS_MANAGE,
      P.METRICS_VIEW,
      P.PREVIEW_VIEW,
    ],
  },
  {
    id: "role-professor",
    name: "Professor",
    description: "Professor vinculado a uma instituicao",
    isSystem: true,
    institutionId: "inst-001",
    permissions: [
      P.DASHBOARD_VIEW,
      P.DISCIPLINES_VIEW,
      P.GRADES_VIEW,
      P.STUDENTS_VIEW,
      P.ASSESSMENTS_VIEW,
      P.ASSESSMENTS_CREATE,
      P.PREVIEW_VIEW,
    ],
  },
];

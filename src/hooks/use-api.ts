import { useQuery, useQueries, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  institutionsApi,
  platformsApi,
  adminApi,
  disciplinesApi,
  contentApi,
  coursesApi,
  enrollmentsApi,
  agsApi,
  membershipsApi,
  etlApi,
  healthApi,
  assessmentsApi,
  rolesApi,
  type LessonResourceDto,
  type CreateAssessmentRequest,
  type SubmitAssessmentRequest,
  type CreateRoleRequest,
  type UpdateRoleRequest,
} from "@/lib/api";

// ── Institutions ────────────────────────────────────────────
export function useInstitutions(page = 1, pageSize = 50) {
  return useQuery({
    queryKey: ["institutions", page, pageSize],
    queryFn: () => institutionsApi.list(page, pageSize),
  });
}

export function useInstitution(id: string) {
  return useQuery({
    queryKey: ["institutions", id],
    queryFn: () => institutionsApi.get(id),
    enabled: !!id,
  });
}

export function useCreateInstitution() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: institutionsApi.create,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["institutions"] }),
  });
}

export function useUpdateInstitution() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...data }: { id: string } & Record<string, unknown>) =>
      institutionsApi.update(id, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["institutions"] }),
  });
}

// ── Platforms ───────────────────────────────────────────────
export function usePlatforms(institutionId?: string) {
  return useQuery({
    queryKey: ["platforms", institutionId],
    queryFn: () => platformsApi.list(institutionId),
  });
}

export function usePlatform(id: string) {
  return useQuery({
    queryKey: ["platforms", "detail", id],
    queryFn: () => platformsApi.get(id),
    enabled: !!id,
  });
}

export function useCreatePlatform() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: platformsApi.create,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["platforms"] }),
  });
}

export function useDeletePlatform() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: platformsApi.delete,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["platforms"] }),
  });
}

export function useCreateDeployment() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ platformId, ...data }: { platformId: string; deploymentId: string; displayName?: string }) =>
      platformsApi.createDeployment(platformId, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["platforms"] }),
  });
}

// ── Admin ───────────────────────────────────────────────────
export function useAdminStatus() {
  return useQuery({
    queryKey: ["admin", "status"],
    queryFn: adminApi.status,
  });
}

export function useLtiConfig() {
  return useQuery({
    queryKey: ["admin", "lti-config"],
    queryFn: adminApi.ltiConfig,
  });
}

export function usePlatformKeys(platformId: string) {
  return useQuery({
    queryKey: ["admin", "keys", platformId],
    queryFn: () => adminApi.platformKeys(platformId),
    enabled: !!platformId,
  });
}

export function useGenerateKey() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ platformId, kid }: { platformId: string; kid?: string }) =>
      adminApi.generateKey(platformId, { kid }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin", "keys"] }),
  });
}

// ── Disciplines ─────────────────────────────────────────────
export function useDisciplines(courseId?: string, activeOnly = false) {
  return useQuery({
    queryKey: ["disciplines", courseId, activeOnly],
    queryFn: () => disciplinesApi.list(courseId, activeOnly),
  });
}

export function useDiscipline(id: string) {
  return useQuery({
    queryKey: ["disciplines", id],
    queryFn: () => disciplinesApi.get(id),
    enabled: !!id,
  });
}

// ── Content (Acervo URL resolution) ─────────────────────
export function useResolvedFileUrl(fileUuid: string | undefined) {
  return useQuery({
    queryKey: ["file-url", fileUuid],
    queryFn: () => contentApi.resolveFileUrl(fileUuid!),
    enabled: !!fileUuid,
    staleTime: 10 * 60 * 1000, // URLs are ephemeral but cache 10 min
  });
}

/**
 * Resolve multiple resource file UUIDs in parallel.
 * Returns a map: { [acervoFileUuid]: resolvedUrl | null }
 */
export function useResolvedResourceUrls(resources: LessonResourceDto[]) {
  const queries = useQueries({
    queries: resources.map((r) => ({
      queryKey: ["file-url", r.acervoFileUuid],
      queryFn: () => contentApi.resolveFileUrl(r.acervoFileUuid),
      staleTime: 10 * 60 * 1000,
      enabled: !!r.acervoFileUuid,
    })),
  });

  const urlMap: Record<string, string | null> = {};
  resources.forEach((r, i) => {
    urlMap[r.acervoFileUuid] = queries[i]?.data?.url ?? null;
  });

  const isLoading = queries.some((q) => q.isLoading);
  return { urlMap, isLoading };
}

// ── Courses ─────────────────────────────────────────────────
export function useCourses(institutionId?: string, activeOnly = false) {
  return useQuery({
    queryKey: ["courses", institutionId, activeOnly],
    queryFn: () => coursesApi.list(institutionId, activeOnly),
  });
}

export function useCourseOfferings(courseId: string) {
  return useQuery({
    queryKey: ["courses", courseId, "offerings"],
    queryFn: () => coursesApi.offerings(courseId),
    enabled: !!courseId,
  });
}

export function useCreateCourse() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: coursesApi.create,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["courses"] }),
  });
}

// ── Enrollments ─────────────────────────────────────────────
export function useEnrollmentsByOffering(offeringId: string, page = 1) {
  return useQuery({
    queryKey: ["enrollments", "offering", offeringId, page],
    queryFn: () => enrollmentsApi.byOffering(offeringId, undefined, page),
    enabled: !!offeringId,
  });
}

// ── AGS ─────────────────────────────────────────────────────
export function useLineItems(contextId: string) {
  return useQuery({
    queryKey: ["lineitems", contextId],
    queryFn: () => agsApi.lineItems(contextId),
    enabled: !!contextId,
  });
}

export function useResults(lineItemId: string) {
  return useQuery({
    queryKey: ["results", lineItemId],
    queryFn: () => agsApi.results(lineItemId),
    enabled: !!lineItemId,
  });
}

// ── Memberships ─────────────────────────────────────────────
export function useMemberships(offeringId: string, page = 1) {
  return useQuery({
    queryKey: ["memberships", offeringId, page],
    queryFn: () => membershipsApi.list(offeringId, undefined, page),
    enabled: !!offeringId,
  });
}

// ── Assessments ─────────────────────────────────────────────
export function useAssessmentsByDiscipline(disciplineId: string) {
  return useQuery({
    queryKey: ["assessments", "discipline", disciplineId],
    queryFn: () => assessmentsApi.listByDiscipline(disciplineId),
    enabled: !!disciplineId,
  });
}

export function useAssessment(assessmentId: string) {
  return useQuery({
    queryKey: ["assessments", assessmentId],
    queryFn: () => assessmentsApi.get(assessmentId),
    enabled: !!assessmentId,
  });
}

export function useDisciplineQuestions(disciplineId: string) {
  return useQuery({
    queryKey: ["disciplines", disciplineId, "questions"],
    queryFn: () => assessmentsApi.questionsByDiscipline(disciplineId),
    enabled: !!disciplineId,
  });
}

export function useCreateAssessment() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateAssessmentRequest) => assessmentsApi.create(data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["assessments"] }),
  });
}

export function useAssessmentTake(assessmentId: string, enrollmentId: string) {
  return useQuery({
    queryKey: ["assessments", assessmentId, "take", enrollmentId],
    queryFn: () => assessmentsApi.take(assessmentId, enrollmentId),
    enabled: !!assessmentId && !!enrollmentId,
  });
}

export function useSubmitAssessment() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ assessmentId, data }: { assessmentId: string; data: SubmitAssessmentRequest }) =>
      assessmentsApi.submit(assessmentId, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["assessments"] }),
  });
}

export function useAssessmentResults(assessmentId: string, enrollmentId: string) {
  return useQuery({
    queryKey: ["assessments", assessmentId, "results", enrollmentId],
    queryFn: () => assessmentsApi.results(assessmentId, enrollmentId),
    enabled: !!assessmentId && !!enrollmentId,
  });
}

// ── ETL ─────────────────────────────────────────────────────
export function useSnapshotDiscipline() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ contentUuid, courseId, forceUpdate }: { contentUuid: string; courseId?: string; forceUpdate?: boolean }) =>
      etlApi.snapshotDiscipline(contentUuid, courseId, forceUpdate),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["disciplines"] }),
  });
}

// ── Roles (RBAC) ───────────────────────────────────────────
export function useRoles() {
  return useQuery({
    queryKey: ["roles"],
    queryFn: rolesApi.list,
  });
}

export function useAvailablePermissions() {
  return useQuery({
    queryKey: ["roles", "permissions"],
    queryFn: rolesApi.availablePermissions,
  });
}

export function useCreateRole() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateRoleRequest) => rolesApi.create(data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["roles"] }),
  });
}

export function useUpdateRole() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...data }: { id: string } & UpdateRoleRequest) =>
      rolesApi.update(id, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["roles"] }),
  });
}

export function useDeleteRole() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => rolesApi.delete(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["roles"] }),
  });
}

// ── Health ──────────────────────────────────────────────────
export function useHealth() {
  return useQuery({
    queryKey: ["health"],
    queryFn: healthApi.check,
    refetchInterval: 30000,
  });
}

import { createContext, useContext, useState, useCallback, ReactNode } from "react";
import { type Permission, type RoleDefinition, SYSTEM_ROLES } from "@/lib/permissions";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: RoleDefinition;
  institutionId?: string;
  institutionName?: string;
}

const MOCK_USERS: AuthUser[] = [
  {
    id: "usr-iesde-001",
    name: "Carlos Silva",
    email: "carlos@iesde.com.br",
    role: SYSTEM_ROLES[0],
  },
  {
    id: "usr-inst-001",
    name: "Dra. Marina Costa",
    email: "marina@unisul.edu.br",
    role: SYSTEM_ROLES[1],
    institutionId: "inst-001",
    institutionName: "C.U. do Sul",
  },
  {
    id: "usr-prof-001",
    name: "Prof. Ricardo Mendes",
    email: "ricardo.mendes@unisul.edu.br",
    role: SYSTEM_ROLES[2],
    institutionId: "inst-001",
    institutionName: "C.U. do Sul",
  },
];

interface AuthContextType {
  user: AuthUser;
  switchUser: (id: string) => void;
  availableUsers: AuthUser[];
  hasPermission: (permission: Permission) => boolean;
  hasAnyPermission: (...permissions: Permission[]) => boolean;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [currentUserId, setCurrentUserId] = useState(MOCK_USERS[0].id);
  const user = MOCK_USERS.find((u) => u.id === currentUserId) ?? MOCK_USERS[0];

  const hasPermission = useCallback(
    (permission: Permission) => user.role.permissions.includes(permission),
    [user.role.permissions],
  );

  const hasAnyPermission = useCallback(
    (...permissions: Permission[]) => permissions.some((p) => user.role.permissions.includes(p)),
    [user.role.permissions],
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        switchUser: setCurrentUserId,
        availableUsers: MOCK_USERS,
        hasPermission,
        hasAnyPermission,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}

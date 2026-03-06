import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { ChevronDown, Shield, Building2, GraduationCap } from "lucide-react";

export function RoleSwitcher() {
  const { user, switchUser, availableUsers } = useAuth();

  const initials = user.name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="h-8 gap-2 px-2">
          <Avatar className="h-6 w-6">
            <AvatarFallback className="text-[10px] bg-primary/15 text-primary font-semibold">
              {initials}
            </AvatarFallback>
          </Avatar>
          <span className="text-sm font-medium hidden sm:inline max-w-[120px] truncate">
            {user.name}
          </span>
          <ChevronDown className="h-3 w-3 text-muted-foreground" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-64">
        <DropdownMenuLabel className="font-normal">
          <div className="flex flex-col gap-1">
            <p className="text-sm font-medium">{user.name}</p>
            <p className="text-xs text-muted-foreground">{user.email}</p>
            <p className="text-xs text-muted-foreground">
              {user.role.name}
              {user.institutionName ? ` · ${user.institutionName}` : ""}
            </p>
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuLabel className="text-xs text-muted-foreground uppercase tracking-wider">
          Alternar Perfil (Mock)
        </DropdownMenuLabel>
        {availableUsers.map((u) => {
          const iconMap: Record<string, typeof Shield> = {
            "role-iesde-admin": Shield,
            "role-institution-admin": Building2,
            "role-professor": GraduationCap,
          };
          const Icon = iconMap[u.role.id] ?? Shield;
          const label = u.role.name + (u.institutionName ? ` (${u.institutionName})` : "");
          return (
            <DropdownMenuItem
              key={u.id}
              onClick={() => switchUser(u.id)}
              className={u.id === user.id ? "bg-muted" : ""}
            >
              <Icon className="h-4 w-4 mr-2 text-primary" />
              <div className="flex flex-col">
                <span className="text-sm">{u.name}</span>
                <span className="text-xs text-muted-foreground">{label}</span>
              </div>
            </DropdownMenuItem>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

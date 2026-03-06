import { useState, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { toast } from "@/hooks/use-toast";
import {
  useRoles,
  useAvailablePermissions,
  useCreateRole,
  useUpdateRole,
  useDeleteRole,
} from "@/hooks/use-api";
import type { RoleDto, PermissionInfoDto } from "@/lib/api";
import { Plus, Pencil, Trash2, Shield, Lock, Users } from "lucide-react";

export default function Roles() {
  const { data: roles, isLoading: rolesLoading } = useRoles();
  const { data: availablePermissions } = useAvailablePermissions();
  const createRole = useCreateRole();
  const updateRole = useUpdateRole();
  const deleteRole = useDeleteRole();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [editingRole, setEditingRole] = useState<RoleDto | null>(null);
  const [deletingRole, setDeletingRole] = useState<RoleDto | null>(null);

  // Form state
  const [formName, setFormName] = useState("");
  const [formDescription, setFormDescription] = useState("");
  const [formPermissions, setFormPermissions] = useState<Set<string>>(new Set());

  // Group permissions by category
  const permissionsByCategory = useMemo(() => {
    if (!availablePermissions) return new Map<string, PermissionInfoDto[]>();
    const map = new Map<string, PermissionInfoDto[]>();
    for (const p of availablePermissions) {
      const group = map.get(p.category) ?? [];
      group.push(p);
      map.set(p.category, group);
    }
    return map;
  }, [availablePermissions]);

  const openCreateDialog = () => {
    setEditingRole(null);
    setFormName("");
    setFormDescription("");
    setFormPermissions(new Set());
    setDialogOpen(true);
  };

  const openEditDialog = (role: RoleDto) => {
    setEditingRole(role);
    setFormName(role.name);
    setFormDescription(role.description ?? "");
    setFormPermissions(new Set(role.permissions));
    setDialogOpen(true);
  };

  const openDeleteDialog = (role: RoleDto) => {
    setDeletingRole(role);
    setDeleteDialogOpen(true);
  };

  const togglePermission = (perm: string) => {
    setFormPermissions((prev) => {
      const next = new Set(prev);
      if (next.has(perm)) next.delete(perm);
      else next.add(perm);
      return next;
    });
  };

  const toggleAllInCategory = (perms: PermissionInfoDto[]) => {
    setFormPermissions((prev) => {
      const next = new Set(prev);
      const allChecked = perms.every((p) => next.has(p.permission));
      for (const p of perms) {
        if (allChecked) next.delete(p.permission);
        else next.add(p.permission);
      }
      return next;
    });
  };

  const selectAll = () => {
    if (!availablePermissions) return;
    setFormPermissions(new Set(availablePermissions.map((p) => p.permission)));
  };

  const clearAll = () => {
    setFormPermissions(new Set());
  };

  const handleSave = async () => {
    if (!formName.trim()) {
      toast({ title: "Nome obrigatorio", variant: "destructive" });
      return;
    }

    const permissions = Array.from(formPermissions);

    try {
      if (editingRole) {
        await updateRole.mutateAsync({
          id: editingRole.id,
          name: formName,
          description: formDescription || undefined,
          permissions,
        });
        toast({ title: `Role "${formName}" atualizado` });
      } else {
        await createRole.mutateAsync({
          name: formName,
          description: formDescription || undefined,
          permissions,
        });
        toast({ title: `Role "${formName}" criado` });
      }
      setDialogOpen(false);
    } catch (err) {
      toast({
        title: "Erro ao salvar role",
        description: err instanceof Error ? err.message : "Erro desconhecido",
        variant: "destructive",
      });
    }
  };

  const handleDelete = async () => {
    if (!deletingRole) return;
    try {
      await deleteRole.mutateAsync(deletingRole.id);
      toast({ title: `Role "${deletingRole.name}" removido` });
      setDeleteDialogOpen(false);
    } catch (err) {
      toast({
        title: "Erro ao remover role",
        description: err instanceof Error ? err.message : "Erro desconhecido",
        variant: "destructive",
      });
    }
  };

  if (rolesLoading) {
    return (
      <div className="space-y-6 animate-fade-in">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold tracking-tight">Roles & Permissoes</h1>
        </div>
        {Array.from({ length: 3 }).map((_, i) => (
          <Skeleton key={i} className="h-16 w-full rounded-lg" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Roles & Permissoes</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Gerencie os cargos e permissoes de acesso do sistema
          </p>
        </div>
        <Button onClick={openCreateDialog}>
          <Plus className="h-4 w-4 mr-2" />
          Novo Role
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Roles do Sistema</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Role</TableHead>
                <TableHead>Descricao</TableHead>
                <TableHead className="text-center">Permissoes</TableHead>
                <TableHead className="text-center">Usuarios</TableHead>
                <TableHead className="text-center">Tipo</TableHead>
                <TableHead className="w-[100px]"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {roles?.map((role) => (
                <TableRow key={role.id}>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Shield className="h-4 w-4 text-muted-foreground" />
                      <span className="font-medium">{role.name}</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-muted-foreground text-sm max-w-[250px] truncate">
                    {role.description ?? "-"}
                  </TableCell>
                  <TableCell className="text-center">
                    <Badge variant="secondary">{role.permissions.length}</Badge>
                  </TableCell>
                  <TableCell className="text-center">
                    <div className="flex items-center justify-center gap-1 text-sm text-muted-foreground">
                      <Users className="h-3.5 w-3.5" />
                      {role.userCount}
                    </div>
                  </TableCell>
                  <TableCell className="text-center">
                    {role.isSystem ? (
                      <Badge variant="outline" className="gap-1">
                        <Lock className="h-3 w-3" />
                        Sistema
                      </Badge>
                    ) : (
                      <Badge variant="default">Customizado</Badge>
                    )}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1 justify-end">
                      {!role.isSystem && (
                        <>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8"
                            onClick={() => openEditDialog(role)}
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-destructive hover:text-destructive"
                            onClick={() => openDeleteDialog(role)}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </>
                      )}
                      {role.isSystem && (
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          onClick={() => openEditDialog(role)}
                          title="Visualizar permissoes"
                        >
                          <Shield className="h-3.5 w-3.5" />
                        </Button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
              {(!roles || roles.length === 0) && (
                <TableRow>
                  <TableCell colSpan={6} className="text-center text-muted-foreground py-8">
                    Nenhum role cadastrado
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Create/Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[85vh] flex flex-col">
          <DialogHeader>
            <DialogTitle>
              {editingRole
                ? editingRole.isSystem
                  ? `Visualizar: ${editingRole.name}`
                  : `Editar: ${editingRole.name}`
                : "Criar Novo Role"}
            </DialogTitle>
            <DialogDescription>
              {editingRole?.isSystem
                ? "Roles de sistema nao podem ser modificados."
                : "Defina o nome e as permissoes para este cargo."}
            </DialogDescription>
          </DialogHeader>

          <div className="flex-1 overflow-hidden flex flex-col gap-4">
            {/* Name + Description */}
            <div className="grid gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="role-name">Nome</Label>
                <Input
                  id="role-name"
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  placeholder="Ex: Coordenador"
                  disabled={editingRole?.isSystem}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="role-description">Descricao</Label>
                <Input
                  id="role-description"
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                  placeholder="Ex: Coordenador de curso"
                  disabled={editingRole?.isSystem}
                />
              </div>
            </div>

            <Separator />

            {/* Permissions */}
            <div className="flex items-center justify-between">
              <Label className="text-sm font-medium">
                Permissoes ({formPermissions.size}
                {availablePermissions ? ` / ${availablePermissions.length}` : ""})
              </Label>
              {!editingRole?.isSystem && (
                <div className="flex gap-2">
                  <Button variant="ghost" size="sm" onClick={selectAll}>
                    Selecionar todas
                  </Button>
                  <Button variant="ghost" size="sm" onClick={clearAll}>
                    Limpar
                  </Button>
                </div>
              )}
            </div>

            <ScrollArea className="flex-1 min-h-0 max-h-[40vh] border rounded-md p-3">
              <div className="space-y-4">
                {Array.from(permissionsByCategory.entries()).map(([category, perms]) => {
                  const allChecked = perms.every((p) => formPermissions.has(p.permission));
                  const someChecked = perms.some((p) => formPermissions.has(p.permission));
                  return (
                    <div key={category}>
                      <div className="flex items-center gap-2 mb-2">
                        <Checkbox
                          checked={allChecked ? true : someChecked ? "indeterminate" : false}
                          onCheckedChange={() => !editingRole?.isSystem && toggleAllInCategory(perms)}
                          disabled={editingRole?.isSystem}
                        />
                        <span className="text-sm font-semibold text-foreground">{category}</span>
                        <Badge variant="outline" className="text-xs">
                          {perms.filter((p) => formPermissions.has(p.permission)).length}/{perms.length}
                        </Badge>
                      </div>
                      <div className="ml-6 space-y-1.5">
                        {perms.map((p) => (
                          <div key={p.permission} className="flex items-center gap-2">
                            <Checkbox
                              checked={formPermissions.has(p.permission)}
                              onCheckedChange={() => !editingRole?.isSystem && togglePermission(p.permission)}
                              disabled={editingRole?.isSystem}
                            />
                            <div className="flex-1 min-w-0">
                              <span className="text-sm">{p.description}</span>
                              <span className="text-xs text-muted-foreground ml-2">({p.permission})</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </ScrollArea>
          </div>

          {!editingRole?.isSystem && (
            <DialogFooter>
              <Button variant="outline" onClick={() => setDialogOpen(false)}>
                Cancelar
              </Button>
              <Button
                onClick={handleSave}
                disabled={createRole.isPending || updateRole.isPending}
              >
                {(createRole.isPending || updateRole.isPending) ? "Salvando..." : "Salvar"}
              </Button>
            </DialogFooter>
          )}
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remover role "{deletingRole?.name}"?</AlertDialogTitle>
            <AlertDialogDescription>
              {deletingRole && deletingRole.userCount > 0
                ? `Este role possui ${deletingRole.userCount} usuario(s) associado(s). Remova-os antes de excluir.`
                : "Esta acao nao pode ser desfeita. O role sera permanentemente removido."}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              disabled={deleteRole.isPending || (deletingRole?.userCount ?? 0) > 0}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {deleteRole.isPending ? "Removendo..." : "Remover"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

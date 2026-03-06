import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { DataTable, Column } from "@/components/shared/DataTable";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { useInstitutions, useCreateInstitution, useUpdateInstitution } from "@/hooks/use-api";
import type { InstitutionDto } from "@/lib/api";
import { Plus } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { toast } from "@/hooks/use-toast";

const columns: Column<InstitutionDto>[] = [
  { key: "name", header: "Nome", render: (item) => <span className="font-medium">{item.name}</span> },
  { key: "externalCode", header: "Codigo Externo", render: (item) => <code className="text-xs bg-muted px-1.5 py-0.5 rounded">{item.externalCode}</code> },
  {
    key: "active",
    header: "Status",
    render: (item) => (
      <StatusBadge status={item.active ? "Ativo" : "Inativo"} variant={item.active ? "success" : "inactive"} />
    ),
  },
  {
    key: "defaultUpdatePolicy",
    header: "Politica de Atualizacao",
    render: (item) => (
      <StatusBadge status={item.defaultUpdatePolicy ?? "-"} variant={item.defaultUpdatePolicy === "Automatic" ? "info" : "default"} />
    ),
  },
  {
    key: "createdAt",
    header: "Criado em",
    render: (item) => new Date(item.createdAt).toLocaleDateString("pt-BR"),
  },
];

export default function Institutions() {
  const { data, isLoading } = useInstitutions();
  const createMut = useCreateInstitution();
  const updateMut = useUpdateInstitution();
  const [selected, setSelected] = useState<InstitutionDto | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [form, setForm] = useState({ name: "", externalCode: "", active: true, defaultUpdatePolicy: "" });

  const items = data?.items ?? [];

  const handleCreate = async () => {
    if (!form.name.trim() || !form.externalCode.trim()) return;
    try {
      await createMut.mutateAsync({
        name: form.name,
        externalCode: form.externalCode,
        active: form.active,
        defaultUpdatePolicy: form.defaultUpdatePolicy || undefined,
      });
      toast({ title: "Instituicao criada com sucesso" });
      setDialogOpen(false);
      setForm({ name: "", externalCode: "", active: true, defaultUpdatePolicy: "" });
    } catch (e) {
      toast({ title: "Erro ao criar", description: (e as Error).message, variant: "destructive" });
    }
  };

  const handleToggleActive = async () => {
    if (!selected) return;
    try {
      await updateMut.mutateAsync({ id: selected.id, active: !selected.active });
      toast({ title: selected.active ? "Instituicao desativada" : "Instituicao ativada" });
      setSelected(null);
    } catch (e) {
      toast({ title: "Erro", description: (e as Error).message, variant: "destructive" });
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold tracking-tight">Instituicoes</h1>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" /> Nova Instituicao
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Nova Instituicao</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 pt-4">
              <div>
                <Label>Nome</Label>
                <Input placeholder="Nome da instituicao" className="mt-1.5" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} />
              </div>
              <div>
                <Label>Codigo Externo</Label>
                <Input placeholder="IESDE-001" className="mt-1.5" value={form.externalCode} onChange={(e) => setForm((f) => ({ ...f, externalCode: e.target.value }))} />
              </div>
              <div>
                <Label>Politica de Atualizacao</Label>
                <Input placeholder="Manual ou Automatic" className="mt-1.5" value={form.defaultUpdatePolicy} onChange={(e) => setForm((f) => ({ ...f, defaultUpdatePolicy: e.target.value }))} />
              </div>
              <Button className="w-full" onClick={handleCreate} disabled={createMut.isPending}>
                {createMut.isPending ? "Salvando..." : "Salvar"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <DataTable
        data={items}
        columns={columns}
        searchKey="name"
        searchPlaceholder="Buscar instituicao..."
        isLoading={isLoading}
        onRowClick={(item) => setSelected(item)}
      />

      <Sheet open={!!selected} onOpenChange={() => setSelected(null)}>
        <SheetContent className="w-full sm:max-w-lg overflow-y-auto">
          <SheetHeader>
            <SheetTitle>{selected?.name}</SheetTitle>
          </SheetHeader>
          {selected && (
            <Card className="mt-6">
              <CardContent className="pt-4 space-y-2 text-sm">
                <div className="flex justify-between"><span className="text-muted-foreground">ID</span><code className="bg-muted px-1.5 py-0.5 rounded text-xs">{selected.id}</code></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Codigo Externo</span><code className="bg-muted px-1.5 py-0.5 rounded text-xs">{selected.externalCode}</code></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Status</span><StatusBadge status={selected.active ? "Ativo" : "Inativo"} variant={selected.active ? "success" : "inactive"} /></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Politica</span><span>{selected.defaultUpdatePolicy ?? "-"}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Criado em</span><span>{new Date(selected.createdAt).toLocaleDateString("pt-BR")}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Atualizado em</span><span>{new Date(selected.updatedAt).toLocaleDateString("pt-BR")}</span></div>
                <div className="pt-4">
                  <Button
                    variant={selected.active ? "destructive" : "default"}
                    className="w-full"
                    onClick={handleToggleActive}
                    disabled={updateMut.isPending}
                  >
                    {selected.active ? "Desativar" : "Ativar"}
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}

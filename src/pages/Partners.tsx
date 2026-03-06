import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { DataTable, Column } from "@/components/shared/DataTable";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { institutionAdmins, institutions, InstitutionAdmin } from "@/data/mockData";
import { Plus, Handshake } from "lucide-react";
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
import { Card, CardContent } from "@/components/ui/card";
import { toast } from "@/hooks/use-toast";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

function getInstitutionName(id: string) {
  return institutions.find((i) => i.id === id)?.name ?? "—";
}

const columns: Column<InstitutionAdmin>[] = [
  {
    key: "name",
    header: "Nome",
    render: (item) => <span className="font-medium">{item.name}</span>,
  },
  {
    key: "email",
    header: "Email",
    render: (item) => (
      <span className="text-muted-foreground text-xs">{item.email}</span>
    ),
  },
  {
    key: "role",
    header: "Papel",
    render: (item) => (
      <StatusBadge
        status={item.role}
        variant={item.role === "Reitor" ? "info" : "default"}
      />
    ),
  },
  {
    key: "institutionId",
    header: "Instituicao",
    render: (item) => (
      <span className="text-xs">{getInstitutionName(item.institutionId)}</span>
    ),
  },
  {
    key: "status",
    header: "Status",
    render: (item) => (
      <StatusBadge
        status={item.status === "active" ? "Ativo" : "Pendente"}
        variant={item.status === "active" ? "success" : "warning"}
      />
    ),
  },
  {
    key: "lastAccess",
    header: "Ultimo Acesso",
    render: (item) =>
      item.lastAccess
        ? new Date(item.lastAccess).toLocaleDateString("pt-BR")
        : "—",
  },
];

export default function Partners() {
  const [selected, setSelected] = useState<InstitutionAdmin | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [form, setForm] = useState({
    name: "",
    email: "",
    institutionId: "",
    role: "Reitor" as "Reitor" | "Gestor",
  });

  const handleCreate = () => {
    if (!form.name.trim() || !form.email.trim() || !form.institutionId) return;
    toast({ title: "Parceiro cadastrado (mock)", description: `${form.name} vinculado a ${getInstitutionName(form.institutionId)}` });
    setDialogOpen(false);
    setForm({ name: "", email: "", institutionId: "", role: "Reitor" });
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="rounded-lg border border-amber-500/50 bg-amber-500/10 px-4 py-2 text-sm text-amber-800 dark:text-amber-200 flex items-center gap-2">
        <Handshake className="h-4 w-4 shrink-0" />
        <span>Dados provisorios — parceiros com dados de exemplo. Futuramente conectado a API real.</span>
      </div>

      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold tracking-tight">
          Parceiros Institucionais
        </h1>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" /> Novo Parceiro
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Novo Parceiro</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 pt-4">
              <div>
                <Label>Nome</Label>
                <Input
                  placeholder="Nome completo"
                  className="mt-1.5"
                  value={form.name}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, name: e.target.value }))
                  }
                />
              </div>
              <div>
                <Label>Email</Label>
                <Input
                  placeholder="email@instituicao.edu.br"
                  className="mt-1.5"
                  value={form.email}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, email: e.target.value }))
                  }
                />
              </div>
              <div>
                <Label>Instituicao</Label>
                <Select
                  value={form.institutionId}
                  onValueChange={(v) =>
                    setForm((f) => ({ ...f, institutionId: v }))
                  }
                >
                  <SelectTrigger className="mt-1.5">
                    <SelectValue placeholder="Selecione a instituicao" />
                  </SelectTrigger>
                  <SelectContent>
                    {institutions.map((inst) => (
                      <SelectItem key={inst.id} value={inst.id}>
                        {inst.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Papel</Label>
                <Select
                  value={form.role}
                  onValueChange={(v) =>
                    setForm((f) => ({
                      ...f,
                      role: v as "Reitor" | "Gestor",
                    }))
                  }
                >
                  <SelectTrigger className="mt-1.5">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Reitor">Reitor</SelectItem>
                    <SelectItem value="Gestor">Gestor</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button className="w-full" onClick={handleCreate}>
                Salvar
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <DataTable
        data={institutionAdmins}
        columns={columns}
        searchKey="name"
        searchPlaceholder="Buscar parceiro..."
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
                <div className="flex justify-between">
                  <span className="text-muted-foreground">ID</span>
                  <code className="bg-muted px-1.5 py-0.5 rounded text-xs">
                    {selected.id}
                  </code>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Email</span>
                  <span className="text-xs">{selected.email}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Papel</span>
                  <StatusBadge
                    status={selected.role}
                    variant={selected.role === "Reitor" ? "info" : "default"}
                  />
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Instituicao</span>
                  <span className="text-xs">
                    {getInstitutionName(selected.institutionId)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Status</span>
                  <StatusBadge
                    status={selected.status === "active" ? "Ativo" : "Pendente"}
                    variant={
                      selected.status === "active" ? "success" : "warning"
                    }
                  />
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Ultimo Acesso</span>
                  <span>
                    {selected.lastAccess
                      ? new Date(selected.lastAccess).toLocaleDateString(
                          "pt-BR"
                        )
                      : "Nunca"}
                  </span>
                </div>
                <div className="pt-4">
                  <Button
                    variant={
                      selected.status === "active" ? "destructive" : "default"
                    }
                    className="w-full"
                    onClick={() => {
                      toast({
                        title:
                          selected.status === "active"
                            ? "Parceiro desativado (mock)"
                            : "Parceiro ativado (mock)",
                      });
                      setSelected(null);
                    }}
                  >
                    {selected.status === "active" ? "Desativar" : "Ativar"}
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

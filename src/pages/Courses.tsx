import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { DataTable, Column } from "@/components/shared/DataTable";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { useCourses, useCourseOfferings, useCreateCourse } from "@/hooks/use-api";
import type { CourseDto, CourseOfferingDto } from "@/lib/api";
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
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "@/hooks/use-toast";

const columns: Column<CourseDto>[] = [
  { key: "name", header: "Nome", render: (item) => <span className="font-medium">{item.name}</span> },
  { key: "code", header: "Codigo", render: (item) => <code className="text-xs bg-muted px-1.5 py-0.5 rounded">{item.code}</code> },
  { key: "institutionName", header: "Instituicao", render: (item) => <span className="text-muted-foreground text-xs">{item.institutionName ?? "-"}</span> },
  { key: "active", header: "Status", render: (item) => <StatusBadge status={item.active ? "Ativo" : "Inativo"} variant={item.active ? "success" : "inactive"} /> },
  {
    key: "createdAt",
    header: "Criado em",
    render: (item) => new Date(item.createdAt).toLocaleDateString("pt-BR"),
  },
];

const offeringColumns: Column<CourseOfferingDto>[] = [
  { key: "code", header: "Codigo", render: (item) => <code className="text-xs bg-muted px-1.5 py-0.5 rounded">{item.code ?? "-"}</code> },
  { key: "period", header: "Periodo", render: (item) => <span className="text-xs">{item.period ?? "-"}</span> },
  { key: "ltiContextId", header: "LTI Context ID", render: (item) => item.ltiContextId ? <code className="text-xs bg-muted px-1.5 py-0.5 rounded">{item.ltiContextId}</code> : <span className="text-muted-foreground">-</span> },
  { key: "active", header: "Status", render: (item) => <StatusBadge status={item.active ? "Ativo" : "Inativo"} variant={item.active ? "success" : "inactive"} /> },
  { key: "createdAt", header: "Criado em", render: (item) => new Date(item.createdAt).toLocaleDateString("pt-BR") },
];

export default function Courses() {
  const { data, isLoading } = useCourses();
  const createMut = useCreateCourse();
  const [selectedCourse, setSelectedCourse] = useState<CourseDto | null>(null);
  const { data: offerings, isLoading: offeringsLoading } = useCourseOfferings(selectedCourse?.id ?? "");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [form, setForm] = useState({ name: "", code: "", institutionId: "", description: "" });

  const items = data ?? [];

  const handleCreate = async () => {
    if (!form.name.trim() || !form.code.trim()) return;
    try {
      await createMut.mutateAsync({
        name: form.name,
        code: form.code,
        institutionId: form.institutionId || undefined,
        description: form.description || undefined,
      });
      toast({ title: "Curso criado" });
      setDialogOpen(false);
      setForm({ name: "", code: "", institutionId: "", description: "" });
    } catch (e) {
      toast({ title: "Erro", description: (e as Error).message, variant: "destructive" });
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold tracking-tight">Cursos e Ofertas</h1>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button><Plus className="h-4 w-4 mr-2" /> Novo Curso</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>Novo Curso</DialogTitle></DialogHeader>
            <div className="space-y-4 pt-4">
              <div><Label>Nome</Label><Input placeholder="Bacharelado em ..." className="mt-1.5" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} /></div>
              <div><Label>Codigo</Label><Input placeholder="DIR-2026" className="mt-1.5" value={form.code} onChange={(e) => setForm((f) => ({ ...f, code: e.target.value }))} /></div>
              <div><Label>Descricao</Label><Input placeholder="Descricao opcional" className="mt-1.5" value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} /></div>
              <div><Label>Institution ID</Label><Input placeholder="GUID da instituicao" className="mt-1.5" value={form.institutionId} onChange={(e) => setForm((f) => ({ ...f, institutionId: e.target.value }))} /></div>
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
        searchPlaceholder="Buscar curso..."
        isLoading={isLoading}
        onRowClick={(item) => setSelectedCourse(item)}
      />

      <Sheet open={!!selectedCourse} onOpenChange={() => setSelectedCourse(null)}>
        <SheetContent className="w-full sm:max-w-2xl overflow-y-auto">
          <SheetHeader>
            <SheetTitle>{selectedCourse?.name}</SheetTitle>
          </SheetHeader>
          {selectedCourse && (
            <div className="mt-6 space-y-4">
              <Card>
                <CardContent className="pt-4 space-y-2 text-sm">
                  <div className="flex justify-between"><span className="text-muted-foreground">ID</span><code className="bg-muted px-1.5 py-0.5 rounded text-xs">{selectedCourse.id}</code></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">Codigo</span><code className="bg-muted px-1.5 py-0.5 rounded text-xs">{selectedCourse.code}</code></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">Descricao</span><span className="text-xs">{selectedCourse.description ?? "-"}</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">Status</span><StatusBadge status={selectedCourse.active ? "Ativo" : "Inativo"} variant={selectedCourse.active ? "success" : "inactive"} /></div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm">Ofertas (Course Offerings)</CardTitle>
                </CardHeader>
                <CardContent>
                  <DataTable
                    data={offerings ?? []}
                    columns={offeringColumns}
                    isLoading={offeringsLoading}
                    pageSize={5}
                  />
                </CardContent>
              </Card>
            </div>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}

import { Button } from "@/components/ui/button";
import { DataTable, Column } from "@/components/shared/DataTable";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { useDisciplines, useSnapshotDiscipline } from "@/hooks/use-api";
import type { DisciplineDto } from "@/lib/api";
import { RefreshCw } from "lucide-react";
import { toast } from "@/hooks/use-toast";

const columns: Column<DisciplineDto>[] = [
  { key: "name", header: "Nome", render: (item) => <span className="font-medium">{item.name}</span> },
  {
    key: "acervoContentUuid",
    header: "Content UUID",
    render: (item) => (
      <code className="text-xs bg-muted px-1.5 py-0.5 rounded font-mono">
        {item.acervoContentUuid.slice(0, 8)}...
      </code>
    ),
  },
  { key: "courseName", header: "Curso", render: (item) => <span className="text-muted-foreground text-xs">{item.courseName ?? "-"}</span> },
  {
    key: "active",
    header: "Status",
    render: (item) => (
      <StatusBadge
        status={item.active ? "Ativo" : "Inativo"}
        variant={item.active ? "success" : "inactive"}
      />
    ),
  },
  {
    key: "updatePolicy",
    header: "Politica",
    render: (item) => (
      <StatusBadge
        status={item.updatePolicy}
        variant={item.updatePolicy === "Automatic" ? "info" : "default"}
      />
    ),
  },
  {
    key: "hasDivergence",
    header: "Divergencia",
    render: (item) => (
      <StatusBadge
        status={item.hasDivergence ? "Sim" : "Nao"}
        variant={item.hasDivergence ? "warning" : "default"}
      />
    ),
  },
];

export default function Disciplines() {
  const { data, isLoading } = useDisciplines();
  const snapshotMut = useSnapshotDiscipline();

  const items = data ?? [];

  const handleSync = () => {
    toast({
      title: "Sincronizacao iniciada",
      description: "Use o ETL endpoint para sincronizar disciplinas individuais.",
    });
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold tracking-tight">Disciplinas</h1>
        <Button variant="outline" onClick={handleSync}>
          <RefreshCw className="h-4 w-4 mr-2" /> Sincronizar
        </Button>
      </div>

      <DataTable
        data={items}
        columns={columns}
        searchKey="name"
        searchPlaceholder="Buscar disciplina..."
        isLoading={isLoading}
      />
    </div>
  );
}

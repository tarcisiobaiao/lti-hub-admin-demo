import { useState, useEffect } from "react";
import { DataTable, Column } from "@/components/shared/DataTable";
import { useDemoMode } from "@/contexts/DemoModeContext";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { useEnrollmentsByOffering } from "@/hooks/use-api";
import type { EnrollmentDto } from "@/lib/api";
import { Search } from "lucide-react";

const columns: Column<EnrollmentDto>[] = [
  { key: "userName", header: "Nome", render: (item) => <span className="font-medium">{item.userName ?? item.userId}</span> },
  { key: "userEmail", header: "Email", render: (item) => <span className="text-muted-foreground text-xs">{item.userEmail ?? "-"}</span> },
  { key: "courseName", header: "Curso", render: (item) => <span className="text-xs">{item.courseName ?? "-"}</span> },
  { key: "offeringCode", header: "Oferta", render: (item) => <span className="text-xs">{item.offeringCode ?? "-"}</span> },
  { key: "disciplineName", header: "Disciplina", render: (item) => <span className="text-xs">{item.disciplineName ?? "-"}</span> },
  { key: "status", header: "Status", render: (item) => <StatusBadge status={item.status} variant={item.status === "Active" ? "success" : "inactive"} /> },
];

const DEMO_OFFERING_ID = "off-001";

export default function UsersPage() {
  const { isDemoMode } = useDemoMode();
  const [offeringId, setOfferingId] = useState("");
  const [searchId, setSearchId] = useState("");
  const { data, isLoading } = useEnrollmentsByOffering(searchId);

  useEffect(() => {
    if (isDemoMode && !searchId) {
      setOfferingId(DEMO_OFFERING_ID);
      setSearchId(DEMO_OFFERING_ID);
    }
  }, [isDemoMode]);

  const items = data?.enrollments ?? [];

  const handleSearch = () => {
    if (offeringId.trim()) setSearchId(offeringId.trim());
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <h1 className="text-2xl font-bold tracking-tight">Matriculas por Oferta</h1>

      <div className="flex items-end gap-3">
        <div className="flex-1 max-w-md">
          <Label className="text-xs text-muted-foreground">Offering ID</Label>
          <Input
            placeholder="Cole o GUID da oferta para listar matriculas..."
            value={offeringId}
            onChange={(e) => setOfferingId(e.target.value)}
            className="mt-1"
            onKeyDown={(e) => e.key === "Enter" && handleSearch()}
          />
        </div>
        <Button onClick={handleSearch} disabled={!offeringId.trim()}>
          <Search className="h-4 w-4 mr-2" /> Buscar
        </Button>
      </div>

      {searchId ? (
        <>
          {data?.pagination && (
            <div className="text-xs text-muted-foreground">
              {data.pagination.totalItems} matricula(s) encontrada(s)
            </div>
          )}
          <DataTable
            data={items}
            columns={columns}
            searchKey="userName"
            searchPlaceholder="Filtrar por nome..."
            isLoading={isLoading}
          />
        </>
      ) : (
        <div className="text-center py-16 text-sm text-muted-foreground">
          Informe um Offering ID acima para listar as matriculas.
        </div>
      )}
    </div>
  );
}

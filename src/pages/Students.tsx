import { useState, useEffect } from "react";
import { DataTable, Column } from "@/components/shared/DataTable";
import { useDemoMode } from "@/contexts/DemoModeContext";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { useMemberships } from "@/hooks/use-api";
import type { MembershipDto } from "@/lib/api";
import { Search } from "lucide-react";

const columns: Column<MembershipDto>[] = [
  { key: "userName", header: "Nome", render: (item) => <span className="font-medium">{item.userName ?? item.userId}</span> },
  { key: "userEmail", header: "Email", render: (item) => <span className="text-muted-foreground text-xs">{item.userEmail ?? "-"}</span> },
  { key: "role", header: "Papel", render: (item) => <StatusBadge status={item.role} variant={item.role === "Instructor" ? "info" : "default"} /> },
  {
    key: "ltiRoles",
    header: "LTI Roles",
    render: (item) => (
      <div className="flex gap-1 flex-wrap">
        {item.ltiRoles.map((r) => (
          <StatusBadge key={r} status={r.split("#").pop() ?? r} variant={r.includes("Learner") ? "default" : "info"} />
        ))}
      </div>
    ),
  },
  { key: "status", header: "Status", render: (item) => <StatusBadge status={item.status} variant={item.status === "Active" ? "success" : "inactive"} /> },
];

const DEMO_OFFERING_ID = "off-001";

export default function Students() {
  const { isDemoMode } = useDemoMode();
  const [offeringId, setOfferingId] = useState("");
  const [searchId, setSearchId] = useState("");

  useEffect(() => {
    if (isDemoMode && !searchId) {
      setOfferingId(DEMO_OFFERING_ID);
      setSearchId(DEMO_OFFERING_ID);
    }
  }, [isDemoMode]);
  const { data, isLoading } = useMemberships(searchId);

  const members = data?.members ?? [];

  const handleSearch = () => {
    if (offeringId.trim()) setSearchId(offeringId.trim());
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <h1 className="text-2xl font-bold tracking-tight">Alunos (NRPS Memberships)</h1>

      <div className="flex items-end gap-3">
        <div className="flex-1 max-w-md">
          <Label className="text-xs text-muted-foreground">Offering ID</Label>
          <Input
            placeholder="Cole o GUID da oferta para listar membros..."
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
          {data?.context && (
            <div className="text-xs text-muted-foreground">
              Contexto: <code className="bg-muted px-1 py-0.5 rounded">{data.context.title ?? data.context.label ?? data.context.id}</code>
              {" -- "}{members.length} membro(s)
            </div>
          )}
          <DataTable
            data={members}
            columns={columns}
            searchKey="userName"
            searchPlaceholder="Filtrar por nome..."
            isLoading={isLoading}
          />
        </>
      ) : (
        <div className="text-center py-16 text-sm text-muted-foreground">
          Informe um Offering ID acima para listar os membros via NRPS.
        </div>
      )}
    </div>
  );
}

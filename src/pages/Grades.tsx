import { useState, useEffect } from "react";
import { DataTable, Column } from "@/components/shared/DataTable";
import { useDemoMode } from "@/contexts/DemoModeContext";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { useLineItems, useResults } from "@/hooks/use-api";
import type { LineItemDto, ResultDto } from "@/lib/api";
import { Search } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";

const lineItemColumns: Column<LineItemDto>[] = [
  { key: "label", header: "Line Item", render: (item) => <span className="font-medium">{item.label}</span> },
  { key: "scoreMaximum", header: "Score Maximo" },
  { key: "tag", header: "Tag", render: (item) => item.tag ? <code className="text-xs bg-muted px-1.5 py-0.5 rounded">{item.tag}</code> : "-" },
  { key: "resourceLinkId", header: "Resource Link", render: (item) => item.resourceLinkId ? <code className="text-xs bg-muted px-1.5 py-0.5 rounded">{item.resourceLinkId}</code> : "-" },
];

const resultColumns: Column<ResultDto>[] = [
  { key: "userId", header: "User ID", render: (item) => <code className="text-xs">{item.userId}</code> },
  { key: "resultScore", header: "Score" },
  { key: "resultMaximum", header: "Maximo" },
  { key: "comment", header: "Comentario", render: (item) => item.comment ?? "-" },
  { key: "timestamp", header: "Data", render: (item) => new Date(item.timestamp).toLocaleString("pt-BR") },
];

const DEMO_CONTEXT_ID = "ctx-001";

export default function Grades() {
  const { isDemoMode } = useDemoMode();
  const [contextId, setContextId] = useState("");
  const [searchCtx, setSearchCtx] = useState("");

  useEffect(() => {
    if (isDemoMode && !searchCtx) {
      setContextId(DEMO_CONTEXT_ID);
      setSearchCtx(DEMO_CONTEXT_ID);
    }
  }, [isDemoMode]);
  const { data: lineItems, isLoading } = useLineItems(searchCtx);
  const [selectedLineItem, setSelectedLineItem] = useState<LineItemDto | null>(null);
  const { data: results, isLoading: resultsLoading } = useResults(selectedLineItem?.id ?? "");

  const handleSearch = () => {
    if (contextId.trim()) setSearchCtx(contextId.trim());
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <h1 className="text-2xl font-bold tracking-tight">Notas -- Line Items e Scores AGS</h1>

      <div className="flex items-end gap-3">
        <div className="flex-1 max-w-md">
          <Label className="text-xs text-muted-foreground">Context ID (Offering ID)</Label>
          <Input
            placeholder="Cole o GUID do contexto para listar line items..."
            value={contextId}
            onChange={(e) => setContextId(e.target.value)}
            className="mt-1"
            onKeyDown={(e) => e.key === "Enter" && handleSearch()}
          />
        </div>
        <Button onClick={handleSearch} disabled={!contextId.trim()}>
          <Search className="h-4 w-4 mr-2" /> Buscar
        </Button>
      </div>

      {searchCtx ? (
        <DataTable
          data={lineItems ?? []}
          columns={lineItemColumns}
          searchKey="label"
          searchPlaceholder="Buscar line item..."
          isLoading={isLoading}
          onRowClick={(item) => setSelectedLineItem(item)}
        />
      ) : (
        <div className="text-center py-16 text-sm text-muted-foreground">
          Informe um Context ID acima para listar os line items AGS.
        </div>
      )}

      <Sheet open={!!selectedLineItem} onOpenChange={() => setSelectedLineItem(null)}>
        <SheetContent className="w-full sm:max-w-2xl overflow-y-auto">
          <SheetHeader>
            <SheetTitle>Scores: {selectedLineItem?.label}</SheetTitle>
          </SheetHeader>
          <div className="mt-6">
            <DataTable
              data={results ?? []}
              columns={resultColumns}
              isLoading={resultsLoading}
              pageSize={10}
            />
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}

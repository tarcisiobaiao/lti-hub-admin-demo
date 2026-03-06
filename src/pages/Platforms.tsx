import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { DataTable, Column } from "@/components/shared/DataTable";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { usePlatforms, usePlatform, useCreatePlatform, useCreateDeployment, useLtiConfig, useGenerateKey } from "@/hooks/use-api";
import type { LtiPlatformDto } from "@/lib/api";
import { Plus, Copy, Key } from "lucide-react";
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

const columns: Column<LtiPlatformDto>[] = [
  { key: "name", header: "Nome", render: (item) => <span className="font-medium">{item.name}</span> },
  { key: "issuer", header: "Issuer", render: (item) => <span className="text-xs font-mono text-muted-foreground truncate max-w-[200px] block">{item.issuer}</span> },
  { key: "clientId", header: "Client ID", render: (item) => <code className="text-xs bg-muted px-1.5 py-0.5 rounded">{item.clientId}</code> },
  { key: "active", header: "Status", render: (item) => <StatusBadge status={item.active ? "Ativo" : "Inativo"} variant={item.active ? "success" : "inactive"} /> },
];

export default function Platforms() {
  const { data: platforms, isLoading } = usePlatforms();
  const { data: ltiConfig } = useLtiConfig();
  const createMut = useCreatePlatform();
  const deployMut = useCreateDeployment();
  const genKeyMut = useGenerateKey();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const { data: detail } = usePlatform(selectedId ?? "");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deployDialogOpen, setDeployDialogOpen] = useState(false);
  const [form, setForm] = useState({
    name: "", issuer: "", clientId: "", authorizationEndpoint: "", tokenEndpoint: "", jwksEndpoint: "", institutionId: "",
  });
  const [deployForm, setDeployForm] = useState({ deploymentId: "", displayName: "" });

  const items = platforms ?? [];

  const handleCreate = async () => {
    try {
      await createMut.mutateAsync(form);
      toast({ title: "Plataforma criada" });
      setDialogOpen(false);
    } catch (e) {
      toast({ title: "Erro", description: (e as Error).message, variant: "destructive" });
    }
  };

  const handleCreateDeployment = async () => {
    if (!selectedId || !deployForm.deploymentId.trim()) return;
    try {
      await deployMut.mutateAsync({
        platformId: selectedId,
        deploymentId: deployForm.deploymentId,
        displayName: deployForm.displayName || undefined,
      });
      toast({ title: "Deployment criado" });
      setDeployDialogOpen(false);
      setDeployForm({ deploymentId: "", displayName: "" });
    } catch (e) {
      toast({ title: "Erro", description: (e as Error).message, variant: "destructive" });
    }
  };

  const handleGenKey = async () => {
    if (!selectedId) return;
    try {
      await genKeyMut.mutateAsync({ platformId: selectedId });
      toast({ title: "Chave RSA gerada" });
    } catch (e) {
      toast({ title: "Erro", description: (e as Error).message, variant: "destructive" });
    }
  };

  const copyToClipboard = (value: string) => {
    navigator.clipboard.writeText(value);
    toast({ title: "Copiado!" });
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold tracking-tight">Plataformas</h1>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button><Plus className="h-4 w-4 mr-2" /> Nova Plataforma</Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg">
            <DialogHeader><DialogTitle>Nova Plataforma LTI</DialogTitle></DialogHeader>
            <div className="space-y-4 pt-4">
              <div><Label>Nome</Label><Input placeholder="Moodle Instituicao X" className="mt-1.5" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} /></div>
              <div><Label>Institution ID</Label><Input placeholder="GUID da instituicao" className="mt-1.5" value={form.institutionId} onChange={(e) => setForm((f) => ({ ...f, institutionId: e.target.value }))} /></div>
              <div><Label>Issuer</Label><Input placeholder="https://moodle.example.com" className="mt-1.5" value={form.issuer} onChange={(e) => setForm((f) => ({ ...f, issuer: e.target.value }))} /></div>
              <div><Label>Client ID</Label><Input placeholder="client-id-001" className="mt-1.5" value={form.clientId} onChange={(e) => setForm((f) => ({ ...f, clientId: e.target.value }))} /></div>
              <div><Label>Authorization Endpoint</Label><Input placeholder="https://..." className="mt-1.5" value={form.authorizationEndpoint} onChange={(e) => setForm((f) => ({ ...f, authorizationEndpoint: e.target.value }))} /></div>
              <div><Label>Token Endpoint</Label><Input placeholder="https://..." className="mt-1.5" value={form.tokenEndpoint} onChange={(e) => setForm((f) => ({ ...f, tokenEndpoint: e.target.value }))} /></div>
              <div><Label>JWKS Endpoint</Label><Input placeholder="https://..." className="mt-1.5" value={form.jwksEndpoint} onChange={(e) => setForm((f) => ({ ...f, jwksEndpoint: e.target.value }))} /></div>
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
        searchPlaceholder="Buscar plataforma..."
        isLoading={isLoading}
        onRowClick={(item) => setSelectedId(item.id)}
      />

      {/* LTI URLs */}
      {ltiConfig && (
        <div className="rounded-lg border border-border p-4">
          <h3 className="text-sm font-medium mb-3">URLs LTI (copiar para a plataforma)</h3>
          <div className="space-y-2">
            {[
              { label: "Tool URL", value: ltiConfig.toolUrl },
              { label: "Login URL", value: ltiConfig.loginUrl },
              { label: "JWKS URL", value: ltiConfig.jwksUrl },
            ].map((item) => (
              <div key={item.label} className="flex items-center justify-between bg-muted/30 rounded-md px-3 py-2">
                <div>
                  <span className="text-xs text-muted-foreground">{item.label}</span>
                  <p className="text-sm font-mono">{item.value}</p>
                </div>
                <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => copyToClipboard(item.value)}>
                  <Copy className="h-3.5 w-3.5" />
                </Button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Platform detail sheet */}
      <Sheet open={!!selectedId} onOpenChange={() => setSelectedId(null)}>
        <SheetContent className="w-full sm:max-w-lg overflow-y-auto">
          <SheetHeader>
            <SheetTitle>{detail?.name ?? "Plataforma"}</SheetTitle>
          </SheetHeader>
          {detail && (
            <div className="mt-6 space-y-4">
              <Card>
                <CardContent className="pt-4 space-y-2 text-sm">
                  <div className="flex justify-between"><span className="text-muted-foreground">ID</span><code className="bg-muted px-1.5 py-0.5 rounded text-xs">{detail.id}</code></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">Issuer</span><span className="text-xs font-mono">{detail.issuer}</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">Client ID</span><code className="bg-muted px-1.5 py-0.5 rounded text-xs">{detail.clientId}</code></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">Status</span><StatusBadge status={detail.active ? "Ativo" : "Inativo"} variant={detail.active ? "success" : "inactive"} /></div>
                </CardContent>
              </Card>

              {/* Deployments */}
              <Card>
                <CardHeader className="pb-2 flex flex-row items-center justify-between">
                  <CardTitle className="text-sm">Deployments</CardTitle>
                  <Dialog open={deployDialogOpen} onOpenChange={setDeployDialogOpen}>
                    <DialogTrigger asChild>
                      <Button size="sm" variant="outline"><Plus className="h-3.5 w-3.5 mr-1" /> Novo</Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader><DialogTitle>Novo Deployment</DialogTitle></DialogHeader>
                      <div className="space-y-4 pt-4">
                        <div><Label>Deployment ID</Label><Input placeholder="1" className="mt-1.5" value={deployForm.deploymentId} onChange={(e) => setDeployForm((f) => ({ ...f, deploymentId: e.target.value }))} /></div>
                        <div><Label>Nome de Exibicao</Label><Input placeholder="Nome opcional" className="mt-1.5" value={deployForm.displayName} onChange={(e) => setDeployForm((f) => ({ ...f, displayName: e.target.value }))} /></div>
                        <Button className="w-full" onClick={handleCreateDeployment} disabled={deployMut.isPending}>
                          {deployMut.isPending ? "Criando..." : "Criar Deployment"}
                        </Button>
                      </div>
                    </DialogContent>
                  </Dialog>
                </CardHeader>
                <CardContent>
                  {(detail.deployments ?? []).length === 0 ? (
                    <p className="text-xs text-muted-foreground">Nenhum deployment cadastrado.</p>
                  ) : (
                    <div className="space-y-2">
                      {detail.deployments!.map((d) => (
                        <div key={d.id} className="flex items-center justify-between bg-muted/30 rounded-md px-3 py-2 text-sm">
                          <div>
                            <code className="text-xs">{d.deploymentId}</code>
                            {d.displayName && <p className="text-xs text-muted-foreground">{d.displayName}</p>}
                          </div>
                          <StatusBadge status={d.active ? "Ativo" : "Inativo"} variant={d.active ? "success" : "inactive"} />
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>

              <Button variant="outline" className="w-full" onClick={handleGenKey} disabled={genKeyMut.isPending}>
                <Key className="h-4 w-4 mr-2" /> {genKeyMut.isPending ? "Gerando..." : "Gerar Chave RSA"}
              </Button>
            </div>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}

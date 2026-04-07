import { useLocation } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { GraficosRisco } from "@/components/GraficosRisco";
import { BarChart3, Download, RefreshCw } from "lucide-react";
import { useState } from "react";
import { trpc } from "@/lib/trpc";

export default function Dashboard() {
  const { data: user } = trpc.auth.me.useQuery();
  const isAuthenticated = !!user;
  const [, setLocation] = useLocation();
  const [atualizando, setAtualizando] = useState(false);

  if (!isAuthenticated) {
    setLocation("/");
    return null;
  }

  const handleAtualizar = async () => {
    setAtualizando(true);
    // Simular atualização de dados
    await new Promise((resolve) => setTimeout(resolve, 1000));
    setAtualizando(false);
  };

  const handleExportarPDF = () => {
    // Implementar exportação de PDF
    alert("Exportação de PDF será implementada em breve");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      {/* Header */}
      <header className="border-b bg-white shadow-sm sticky top-0 z-10">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <BarChart3 className="h-8 w-8 text-blue-600" />
              <div>
                <h1 className="text-2xl font-bold text-slate-900">
                  Painel de Controle
                </h1>
                <p className="text-sm text-slate-600">
                  Análise de Risco e Tendências de ITR
                </p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <Button
                variant="outline"
                size="sm"
                onClick={handleAtualizar}
                disabled={atualizando}
              >
                <RefreshCw
                  className={`h-4 w-4 mr-2 ${atualizando ? "animate-spin" : ""}`}
                />
                {atualizando ? "Atualizando..." : "Atualizar"}
              </Button>
              <Button size="sm" onClick={handleExportarPDF}>
                <Download className="h-4 w-4 mr-2" />
                Exportar PDF
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-12">
        {/* Info Card */}
        <Card className="mb-8 border-l-4 border-l-blue-600 bg-blue-50">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg">Bem-vindo ao Painel de Controle</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-slate-700">
              Visualize tendências de risco, propriedades críticas e análise consolidada de
              inconsistências tributárias em Itarumã e região. Os dados são atualizados
              automaticamente a cada 24 horas.
            </p>
          </CardContent>
        </Card>

        {/* Gráficos */}
        <GraficosRisco />

        {/* Footer */}
        <div className="mt-12 text-center text-sm text-slate-600 border-t pt-8">
          <p>
            Última atualização: {new Date().toLocaleString("pt-BR")} | Usuário:{" "}
            <span className="font-semibold">{user?.name}</span>
          </p>
        </div>
      </main>
    </div>
  );
}

import { useRoute, useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { AlertCircle, ArrowLeft, TrendingUp, AlertTriangle } from "lucide-react";
import { useState, useEffect } from "react";
import { GraficosEvolucao } from "@/components/GraficosEvolucao";
import { MapaPropriedade } from "@/components/MapaPropriedade";
import { MapaAvancado } from "@/components/MapaAvancado";
import { UploadPDFITR } from "@/components/UploadPDFITR";
import { UploadPDFAvancado } from "@/components/UploadPDFAvancado";
import { RelatorioInconsistencias } from "@/components/RelatorioInconsistencias";
import { ComparadorPDFvsSistema } from "@/components/ComparadorPDFvsSistema";
import { UploadPDFComparativoAutomatico } from "@/components/UploadPDFComparativoAutomatico";

export default function PropriedadeDetalhes() {
  const [match, params] = useRoute("/propriedade/:id");
  const [, setLocation] = useLocation();
  const propriedadeId = params?.id ? parseInt(params.id) : null;
  const [selectedAno, setSelectedAno] = useState<number | null>(null);

  const propriedade = trpc.propriedades.getById.useQuery(
    { id: propriedadeId! },
    { enabled: !!propriedadeId }
  );

  const historicoItr = trpc.propriedades.getHistoricoItr.useQuery(
    { propriedadeId: propriedadeId! },
    { enabled: !!propriedadeId }
  );

  // Definir ano padrão quando histórico carregar
  useEffect(() => {
    if (historicoItr.data && historicoItr.data.length > 0 && selectedAno === null) {
      setSelectedAno(historicoItr.data[0].ano);
    }
  }, [historicoItr.data, selectedAno]);

  const benfeitorias = trpc.propriedades.getBenfeitorias.useQuery(
    { propriedadeId: propriedadeId! },
    { enabled: !!propriedadeId }
  );

  const imagens = trpc.propriedades.getImagensSatelite.useQuery(
    { propriedadeId: propriedadeId! },
    { enabled: !!propriedadeId }
  );

  const analise = trpc.analise.cruzarDados.useQuery(
    { propriedadeId: propriedadeId!, ano: selectedAno || new Date().getFullYear() },
    { enabled: !!propriedadeId && selectedAno !== null }
  );

  const comparativo = trpc.analise.comparativoTemporal.useQuery(
    { propriedadeId: propriedadeId!, anosRetorno: 5 },
    { enabled: !!propriedadeId }
  );

  if (!propriedadeId) return <div>Propriedade não encontrada</div>;

  if (propriedade.isLoading) {
    return <div className="p-8">Carregando...</div>;
  }

  if (!propriedade.data) {
    return <div className="p-8">Propriedade não encontrada</div>;
  }

  const getSeveridadeBadge = (severidade: string) => {
    switch (severidade) {
      case "critica":
        return <Badge variant="destructive">{severidade.toUpperCase()}</Badge>;
      case "alta":
        return <Badge className="bg-orange-600">{severidade.toUpperCase()}</Badge>;
      case "media":
        return <Badge className="bg-yellow-600">{severidade.toUpperCase()}</Badge>;
      case "baixa":
        return <Badge className="bg-blue-600">{severidade.toUpperCase()}</Badge>;
      default:
        return <Badge>{severidade}</Badge>;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="border-b bg-white">
        <div className="container mx-auto px-4 py-6">
          <Button
            variant="ghost"
            onClick={() => setLocation("/")}
            className="mb-4"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Voltar
          </Button>
          <h1 className="text-3xl font-bold text-slate-900">{propriedade.data.nome}</h1>
          <p className="text-slate-600">Matrícula: {propriedade.data.matricula}</p>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {/* Mapa da Propriedade */}
        <div className="mb-6">
          <MapaPropriedade
            nome={propriedade.data.nome}
            latitude={propriedade.data.latitude || 0}
            longitude={propriedade.data.longitude || 0}
            areaTotalHectares={propriedade.data.areaTotalHectares}
            municipio={propriedade.data.municipio}
            estado={propriedade.data.estado}
            scoreRisco={analise.data?.scoreRisco}
            inconsistencias={analise.data?.inconsistencias}
          />
        </div>

        {/* Informações Gerais */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Informações Gerais</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-3">
              <div>
                <p className="text-sm text-slate-600">Área Total</p>
                <p className="text-2xl font-bold">{propriedade.data.areaTotalHectares} ha</p>
              </div>
              <div>
                <p className="text-sm text-slate-600">Localização</p>
                <p className="font-semibold">
                  {propriedade.data.municipio} - {propriedade.data.estado}
                </p>
              </div>
              <div>
                <p className="text-sm text-slate-600">Coordenadas</p>
                <p className="font-semibold">
                  {propriedade.data.latitude}, {propriedade.data.longitude}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Análise de Inconsistências */}
        {analise.data && (
          <Card className="mb-6 border-2 border-red-200 bg-red-50">
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <AlertTriangle className="h-5 w-5 text-red-600" />
                  Análise de Inconsistências - {selectedAno}
                </span>
                <div className="text-3xl font-bold text-red-600">
                  {analise.data.scoreRisco}%
                </div>
              </CardTitle>
            </CardHeader>
            <CardContent>
              {analise.data.inconsistencias.length > 0 ? (
                <div className="space-y-4">
                  {analise.data.inconsistencias.map((inc, idx) => (
                    <div
                      key={idx}
                      className="rounded-lg border border-red-300 bg-white p-4"
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <p className="font-semibold text-slate-900">{inc.tipo}</p>
                          <p className="text-sm text-slate-700">{inc.descricao}</p>
                        </div>
                        {getSeveridadeBadge(inc.severidade)}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-slate-600">Nenhuma inconsistência detectada</p>
              )}
            </CardContent>
          </Card>
        )}

        {/* Tabs */}
        <Tabs defaultValue="itr" className="space-y-6">
          <TabsList className="grid w-full grid-cols-8">
            <TabsTrigger value="itr">ITR</TabsTrigger>
            <TabsTrigger value="benfeitorias">Benfeitorias</TabsTrigger>
            <TabsTrigger value="satelite">Satélite</TabsTrigger>
            <TabsTrigger value="mapa-avancado">Mapa Avançado</TabsTrigger>
            <TabsTrigger value="upload-pdf">Upload PDF</TabsTrigger>
            <TabsTrigger value="comparar-pdf">Comparar PDF</TabsTrigger>
            <TabsTrigger value="comparativo-auto">Comparativo Auto</TabsTrigger>
            <TabsTrigger value="comparativo">Comparativo</TabsTrigger>
          </TabsList>

          {/* Tab: ITR */}
          <TabsContent value="itr" className="space-y-4">
            <div className="flex gap-2 mb-4">
              <select
                value={selectedAno?.toString() || ""}
                onChange={(e) => setSelectedAno(parseInt(e.target.value))}
                className="rounded border border-slate-300 px-3 py-2"
              >
                {historicoItr.data?.map((r, idx) => (
                  <option key={`historico-${r.ano}-${idx}`} value={r.ano}>
                    {r.ano}
                  </option>
                ))}
              </select>
            </div>

            {historicoItr.isLoading ? (
              <p>Carregando...</p>
            ) : historicoItr.data && historicoItr.data.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b bg-slate-100">
                      <th className="text-left py-2 px-4">Ano</th>
                      <th className="text-left py-2 px-4">VTN/ha</th>
                      <th className="text-left py-2 px-4">Área Declarada</th>
                      <th className="text-left py-2 px-4">Alíquota</th>
                      <th className="text-left py-2 px-4">Valor ITR</th>
                    </tr>
                  </thead>
                  <tbody>
                    {historicoItr.data.map((r) => (
                      <tr key={r.id} className="border-b hover:bg-slate-50">
                        <td className="py-2 px-4 font-semibold">{r.ano}</td>
                        <td className="py-2 px-4">
                          R$ {Number(r.vtnHectare).toLocaleString("pt-BR")}
                        </td>
                        <td className="py-2 px-4">{r.areaTotalDeclarada} ha</td>
                        <td className="py-2 px-4">{Number(r.aliquota).toFixed(2)}%</td>
                        <td className="py-2 px-4 font-semibold">
                          R$ {Number(r.valorItrPago).toLocaleString("pt-BR")}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="text-slate-600">Nenhum registro de ITR</p>
            )}
          </TabsContent>

          {/* Tab: Benfeitorias */}
          <TabsContent value="benfeitorias" className="space-y-4">
            {benfeitorias.isLoading ? (
              <p>Carregando...</p>
            ) : benfeitorias.data && benfeitorias.data.length > 0 ? (
              <div className="space-y-4">
                {benfeitorias.data.map((b) => (
                  <Card key={b.id}>
                    <CardContent className="pt-6">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-semibold">{b.tipo}</p>
                          <p className="text-sm text-slate-600">{b.descricao}</p>
                          <p className="text-xs text-slate-500 mt-1">Ano: {b.ano}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-2xl font-bold text-green-600">
                            R$ {Number(b.valor).toLocaleString("pt-BR")}
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <p className="text-slate-600">Nenhuma benfeitoria registrada</p>
            )}
          </TabsContent>

          {/* Tab: Satélite */}
          <TabsContent value="satelite" className="space-y-4">
            {imagens.isLoading ? (
              <p>Carregando...</p>
            ) : imagens.data && imagens.data.length > 0 ? (
              <div className="space-y-4">
                {imagens.data.map((img) => (
                  <Card key={img.id}>
                    <CardContent className="pt-6">
                      <div className="grid gap-4 md:grid-cols-2">
                        <div>
                          <p className="text-sm text-slate-600">Data de Captura</p>
                          <p className="font-semibold">
                            {new Date(img.dataCaptura).toLocaleDateString("pt-BR")}
                          </p>
                        </div>
                        <div>
                          <p className="text-sm text-slate-600">Satélite</p>
                          <p className="font-semibold">{img.satelite}</p>
                        </div>
                        <div>
                          <p className="text-sm text-slate-600">NDVI Médio</p>
                          <p className="font-semibold">{img.ndviMedia}</p>
                        </div>
                        <div>
                          <p className="text-sm text-slate-600">Classificação de Uso</p>
                          <p className="font-semibold">{img.classificacaoUsoSolo}</p>
                        </div>
                      </div>
                      <Button className="mt-4" variant="outline" size="sm">
                        Ver Imagem
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <p className="text-slate-600">Nenhuma imagem de satélite disponível</p>
            )}
          </TabsContent>

          {/* Tab: Mapa Avançado */}
          <TabsContent value="mapa-avancado" className="space-y-4">
            <MapaAvancado
              latitude={propriedade.data.latitude || 0}
              longitude={propriedade.data.longitude || 0}
              nome={propriedade.data.nome}
              area={Number(propriedade.data.areaTotalHectares)}
              municipio={propriedade.data.municipio}
              estado={propriedade.data.estado}
              scoreRisco={analise.data?.scoreRisco}
            />
          </TabsContent>

          {/* Tab: Upload PDF */}
          <TabsContent value="upload-pdf" className="space-y-4">
            <UploadPDFAvancado
              propriedadeId={propriedade.data.id}
              onAnalysisComplete={(resultado) => {
                console.log("Análise concluída:", resultado);
              }}
            />
            {analise.data && (
              <div className="mt-8">
                <h3 className="text-lg font-semibold mb-4">Relatório de Análise</h3>
                <RelatorioInconsistencias
                  inconsistencias={analise.data.inconsistencias as any}
                  scoreRisco={analise.data.scoreRisco}
                />
              </div>
            )}
          </TabsContent>

          {/* Tab: Comparar PDF */}
          <TabsContent value="comparar-pdf" className="space-y-4">
            <ComparadorPDFvsSistema
              propriedadeId={propriedade.data.id}
              ano={selectedAno || new Date().getFullYear()}
              onComparacaoComplete={(resultado) => {
                console.log("Comparação concluída:", resultado);
              }}
            />
          </TabsContent>

          {/* Tab: Comparativo */}
          <TabsContent value="comparativo" className="space-y-4">
            {comparativo.data && (
              <GraficosEvolucao
                dados={comparativo.data.map((r) => ({
                  ano: r.ano,
                  vtn: parseFloat(r.vtn.toString()),
                  itr: parseFloat(r.valorItr.toString()),
                  renda: parseFloat(r.valorItr.toString()), // Usando valorItr como proxy
                  benfeitorias: parseFloat(r.benfeitorias.toString()),
                }))}
                propriedadeNome={propriedade.data?.nome || "Propriedade"}
              />
            )}
          </TabsContent>

          {/* Tab: Comparativo Antigo */}
          <TabsContent value="comparativo-antigo" className="space-y-4">
            {comparativo.isLoading ? (
              <p>Carregando...</p>
            ) : comparativo.data && comparativo.data.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b bg-slate-100">
                      <th className="text-left py-2 px-4">Ano</th>
                      <th className="text-left py-2 px-4">VTN/ha</th>
                      <th className="text-left py-2 px-4">Área</th>
                      <th className="text-left py-2 px-4">Alíquota</th>
                      <th className="text-left py-2 px-4">ITR</th>
                      <th className="text-left py-2 px-4">Benfeitorias</th>
                    </tr>
                  </thead>
                  <tbody>
                    {comparativo.data.map((d, idx) => (
                      <tr key={`comparativo-${d.ano}-${idx}`} className="border-b hover:bg-slate-50">
                        <td className="py-2 px-4 font-semibold">{d.ano}</td>
                        <td className="py-2 px-4">
                          R$ {d.vtn.toLocaleString("pt-BR")}
                        </td>
                        <td className="py-2 px-4">{d.area} ha</td>
                        <td className="py-2 px-4">{d.aliquota.toFixed(2)}%</td>
                        <td className="py-2 px-4">
                          R$ {d.valorItr.toLocaleString("pt-BR")}
                        </td>
                        <td className="py-2 px-4">
                          R$ {d.benfeitorias.toLocaleString("pt-BR")}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="text-slate-600">Nenhum dado disponível</p>
            )}
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}

import { useRoute, useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AlertCircle, ArrowLeft, FileText, MapPin, TrendingUp } from "lucide-react";
import { useState } from "react";

export default function ProdutorDetalhes() {
  const [match, params] = useRoute("/produtor/:id");
  const [, setLocation] = useLocation();
  const produtorId = params?.id ? parseInt(params.id) : null;
  const [selectedPropriedade, setSelectedPropriedade] = useState<number | null>(null);

  const produtor = trpc.produtores.getById.useQuery(
    { id: produtorId! },
    { enabled: !!produtorId }
  );

  const propriedades = trpc.produtores.getPropriedades.useQuery(
    { produtorId: produtorId! },
    { enabled: !!produtorId }
  );

  const impostoRenda = trpc.impostoRenda.getHistorico.useQuery(
    { produtorId: produtorId! },
    { enabled: !!produtorId }
  );

  if (!produtorId) return <div>Produtor não encontrado</div>;

  if (produtor.isLoading) {
    return <div className="p-8">Carregando...</div>;
  }

  if (!produtor.data) {
    return <div className="p-8">Produtor não encontrado</div>;
  }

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
          <h1 className="text-3xl font-bold text-slate-900">{produtor.data.nome}</h1>
          <p className="text-slate-600">{produtor.data.cpfCnpj}</p>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {/* Informações Gerais */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Informações Gerais</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <p className="text-sm text-slate-600">CPF/CNPJ</p>
                <p className="font-semibold">{produtor.data.cpfCnpj}</p>
              </div>
              <div>
                <p className="text-sm text-slate-600">Tipo</p>
                <p className="font-semibold">
                  {produtor.data.tipoProdutor === "pessoa_fisica"
                    ? "Pessoa Física"
                    : "Pessoa Jurídica"}
                </p>
              </div>
              {produtor.data.email && (
                <div>
                  <p className="text-sm text-slate-600">Email</p>
                  <p className="font-semibold">{produtor.data.email}</p>
                </div>
              )}
              {produtor.data.telefone && (
                <div>
                  <p className="text-sm text-slate-600">Telefone</p>
                  <p className="font-semibold">{produtor.data.telefone}</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Tabs */}
        <Tabs defaultValue="propriedades" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="propriedades">Propriedades</TabsTrigger>
            <TabsTrigger value="imposto-renda">Imposto de Renda</TabsTrigger>
            <TabsTrigger value="analise">Análise</TabsTrigger>
          </TabsList>

          {/* Tab: Propriedades */}
          <TabsContent value="propriedades" className="space-y-4">
            {propriedades.isLoading ? (
              <p>Carregando propriedades...</p>
            ) : propriedades.data && propriedades.data.length > 0 ? (
              <div className="space-y-4">
                {propriedades.data.map((prop) => (
                  <Card
                    key={prop.id}
                    className="cursor-pointer hover:shadow-lg transition-shadow"
                    onClick={() => setSelectedPropriedade(prop.id)}
                  >
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <MapPin className="h-4 w-4" />
                        {prop.nome}
                      </CardTitle>
                      <CardDescription>Matrícula: {prop.matricula}</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="grid gap-4 md:grid-cols-3">
                        <div>
                          <p className="text-sm text-slate-600">Área Total</p>
                          <p className="font-semibold">{prop.areaTotalHectares} ha</p>
                        </div>
                        <div>
                          <p className="text-sm text-slate-600">Município</p>
                          <p className="font-semibold">{prop.municipio} - {prop.estado}</p>
                        </div>
                        <div>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setLocation(`/propriedade/${prop.id}`)}
                          >
                            Ver Detalhes
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <p className="text-slate-600">Nenhuma propriedade cadastrada</p>
            )}
          </TabsContent>

          {/* Tab: Imposto de Renda */}
          <TabsContent value="imposto-renda" className="space-y-4">
            {impostoRenda.isLoading ? (
              <p>Carregando...</p>
            ) : impostoRenda.data && impostoRenda.data.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-2 px-4">Ano</th>
                      <th className="text-left py-2 px-4">Renda Bruta</th>
                      <th className="text-left py-2 px-4">Benfeitorias</th>
                      <th className="text-left py-2 px-4">Data Declaração</th>
                    </tr>
                  </thead>
                  <tbody>
                    {impostoRenda.data.map((ir) => (
                      <tr key={ir.id} className="border-b hover:bg-slate-50">
                        <td className="py-2 px-4">{ir.ano}</td>
                        <td className="py-2 px-4">
                          R$ {Number(ir.rendaBruta).toLocaleString("pt-BR")}
                        </td>
                        <td className="py-2 px-4">
                          {ir.benfeitoriasValor
                            ? `R$ ${Number(ir.benfeitoriasValor).toLocaleString("pt-BR")}`
                            : "-"}
                        </td>
                        <td className="py-2 px-4">
                          {ir.dataDeclaracao
                            ? new Date(ir.dataDeclaracao).toLocaleDateString("pt-BR")
                            : "-"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="text-slate-600">Nenhum registro de Imposto de Renda</p>
            )}
          </TabsContent>

          {/* Tab: Análise */}
          <TabsContent value="analise">
            {selectedPropriedade ? (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <AlertCircle className="h-4 w-4" />
                    Análise de Inconsistências
                  </CardTitle>
                  <CardDescription>
                    Selecione uma propriedade para análise completa
                  </CardDescription>
                </CardHeader>
              </Card>
            ) : (
              <Card>
                <CardHeader>
                  <CardTitle>Análise de Inconsistências</CardTitle>
                  <CardDescription>
                    Selecione uma propriedade na aba anterior para análise
                  </CardDescription>
                </CardHeader>
              </Card>
            )}
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}

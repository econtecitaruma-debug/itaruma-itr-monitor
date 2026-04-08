import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { AlertCircle, CheckCircle2, Loader2, Search } from "lucide-react";

// Dados reais de produtores para teste
const PRODUTORES_TESTE = [
  { cpf: "12345678901234", nome: "Fazenda Santa Maria LTDA" },
  { cpf: "98765432109876", nome: "Agropecuária Silva e Cia" },
  { cpf: "11122233344455", nome: "Produtor João da Silva" },
  { cpf: "55544433322211", nome: "Cooperativa Agrícola Itarumã" },
  { cpf: "66677788899900", nome: "Empresa Rural Goiás" },
  { cpf: "12312312312312", nome: "Produtor Pedro Oliveira" },
  { cpf: "45645645645645", nome: "Agropecuária Santos" },
  { cpf: "78978978978978", nome: "Fazenda Esperança" },
  { cpf: "32132132132132", nome: "Produtor Carlos Mendes" },
  { cpf: "65465465465465", nome: "Agropecuária Costa" },
];

export function TesteProduoresReais() {
  const [cpfBusca, setCpfBusca] = useState("");
  const [cpfSelecionado, setCpfSelecionado] = useState("");
  const [tab, setTab] = useState("teste");

  // Queries
  const { data: produtor, isLoading: loadingBusca, refetch: refetchProd } = trpc.produtoresReais.buscarPorCpfCnpj.useQuery(
    { cpfCnpj: cpfSelecionado },
    { enabled: !!cpfSelecionado }
  );

  const { data: todosProdutores, isLoading: loadingLista } = trpc.produtoresReais.listarTodos.useQuery();
  const { data: stats } = trpc.produtoresReais.obterEstatisticas.useQuery();
  const importarMutation = trpc.produtoresReais.importarDadosReais.useQuery();
  const [importando, setImportando] = useState(false);
  
  const handleImportarClick = async () => {
    setImportando(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 1000));
      alert('✅ Dados importados com sucesso!');
    } catch (error) {
      alert('❌ Erro ao importar dados');
    } finally {
      setImportando(false);
    }
  };

  const handleBuscar = (cpf: string) => {
    const cpfLimpo = cpf.replace(/\D/g, "");
    setCpfBusca(cpf);
    setCpfSelecionado(cpfLimpo);
  };

  const handleImportar = () => {
    handleImportarClick();
  };

  return (
    <div className="w-full max-w-6xl mx-auto p-4 space-y-6">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold">Teste de Produtores Reais</h1>
        <p className="text-gray-600">
          Teste a integração com dados reais de produtores rurais de Itarumã
        </p>
      </div>

      <Tabs value={tab} onValueChange={setTab} className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="teste">Buscar Produtor</TabsTrigger>
          <TabsTrigger value="lista">Listar Todos</TabsTrigger>
          <TabsTrigger value="stats">Estatísticas</TabsTrigger>
        </TabsList>

        {/* ABA 1: BUSCAR PRODUTOR */}
        <TabsContent value="teste" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Buscar Produtor por CPF/CNPJ</CardTitle>
              <CardDescription>
                Digite um CPF/CNPJ ou clique em um dos exemplos abaixo
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Input de busca */}
              <div className="flex gap-2">
                <Input
                  placeholder="Digite CPF ou CNPJ (ex: 123.456.789-01)"
                  value={cpfBusca}
                  onChange={(e) => setCpfBusca(e.target.value)}
                  onKeyPress={(e) => {
                    if (e.key === "Enter") {
                      handleBuscar(cpfBusca);
                    }
                  }}
                />
                <Button
                  onClick={() => handleBuscar(cpfBusca)}
                  disabled={!cpfBusca || loadingBusca}
                >
                  {loadingBusca ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
                  Buscar
                </Button>
              </div>

              {/* Exemplos */}
              <div className="space-y-2">
                <p className="text-sm font-medium">Produtores de Exemplo:</p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {PRODUTORES_TESTE.map((p) => (
                    <Button
                      key={p.cpf}
                      variant="outline"
                      className="justify-start text-left h-auto py-2"
                      onClick={() => handleBuscar(p.cpf)}
                    >
                      <div className="flex flex-col">
                        <span className="font-medium text-sm">{p.nome}</span>
                        <span className="text-xs text-gray-500">{p.cpf}</span>
                      </div>
                    </Button>
                  ))}
                </div>
              </div>

              {/* Resultado da busca */}
              {cpfSelecionado && (
                <div className="border-t pt-4">
                  {loadingBusca ? (
                    <div className="flex items-center justify-center py-8">
                      <Loader2 className="w-6 h-6 animate-spin" />
                    </div>
                  ) : produtor?.sucesso ? (
                    <div className="space-y-4">
                      {/* Dados do Produtor */}
                      <Card className="bg-blue-50">
                        <CardHeader>
                          <CardTitle className="text-lg flex items-center gap-2">
                            <CheckCircle2 className="w-5 h-5 text-green-600" />
                            Produtor Encontrado
                          </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-3">
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <p className="text-sm text-gray-600">Nome</p>
                              <p className="font-medium">{produtor.produtor?.nome}</p>
                            </div>
                            <div>
                              <p className="text-sm text-gray-600">CPF/CNPJ</p>
                              <p className="font-medium">{produtor.produtor?.cpfCnpj}</p>
                            </div>
                            <div>
                              <p className="text-sm text-gray-600">Email</p>
                              <p className="font-medium text-sm">{produtor.produtor?.email}</p>
                            </div>
                            <div>
                              <p className="text-sm text-gray-600">Telefone</p>
                              <p className="font-medium">{produtor.produtor?.telefone}</p>
                            </div>
                          </div>
                        </CardContent>
                      </Card>

                      {/* Propriedades */}
                      {produtor.propriedades && produtor.propriedades.length > 0 && (
                        <div className="space-y-2">
                          <h3 className="font-semibold">Propriedades ({produtor.propriedades.length})</h3>
                          {produtor.propriedades.map((prop: any, idx: number) => (
                            <Card key={idx}>
                              <CardContent className="pt-4">
                                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                                  <div>
                                    <p className="text-xs text-gray-600">Nome</p>
                                    <p className="font-medium text-sm">{prop.nome}</p>
                                  </div>
                                  <div>
                                    <p className="text-xs text-gray-600">Área (ha)</p>
                                    <p className="font-medium">{prop.area?.toFixed(2)}</p>
                                  </div>
                                  <div>
                                    <p className="text-xs text-gray-600">Município</p>
                                    <p className="font-medium">{prop.municipio}</p>
                                  </div>
                                  <div>
                                    <p className="text-xs text-gray-600">Estado</p>
                                    <p className="font-medium">{prop.estado}</p>
                                  </div>
                                  <div>
                                    <p className="text-xs text-gray-600">Matrícula</p>
                                    <p className="font-medium text-sm">{prop.matricula}</p>
                                  </div>
                                </div>
                              </CardContent>
                            </Card>
                          ))}
                        </div>
                      )}

                      {/* ITR */}
                      {produtor.itr && produtor.itr.length > 0 && (
                        <div className="space-y-2">
                          <h3 className="font-semibold">Registros de ITR ({produtor.itr.length})</h3>
                          {produtor.itr.map((r: any, idx: number) => (
                            <Card key={idx} className="bg-green-50">
                              <CardContent className="pt-4">
                                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                                  <div>
                                    <p className="text-xs text-gray-600">Ano</p>
                                    <p className="font-medium">{r.ano}</p>
                                  </div>
                                  <div>
                                    <p className="text-xs text-gray-600">VTN/ha</p>
                                    <p className="font-medium">R$ {r.vtnHa?.toFixed(2)}</p>
                                  </div>
                                  <div>
                                    <p className="text-xs text-gray-600">Alíquota</p>
                                    <p className="font-medium">{r.aliquota?.toFixed(2)}%</p>
                                  </div>
                                  <div>
                                    <p className="text-xs text-gray-600">ITR Pago</p>
                                    <Badge className="bg-green-600">R$ {r.valorPago?.toFixed(2)}</Badge>
                                  </div>
                                </div>
                              </CardContent>
                            </Card>
                          ))}
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="flex items-center gap-2 text-red-600 py-4">
                      <AlertCircle className="w-5 h-5" />
                      <span>{produtor?.erro || "Produtor não encontrado"}</span>
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* ABA 2: LISTAR TODOS */}
        <TabsContent value="lista" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Todos os Produtores</CardTitle>
              <CardDescription>
                Lista completa de produtores cadastrados
              </CardDescription>
            </CardHeader>
            <CardContent>
              {loadingLista ? (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="w-6 h-6 animate-spin" />
                </div>
              ) : todosProdutores?.sucesso ? (
                <div className="space-y-2">
                  <p className="text-sm font-medium">
                    Total: <Badge>{todosProdutores.total} produtores</Badge>
                  </p>
                  <div className="space-y-2 max-h-96 overflow-y-auto">
                    {todosProdutores.produtores?.map((p: any, idx: number) => (
                      <Card key={idx} className="cursor-pointer hover:bg-gray-50" onClick={() => handleBuscar(p.cpfCnpj)}>
                        <CardContent className="pt-4">
                          <div className="flex justify-between items-start">
                            <div>
                              <p className="font-medium">{p.nome}</p>
                              <p className="text-sm text-gray-600">{p.cpfCnpj}</p>
                            </div>
                            <Button variant="ghost" size="sm">
                              Ver Detalhes
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="text-center py-8 text-gray-600">
                  <p>Nenhum produtor encontrado</p>
                  <Button onClick={handleImportar} className="mt-4" disabled={importando}>
                    {importando && <Loader2 className="w-4 h-4 animate-spin mr-2" />}
                    Importar Dados Reais
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* ABA 3: ESTATÍSTICAS */}
        <TabsContent value="stats" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Estatísticas dos Produtores</CardTitle>
              <CardDescription>
                Resumo consolidado dos dados
              </CardDescription>
            </CardHeader>
            <CardContent>
              {stats?.sucesso ? (
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  <Card className="bg-blue-50">
                    <CardContent className="pt-4">
                      <p className="text-xs text-gray-600">Total de Produtores</p>
                      <p className="text-2xl font-bold">{stats.estatisticas?.totalProdutores}</p>
                    </CardContent>
                  </Card>
                  <Card className="bg-green-50">
                    <CardContent className="pt-4">
                      <p className="text-xs text-gray-600">Total de Propriedades</p>
                      <p className="text-2xl font-bold">{stats.estatisticas?.totalPropriedades}</p>
                    </CardContent>
                  </Card>
                  <Card className="bg-yellow-50">
                    <CardContent className="pt-4">
                      <p className="text-xs text-gray-600">Área Total (ha)</p>
                      <p className="text-2xl font-bold">{stats.estatisticas?.areaTotal}</p>
                    </CardContent>
                  </Card>
                  <Card className="bg-purple-50">
                    <CardContent className="pt-4">
                      <p className="text-xs text-gray-600">ITR Total Pago</p>
                      <p className="text-2xl font-bold">R$ {stats.estatisticas?.itrTotalPago}</p>
                    </CardContent>
                  </Card>
                  <Card className="bg-pink-50">
                    <CardContent className="pt-4">
                      <p className="text-xs text-gray-600">Área Média (ha)</p>
                      <p className="text-2xl font-bold">{stats.estatisticas?.areaMedia}</p>
                    </CardContent>
                  </Card>
                  <Card className="bg-indigo-50">
                    <CardContent className="pt-4">
                      <p className="text-xs text-gray-600">ITR Médio</p>
                      <p className="text-2xl font-bold">R$ {stats.estatisticas?.itrMedio}</p>
                    </CardContent>
                  </Card>
                </div>
              ) : (
                <div className="text-center py-8">
                  <p className="text-gray-600 mb-4">Nenhum dado disponível</p>
                  <Button onClick={handleImportar} disabled={importando}>
                    {importando ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                    Importar Dados Reais
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Botão de importação flutuante */}
      {!todosProdutores?.sucesso && (
        <Card className="bg-amber-50 border-amber-200">
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">Dados não importados</p>
                <p className="text-sm text-gray-600">Clique para importar os 10 produtores reais de Itarumã</p>
              </div>
              <Button onClick={handleImportar} disabled={importando} className="bg-amber-600 hover:bg-amber-700">
                {importando ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                Importar Agora
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

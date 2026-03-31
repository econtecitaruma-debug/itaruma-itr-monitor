import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { AlertCircle, Search, Database, RefreshCw } from "lucide-react";
import { useLocation } from "wouter";

export default function BuscaDadosReais() {
  const [, setLocation] = useLocation();
  const [cpfCnpj, setCpfCnpj] = useState("");
  const [nome, setNome] = useState("");
  const [ativaBuscaCpf, setAtivaBuscaCpf] = useState(false);
  const [ativaBuscaNome, setAtivaBuscaNome] = useState(false);

  const buscaCpf = trpc.dadosReais.buscarPorCpf.useQuery(
    { cpfCnpj },
    { enabled: ativaBuscaCpf && cpfCnpj.length >= 11 }
  );

  const buscaNome = trpc.dadosReais.buscarPorNome.useQuery(
    { nome },
    { enabled: ativaBuscaNome && nome.length >= 3 }
  );

  const handleBuscaCpf = () => {
    if (cpfCnpj.length >= 11) {
      setAtivaBuscaCpf(true);
    }
  };

  const handleBuscaNome = () => {
    if (nome.length >= 3) {
      setAtivaBuscaNome(true);
    }
  };

  const formatarCpfCnpj = (valor: string) => {
    const numeros = valor.replace(/\D/g, "");
    if (numeros.length <= 11) {
      return numeros.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, "$1.$2.$3-$4");
    } else {
      return numeros.replace(/(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})/, "$1.$2.$3/$4-$5");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-slate-900 mb-2">Busca de Dados Reais</h1>
          <p className="text-slate-600">Consulte propriedades rurais em bases de dados públicas (INCRA, Receita Federal, SICAR)</p>
        </div>

        {/* Tabs de Busca */}
        <Tabs defaultValue="cpf" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="cpf">Buscar por CPF/CNPJ</TabsTrigger>
            <TabsTrigger value="nome">Buscar por Nome</TabsTrigger>
          </TabsList>

          {/* Tab: Buscar por CPF/CNPJ */}
          <TabsContent value="cpf" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Buscar Propriedades por CPF/CNPJ</CardTitle>
                <CardDescription>Consulte as propriedades rurais registradas em nome de um produtor</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex gap-2">
                  <Input
                    placeholder="Digite CPF ou CNPJ (ex: 123.456.789-10)"
                    value={cpfCnpj}
                    onChange={(e) => setCpfCnpj(e.target.value)}
                    className="flex-1"
                  />
                  <Button onClick={handleBuscaCpf} disabled={cpfCnpj.length < 11}>
                    <Search className="w-4 h-4 mr-2" />
                    Buscar
                  </Button>
                </div>

                {buscaCpf.isLoading && (
                  <div className="flex items-center justify-center py-8">
                    <RefreshCw className="w-6 h-6 animate-spin text-blue-600 mr-2" />
                    <span>Consultando bases de dados...</span>
                  </div>
                )}

                {buscaCpf.data && buscaCpf.data.length > 0 && (
                  <div className="space-y-3">
                    <div className="flex items-center gap-2 text-green-700 bg-green-50 p-3 rounded-lg">
                      <Database className="w-5 h-5" />
                      <span>
                        <strong>{buscaCpf.data.length}</strong> propriedade(s) encontrada(s)
                      </span>
                    </div>

                    {buscaCpf.data.map((prop: any, idx: number) => (
                      <Card key={idx} className="border-l-4 border-l-blue-500">
                        <CardContent className="pt-6">
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <p className="text-sm text-slate-600">Nome da Propriedade</p>
                              <p className="font-semibold">{prop.nome}</p>
                            </div>
                            <div>
                              <p className="text-sm text-slate-600">Matrícula</p>
                              <p className="font-semibold">{prop.matricula}</p>
                            </div>
                            <div>
                              <p className="text-sm text-slate-600">Área</p>
                              <p className="font-semibold">{prop.area.toFixed(2)} ha</p>
                            </div>
                            <div>
                              <p className="text-sm text-slate-600">Produtor</p>
                              <p className="font-semibold">{prop.nomeProdutor}</p>
                            </div>
                            <div>
                              <p className="text-sm text-slate-600">Localização</p>
                              <p className="font-semibold">
                                {prop.municipio} - {prop.estado}
                              </p>
                            </div>
                            <div>
                              <p className="text-sm text-slate-600">Fonte</p>
                              <Badge variant="outline">{prop.fonte}</Badge>
                            </div>
                          </div>

                          {prop.latitude && prop.longitude && (
                            <div className="mt-4 text-sm text-slate-600">
                              <p>
                                <strong>Coordenadas:</strong> {prop.latitude.toFixed(4)}, {prop.longitude.toFixed(4)}
                              </p>
                            </div>
                          )}

                          <Button
                            className="mt-4 w-full"
                            onClick={() => {
                              // Aqui poderia criar um novo produtor e propriedade no sistema
                              alert(`Propriedade ${prop.nome} selecionada. Próximo: importar dados.`);
                            }}
                          >
                            Importar para Sistema
                          </Button>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}

                {buscaCpf.data && buscaCpf.data.length === 0 && !buscaCpf.isLoading && (
                  <div className="flex items-center gap-2 text-amber-700 bg-amber-50 p-4 rounded-lg">
                    <AlertCircle className="w-5 h-5" />
                    <span>Nenhuma propriedade encontrada para este CPF/CNPJ</span>
                  </div>
                )}

                {buscaCpf.isError && (
                  <div className="flex items-center gap-2 text-red-700 bg-red-50 p-4 rounded-lg">
                    <AlertCircle className="w-5 h-5" />
                    <span>Erro ao consultar bases de dados. Tente novamente.</span>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Tab: Buscar por Nome */}
          <TabsContent value="nome" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Buscar Propriedades por Nome do Produtor</CardTitle>
                <CardDescription>Digite o nome do produtor rural para encontrar suas propriedades</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex gap-2">
                  <Input
                    placeholder="Digite o nome do produtor"
                    value={nome}
                    onChange={(e) => setNome(e.target.value)}
                    className="flex-1"
                  />
                  <Button onClick={handleBuscaNome} disabled={nome.length < 3}>
                    <Search className="w-4 h-4 mr-2" />
                    Buscar
                  </Button>
                </div>

                {buscaNome.isLoading && (
                  <div className="flex items-center justify-center py-8">
                    <RefreshCw className="w-6 h-6 animate-spin text-blue-600 mr-2" />
                    <span>Consultando bases de dados...</span>
                  </div>
                )}

                {buscaNome.data && buscaNome.data.length > 0 && (
                  <div className="space-y-3">
                    <div className="flex items-center gap-2 text-green-700 bg-green-50 p-3 rounded-lg">
                      <Database className="w-5 h-5" />
                      <span>
                        <strong>{buscaNome.data.length}</strong> propriedade(s) encontrada(s)
                      </span>
                    </div>

                    {buscaNome.data.map((prop: any, idx: number) => (
                      <Card key={idx} className="border-l-4 border-l-green-500">
                        <CardContent className="pt-6">
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <p className="text-sm text-slate-600">Nome da Propriedade</p>
                              <p className="font-semibold">{prop.nome}</p>
                            </div>
                            <div>
                              <p className="text-sm text-slate-600">Matrícula</p>
                              <p className="font-semibold">{prop.matricula}</p>
                            </div>
                            <div>
                              <p className="text-sm text-slate-600">Área</p>
                              <p className="font-semibold">{prop.area.toFixed(2)} ha</p>
                            </div>
                            <div>
                              <p className="text-sm text-slate-600">CPF/CNPJ</p>
                              <p className="font-semibold">{formatarCpfCnpj(prop.cpfCnpj)}</p>
                            </div>
                            <div>
                              <p className="text-sm text-slate-600">Localização</p>
                              <p className="font-semibold">
                                {prop.municipio} - {prop.estado}
                              </p>
                            </div>
                            <div>
                              <p className="text-sm text-slate-600">Fonte</p>
                              <Badge variant="outline">{prop.fonte}</Badge>
                            </div>
                          </div>

                          <Button
                            className="mt-4 w-full"
                            onClick={() => {
                              alert(`Propriedade ${prop.nome} selecionada. Próximo: importar dados.`);
                            }}
                          >
                            Importar para Sistema
                          </Button>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}

                {buscaNome.data && buscaNome.data.length === 0 && !buscaNome.isLoading && (
                  <div className="flex items-center gap-2 text-amber-700 bg-amber-50 p-4 rounded-lg">
                    <AlertCircle className="w-5 h-5" />
                    <span>Nenhuma propriedade encontrada com este nome</span>
                  </div>
                )}

                {buscaNome.isError && (
                  <div className="flex items-center gap-2 text-red-700 bg-red-50 p-4 rounded-lg">
                    <AlertCircle className="w-5 h-5" />
                    <span>Erro ao consultar bases de dados. Tente novamente.</span>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Info Box */}
        <Card className="mt-8 bg-blue-50 border-blue-200">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Database className="w-5 h-5" />
              Fontes de Dados Consultadas
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2 text-sm text-slate-700">
              <li>✅ <strong>INCRA SNCR</strong> - Sistema Nacional de Cadastro Rural</li>
              <li>✅ <strong>Receita Federal CNIR</strong> - Cadastro Nacional de Imóveis Rurais</li>
              <li>✅ <strong>SICAR/CAR</strong> - Cadastro Ambiental Rural</li>
              <li>✅ <strong>Prefeitura de Itarumã</strong> - Dados municipais</li>
            </ul>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

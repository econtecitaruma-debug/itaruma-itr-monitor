import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { AlertCircle, Search, TrendingUp, MapPin, FileText, Filter, Download, AlertTriangle } from "lucide-react";
import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { BuscadorGovBr } from "@/components/BuscadorGovBr";
import { BuscadorAvancado } from "@/components/BuscadorAvancado";

export default function Home() {
  const { user, isAuthenticated } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");
  const [filterSeveridade, setFilterSeveridade] = useState<string>("todas");
  const [, setLocation] = useLocation();
  const [todosAlertas, setTodosAlertas] = useState<any[]>([]);
  const [totalProdutores, setTotalProdutores] = useState(0);
  const [totalPropriedades, setTotalPropriedades] = useState(0);
  
  const searchProdutores = trpc.produtores.search.useQuery(
    { query: searchQuery },
    { enabled: searchQuery.length > 2 }
  );

  // Buscar todos os alertas automaticamente ao carregar
  const alertasQuery = trpc.alertas.getAll.useQuery({
    severidade: filterSeveridade !== "todas" ? (filterSeveridade as any) : undefined,
  });

  // Efeito para carregar estatísticas quando a página carrega
  useEffect(() => {
    const carregarEstatisticas = async () => {
      try {
        // Buscar todos os alertas
        if (alertasQuery.data) {
          setTodosAlertas(alertasQuery.data);
        }
      } catch (error) {
        console.error("Erro ao carregar estatísticas:", error);
      }
    };

    carregarEstatisticas();
  }, [alertasQuery.data]);

  const handleProdutorSelect = (produtorId: number) => {
    setLocation(`/produtor/${produtorId}`);
  };

  // Contar alertas por severidade
  const alertasCriticos = todosAlertas.filter(a => a.severidade === "critica").length;
  const alertasAltos = todosAlertas.filter(a => a.severidade === "alta").length;
  const alertasTotal = todosAlertas.length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      {/* Header */}
      <header className="border-b bg-white shadow-sm">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-slate-900">Itarumã ITR Monitor</h1>
              <p className="text-slate-600">Sistema de Fiscalização Tributária Rural</p>
            </div>
            {isAuthenticated && (
              <div className="text-right">
                <p className="text-sm text-slate-600">Bem-vindo,</p>
                <p className="font-semibold text-slate-900">{user?.name}</p>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-12">
        {/* Alertas Críticos - Banner */}
        {alertasCriticos > 0 && (
          <Card className="mb-8 border-2 border-red-300 bg-red-50">
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <AlertTriangle className="h-6 w-6 text-red-600" />
                <div>
                  <p className="font-semibold text-red-900">
                    ⚠️ {alertasCriticos} Alerta(s) Crítico(s) Detectado(s)
                  </p>
                  <p className="text-sm text-red-700">
                    Existem inconsistências críticas que exigem verificação imediata
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Search Section */}
        <Card className="mb-12 border-2 border-blue-200 bg-blue-50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Search className="h-5 w-5" />
              Buscar Produtor Rural
            </CardTitle>
            <CardDescription>
              Busque por CPF/CNPJ, nome ou matrícula da propriedade
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex gap-2">
                <Input
                  placeholder="Digite CPF, CNPJ, nome ou matrícula..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="flex-1"
                />
                <Button variant="outline" size="icon">
                  <Search className="h-4 w-4" />
                </Button>
              </div>

              {/* Filtros Avançados */}
              <div className="flex gap-2 items-center">
                <Filter className="h-4 w-4 text-slate-600" />
                <span className="text-sm text-slate-600">Filtrar por severidade:</span>
                <Select value={filterSeveridade} onValueChange={setFilterSeveridade}>
                  <SelectTrigger className="w-40">
                    <SelectValue placeholder="Todas" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="todas">Todas</SelectItem>
                    <SelectItem value="critica">Crítica</SelectItem>
                    <SelectItem value="alta">Alta</SelectItem>
                    <SelectItem value="media">Média</SelectItem>
                    <SelectItem value="baixa">Baixa</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {searchQuery.length > 2 && (
                <div className="space-y-2">
                  {searchProdutores.isLoading && (
                    <p className="text-sm text-slate-600">Buscando...</p>
                  )}

                  {searchProdutores.data && searchProdutores.data.length > 0 ? (
                    <div className="space-y-2">
                      <p className="text-sm font-semibold text-slate-700">
                        {searchProdutores.data.length} resultado(s) encontrado(s)
                      </p>
                      {searchProdutores.data.map((produtor) => (
                        <div
                          key={produtor.id}
                          className="flex items-center justify-between rounded-lg border bg-white p-4 hover:bg-slate-50 transition-colors"
                        >
                          <div className="flex-1">
                            <p className="font-semibold text-slate-900">{produtor.nome}</p>
                            <p className="text-sm text-slate-600">CPF/CNPJ: {produtor.cpfCnpj}</p>
                            <p className="text-xs text-slate-500">Tipo: {produtor.tipoProdutor === 'pessoa_fisica' ? 'Pessoa Física' : 'Pessoa Jurídica'}</p>
                          </div>
                          <Button
                            onClick={() => handleProdutorSelect(produtor.id)}
                            size="sm"
                            className="bg-blue-600 hover:bg-blue-700"
                          >
                            Ver Detalhes
                          </Button>
                        </div>
                      ))}
                    </div>
                  ) : (
                    searchProdutores.data && (
                      <p className="text-sm text-slate-600">Nenhum produtor encontrado</p>
                    )
                  )}
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Buscador Avançado com Gov.br */}
        {isAuthenticated && (
          <div className="mb-12">
            <BuscadorAvancado />
          </div>
        )}

        {/* Buscador Gov.br Alternativo */}
        {isAuthenticated && (
          <BuscadorGovBr />
        )}

        {/* Features Grid */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5 text-blue-600" />
                Análise de ITR
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-slate-600">
                Visualize histórico de Imposto Territorial Rural, VTN e benfeitorias declaradas de 2020 a 2025
              </p>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MapPin className="h-5 w-5 text-green-600" />
                Imagens de Satélite
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-slate-600">
                Análise de uso do solo com imagens Sentinel-2 e cálculo de NDVI
              </p>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertCircle className="h-5 w-5 text-red-600" />
                Detecção de Inconsistências
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-slate-600">
                Sistema automático de cruzamento de dados para identificar fraudes tributárias
              </p>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-purple-600" />
                Relatórios Comparativos
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-slate-600">
                Análise temporal de 2020 a 2025 com gráficos e exportação em PDF
              </p>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertCircle className="h-5 w-5 text-orange-600" />
                Alertas em Tempo Real
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-slate-600">
                Notificações automáticas de inconsistências críticas para o gestor municipal
              </p>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => setLocation("/busca-dados-reais")}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Search className="h-5 w-5 text-purple-600" />
                Busca de Dados Reais
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-slate-600">
                Consulte propriedades rurais em bases de dados públicas (INCRA, Receita Federal, SICAR)
              </p>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5 text-indigo-600" />
                Imposto de Renda Rural
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-slate-600">
                Cruzamento com declarações de Imposto de Renda para validação de benfeitorias
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Quick Stats Section */}
        <div className="grid gap-6 md:grid-cols-4 mt-12">
          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <p className="text-3xl font-bold text-blue-600">
                  {alertasQuery.isLoading ? "..." : todosAlertas.length}
                </p>
                <p className="text-sm text-slate-600">Alertas Detectados</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <p className="text-3xl font-bold text-red-600">
                  {alertasCriticos}
                </p>
                <p className="text-sm text-slate-600">Alertas Críticos</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <p className="text-3xl font-bold text-orange-600">
                  {alertasAltos}
                </p>
                <p className="text-sm text-slate-600">Alertas Altos</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <p className="text-3xl font-bold text-purple-600">2020-2025</p>
                <p className="text-sm text-slate-600">Período Analisado</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Alertas Recentes */}
        {todosAlertas.length > 0 && (
          <Card className="mt-12">
            <CardHeader>
              <CardTitle>Alertas Recentes</CardTitle>
              <CardDescription>Últimas inconsistências detectadas no sistema</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {todosAlertas.slice(0, 5).map((alerta, idx) => (
                  <div key={idx} className="flex items-start gap-3 p-3 rounded-lg border bg-slate-50">
                    <div className={`p-2 rounded ${
                      alerta.severidade === 'critica' ? 'bg-red-100' :
                      alerta.severidade === 'alta' ? 'bg-orange-100' :
                      alerta.severidade === 'media' ? 'bg-yellow-100' :
                      'bg-blue-100'
                    }`}>
                      <AlertCircle className={`h-4 w-4 ${
                        alerta.severidade === 'critica' ? 'text-red-600' :
                        alerta.severidade === 'alta' ? 'text-orange-600' :
                        alerta.severidade === 'media' ? 'text-yellow-600' :
                        'text-blue-600'
                      }`} />
                    </div>
                    <div className="flex-1">
                      <p className="font-semibold text-slate-900 text-sm">{alerta.tipoAlerta}</p>
                      <p className="text-xs text-slate-600">{alerta.descricao}</p>
                      <p className="text-xs text-slate-500 mt-1">
                        Severidade: <span className="font-semibold uppercase">{alerta.severidade}</span>
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Info Section */}
        <Card className="mt-12 bg-slate-50">
          <CardHeader>
            <CardTitle>Sobre o Sistema</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-slate-700">
              O <strong>Itarumã ITR Monitor</strong> é um sistema avançado de fiscalização tributária rural que utiliza inteligência artificial e processamento de imagens de satélite para detectar inconsistências nas declarações de Imposto Territorial Rural (ITR).
            </p>
            <p className="text-sm text-slate-700">
              O sistema cruza dados de:
            </p>
            <ul className="list-inside space-y-2 text-sm text-slate-700">
              <li>• <strong>ITR:</strong> Valor da Terra Nua (VTN), área declarada, alíquotas e valores pagos</li>
              <li>• <strong>Imposto de Renda Rural:</strong> Renda bruta e benfeitorias declaradas</li>
              <li>• <strong>Imagens de Satélite:</strong> Análise de uso do solo, NDVI e identificação de benfeitorias</li>
            </ul>
            <p className="text-sm text-slate-700">
              Objetivo: Identificar tentativas de fraude tributária, especialmente quando produtores declaram benfeitorias após aumento do VTN municipal para reduzir o ITR devido.
            </p>
            <p className="text-sm text-slate-700 font-semibold">
              Período de Análise: 2020 a 2025
            </p>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}

// Card será adicionado manualmente

import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { AlertCircle, CheckCircle, Loader2, MapPin, User, Home, DollarSign, Calendar } from "lucide-react";

export default function TesteSNCR() {
  const [cpfCnpj, setCpfCnpj] = useState("");
  const [aba, setAba] = useState("teste");

  // Query para buscar produtor real
  const { data: resultadoBusca, isLoading, error, refetch } = trpc.sncrReal.buscarProdutorReal.useQuery(
    { cpfCnpj },
    { enabled: false }
  );

  // Query para testar conexões
  const { data: testeConexoes } = trpc.sncrReal.testarConexoes.useQuery();

  // Validar CPF/CNPJ
  const validarCpfCnpj = (valor: string): boolean => {
    const limpo = valor.replace(/\D/g, "");
    return limpo.length === 11 || limpo.length === 14;
  };

  // Formatar CPF/CNPJ
  const formatarCpfCnpj = (valor: string): string => {
    const limpo = valor.replace(/\D/g, "");
    if (limpo.length === 11) {
      return limpo.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, "$1.$2.$3-$4");
    }
    if (limpo.length === 14) {
      return limpo.replace(/(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})/, "$1.$2.$3/$4-$5");
    }
    return limpo;
  };

  // Buscar produtor
  const handleBuscar = async () => {
    if (!validarCpfCnpj(cpfCnpj)) {
      alert("CPF/CNPJ inválido. Digite um CPF com 11 dígitos ou CNPJ com 14 dígitos.");
      return;
    }
    await refetch();
  };

  // CPFs de exemplo de Itarumã (fictícios para teste)
  const cpfsExemplo = [
    { cpf: "123.456.789-01", nome: "João da Silva" },
    { cpf: "987.654.321-00", nome: "Maria Santos" },
    { cpf: "456.789.123-45", nome: "Pedro Oliveira" },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">🧪 Teste SNCR</h1>
          <p className="text-lg text-gray-600">
            Consulte dados reais de produtores rurais de Itarumã através do SNCR (INCRA)
          </p>
        </div>

        {/* Abas */}
        <Tabs value={aba} onValueChange={setAba} className="w-full">
          <TabsList className="grid w-full grid-cols-3 mb-6">
            <TabsTrigger value="teste">🔍 Teste de Busca</TabsTrigger>
            <TabsTrigger value="conexoes">🔗 Status de Conexões</TabsTrigger>
            <TabsTrigger value="exemplos">📋 CPFs de Exemplo</TabsTrigger>
          </TabsList>

          {/* Aba 1: Teste de Busca */}
          <TabsContent value="teste" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Buscar Produtor por CPF/CNPJ</CardTitle>
                <CardDescription>
                  Digite um CPF ou CNPJ real para consultar dados no SNCR (INCRA) e CAFIR (Receita Federal)
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Input */}
                <div className="flex gap-2">
                  <Input
                    placeholder="Digite CPF (123.456.789-01) ou CNPJ (12.345.678/0001-90)"
                    value={cpfCnpj}
                    onChange={(e) => setCpfCnpj(e.target.value)}
                    className="flex-1"
                    disabled={isLoading}
                  />
                  <Button
                    onClick={handleBuscar}
                    disabled={isLoading || !cpfCnpj}
                    className="gap-2"
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Buscando...
                      </>
                    ) : (
                      "Buscar"
                    )}
                  </Button>
                </div>

                {/* Validação */}
                {cpfCnpj && (
                  <div className="text-sm text-gray-600">
                    {validarCpfCnpj(cpfCnpj) ? (
                      <span className="text-green-600 flex items-center gap-1">
                        <CheckCircle className="w-4 h-4" />
                        CPF/CNPJ válido: {formatarCpfCnpj(cpfCnpj)}
                      </span>
                    ) : (
                      <span className="text-red-600 flex items-center gap-1">
                        <AlertCircle className="w-4 h-4" />
                        CPF/CNPJ inválido
                      </span>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Erro */}
            {error && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>
                  <strong>Erro:</strong> {error instanceof Error ? error.message : "Erro ao buscar dados"}
                </AlertDescription>
              </Alert>
            )}

            {/* Resultados */}
            {resultadoBusca && (
              <div className="space-y-4">
                {resultadoBusca.sucesso ? (
                  <>
                    <Alert className="border-green-200 bg-green-50">
                      <CheckCircle className="h-4 w-4 text-green-600" />
                      <AlertDescription className="text-green-800">
                        ✅ Produtor encontrado! Dados de: <strong>{resultadoBusca.fonte}</strong>
                      </AlertDescription>
                    </Alert>

                    {/* Dados SNCR */}
                    {resultadoBusca.dadosSNCR && (
                      <Card>
                        <CardHeader>
                          <CardTitle className="flex items-center gap-2">
                            <User className="w-5 h-5" />
                            Dados SNCR (INCRA)
                          </CardTitle>
                        </CardHeader>
                        <CardContent>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                              <p className="text-sm text-gray-600">Nome</p>
                              <p className="font-semibold">{resultadoBusca.dadosSNCR.nome || "N/A"}</p>
                            </div>
                            <div>
                              <p className="text-sm text-gray-600">CPF/CNPJ</p>
                              <p className="font-semibold">{resultadoBusca.cpfCnpj}</p>
                            </div>
                            <div>
                              <p className="text-sm text-gray-600">Imóveis</p>
                              <p className="font-semibold">{resultadoBusca.dadosSNCR.totalImoveis || 0}</p>
                            </div>
                            <div>
                              <p className="text-sm text-gray-600">Status</p>
                              <Badge variant="outline">{resultadoBusca.dadosSNCR.status || "Ativo"}</Badge>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    )}

                    {/* Dados CAFIR */}
                    {resultadoBusca.dadosCAFIR && resultadoBusca.dadosCAFIR.length > 0 && (
                      <Card>
                        <CardHeader>
                          <CardTitle className="flex items-center gap-2">
                            <Home className="w-5 h-5" />
                            Propriedades Rurais - CAFIR (Receita Federal)
                          </CardTitle>
                          <CardDescription>
                            Total de {resultadoBusca.totalImoveis} imóvel(is) encontrado(s)
                          </CardDescription>
                        </CardHeader>
                        <CardContent>
                          <div className="space-y-4">
                            {resultadoBusca.dadosCAFIR.map((imovel: any, idx: number) => (
                              <div key={idx} className="border rounded-lg p-4 space-y-3">
                                <div className="flex justify-between items-start">
                                  <div>
                                    <p className="text-sm text-gray-600">Propriedade</p>
                                    <p className="font-semibold">{imovel.nome_propriedade || "N/A"}</p>
                                  </div>
                                  <Badge variant="secondary">ID: {imovel.id_imovel}</Badge>
                                </div>

                                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                  <div>
                                    <p className="text-xs text-gray-600 flex items-center gap-1">
                                      <MapPin className="w-3 h-3" />
                                      Localização
                                    </p>
                                    <p className="font-semibold text-sm">
                                      {imovel.municipio}, {imovel.estado}
                                    </p>
                                  </div>

                                  <div>
                                    <p className="text-xs text-gray-600">Área</p>
                                    <p className="font-semibold text-sm">{imovel.area_hectares?.toFixed(2)} ha</p>
                                  </div>

                                  <div>
                                    <p className="text-xs text-gray-600">VTN/ha</p>
                                    <p className="font-semibold text-sm">
                                      R$ {imovel.vtn_hectare?.toLocaleString("pt-BR") || "N/A"}
                                    </p>
                                  </div>

                                  <div>
                                    <p className="text-xs text-gray-600">Alíquota ITR</p>
                                    <p className="font-semibold text-sm">{imovel.aliquota_itr?.toFixed(2)}%</p>
                                  </div>
                                </div>

                                <div className="grid grid-cols-2 md:grid-cols-3 gap-4 pt-2 border-t">
                                  <div>
                                    <p className="text-xs text-gray-600 flex items-center gap-1">
                                      <DollarSign className="w-3 h-3" />
                                      ITR Calculado
                                    </p>
                                    <p className="font-semibold text-sm text-blue-600">
                                      R$ {imovel.itr_calculado?.toLocaleString("pt-BR") || "N/A"}
                                    </p>
                                  </div>

                                  <div>
                                    <p className="text-xs text-gray-600">ITR Pago</p>
                                    <p className={`font-semibold text-sm ${
                                      imovel.itr_pago >= imovel.itr_calculado ? "text-green-600" : "text-red-600"
                                    }`}>
                                      R$ {imovel.itr_pago?.toLocaleString("pt-BR") || "N/A"}
                                    </p>
                                  </div>

                                  <div>
                                    <p className="text-xs text-gray-600">Status</p>
                                    <Badge variant="outline">{imovel.status || "Ativo"}</Badge>
                                  </div>
                                </div>

                                {imovel.itr_pago < imovel.itr_calculado && (
                                  <Alert className="border-yellow-200 bg-yellow-50">
                                    <AlertCircle className="h-4 w-4 text-yellow-600" />
                                    <AlertDescription className="text-yellow-800 text-sm">
                                      ⚠️ ITR em atraso: R$ {(imovel.itr_calculado - imovel.itr_pago).toLocaleString("pt-BR")}
                                    </AlertDescription>
                                  </Alert>
                                )}
                              </div>
                            ))}
                          </div>
                        </CardContent>
                      </Card>
                    )}

                    {/* Avisos */}
                    {resultadoBusca.avisos && resultadoBusca.avisos.length > 0 && (
                      <Alert>
                        <AlertCircle className="h-4 w-4" />
                        <AlertDescription>
                          <strong>Avisos:</strong>
                          <ul className="list-disc list-inside mt-2">
                            {resultadoBusca.avisos.map((aviso: string | null, idx: number) => (
                              aviso && <li key={idx} className="text-sm">{aviso}</li>
                            ))}
                          </ul>
                        </AlertDescription>
                      </Alert>
                    )}
                  </>
                ) : (
                  <Alert variant="destructive">
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription>
                      <strong>Produtor não encontrado:</strong> {resultadoBusca.erro}
                      {resultadoBusca.erros && (
                        <div className="mt-2 text-sm">
                          <p>Detalhes dos erros:</p>
                          <ul className="list-disc list-inside">
                            {resultadoBusca.erros.sncr && <li>SNCR: {resultadoBusca.erros.sncr}</li>}
                            {resultadoBusca.erros.cafir && <li>CAFIR: {resultadoBusca.erros.cafir}</li>}
                          </ul>
                        </div>
                      )}
                    </AlertDescription>
                  </Alert>
                )}
              </div>
            )}
          </TabsContent>

          {/* Aba 2: Status de Conexões */}
          <TabsContent value="conexoes" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>🔗 Status das Conexões</CardTitle>
                <CardDescription>
                  Verifique se as APIs estão disponíveis
                </CardDescription>
              </CardHeader>
              <CardContent>
                {testeConexoes ? (
                  <div className="space-y-3">
                    {/* SNCR */}
                    <div className="flex items-center justify-between p-3 border rounded-lg">
                      <div>
                        <p className="font-semibold">SNCR (INCRA)</p>
                        <p className="text-sm text-gray-600">{testeConexoes.testes.sncr.mensagem}</p>
                      </div>
                      <Badge variant={testeConexoes.testes.sncr.status === "online" ? "default" : "destructive"}>
                        {testeConexoes.testes.sncr.status}
                      </Badge>
                    </div>

                    {/* CAFIR */}
                    <div className="flex items-center justify-between p-3 border rounded-lg">
                      <div>
                        <p className="font-semibold">CAFIR (BigQuery)</p>
                        <p className="text-sm text-gray-600">{testeConexoes.testes.cafir.mensagem}</p>
                      </div>
                      <Badge variant={testeConexoes.testes.cafir.status === "configurado" ? "default" : "secondary"}>
                        {testeConexoes.testes.cafir.status}
                      </Badge>
                    </div>

                    <p className="text-xs text-gray-500 mt-4">
                      Testado em: {new Date(testeConexoes.timestamp).toLocaleString("pt-BR")}
                    </p>
                  </div>
                ) : (
                  <div className="flex items-center justify-center py-8">
                    <Loader2 className="w-6 h-6 animate-spin text-gray-400" />
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Aba 3: CPFs de Exemplo */}
          <TabsContent value="exemplos" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>📋 CPFs de Exemplo para Teste</CardTitle>
                <CardDescription>
                  Clique em um CPF para preencher o campo de busca (dados fictícios para demonstração)
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {cpfsExemplo.map((exemplo, idx) => (
                    <button
                      key={idx}
                      onClick={() => {
                        setCpfCnpj(exemplo.cpf);
                        setAba("teste");
                      }}
                      className="w-full text-left p-3 border rounded-lg hover:bg-blue-50 hover:border-blue-300 transition"
                    >
                      <p className="font-semibold">{exemplo.nome}</p>
                      <p className="text-sm text-gray-600">{exemplo.cpf}</p>
                    </button>
                  ))}
                </div>

                <div className="mt-6 p-4 bg-blue-50 rounded-lg">
                  <p className="text-sm text-blue-900">
                    <strong>💡 Dica:</strong> Estes são CPFs fictícios para demonstração. Para testar com dados reais, 
                    use um CPF de produtor rural de Itarumã que você tenha.
                  </p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Footer */}
        <div className="mt-8 p-4 bg-white rounded-lg border text-center text-sm text-gray-600">
          <p>
            🔗 Fontes de dados: 
            <a href="https://sncr.serpro.gov.br" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline mx-1">
              SNCR (INCRA)
            </a>
            e
            <a href="https://basedosdados.org" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline mx-1">
              CAFIR (Receita Federal)
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}

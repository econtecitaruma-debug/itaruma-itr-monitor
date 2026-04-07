import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AlertCircle, Loader2, MapPin, FileText, Leaf, DollarSign, CheckCircle } from "lucide-react";
import { trpc } from "@/lib/trpc";

export function BuscadorGovBr() {
  const [cpfCnpj, setCpfCnpj] = useState("");
  const [buscarGovBr, setBuscarGovBr] = useState(false);

  const searchGovBr = trpc.govBrSearch.buscarProdutor.useQuery(
    { cpfCnpj },
    { enabled: buscarGovBr && cpfCnpj.length >= 11 }
  );

  const handleBuscar = () => {
    if (cpfCnpj.length >= 11) {
      setBuscarGovBr(true);
    }
  };

  const handleLimpar = () => {
    setCpfCnpj("");
    setBuscarGovBr(false);
  };

  return (
    <Card className="w-full border-2 border-green-200 bg-green-50">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Leaf className="h-5 w-5 text-green-600" />
          Buscar em Gov.br
        </CardTitle>
        <CardDescription>
          Consulte dados reais de produtor rural em múltiplas bases Gov.br
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {/* Input de CPF/CNPJ */}
          <div className="flex gap-2">
            <Input
              placeholder="Digite CPF ou CNPJ (sem pontuação)..."
              value={cpfCnpj}
              onChange={(e) => setCpfCnpj(e.target.value.replace(/\D/g, ""))}
              maxLength={14}
              className="flex-1"
            />
            <Button
              onClick={handleBuscar}
              disabled={cpfCnpj.length < 11 || searchGovBr.isLoading}
              className="bg-green-600 hover:bg-green-700"
            >
              {searchGovBr.isLoading ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Buscando...
                </>
              ) : (
                "Buscar"
              )}
            </Button>
            {cpfCnpj && (
              <Button
                onClick={handleLimpar}
                variant="outline"
              >
                Limpar
              </Button>
            )}
          </div>

          {/* Resultados */}
          {searchGovBr.data && searchGovBr.data.sucesso && (
            <Tabs defaultValue="ecac" className="w-full">
              <TabsList className="grid w-full grid-cols-5">
                <TabsTrigger value="ecac">ECAC</TabsTrigger>
                <TabsTrigger value="sncr">SNCR</TabsTrigger>
                <TabsTrigger value="car">CAR</TabsTrigger>
                <TabsTrigger value="ccir">CCIR</TabsTrigger>
                <TabsTrigger value="itr">ITR</TabsTrigger>
              </TabsList>

              {/* ECAC - Receita Federal */}
              <TabsContent value="ecac" className="space-y-3">
                <div className="bg-white p-4 rounded-lg border">
                  <div className="flex items-start gap-3">
                    <FileText className="h-5 w-5 text-blue-600 mt-1 flex-shrink-0" />
                    <div className="flex-1">
                      <h4 className="font-semibold text-slate-900">ECAC - Receita Federal</h4>
                      {searchGovBr.data?.resultados && (searchGovBr.data.resultados as any).ecac ? (
                        <div className="mt-2 space-y-1 text-sm">
                          <p><strong>Nome:</strong> {((searchGovBr.data?.resultados as any)?.ecac as any)?.nome}</p>
                          <p><strong>Situação:</strong> {((searchGovBr.data?.resultados as any)?.ecac as any)?.situacao}</p>
                          <p><strong>Município:</strong> {((searchGovBr.data?.resultados as any)?.ecac as any)?.municipio}, {((searchGovBr.data?.resultados as any)?.ecac as any)?.estado}</p>
                          <p><strong>Data Abertura:</strong> {((searchGovBr.data?.resultados as any)?.ecac as any)?.dataAbertura}</p>
                          <div className="flex items-center gap-2 mt-2">
                            <CheckCircle className="h-4 w-4 text-green-600" />
                            <span className="text-green-700 text-xs font-semibold">Dados encontrados</span>
                          </div>
                        </div>
                      ) : (
                        <p className="text-slate-600 text-sm mt-2">Nenhum dado encontrado</p>
                      )}
                    </div>
                  </div>
                </div>
              </TabsContent>

              {/* SNCR - INCRA */}
              <TabsContent value="sncr" className="space-y-3">
                <div className="bg-white p-4 rounded-lg border">
                  <div className="flex items-start gap-3">
                    <MapPin className="h-5 w-5 text-green-600 mt-1 flex-shrink-0" />
                    <div className="flex-1">
                      <h4 className="font-semibold text-slate-900">SNCR - INCRA</h4>
                      {searchGovBr.data?.resultados && (searchGovBr.data.resultados as any).sncr && (searchGovBr.data.resultados as any).sncr.length > 0 ? (
                        <div className="mt-2 space-y-3">
                          {((searchGovBr.data?.resultados as any)?.sncr as any)?.map((prop: any, idx: number) => (
                            <div key={`sncr-${idx}`} className="border-t pt-2">
                              <p><strong>Propriedade:</strong> {prop.nomePropriedade}</p>
                              <p><strong>Matrícula:</strong> {prop.matricula}</p>
                              <p><strong>Área:</strong> {prop.areaTotalHa} ha</p>
                              <p><strong>Localização:</strong> {prop.municipio}, {prop.estado}</p>
                            </div>
                          ))}
                          <div className="flex items-center gap-2 mt-2">
                            <CheckCircle className="h-4 w-4 text-green-600" />
                            <span className="text-green-700 text-xs font-semibold">{((searchGovBr.data?.resultados as any)?.sncr as any)?.length} propriedade(s) encontrada(s)</span>
                          </div>
                        </div>
                      ) : (
                        <p className="text-slate-600 text-sm mt-2">Nenhuma propriedade encontrada</p>
                      )}
                    </div>
                  </div>
                </div>
              </TabsContent>

              {/* CAR - Cadastro Ambiental Rural */}
              <TabsContent value="car" className="space-y-3">
                <div className="bg-white p-4 rounded-lg border">
                  <div className="flex items-start gap-3">
                    <Leaf className="h-5 w-5 text-green-600 mt-1 flex-shrink-0" />
                    <div className="flex-1">
                      <h4 className="font-semibold text-slate-900">CAR - Cadastro Ambiental Rural</h4>
                      {searchGovBr.data?.resultados && (searchGovBr.data.resultados as any).car ? (
                        <div className="mt-2 space-y-1 text-sm">
                          <p><strong>Número CAR:</strong> {((searchGovBr.data?.resultados as any)?.car as any)?.numeroCAR}</p>
                          <p><strong>Área Total:</strong> {((searchGovBr.data?.resultados as any)?.car as any)?.areaTotalHa} ha</p>
                          <p><strong>Preservação:</strong> {((searchGovBr.data?.resultados as any)?.car as any)?.areaPreservacao} ha</p>
                          <p><strong>Reserva Legal:</strong> {((searchGovBr.data?.resultados as any)?.car as any)?.areaReservaLegal} ha</p>
                          <p><strong>Utilização:</strong> {((searchGovBr.data?.resultados as any)?.car as any)?.areaUtilizacao} ha</p>
                          <div className="flex items-center gap-2 mt-2">
                            <CheckCircle className="h-4 w-4 text-green-600" />
                            <span className="text-green-700 text-xs font-semibold">CAR Registrado</span>
                          </div>
                        </div>
                      ) : (
                        <p className="text-slate-600 text-sm mt-2">Nenhum CAR encontrado</p>
                      )}
                    </div>
                  </div>
                </div>
              </TabsContent>

              {/* CCIR - Certificado de Cadastro de Imóvel Rural */}
              <TabsContent value="ccir" className="space-y-3">
                <div className="bg-white p-4 rounded-lg border">
                  <div className="flex items-start gap-3">
                    <FileText className="h-5 w-5 text-blue-600 mt-1 flex-shrink-0" />
                    <div className="flex-1">
                      <h4 className="font-semibold text-slate-900">CCIR - Certificado de Cadastro</h4>
                      {searchGovBr.data?.resultados && (searchGovBr.data.resultados as any).ccir ? (
                        <div className="mt-2 space-y-1 text-sm">
                          <p><strong>Número CCIR:</strong> {((searchGovBr.data?.resultados as any)?.ccir as any)?.numeroCCIR}</p>
                          <p><strong>Área Total:</strong> {((searchGovBr.data?.resultados as any)?.ccir as any)?.areaTotalHa} ha</p>
                          <p><strong>Data Emissão:</strong> {((searchGovBr.data?.resultados as any)?.ccir as any)?.dataEmissao}</p>
                          <p><strong>Data Vencimento:</strong> {((searchGovBr.data?.resultados as any)?.ccir as any)?.dataVencimento}</p>
                          <div className="flex items-center gap-2 mt-2">
                            <CheckCircle className="h-4 w-4 text-green-600" />
                            <span className="text-green-700 text-xs font-semibold">CCIR Ativo</span>
                          </div>
                        </div>
                      ) : (
                        <p className="text-slate-600 text-sm mt-2">Nenhum CCIR encontrado</p>
                      )}
                    </div>
                  </div>
                </div>
              </TabsContent>

              {/* ITR - Imposto Territorial Rural */}
              <TabsContent value="itr" className="space-y-3">
                <div className="bg-white p-4 rounded-lg border">
                  <div className="flex items-start gap-3">
                    <DollarSign className="h-5 w-5 text-green-600 mt-1 flex-shrink-0" />
                    <div className="flex-1">
                      <h4 className="font-semibold text-slate-900">ITR - Imposto Territorial Rural</h4>
                      {searchGovBr.data?.resultados && (searchGovBr.data.resultados as any).itr ? (
                        <div className="mt-2 space-y-1 text-sm">
                          <p><strong>Ano:</strong> {((searchGovBr.data.resultados as any).itr as any).ano}</p>
                          <p><strong>VTN/ha:</strong> R$ {((searchGovBr.data.resultados as any).itr as any).vtnHa.toFixed(2)}</p>
                          <p><strong>Área Declarada:</strong> {((searchGovBr.data.resultados as any).itr as any).areaDeclara} ha</p>
                          <p><strong>Alíquota:</strong> {(((searchGovBr.data.resultados as any).itr as any).aliquota * 100).toFixed(2)}%</p>
                          <p><strong>Valor ITR:</strong> R$ {((searchGovBr.data.resultados as any).itr as any).valorITR.toFixed(2)}</p>
                          <div className="flex items-center gap-2 mt-2">
                            <CheckCircle className="h-4 w-4 text-green-600" />
                            <span className="text-green-700 text-xs font-semibold">ITR Registrado</span>
                          </div>
                        </div>
                      ) : (
                        <p className="text-slate-600 text-sm mt-2">Nenhum ITR encontrado</p>
                      )}
                    </div>
                  </div>
                </div>
              </TabsContent>
            </Tabs>
          )}

          {/* Erro */}
          {searchGovBr.data && !searchGovBr.data.sucesso && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex gap-3">
              <AlertCircle className="h-5 w-5 text-red-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-red-900">{searchGovBr.data.erro}</p>
                {searchGovBr.data.detalhes && (
                  <p className="text-sm text-red-700 mt-1">{searchGovBr.data.detalhes}</p>
                )}
              </div>
            </div>
          )}

          {/* Loading */}
          {searchGovBr.isLoading && (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-6 w-6 animate-spin text-green-600" />
              <span className="ml-2 text-slate-600">Consultando Gov.br...</span>
            </div>
          )}

          {/* Info */}
          {!buscarGovBr && !cpfCnpj && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 flex gap-3">
              <AlertCircle className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />
              <div className="text-sm text-blue-700">
                <p className="font-semibold">Consulte múltiplas bases Gov.br</p>
                <p className="mt-1">Digite um CPF ou CNPJ para buscar dados em ECAC, SNCR, CAR, CCIR e ITR</p>
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

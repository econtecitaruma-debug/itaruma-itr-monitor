import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Search, Loader2, AlertCircle, CheckCircle2, MapPin } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { useLocation } from "wouter";

type TipoBusca = "cpf-cnpj" | "nome" | "matricula";
type FonteBusca = "local" | "gov-br" | "consolidado";

interface ResultadoBusca {
  tipo: FonteBusca;
  dados: any;
  total: number;
  mensagem: string;
}

export function BuscadorAvancado() {
  const [, navigate] = useLocation();
  const [tipoBusca, setTipoBusca] = useState<TipoBusca>("cpf-cnpj");
  const [fonteBusca, setFonteBusca] = useState<FonteBusca>("consolidado");
  const [termoBusca, setTermoBusca] = useState("");
  const [resultados, setResultados] = useState<ResultadoBusca | null>(null);
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  // Procedures tRPC
  const buscarProdutoresLocal = trpc.produtores.search.useQuery(
    { query: termoBusca },
    { enabled: false }
  );

  const buscarITRReal = trpc.govBrRealApis.buscarITRReal.useQuery(
    { cpfCnpj: termoBusca },
    { enabled: false }
  );

  const buscarCARReal = trpc.govBrRealApis.buscarCARReal.useQuery(
    { cpfCnpj: termoBusca },
    { enabled: false }
  );

  const buscarDadosConsolidados = trpc.govBrRealApis.buscarDadosConsolidados.useQuery(
    { cpfCnpj: termoBusca },
    { enabled: false }
  );

  const handleBuscar = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!termoBusca.trim()) {
      setErro("Digite um termo para buscar");
      return;
    }

    setCarregando(true);
    setErro(null);
    setResultados(null);

    try {
      let resultado: ResultadoBusca | null = null;

      switch (fonteBusca) {
        case "local":
          // Buscar no banco local
          const resLocal = await buscarProdutoresLocal.refetch();
          if (resLocal.data) {
            resultado = {
              tipo: "local",
              dados: resLocal.data,
              total: resLocal.data.length,
              mensagem: `${resLocal.data.length} resultado(s) encontrado(s) no sistema`,
            };
          }
          break;

        case "gov-br":
          // Buscar no Gov.br
          if (tipoBusca === "cpf-cnpj") {
            const resGovBr = await buscarITRReal.refetch();
            if (resGovBr.data) {
              resultado = {
                tipo: "gov-br",
                dados: resGovBr.data.dados || [],
                total: resGovBr.data.total || 0,
                mensagem: resGovBr.data.mensagem,
              };
            }
          }
          break;

        case "consolidado":
          // Buscar em múltiplas fontes
          const resConsolidado = await buscarDadosConsolidados.refetch();
          if (resConsolidado.data) {
            const totalResultados =
              (resConsolidado.data.dados?.cafir?.total || 0) +
              (resConsolidado.data.dados?.car?.total || 0) +
              (resConsolidado.data.dados?.sncr?.total || 0);

            resultado = {
              tipo: "consolidado",
              dados: resConsolidado.data.dados || {},
              total: totalResultados,
              mensagem: `${totalResultados} resultado(s) encontrado(s) em múltiplas fontes`,
            };
          }
          break;
      }

      if (resultado) {
        setResultados(resultado);
      } else {
        setErro("Nenhum resultado encontrado");
      }
    } catch (err) {
      setErro(
        err instanceof Error ? err.message : "Erro ao buscar dados"
      );
    } finally {
      setCarregando(false);
    }
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Search className="w-5 h-5" />
          Buscador Avançado
        </CardTitle>
        <CardDescription>
          Busque por CPF/CNPJ, nome ou matrícula de propriedade em múltiplas fontes
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-6">
        {/* Seleção de Tipo de Busca */}
        <Tabs value={tipoBusca} onValueChange={(v) => setTipoBusca(v as TipoBusca)}>
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="cpf-cnpj">CPF/CNPJ</TabsTrigger>
            <TabsTrigger value="nome">Nome</TabsTrigger>
            <TabsTrigger value="matricula">Matrícula</TabsTrigger>
          </TabsList>
        </Tabs>

        {/* Seleção de Fonte de Busca */}
        <div className="space-y-2">
          <label className="text-sm font-medium">Fonte de Busca</label>
          <div className="flex gap-2">
            <Button
              variant={fonteBusca === "local" ? "default" : "outline"}
              onClick={() => setFonteBusca("local")}
              className="flex-1"
            >
              Sistema Local
            </Button>
            <Button
              variant={fonteBusca === "gov-br" ? "default" : "outline"}
              onClick={() => setFonteBusca("gov-br")}
              className="flex-1"
            >
              Gov.br
            </Button>
            <Button
              variant={fonteBusca === "consolidado" ? "default" : "outline"}
              onClick={() => setFonteBusca("consolidado")}
              className="flex-1"
            >
              Consolidado
            </Button>
          </div>
        </div>

        {/* Campo de Busca */}
        <form onSubmit={handleBuscar} className="space-y-4">
          <div className="flex gap-2">
            <Input
              placeholder={
                tipoBusca === "cpf-cnpj"
                  ? "Digite CPF ou CNPJ (ex: 123.456.789-00)"
                  : tipoBusca === "nome"
                  ? "Digite o nome do produtor"
                  : "Digite a matrícula da propriedade"
              }
              value={termoBusca}
              onChange={(e) => setTermoBusca(e.target.value)}
              className="flex-1"
            />
            <Button type="submit" disabled={carregando}>
              {carregando ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Buscando...
                </>
              ) : (
                <>
                  <Search className="w-4 h-4 mr-2" />
                  Buscar
                </>
              )}
            </Button>
          </div>
        </form>

        {/* Mensagens de Erro */}
        {erro && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{erro}</AlertDescription>
          </Alert>
        )}

        {/* Resultados */}
        {resultados && (
          <div className="space-y-4">
            <Alert className="bg-green-50 border-green-200">
              <CheckCircle2 className="h-4 w-4 text-green-600" />
              <AlertDescription className="text-green-800">
                {resultados.mensagem}
              </AlertDescription>
            </Alert>

            {/* Resultados Consolidados */}
            {resultados.tipo === "consolidado" && (resultados.dados as any)?.cafir && (
              <div className="space-y-4">
            {/* CAFIR */}
            {(resultados.dados as any)?.cafir?.total > 0 && (
                  <Card>
                    <CardHeader className="pb-3">
                      <CardTitle className="text-base">
                        CAFIR - Receita Federal ({(resultados.dados as any)?.cafir?.total})
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2">
                        {(resultados.dados as any)?.cafir?.registros?.map((item: any, idx: number) => (
                          <div
                            key={idx}
                            className="p-3 border rounded-lg hover:bg-gray-50 cursor-pointer"
                            onClick={() => {
                              // Navegar para detalhes
                              if (item.id) navigate(`/propriedade/${item.id}`);
                            }}
                          >
                            <div className="flex items-start justify-between">
                              <div>
                                <p className="font-medium">{item.nome_imovel || "Propriedade Rural"}</p>
                                <p className="text-sm text-gray-600">
                                  {item.municipio}, {item.estado}
                                </p>
                              </div>
                              <MapPin className="w-4 h-4 text-gray-400" />
                            </div>
                            {item.vtn_ha && (
                              <p className="text-sm text-gray-600 mt-2">
                                VTN: R$ {parseFloat(item.vtn_ha).toLocaleString("pt-BR")}
                              </p>
                            )}
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                )}

            {/* CAR */}
            {(resultados.dados as any)?.car?.total > 0 && (
                  <Card>
                    <CardHeader className="pb-3">
                      <CardTitle className="text-base">
                        CAR - Cadastro Ambiental ({(resultados.dados as any)?.car?.total})
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2">
                        {(resultados.dados as any)?.car?.registros?.map((item: any, idx: number) => (
                          <div key={idx} className="p-3 border rounded-lg hover:bg-gray-50">
                            <p className="font-medium">{item.nome_imovel || "Propriedade"}</p>
                            <p className="text-sm text-gray-600">
                              Área: {item.area_total} ha
                            </p>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                )}

            {/* SNCR */}
            {(resultados.dados as any)?.sncr?.total > 0 && (
                  <Card>
                    <CardHeader className="pb-3">
                      <CardTitle className="text-base">
                        SNCR - INCRA ({(resultados.dados as any)?.sncr?.total})
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2">
                        {(resultados.dados as any)?.sncr?.registros?.map((item: any, idx: number) => (
                          <div key={idx} className="p-3 border rounded-lg hover:bg-gray-50">
                            <p className="font-medium">{item.nome_imovel || "Propriedade"}</p>
                            <p className="text-sm text-gray-600">
                              Matrícula: {item.matricula}
                            </p>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                )}
              </div>
            )}

            {/* Resultados Simples */}
            {(resultados.tipo === "local" || resultados.tipo === "gov-br") && (
              <div className="space-y-2">
                {Array.isArray(resultados.dados) &&
                  resultados.dados.map((item: any, idx: number) => (
                    <div
                      key={idx}
                      className="p-3 border rounded-lg hover:bg-gray-50 cursor-pointer"
                      onClick={() => {
                        if (item.id) navigate(`/propriedade/${item.id}`);
                      }}
                    >
                      <p className="font-medium">{item.nome || item.nome_imovel}</p>
                      <p className="text-sm text-gray-600">
                        {item.municipio && `${item.municipio}, ${item.estado}`}
                      </p>
                    </div>
                  ))}
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Upload, AlertCircle, CheckCircle, FileText } from "lucide-react";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";
import Papa from "papaparse";
import type { ParseResult } from "papaparse";

type TipoImportacao = "incra" | "itr" | "imposto_renda" | "benfeitorias";

interface DadosValidacao {
  validos: any[];
  erros: any[];
  totalValidos: number;
  totalErros: number;
  percentualValido: number;
}

export default function AdminImportacao() {
  const [tipoAtual, setTipoAtual] = useState<TipoImportacao>("incra");
  const [arquivo, setArquivo] = useState<File | null>(null);
  const [dados, setDados] = useState<any[]>([]);
  const [validacao, setValidacao] = useState<DadosValidacao | null>(null);
  const [carregando, setCarregando] = useState(false);

  const validarMutation = trpc.importacao.validar.useMutation();
  const importarIncraM = trpc.importacao.importarIncra.useMutation();
  const importarItrM = trpc.importacao.importarItr.useMutation();
  const importarImpostoRendaM = trpc.importacao.importarImpostoRenda.useMutation();
  const importarBenfeitoriasM = trpc.importacao.importarBenfeitorias.useMutation();
  const instrucoesQuery = trpc.importacao.getInstrucoes.useQuery();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setArquivo(file);
    setValidacao(null);
    setDados([]);

    // Parsear CSV/Excel
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results: ParseResult<any>) => {
        setDados(results.data as any[]);
        toast.success(`${results.data.length} linhas carregadas`);
      },
      error: (error: Error) => {
        toast.error(`Erro ao ler arquivo: ${error.message}`);
      },
    });
  };

  const handleValidar = async () => {
    if (dados.length === 0) {
      toast.error("Nenhum dado para validar");
      return;
    }

    setCarregando(true);
    try {
      const resultado = await validarMutation.mutateAsync({
        tipo: tipoAtual,
        dados,
      });
      setValidacao(resultado as any);
      toast.success(`${resultado.totalValidos} linhas válidas`);
    } catch (error) {
      toast.error(`Erro ao validar: ${error instanceof Error ? error.message : "Erro desconhecido"}`);
    } finally {
      setCarregando(false);
    }
  };

  const handleImportar = async () => {
    if (!validacao || validacao.totalValidos === 0) {
      toast.error("Nenhum dado válido para importar");
      return;
    }

    setCarregando(true);
    try {
      const dadosValidos = validacao.validos;

      let resultado;
      switch (tipoAtual) {
        case "incra":
          resultado = await importarIncraM.mutateAsync({ dados: dadosValidos });
          break;
        case "itr":
          resultado = await importarItrM.mutateAsync({ dados: dadosValidos });
          break;
        case "imposto_renda":
          resultado = await importarImpostoRendaM.mutateAsync({ dados: dadosValidos });
          break;
        case "benfeitorias":
          resultado = await importarBenfeitoriasM.mutateAsync({ dados: dadosValidos });
          break;
      }

      toast.success(
        `Importação concluída: ${resultado.totalInserido} inseridos, ${resultado.totalAtualizado} atualizados`
      );

      // Limpar
      setArquivo(null);
      setDados([]);
      setValidacao(null);
    } catch (error) {
      toast.error(`Erro ao importar: ${error instanceof Error ? error.message : "Erro desconhecido"}`);
    } finally {
      setCarregando(false);
    }
  };

  const instrucoes = instrucoesQuery.data?.[tipoAtual];

  return (
    <div className="container mx-auto py-8 space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Importação de Dados</h1>
        <p className="text-muted-foreground">Importe dados de múltiplas fontes para o sistema de fiscalização</p>
      </div>

      <Tabs value={tipoAtual} onValueChange={(v) => setTipoAtual(v as TipoImportacao)} className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="incra">INCRA</TabsTrigger>
          <TabsTrigger value="itr">ITR</TabsTrigger>
          <TabsTrigger value="imposto_renda">Imposto de Renda</TabsTrigger>
          <TabsTrigger value="benfeitorias">Benfeitorias</TabsTrigger>
        </TabsList>

        {(["incra", "itr", "imposto_renda", "benfeitorias"] as const).map((tipo) => (
          <TabsContent key={tipo} value={tipo} className="space-y-4">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Coluna Esquerda: Upload e Instruções */}
              <div className="lg:col-span-2 space-y-4">
                {/* Card de Upload */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Upload className="w-5 h-5" />
                      Upload de Arquivo
                    </CardTitle>
                    <CardDescription>Selecione um arquivo CSV ou Excel para importar</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="border-2 border-dashed border-border rounded-lg p-8 text-center cursor-pointer hover:bg-muted/50 transition">
                      <input
                        type="file"
                        accept=".csv,.xlsx,.xls"
                        onChange={handleFileChange}
                        className="hidden"
                        id={`file-input-${tipo}`}
                      />
                      <label htmlFor={`file-input-${tipo}`} className="cursor-pointer block">
                        <FileText className="w-12 h-12 mx-auto mb-2 text-muted-foreground" />
                        <p className="font-medium">Clique para selecionar ou arraste um arquivo</p>
                        <p className="text-sm text-muted-foreground">CSV ou Excel (.xlsx, .xls)</p>
                      </label>
                    </div>

                    {arquivo && (
                      <Alert className="bg-blue-50 border-blue-200">
                        <AlertCircle className="h-4 w-4 text-blue-600" />
                        <AlertDescription className="text-blue-800">
                          Arquivo: <strong>{arquivo.name}</strong> ({dados.length} linhas)
                        </AlertDescription>
                      </Alert>
                    )}

                    {validacao && (
                      <Alert className={validacao.totalErros === 0 ? "bg-green-50 border-green-200" : "bg-yellow-50 border-yellow-200"}>
                        <CheckCircle className={`h-4 w-4 ${validacao.totalErros === 0 ? "text-green-600" : "text-yellow-600"}`} />
                        <AlertDescription className={validacao.totalErros === 0 ? "text-green-800" : "text-yellow-800"}>
                          <strong>{validacao.totalValidos}</strong> linhas válidas
                          {validacao.totalErros > 0 && `, <strong>${validacao.totalErros}</strong> com erros`}
                          {validacao.percentualValido < 100 && ` (${validacao.percentualValido.toFixed(1)}%)`}
                        </AlertDescription>
                      </Alert>
                    )}

                    <div className="flex gap-2">
                      <Button
                        onClick={handleValidar}
                        disabled={dados.length === 0 || carregando}
                        variant="outline"
                        className="flex-1"
                      >
                        {carregando ? "Validando..." : "Validar Dados"}
                      </Button>
                      <Button
                        onClick={handleImportar}
                        disabled={!validacao || validacao.totalValidos === 0 || carregando}
                        className="flex-1"
                      >
                        {carregando ? "Importando..." : "Importar"}
                      </Button>
                    </div>
                  </CardContent>
                </Card>

                {/* Erros de Validação */}
                {validacao && validacao.totalErros > 0 && (
                  <Card className="border-red-200 bg-red-50">
                    <CardHeader>
                      <CardTitle className="text-red-800 flex items-center gap-2">
                        <AlertCircle className="w-5 h-5" />
                        Erros de Validação ({validacao.totalErros})
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2 max-h-64 overflow-y-auto">
                        {validacao.erros.slice(0, 20).map((erro, idx) => (
                          <div key={idx} className="text-sm text-red-700 p-2 bg-white rounded border border-red-200">
                            <strong>Linha {erro.linha}, Campo {erro.campo}:</strong> {erro.mensagem}
                            {erro.valor && <p className="text-xs text-red-600">Valor: {erro.valor}</p>}
                          </div>
                        ))}
                        {validacao.totalErros > 20 && (
                          <p className="text-sm text-red-600 font-medium">
                            ... e mais {validacao.totalErros - 20} erros
                          </p>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                )}
              </div>

              {/* Coluna Direita: Instruções */}
              <div>
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Formato de Dados</CardTitle>
                    <CardDescription>{instrucoes?.descricao}</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <h4 className="font-semibold text-sm mb-2">Campos Obrigatórios:</h4>
                      <ul className="text-sm space-y-1">
                        {instrucoes?.campos
                          .filter((c: string) => c.includes("obrigatório"))
                          .map((campo: string, idx: number) => (
                            <li key={idx} className="text-muted-foreground">
                              • {campo.replace(" (obrigatório)", "")}
                            </li>
                          ))}
                      </ul>
                    </div>

                    <div>
                      <h4 className="font-semibold text-sm mb-2">Campos Opcionais:</h4>
                      <ul className="text-sm space-y-1">
                        {instrucoes?.campos
                          .filter((c: string) => c.includes("opcional"))
                          .map((campo: string, idx: number) => (
                            <li key={idx} className="text-muted-foreground">
                              • {campo.replace(" (opcional)", "")}
                            </li>
                          ))}
                      </ul>
                    </div>

                    <div className="p-3 bg-muted rounded text-xs font-mono">
                      <p className="font-semibold mb-2">Exemplo:</p>
                      <pre className="overflow-x-auto">
                        {JSON.stringify(instrucoes?.exemplo, null, 2)}
                      </pre>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </TabsContent>
        ))}
      </Tabs>

      {/* Informações Gerais */}
      <Card className="bg-blue-50 border-blue-200">
        <CardHeader>
          <CardTitle className="text-blue-900">Dicas de Importação</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-blue-800 space-y-2">
          <p>✓ Use CSV ou Excel com cabeçalhos na primeira linha</p>
          <p>✓ Valide os dados antes de importar</p>
          <p>✓ Apenas usuários administradores podem importar dados</p>
          <p>✓ Os dados serão inseridos ou atualizados automaticamente</p>
          <p>✓ Verifique os erros de validação antes de importar</p>
        </CardContent>
      </Card>
    </div>
  );
}

/**
 * Componente de Upload com Comparação Automática
 * 
 * Ao fazer upload de um PDF, o sistema automaticamente:
 * 1. Extrai dados do PDF
 * 2. Puxa dados da propriedade do banco
 * 3. Faz comparação automática
 * 4. Exibe resultado com score de risco
 */

import { useState, useRef } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AlertCircle, CheckCircle2, Download, FileText, Loader2, Upload } from "lucide-react";
import { trpc } from "@/lib/trpc";

interface UploadPDFComparativoAutomaticoProps {
  propriedadeId: number;
  anoSelecionado?: number;
  onComparacaoComplete?: (resultado: any) => void;
}

export function UploadPDFComparativoAutomatico({
  propriedadeId,
  anoSelecionado,
  onComparacaoComplete,
}: UploadPDFComparativoAutomaticoProps) {
  const [arquivoSelecionado, setArquivoSelecionado] = useState<File | null>(null);
  const [carregando, setCarregando] = useState(false);
  const [resultado, setResultado] = useState<any>(null);
  const [erro, setErro] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Mutation para comparação automática
  const compararMutation = trpc.pdfComparacao.compararAutomatico.useMutation();

  // Handler para seleção de arquivo
  const handleArquivoSelecionado = (file: File) => {
    if (!file.type.includes("pdf")) {
      setErro("Por favor, selecione um arquivo PDF");
      return;
    }

    if (file.size > 50 * 1024 * 1024) {
      setErro("Arquivo muito grande (máximo 50 MB)");
      return;
    }

    setArquivoSelecionado(file);
    setErro(null);
  };

  // Handler para drag and drop
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();

    const files = e.dataTransfer.files;
    if (files.length > 0) {
      handleArquivoSelecionado(files[0]);
    }
  };

  // Handler para upload e comparação automática
  const handleUploadEComparar = async () => {
    if (!arquivoSelecionado) {
      setErro("Selecione um arquivo PDF");
      return;
    }

    setCarregando(true);
    setErro(null);

    try {
      // Simular upload (em produção, seria feito via S3)
      const filePath = `/tmp/${arquivoSelecionado.name}`;

      // Chamar mutation de comparação automática
      const resultado = await compararMutation.mutateAsync({
        filePath,
        propriedadeId,
        ano: anoSelecionado,
      });

      if (resultado.sucesso) {
        setResultado(resultado);
        onComparacaoComplete?.(resultado);
      } else {
        setErro(resultado.erro || "Erro ao processar PDF");
      }
    } catch (error) {
      setErro(`Erro ao processar: ${error}`);
    } finally {
      setCarregando(false);
    }
  };

  // Função para obter cor do score de risco
  const getScoreColor = (score: number) => {
    if (score === 0) return "bg-green-100 text-green-800";
    if (score < 30) return "bg-yellow-100 text-yellow-800";
    if (score < 60) return "bg-orange-100 text-orange-800";
    return "bg-red-100 text-red-800";
  };

  // Função para obter label do score
  const getScoreLabel = (score: number) => {
    if (score === 0) return "✓ Conforme";
    if (score < 30) return "⚠ Baixo Risco";
    if (score < 60) return "⚠ Risco Médio";
    return "✗ Alto Risco";
  };

  return (
    <div className="space-y-6">
      {/* SEÇÃO DE UPLOAD */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Upload className="w-5 h-5" />
            Upload de PDF com Comparação Automática
          </CardTitle>
          <CardDescription>
            Envie um PDF de ITR para comparação automática com dados da propriedade
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* ÁREA DE DRAG AND DROP */}
          <div
            onDragOver={handleDragOver}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className="border-2 border-dashed border-slate-300 rounded-lg p-8 text-center hover:border-blue-400 transition cursor-pointer"
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf"
              onChange={(e) => {
                if (e.target.files?.[0]) {
                  handleArquivoSelecionado(e.target.files[0]);
                }
              }}
              className="hidden"
            />

            <div className="flex flex-col items-center gap-2">
              <FileText className="w-12 h-12 text-slate-400" />
              <p className="font-semibold text-slate-700">Arraste um PDF aqui</p>
              <p className="text-sm text-slate-500">ou clique para selecionar</p>
            </div>
          </div>

          {/* ARQUIVO SELECIONADO */}
          {arquivoSelecionado && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <p className="text-sm font-semibold text-blue-900">
                ✓ Arquivo selecionado: {arquivoSelecionado.name}
              </p>
              <p className="text-xs text-blue-700">
                Tamanho: {(arquivoSelecionado.size / 1024).toFixed(2)} KB
              </p>
            </div>
          )}

          {/* MENSAGEM DE ERRO */}
          {erro && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{erro}</AlertDescription>
            </Alert>
          )}

          {/* BOTÃO DE UPLOAD E COMPARAÇÃO */}
          <Button
            onClick={handleUploadEComparar}
            disabled={!arquivoSelecionado || carregando}
            className="w-full"
            size="lg"
          >
            {carregando ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Processando...
              </>
            ) : (
              <>
                <Upload className="w-4 h-4 mr-2" />
                Comparar Automaticamente
              </>
            )}
          </Button>

          {/* DICAS */}
          <div className="bg-slate-50 p-4 rounded-lg text-sm text-slate-600 space-y-2">
            <p className="font-semibold">💡 Dicas para melhor análise:</p>
            <ul className="list-disc list-inside space-y-1">
              <li>Use PDFs de ITR em bom estado (legível e completo)</li>
              <li>O sistema extrai automaticamente VTN, alíquota e ITR</li>
              <li>Comparação com dados reais do sistema é feita automaticamente</li>
              <li>Score de risco é calculado com base nas discrepâncias encontradas</li>
            </ul>
          </div>
        </CardContent>
      </Card>

      {/* SEÇÃO DE RESULTADO */}
      {resultado && (
        <Tabs defaultValue="resumo" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="resumo">Resumo</TabsTrigger>
            <TabsTrigger value="comparacao">Comparação</TabsTrigger>
            <TabsTrigger value="alertas">Alertas</TabsTrigger>
          </TabsList>

          {/* ABA 1: RESUMO */}
          <TabsContent value="resumo" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Resultado da Comparação</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* SCORE DE RISCO */}
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="font-semibold">Score de Risco Geral</span>
                    <Badge className={getScoreColor(resultado.scoreRisco)}>
                      {getScoreLabel(resultado.scoreRisco)} - {resultado.scoreRisco}%
                    </Badge>
                  </div>
                  <Progress value={resultado.scoreRisco} className="h-3" />
                  <p className="text-sm text-slate-600">
                    {resultado.conformidade
                      ? "✓ Nenhuma inconsistência detectada. Os dados estão conformes!"
                      : "⚠ Foram detectadas inconsistências. Revise os detalhes abaixo."}
                  </p>
                </div>

                {/* INFORMAÇÕES GERAIS */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="bg-slate-50 p-3 rounded-lg">
                    <p className="text-xs text-slate-600">Ano (PDF)</p>
                    <p className="text-lg font-semibold">{resultado.dadosPDF.ano || "N/A"}</p>
                  </div>
                  <div className="bg-slate-50 p-3 rounded-lg">
                    <p className="text-xs text-slate-600">Ano (Sistema)</p>
                    <p className="text-lg font-semibold">{resultado.dadosSistema.ano}</p>
                  </div>
                  <div className="bg-slate-50 p-3 rounded-lg">
                    <p className="text-xs text-slate-600">Total de Alertas</p>
                    <p className="text-lg font-semibold">{resultado.alertas?.length || 0}</p>
                  </div>
                  <div className="bg-slate-50 p-3 rounded-lg">
                    <p className="text-xs text-slate-600">Status</p>
                    <p className="text-lg font-semibold">
                      {resultado.conformidade ? "✓ Conforme" : "⚠ Revisar"}
                    </p>
                  </div>
                </div>

                {/* BOTÃO DE EXPORTAÇÃO */}
                <Button variant="outline" className="w-full">
                  <Download className="w-4 h-4 mr-2" />
                  Exportar Relatório em PDF
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          {/* ABA 2: COMPARAÇÃO */}
          <TabsContent value="comparacao" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Comparação Detalhada</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b">
                        <th className="text-left py-2">Campo</th>
                        <th className="text-right py-2">PDF</th>
                        <th className="text-right py-2">Sistema</th>
                        <th className="text-right py-2">Diferença</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr className="border-b hover:bg-slate-50">
                        <td className="py-2">VTN/ha</td>
                        <td className="text-right">
                          R$ {resultado.dadosPDF.vtn?.toFixed(2) || "N/A"}
                        </td>
                        <td className="text-right">
                          R$ {resultado.dadosSistema.vtn?.toFixed(2)}
                        </td>
                        <td className="text-right">
                          {resultado.comparacao.vtn.diferenca ? (
                            <Badge variant="destructive">
                              {resultado.comparacao.vtn.percentual.toFixed(2)}%
                            </Badge>
                          ) : (
                            <Badge variant="outline">0%</Badge>
                          )}
                        </td>
                      </tr>
                      <tr className="border-b hover:bg-slate-50">
                        <td className="py-2">Área (ha)</td>
                        <td className="text-right">
                          {resultado.dadosPDF.area?.toFixed(2) || "N/A"}
                        </td>
                        <td className="text-right">
                          {resultado.dadosSistema.area?.toFixed(2)}
                        </td>
                        <td className="text-right">
                          {resultado.comparacao.area.diferenca ? (
                            <Badge variant="destructive">
                              {resultado.comparacao.area.percentual.toFixed(2)}%
                            </Badge>
                          ) : (
                            <Badge variant="outline">0%</Badge>
                          )}
                        </td>
                      </tr>
                      <tr className="border-b hover:bg-slate-50">
                        <td className="py-2">Alíquota</td>
                        <td className="text-right">
                          {resultado.dadosPDF.aliquota?.toFixed(4) || "N/A"}%
                        </td>
                        <td className="text-right">
                          {resultado.dadosSistema.aliquota?.toFixed(4)}%
                        </td>
                        <td className="text-right">
                          {resultado.comparacao.aliquota.diferenca ? (
                            <Badge variant="destructive">Diferente</Badge>
                          ) : (
                            <Badge variant="outline">Igual</Badge>
                          )}
                        </td>
                      </tr>
                      <tr className="hover:bg-slate-50">
                        <td className="py-2">ITR</td>
                        <td className="text-right">
                          R$ {resultado.dadosPDF.valorITR?.toFixed(2) || "N/A"}
                        </td>
                        <td className="text-right">
                          R$ {resultado.dadosSistema.valorITR?.toFixed(2)}
                        </td>
                        <td className="text-right">
                          {resultado.comparacao.valorITR.diferenca ? (
                            <Badge variant="destructive">
                              {resultado.comparacao.valorITR.percentual.toFixed(2)}%
                            </Badge>
                          ) : (
                            <Badge variant="outline">0%</Badge>
                          )}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* ABA 3: ALERTAS */}
          <TabsContent value="alertas" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>
                  Alertas Detectados ({resultado.alertas?.length || 0})
                </CardTitle>
              </CardHeader>
              <CardContent>
                {resultado.alertas && resultado.alertas.length > 0 ? (
                  <div className="space-y-3">
                    {resultado.alertas.map((alerta: string, idx: number) => (
                      <Alert key={idx} variant={alerta.includes("🚨") ? "destructive" : "default"}>
                        <AlertCircle className="h-4 w-4" />
                        <AlertDescription>{alerta}</AlertDescription>
                      </Alert>
                    ))}
                  </div>
                ) : (
                  <Alert>
                    <CheckCircle2 className="h-4 w-4 text-green-600" />
                    <AlertDescription>
                      ✓ Nenhum alerta detectado. Os dados estão conformes!
                    </AlertDescription>
                  </Alert>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      )}
    </div>
  );
}

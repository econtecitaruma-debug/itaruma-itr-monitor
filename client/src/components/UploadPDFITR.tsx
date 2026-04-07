import { useState, useRef } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Upload, FileText, CheckCircle, AlertTriangle, Loader, X } from "lucide-react";
import { trpc } from "@/lib/trpc";

interface UploadPDFITRProps {
  propriedadeId: number;
  onAnalysisComplete?: (resultado: any) => void;
}

export function UploadPDFITR({ propriedadeId, onAnalysisComplete }: UploadPDFITRProps) {
  const [arquivo, setArquivo] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [resultado, setResultado] = useState<any>(null);
  const [erro, setErro] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const analisarPDF = trpc.pdfComparacao.extrairDadosPDF.useMutation({
    onSuccess: (data: any) => {
      setResultado(data);
      setIsAnalyzing(false);
      if (onAnalysisComplete) {
        onAnalysisComplete(data);
      }
    },
    onError: (error: any) => {
      setErro(error.message || "Erro ao analisar PDF");
      setIsAnalyzing(false);
    },
  });

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);

    const files = e.dataTransfer.files;
    if (files.length > 0) {
      const file = files[0];
      if (file.type === "application/pdf") {
        setArquivo(file);
        setErro(null);
      } else {
        setErro("Por favor, selecione um arquivo PDF válido");
      }
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.currentTarget.files;
    if (files && files.length > 0) {
      const file = files[0];
      if (file.type === "application/pdf") {
        setArquivo(file);
        setErro(null);
      } else {
        setErro("Por favor, selecione um arquivo PDF válido");
      }
    }
  };

  const handleUpload = async () => {
    if (!arquivo) {
      setErro("Nenhum arquivo selecionado");
      return;
    }

    setIsAnalyzing(true);
    setErro(null);

    try {
      const arrayBuffer = await arquivo.arrayBuffer();
      const base64 = Buffer.from(arrayBuffer).toString("base64");

      // Para agora, vamos salvar o arquivo e enviar o caminho
      // Em produção, você implementaria upload para S3
      analisarPDF.mutate({
        filePath: arquivo.name,
        propriedadeId,
        ano: new Date().getFullYear(),
      });
    } catch (err) {
      setErro("Erro ao ler o arquivo PDF");
      setIsAnalyzing(false);
    }
  };

  const handleReset = () => {
    setArquivo(null);
    setResultado(null);
    setErro(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const getSeveridadeColor = (severidade: string) => {
    switch (severidade) {
      case "critica":
        return "bg-red-100 text-red-800";
      case "alta":
        return "bg-orange-100 text-orange-800";
      case "media":
        return "bg-yellow-100 text-yellow-800";
      case "baixa":
        return "bg-blue-100 text-blue-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Upload className="h-5 w-5" />
          Upload de PDF de ITR
        </CardTitle>
        <CardDescription>
          Envie um PDF de ITR para comparar com os dados do sistema e detectar inconsistências
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {!resultado ? (
          <>
            {/* Área de Upload */}
            <div
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              className={`rounded-lg border-2 border-dashed p-8 text-center transition-colors ${
                isDragging
                  ? "border-blue-500 bg-blue-50"
                  : "border-slate-300 bg-slate-50 hover:border-slate-400"
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept="application/pdf"
                onChange={handleFileSelect}
                className="hidden"
              />

              {arquivo ? (
                <div className="space-y-2">
                  <FileText className="h-12 w-12 mx-auto text-blue-600" />
                  <p className="font-semibold text-slate-900">{arquivo.name}</p>
                  <p className="text-sm text-slate-600">
                    {(arquivo.size / 1024 / 1024).toFixed(2)} MB
                  </p>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    Selecionar outro arquivo
                  </Button>
                </div>
              ) : (
                <div className="space-y-3">
                  <Upload className="h-12 w-12 mx-auto text-slate-400" />
                  <div>
                    <p className="font-semibold text-slate-900">
                      Arraste um PDF aqui ou clique para selecionar
                    </p>
                    <p className="text-sm text-slate-600">
                      Formatos aceitos: PDF (máximo 50 MB)
                    </p>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    Selecionar arquivo
                  </Button>
                </div>
              )}
            </div>

            {/* Erros */}
            {erro && (
              <Alert variant="destructive">
                <AlertTriangle className="h-4 w-4" />
                <AlertDescription>{erro}</AlertDescription>
              </Alert>
            )}

            {/* Botões de Ação */}
            {arquivo && (
              <div className="flex gap-3">
                <Button
                  onClick={handleUpload}
                  disabled={isAnalyzing}
                  className="flex-1 gap-2"
                >
                  {isAnalyzing ? (
                    <>
                      <Loader className="h-4 w-4 animate-spin" />
                      Analisando...
                    </>
                  ) : (
                    <>
                      <Upload className="h-4 w-4" />
                      Analisar PDF
                    </>
                  )}
                </Button>
                <Button
                  variant="outline"
                  onClick={handleReset}
                  disabled={isAnalyzing}
                >
                  Cancelar
                </Button>
              </div>
            )}

            {/* Dicas */}
            <div className="rounded-lg bg-blue-50 border border-blue-200 p-4 text-sm text-blue-800">
              <p className="font-semibold mb-2">💡 Dicas para melhor análise:</p>
              <ul className="space-y-1 text-xs">
                <li>• Use PDFs de ITR em bom estado (legível e completo)</li>
                <li>• O sistema extrai automaticamente VTN, alíquota e valor do ITR</li>
                <li>• Comparamos com os dados do sistema para detectar inconsistências</li>
                <li>• Suportamos PDFs com múltiplos exercícios fiscais</li>
              </ul>
            </div>
          </>
        ) : (
          <>
            {/* Resultado da Análise */}
            <div className="space-y-4">
              {/* Status Geral */}
              <div className="rounded-lg bg-green-50 border border-green-200 p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-5 w-5 text-green-600" />
                    <span className="font-semibold text-green-900">Análise Concluída</span>
                  </div>
                  <Badge variant="outline" className="bg-green-100 text-green-800">
                    {resultado.inconsistencias?.length || 0} inconsistências
                  </Badge>
                </div>
              </div>

              {/* Score de Risco */}
              {resultado.scoreRisco !== undefined && (
                <div className="rounded-lg bg-slate-50 border border-slate-200 p-4">
                  <p className="text-sm text-slate-600 mb-2">Score de Risco</p>
                  <div className="flex items-center gap-3">
                    <div className="flex-1 bg-slate-200 rounded-full h-2">
                      <div
                        className={`h-full rounded-full transition-all ${
                          resultado.scoreRisco >= 75
                            ? "bg-red-500"
                            : resultado.scoreRisco >= 50
                              ? "bg-orange-500"
                              : resultado.scoreRisco >= 25
                                ? "bg-yellow-500"
                                : "bg-green-500"
                        }`}
                        style={{ width: `${resultado.scoreRisco}%` }}
                      />
                    </div>
                    <span className="font-bold text-lg min-w-12">
                      {resultado.scoreRisco}%
                    </span>
                  </div>
                </div>
              )}

              {/* Inconsistências Detectadas */}
              {resultado.inconsistencias && resultado.inconsistencias.length > 0 && (
                <div className="space-y-2">
                  <p className="font-semibold text-slate-900">Inconsistências Detectadas</p>
                  <div className="space-y-2 max-h-[300px] overflow-y-auto">
                    {resultado.inconsistencias.map((inc: any, idx: number) => (
                      <div
                        key={idx}
                        className="rounded-lg border border-slate-200 p-3 hover:bg-slate-50"
                      >
                        <div className="flex items-start justify-between gap-2 mb-2">
                          <p className="font-semibold text-slate-900 flex-1">{inc.tipo}</p>
                          <Badge className={getSeveridadeColor(inc.severidade)}>
                            {inc.severidade}
                          </Badge>
                        </div>
                        <p className="text-sm text-slate-600">{inc.descricao}</p>
                        {inc.detalhes && (
                          <div className="mt-2 text-xs text-slate-500 bg-slate-50 p-2 rounded">
                            {Object.entries(inc.detalhes).map(([key, value]) => (
                              <div key={key}>
                                <strong>{key}:</strong> {String(value)}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Dados Extraídos */}
              {resultado.dadosExtraidos && (
                <div className="rounded-lg bg-slate-50 border border-slate-200 p-4">
                  <p className="font-semibold text-slate-900 mb-3">Dados Extraídos do PDF</p>
                  <div className="grid gap-3 md:grid-cols-2">
                    {Object.entries(resultado.dadosExtraidos).map(([key, value]) => (
                      <div key={key}>
                        <p className="text-sm text-slate-600 capitalize">
                          {key.replace(/_/g, " ")}
                        </p>
                        <p className="font-semibold text-slate-900">{String(value)}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Botões de Ação */}
              <div className="flex gap-3">
                <Button onClick={handleReset} className="flex-1">
                  Analisar outro PDF
                </Button>
                <Button variant="outline" className="flex-1">
                  Exportar Relatório
                </Button>
              </div>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}

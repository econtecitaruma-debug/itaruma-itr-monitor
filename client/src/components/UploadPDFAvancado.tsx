import { useState, useRef } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Upload, FileText, CheckCircle, AlertTriangle, Loader, X, Download, Eye } from "lucide-react";
import { trpc } from "@/lib/trpc";

interface ArquivoUpload {
  id: string;
  arquivo: File;
  status: "pendente" | "analisando" | "concluido" | "erro";
  resultado?: any;
  erro?: string;
}

interface UploadPDFAvancadoProps {
  propriedadeId: number;
  onAnalysisComplete?: (resultado: any) => void;
}

export function UploadPDFAvancado({ propriedadeId, onAnalysisComplete }: UploadPDFAvancadoProps) {
  const [arquivos, setArquivos] = useState<ArquivoUpload[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [comparacaoResultado, setComparacaoResultado] = useState<any>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const analisarPDF = trpc.pdfComparacao.extrairDadosPDF.useMutation({
    onSuccess: (data: any, variables: any) => {
      setArquivos((prev) =>
        prev.map((a) =>
          a.id === variables.id
            ? { ...a, status: "concluido", resultado: data }
            : a
        )
      );
    },
    onError: (error: any, variables: any) => {
      setArquivos((prev) =>
        prev.map((a) =>
          a.id === variables.id
            ? { ...a, status: "erro", erro: error.message || "Erro ao analisar PDF" }
            : a
        )
      );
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
    adicionarArquivos(Array.from(files));
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.currentTarget.files;
    if (files) {
      adicionarArquivos(Array.from(files));
    }
  };

  const adicionarArquivos = (files: File[]) => {
    const pdfFiles = files.filter((f) => f.type === "application/pdf");

    if (pdfFiles.length === 0) {
      alert("Por favor, selecione arquivos PDF válidos");
      return;
    }

    const novosArquivos = pdfFiles.map((arquivo) => ({
      id: `${arquivo.name}-${Date.now()}`,
      arquivo,
      status: "pendente" as const,
    }));

    setArquivos((prev) => [...prev, ...novosArquivos]);
  };

  const analisarArquivo = async (arquivoUpload: ArquivoUpload) => {
    setArquivos((prev) =>
      prev.map((a) =>
        a.id === arquivoUpload.id ? { ...a, status: "analisando" } : a
      )
    );

    try {
      const formDataToSend = new FormData();
      formDataToSend.append("file", arquivoUpload.arquivo);
      formDataToSend.append("propriedadeId", propriedadeId.toString());

      const response = await fetch("/api/upload", {
        method: "POST",
        body: formDataToSend,
      });

      const uploadResult = await response.json();
      
      analisarPDF.mutate({
        filePath: uploadResult.filePath,
        propriedadeId,
        ano: new Date().getFullYear(),
      });
    } catch (error: any) {
      setArquivos((prev) =>
        prev.map((a) =>
          a.id === arquivoUpload.id
            ? { ...a, status: "erro", erro: error.message }
            : a
        )
      );
    }
  };

  const removerArquivo = (id: string) => {
    setArquivos((prev) => prev.filter((a) => a.id !== id));
  };

  const analisarTodos = () => {
    const pendentes = arquivos.filter((a) => a.status === "pendente");
    pendentes.forEach((a) => analisarArquivo(a));
  };

  const compararArquivos = () => {
    const concluidos = arquivos.filter((a) => a.status === "concluido" && a.resultado);

    if (concluidos.length < 2) {
      alert("Selecione pelo menos 2 PDFs analisados para comparar");
      return;
    }

    // Extrair dados de cada PDF
    const dadosComparacao = concluidos.map((a) => ({
      arquivo: a.arquivo.name,
      dados: a.resultado,
    }));

    // Analisar inconsistências
    const inconsistencias = detectarInconsistencias(dadosComparacao);
    setComparacaoResultado({
      arquivos: dadosComparacao,
      inconsistencias,
      totalInconsistencias: inconsistencias.length,
    });

    if (onAnalysisComplete) {
      onAnalysisComplete({
        arquivos: dadosComparacao,
        inconsistencias,
      });
    }
  };

  const detectarInconsistencias = (dados: any[]) => {
    const inconsistencias: any[] = [];

    // Comparar VTN entre arquivos
    const vtnValues = dados.map((d) => d.dados.vtn);
    if (new Set(vtnValues).size > 1) {
      inconsistencias.push({
        tipo: "Discrepância de VTN",
        descricao: `Valores de VTN diferentes entre PDFs: ${vtnValues.join(", ")}`,
        severidade: "alta",
        arquivos: dados.map((d) => d.arquivo),
      });
    }

    // Comparar Alíquota
    const aliquotaValues = dados.map((d) => d.dados.aliquota);
    if (new Set(aliquotaValues).size > 1) {
      inconsistencias.push({
        tipo: "Discrepância de Alíquota",
        descricao: `Valores de alíquota diferentes: ${aliquotaValues.join(", ")}`,
        severidade: "alta",
        arquivos: dados.map((d) => d.arquivo),
      });
    }

    // Comparar Área Declarada
    const areaValues = dados.map((d) => d.dados.areaTotalDeclarada);
    if (new Set(areaValues).size > 1) {
      inconsistencias.push({
        tipo: "Discrepância de Área",
        descricao: `Áreas declaradas diferentes: ${areaValues.join(", ")} ha`,
        severidade: "media",
        arquivos: dados.map((d) => d.arquivo),
      });
    }

    // Comparar ITR Calculado
    const itrValues = dados.map((d) => d.dados.valorItrCalculado);
    if (new Set(itrValues).size > 1) {
      inconsistencias.push({
        tipo: "Discrepância de ITR",
        descricao: `Valores de ITR diferentes: ${itrValues.join(", ")}`,
        severidade: "critica",
        arquivos: dados.map((d) => d.arquivo),
      });
    }

    return inconsistencias;
  };

  return (
    <div className="space-y-6">
      {/* Área de Upload */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Upload className="h-5 w-5" />
            Upload de Múltiplos PDFs de ITR
          </CardTitle>
          <CardDescription>
            Envie um ou mais PDFs de ITR para comparação automática e detecção de irregularidades
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Drag and Drop */}
          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onClick={() => fileInputRef.current?.click()}
            className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${
              isDragging
                ? "border-blue-500 bg-blue-50"
                : "border-slate-300 hover:border-slate-400"
            }`}
          >
            <Upload className="h-12 w-12 mx-auto mb-3 text-slate-400" />
            <p className="font-semibold text-slate-900">Arraste PDFs aqui ou clique para selecionar</p>
            <p className="text-sm text-slate-500 mt-1">
              Formatos aceitos: <Badge variant="outline">PDF</Badge> (máximo 50 MB cada)
            </p>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept=".pdf"
            onChange={handleFileSelect}
            className="hidden"
          />

          {/* Dicas */}
          <Alert>
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>
              <strong>Dicas para melhor análise:</strong>
              <ul className="list-disc list-inside mt-2 text-sm space-y-1">
                <li>Use PDFs de ITR em bom estado (legível e completo)</li>
                <li>O sistema extrairá automaticamente VTN, alíquota, valor do ITR e benfeitorias</li>
                <li>Comparações com dados do sistema para detectar inconsistências</li>
                <li>Suportamos PDFs com múltiplos exercícios fiscais</li>
              </ul>
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>

      {/* Lista de Arquivos */}
      {arquivos.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Arquivos Carregados ({arquivos.length})</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {arquivos.map((arq) => (
              <div
                key={arq.id}
                className="flex items-center justify-between p-4 border rounded-lg hover:bg-slate-50"
              >
                <div className="flex items-center gap-3 flex-1">
                  <FileText className="h-5 w-5 text-blue-600" />
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-sm truncate">{arq.arquivo.name}</p>
                    <p className="text-xs text-slate-500">
                      {(arq.arquivo.size / 1024 / 1024).toFixed(2)} MB
                    </p>
                  </div>
                </div>

                {/* Status */}
                <div className="flex items-center gap-2">
                  {arq.status === "pendente" && (
                    <Badge variant="outline">Pendente</Badge>
                  )}
                  {arq.status === "analisando" && (
                    <Badge className="bg-blue-100 text-blue-800">
                      <Loader className="h-3 w-3 mr-1 animate-spin" />
                      Analisando
                    </Badge>
                  )}
                  {arq.status === "concluido" && (
                    <Badge className="bg-green-100 text-green-800">
                      <CheckCircle className="h-3 w-3 mr-1" />
                      Concluído
                    </Badge>
                  )}
                  {arq.status === "erro" && (
                    <Badge className="bg-red-100 text-red-800">
                      <AlertTriangle className="h-3 w-3 mr-1" />
                      Erro
                    </Badge>
                  )}

                  {/* Botões */}
                  {arq.status === "concluido" && arq.resultado && (
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => console.log(arq.resultado)}
                      title="Visualizar dados extraídos"
                    >
                      <Eye className="h-4 w-4" />
                    </Button>
                  )}

                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => removerArquivo(arq.id)}
                    className="text-red-600 hover:text-red-700"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}

            {/* Botões de Ação */}
            <div className="flex gap-2 pt-4 border-t">
              <Button
                onClick={analisarTodos}
                className="flex-1"
                disabled={arquivos.every((a) => a.status !== "pendente")}
              >
                <Upload className="h-4 w-4 mr-2" />
                Analisar Todos
              </Button>
              <Button
                onClick={compararArquivos}
                variant="outline"
                className="flex-1"
                disabled={arquivos.filter((a) => a.status === "concluido").length < 2}
              >
                Comparar PDFs
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Resultado da Comparação */}
      {comparacaoResultado && (
        <Card className="border-2 border-orange-200 bg-orange-50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-orange-900">
              <AlertTriangle className="h-5 w-5" />
              Resultado da Comparação
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {comparacaoResultado.inconsistencias.length === 0 ? (
              <Alert className="bg-green-50 border-green-200">
                <CheckCircle className="h-4 w-4 text-green-600" />
                <AlertDescription className="text-green-800">
                  ✓ Nenhuma inconsistência detectada. Os PDFs estão alinhados.
                </AlertDescription>
              </Alert>
            ) : (
              <div className="space-y-3">
                <p className="font-semibold text-orange-900">
                  {comparacaoResultado.inconsistencias.length} inconsistência(s) detectada(s):
                </p>
                {comparacaoResultado.inconsistencias.map((inc: any, idx: number) => (
                  <div
                    key={idx}
                    className="p-3 border border-orange-300 rounded-lg bg-white"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <p className="font-semibold text-slate-900">{inc.tipo}</p>
                        <p className="text-sm text-slate-700 mt-1">{inc.descricao}</p>
                        <p className="text-xs text-slate-500 mt-2">
                          Arquivos: {inc.arquivos.join(", ")}
                        </p>
                      </div>
                      <Badge
                        className={
                          inc.severidade === "critica"
                            ? "bg-red-100 text-red-800"
                            : inc.severidade === "alta"
                              ? "bg-orange-100 text-orange-800"
                              : "bg-yellow-100 text-yellow-800"
                        }
                      >
                        {inc.severidade.toUpperCase()}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Botão de Exportação */}
            <Button className="w-full mt-4" variant="outline">
              <Download className="h-4 w-4 mr-2" />
              Exportar Relatório Comparativo
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

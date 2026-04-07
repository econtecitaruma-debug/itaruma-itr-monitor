import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  AlertTriangle,
  CheckCircle,
  Download,
  Eye,
  FileText,
  Loader,
  Upload,
  X,
} from "lucide-react";
import { trpc } from "@/lib/trpc";

interface DadosComparacao {
  campo: string;
  pdfValor: string | number;
  sistemaValor: string | number;
  diferenca: string;
  severidade: "critica" | "alta" | "media" | "baixa";
  tipo: "numerico" | "texto" | "percentual" | "moeda";
}

interface ComparadorPDFvsSistemaProps {
  propriedadeId: number;
  ano: number;
  onComparacaoComplete?: (resultado: any) => void;
}

export function ComparadorPDFvsSistema({
  propriedadeId,
  ano,
  onComparacaoComplete,
}: ComparadorPDFvsSistemaProps) {
  const [arquivo, setArquivo] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [comparacao, setComparacao] = useState<any>(null);
  const [erro, setErro] = useState<string | null>(null);

  // Buscar dados reais do sistema
  const dadosSistema = trpc.propriedades.getHistoricoItr.useQuery(
    {
      propriedadeId,
    },
    {
      select: (data) => data?.find((d: any) => d.ano === ano),
    }
  );

  const analisarPDF = trpc.pdfComparacao.extrairDadosPDF.useMutation({
    onSuccess: (dadosPDF: any) => {
      if (!dadosSistema.data) {
        setErro(`Dados do sistema não disponíveis para o ano ${ano}`);
        setIsAnalyzing(false);
        return;
      }

      // Realizar comparação
      const resultado = compararDados(dadosPDF, dadosSistema.data);
      setComparacao(resultado);
      setIsAnalyzing(false);

      if (onComparacaoComplete) {
        onComparacaoComplete(resultado);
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

    const formData = new FormData();
    formData.append("file", arquivo);
    formData.append("propriedadeId", propriedadeId.toString());
    formData.append("ano", ano.toString());

    try {
      const response = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      const uploadResult = await response.json();

      analisarPDF.mutate({
        filePath: uploadResult.filePath,
        propriedadeId,
        ano,
      });
    } catch (error: any) {
      setErro(error.message || "Erro ao fazer upload do arquivo");
      setIsAnalyzing(false);
    }
  };

  const compararDados = (dadosPDF: any, dadosSistema: any): DadosComparacao[] => {
    const comparacoes: DadosComparacao[] = [];

    // Comparar VTN
    const vtnPDF = parseFloat(dadosPDF.vtn || 0);
    const vtnSistema = parseFloat(dadosSistema.vtnHectare || 0);
    const diferencaVTN = Math.abs(vtnPDF - vtnSistema);
    const percentualVTN = vtnSistema > 0 ? (diferencaVTN / vtnSistema) * 100 : 0;

    comparacoes.push({
      campo: "VTN (Valor da Terra Nua)",
      pdfValor: `R$ ${vtnPDF.toFixed(2)}`,
      sistemaValor: `R$ ${vtnSistema.toFixed(2)}`,
      diferenca: `${percentualVTN.toFixed(2)}%`,
      severidade:
        percentualVTN > 10 ? "critica" : percentualVTN > 5 ? "alta" : "baixa",
      tipo: "moeda",
    });

    // Comparar Alíquota
    const aliquotaPDF = parseFloat(dadosPDF.aliquota || 0);
    const aliquotaSistema = parseFloat(dadosSistema.aliquota || 0);
    const diferencaAliquota = Math.abs(aliquotaPDF - aliquotaSistema);

    comparacoes.push({
      campo: "Alíquota",
      pdfValor: `${aliquotaPDF.toFixed(2)}%`,
      sistemaValor: `${aliquotaSistema.toFixed(2)}%`,
      diferenca: `${diferencaAliquota.toFixed(2)}%`,
      severidade: diferencaAliquota > 0.01 ? "critica" : "baixa",
      tipo: "percentual",
    });

    // Comparar Área Declarada
    const areaPDF = parseFloat(dadosPDF.areaTotalDeclarada || 0);
    const areaSistema = parseFloat(dadosSistema.areaTotalDeclarada || 0);
    const diferencaArea = Math.abs(areaPDF - areaSistema);
    const percentualArea = areaSistema > 0 ? (diferencaArea / areaSistema) * 100 : 0;

    comparacoes.push({
      campo: "Área Total Declarada",
      pdfValor: `${areaPDF.toFixed(2)} ha`,
      sistemaValor: `${areaSistema.toFixed(2)} ha`,
      diferenca: `${percentualArea.toFixed(2)}%`,
      severidade:
        percentualArea > 5 ? "critica" : percentualArea > 2 ? "alta" : "baixa",
      tipo: "numerico",
    });

    // Comparar ITR Calculado
    const itrPDF = parseFloat(dadosPDF.valorItrCalculado || 0);
    const itrSistema = parseFloat(dadosSistema.valorItrPago || 0);
    const diferencaITR = Math.abs(itrPDF - itrSistema);
    const percentualITR = itrSistema > 0 ? (diferencaITR / itrSistema) * 100 : 0;

    comparacoes.push({
      campo: "ITR Calculado",
      pdfValor: `R$ ${itrPDF.toFixed(2)}`,
      sistemaValor: `R$ ${itrSistema.toFixed(2)}`,
      diferenca: `${percentualITR.toFixed(2)}%`,
      severidade:
        percentualITR > 10 ? "critica" : percentualITR > 5 ? "alta" : "baixa",
      tipo: "moeda",
    });

    return comparacoes;
  };

  const calcularScoreRisco = () => {
    if (!comparacao || comparacao.length === 0) return 0;

    const scores = comparacao.map((c: DadosComparacao) => {
      switch (c.severidade) {
        case "critica":
          return 25;
        case "alta":
          return 15;
        case "media":
          return 8;
        case "baixa":
          return 0;
        default:
          return 0;
      }
    });

    return Math.min(100, scores.reduce((a: number, b: number) => a + b, 0));
  };

  const totalIrregularidades = comparacao
    ? comparacao.filter((c: DadosComparacao) => c.severidade !== "baixa").length
    : 0;

  const scoreRisco = calcularScoreRisco();

  return (
    <div className="space-y-6">
      {/* Card de Dados do Sistema */}
      {dadosSistema.data && (
        <Card className="bg-blue-50 border-blue-200">
          <CardHeader>
            <CardTitle className="text-blue-900">Dados Reais do Sistema</CardTitle>
            <CardDescription>Ano: {ano}</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <p className="text-sm text-slate-600">VTN/ha</p>
                <p className="font-semibold">
                  R$ {parseFloat(dadosSistema.data.vtnHectare).toFixed(2)}
                </p>
              </div>
              <div>
                <p className="text-sm text-slate-600">Área Declarada</p>
                <p className="font-semibold">
                  {parseFloat(dadosSistema.data.areaTotalDeclarada).toFixed(2)} ha
                </p>
              </div>
              <div>
                <p className="text-sm text-slate-600">Alíquota</p>
                <p className="font-semibold">
                  {parseFloat(dadosSistema.data.aliquota).toFixed(2)}%
                </p>
              </div>
              <div>
                <p className="text-sm text-slate-600">ITR Pago</p>
                <p className="font-semibold">
                  R$ {parseFloat(dadosSistema.data.valorItrPago).toFixed(2)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Upload de PDF */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Upload className="h-5 w-5" />
            Comparar com PDF de ITR
          </CardTitle>
          <CardDescription>
            Envie um PDF de ITR para comparar com os dados reais do sistema
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onClick={() => document.getElementById("pdf-input")?.click()}
            className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${
              isDragging
                ? "border-blue-500 bg-blue-50"
                : "border-slate-300 hover:border-slate-400"
            }`}
          >
            <FileText className="h-12 w-12 mx-auto mb-3 text-slate-400" />
            <p className="font-semibold text-slate-900">
              Arraste um PDF aqui ou clique para selecionar
            </p>
            <p className="text-sm text-slate-500 mt-1">
              Formato: <Badge variant="outline">PDF</Badge> (máximo 50 MB)
            </p>
          </div>

          <input
            id="pdf-input"
            type="file"
            accept=".pdf"
            onChange={handleFileSelect}
            className="hidden"
          />

          {arquivo && (
            <div className="flex items-center justify-between p-3 border rounded-lg bg-slate-50">
              <div className="flex items-center gap-2">
                <FileText className="h-5 w-5 text-blue-600" />
                <div>
                  <p className="font-semibold text-sm">{arquivo.name}</p>
                  <p className="text-xs text-slate-500">
                    {(arquivo.size / 1024 / 1024).toFixed(2)} MB
                  </p>
                </div>
              </div>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => setArquivo(null)}
                className="text-red-600"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          )}

          <Button
            onClick={handleUpload}
            disabled={!arquivo || isAnalyzing || !dadosSistema.data}
            className="w-full"
          >
            {isAnalyzing ? (
              <>
                <Loader className="h-4 w-4 mr-2 animate-spin" />
                Analisando...
              </>
            ) : (
              <>
                <Upload className="h-4 w-4 mr-2" />
                Comparar com Sistema
              </>
            )}
          </Button>

          {erro && (
            <Alert className="bg-red-50 border-red-200">
              <AlertTriangle className="h-4 w-4 text-red-600" />
              <AlertDescription className="text-red-800">{erro}</AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>

      {/* Resultado da Comparação */}
      {comparacao && (
        <Card className="border-2 border-orange-200 bg-orange-50">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2 text-orange-900">
                <Eye className="h-5 w-5" />
                Resultado da Comparação
              </CardTitle>
              <Badge
                className={
                  scoreRisco === 0
                    ? "bg-green-100 text-green-800"
                    : scoreRisco < 25
                      ? "bg-yellow-100 text-yellow-800"
                      : scoreRisco < 50
                        ? "bg-orange-100 text-orange-800"
                        : "bg-red-100 text-red-800"
                }
              >
                Risco: {scoreRisco}%
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Score de Risco */}
            <div className="p-4 bg-white rounded-lg border border-orange-200">
              <div className="flex items-center justify-between mb-2">
                <p className="font-semibold text-slate-900">Score de Risco Geral</p>
                <Badge
                  className={
                    scoreRisco === 0
                      ? "bg-green-100 text-green-800"
                      : scoreRisco < 25
                        ? "bg-yellow-100 text-yellow-800"
                        : scoreRisco < 50
                          ? "bg-orange-100 text-orange-800"
                          : "bg-red-100 text-red-800"
                  }
                >
                  {scoreRisco}%
                </Badge>
              </div>
              <div className="w-full bg-slate-200 rounded-full h-2">
                <div
                  className={`h-2 rounded-full transition-all ${
                    scoreRisco === 0
                      ? "bg-green-500"
                      : scoreRisco < 25
                        ? "bg-yellow-500"
                        : scoreRisco < 50
                          ? "bg-orange-500"
                          : "bg-red-500"
                  }`}
                  style={{ width: `${scoreRisco}%` }}
                />
              </div>
              <p className="text-xs text-slate-500 mt-2">
                {totalIrregularidades} irregularidade(s) detectada(s)
              </p>
            </div>

            {/* Tabela de Comparação */}
            <Tabs defaultValue="todos" className="w-full">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="todos">Todos</TabsTrigger>
                <TabsTrigger value="criticas">Críticas</TabsTrigger>
                <TabsTrigger value="conformes">Conformes</TabsTrigger>
              </TabsList>

              <TabsContent value="todos" className="space-y-2">
                {comparacao.map((comp: DadosComparacao, idx: number) => (
                  <div
                    key={idx}
                    className="p-3 border rounded-lg bg-white hover:bg-slate-50"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <p className="font-semibold text-slate-900">{comp.campo}</p>
                        <div className="grid grid-cols-2 gap-2 mt-2 text-sm">
                          <div>
                            <p className="text-slate-600">PDF:</p>
                            <p className="font-mono text-slate-900">{comp.pdfValor}</p>
                          </div>
                          <div>
                            <p className="text-slate-600">Sistema:</p>
                            <p className="font-mono text-slate-900">{comp.sistemaValor}</p>
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <Badge
                          className={
                            comp.severidade === "critica"
                              ? "bg-red-100 text-red-800"
                              : comp.severidade === "alta"
                                ? "bg-orange-100 text-orange-800"
                                : comp.severidade === "media"
                                  ? "bg-yellow-100 text-yellow-800"
                                  : "bg-green-100 text-green-800"
                          }
                        >
                          {comp.severidade.toUpperCase()}
                        </Badge>
                        <p className="text-xs text-slate-500 mt-2">
                          Diferença: {comp.diferenca}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </TabsContent>

              <TabsContent value="criticas" className="space-y-2">
                {comparacao
                  .filter(
                    (c: DadosComparacao) =>
                      c.severidade === "critica" || c.severidade === "alta"
                  )
                  .map((comp: DadosComparacao, idx: number) => (
                    <div
                      key={idx}
                      className="p-3 border border-red-200 rounded-lg bg-red-50"
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <p className="font-semibold text-red-900">{comp.campo}</p>
                          <div className="grid grid-cols-2 gap-2 mt-2 text-sm">
                            <div>
                              <p className="text-red-700">PDF:</p>
                              <p className="font-mono text-red-900">{comp.pdfValor}</p>
                            </div>
                            <div>
                              <p className="text-red-700">Sistema:</p>
                              <p className="font-mono text-red-900">
                                {comp.sistemaValor}
                              </p>
                            </div>
                          </div>
                        </div>
                        <Badge className="bg-red-100 text-red-800">
                          {comp.severidade.toUpperCase()}
                        </Badge>
                      </div>
                    </div>
                  ))}

                {comparacao.filter(
                  (c: DadosComparacao) =>
                    c.severidade === "critica" || c.severidade === "alta"
                ).length === 0 && (
                  <Alert className="bg-green-50 border-green-200">
                    <CheckCircle className="h-4 w-4 text-green-600" />
                    <AlertDescription className="text-green-800">
                      Nenhuma irregularidade crítica ou alta detectada
                    </AlertDescription>
                  </Alert>
                )}
              </TabsContent>

              <TabsContent value="conformes" className="space-y-2">
                {comparacao
                  .filter((c: DadosComparacao) => c.severidade === "baixa")
                  .map((comp: DadosComparacao, idx: number) => (
                    <div
                      key={idx}
                      className="p-3 border border-green-200 rounded-lg bg-green-50"
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <p className="font-semibold text-green-900">{comp.campo}</p>
                          <div className="grid grid-cols-2 gap-2 mt-2 text-sm">
                            <div>
                              <p className="text-green-700">PDF:</p>
                              <p className="font-mono text-green-900">{comp.pdfValor}</p>
                            </div>
                            <div>
                              <p className="text-green-700">Sistema:</p>
                              <p className="font-mono text-green-900">
                                {comp.sistemaValor}
                              </p>
                            </div>
                          </div>
                        </div>
                        <Badge className="bg-green-100 text-green-800">
                          {comp.severidade.toUpperCase()}
                        </Badge>
                      </div>
                    </div>
                  ))}
              </TabsContent>
            </Tabs>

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

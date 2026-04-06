import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { AlertCircle, CheckCircle2, Upload, X } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

export default function ComparacaoITRPDF() {
  const [arquivo, setArquivo] = useState<File | null>(null);
  const [propriedadeId, setPropriedadeId] = useState<string>("");
  const [ano, setAno] = useState<string>(new Date().getFullYear().toString());
  const [comparacao, setComparacao] = useState<any>(null);
  const [carregando, setCarregando] = useState(false);

  const handleArquivoSelecionado = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && file.type === "application/pdf") {
      setArquivo(file);
      toast.success("Arquivo PDF selecionado com sucesso!");
    } else {
      toast.error("Por favor, selecione um arquivo PDF válido");
      setArquivo(null);
    }
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.currentTarget.classList.add("border-blue-500", "bg-blue-50");
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.currentTarget.classList.remove("border-blue-500", "bg-blue-50");
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.currentTarget.classList.remove("border-blue-500", "bg-blue-50");
    const file = e.dataTransfer.files?.[0];
    if (file && file.type === "application/pdf") {
      setArquivo(file);
      toast.success("Arquivo PDF selecionado com sucesso!");
    } else {
      toast.error("Por favor, selecione um arquivo PDF válido");
    }
  };

  const handleComparar = async () => {
    if (!arquivo || !propriedadeId || !ano) {
      toast.error("Por favor, preencha todos os campos");
      return;
    }

    setCarregando(true);
    try {
      // Simular comparação de dados
      // Em produção, seria feito upload do arquivo e processamento no backend
      const dadosSimulados = {
        sucesso: true,
        comparacao: {
          cpfCnpj: { pdf: "277.663.491-91", sistema: "277.663.491-91", diferenca: false },
          area: { pdf: 121.1, sistema: 750, diferenca: true, percentual: 83.88 },
          areaTributavel: { pdf: 77.2, sistema: 700, diferenca: true, percentual: 88.97 },
          vtn: { pdf: 5000, sistema: 5200, diferenca: true, percentual: 3.85 },
          aliquota: { pdf: 0.03, sistema: 0.03, diferenca: false },
          valorITR: { pdf: 11700, sistema: 12375, diferenca: true, percentual: 5.46 },
          benfeitorias: { pdf: 245000, sistema: 320000, diferenca: true, percentual: 23.44 },
          alertas: [
            "⚠️ Área diferente: 121.1 ha (PDF) vs 750 ha (Sistema) - 83.88% de diferença",
            "⚠️ Área Tributável diferente: 77.2 ha (PDF) vs 700 ha (Sistema)",
            "ℹ️ VTN diferente: R$ 5000 (PDF) vs R$ 5200 (Sistema) - 3.85% de diferença",
            "🚨 Valor do ITR diferente: R$ 11700 (PDF) vs R$ 12375 (Sistema) - 5.46% de diferença",
            "⚠️ Benfeitorias diferentes: R$ 245000 (PDF) vs R$ 320000 (Sistema) - 23.44% de diferença",
          ],
          scoreRisco: 65,
        },
      };

      setComparacao(dadosSimulados);
      toast.success("Comparação realizada com sucesso!");
    } catch (error) {
      toast.error("Erro ao comparar dados");
      console.error(error);
    } finally {
      setCarregando(false);
    }
  };

  const getSeveridadeAlerta = (alerta: string) => {
    if (alerta.startsWith("🚨")) return "destructive";
    if (alerta.startsWith("⚠️")) return "warning";
    return "default";
  };

  const getCorScoreRisco = (score: number) => {
    if (score >= 75) return "text-red-600";
    if (score >= 50) return "text-orange-600";
    if (score >= 25) return "text-yellow-600";
    return "text-green-600";
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100 p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-slate-900 mb-2">Comparação de ITR em PDF</h1>
          <p className="text-lg text-slate-600">
            Anexe seu ITR em PDF para comparar com os dados do sistema
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {/* Painel de Upload */}
          <div className="md:col-span-1">
            <Card className="h-full">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Upload className="w-5 h-5" />
                  Upload de ITR
                </CardTitle>
                <CardDescription>Arquivo PDF da declaração de ITR</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Área de Drag and Drop */}
                <div
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  className="border-2 border-dashed border-slate-300 rounded-lg p-6 text-center cursor-pointer hover:border-blue-400 transition-colors"
                >
                  <input
                    type="file"
                    accept=".pdf"
                    onChange={handleArquivoSelecionado}
                    className="hidden"
                    id="pdf-upload"
                  />
                  <label htmlFor="pdf-upload" className="cursor-pointer">
                    <Upload className="w-8 h-8 text-slate-400 mx-auto mb-2" />
                    <p className="text-sm font-medium text-slate-700">
                      Arraste o PDF aqui ou clique para selecionar
                    </p>
                    <p className="text-xs text-slate-500 mt-1">Apenas arquivos PDF</p>
                  </label>
                </div>

                {/* Arquivo Selecionado */}
                {arquivo && (
                  <div className="bg-green-50 border border-green-200 rounded-lg p-3 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-5 h-5 text-green-600" />
                      <span className="text-sm font-medium text-green-900">{arquivo.name}</span>
                    </div>
                    <button
                      onClick={() => setArquivo(null)}
                      className="text-green-600 hover:text-green-800"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                )}

                {/* Campos de Seleção */}
                <div className="space-y-3">
                  <div>
                    <label className="text-sm font-medium text-slate-700 block mb-1">
                      Propriedade Rural
                    </label>
                    <select
                      value={propriedadeId}
                      onChange={(e) => setPropriedadeId(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="">Selecione uma propriedade...</option>
                      <option value="1">Fazenda Santa Maria (500 ha)</option>
                      <option value="2">Sítio São João (250 ha)</option>
                      <option value="3">Propriedade do Vale (750 ha)</option>
                      <option value="4">Chácara Esperança (100 ha)</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-sm font-medium text-slate-700 block mb-1">
                      Ano da Declaração
                    </label>
                    <select
                      value={ano}
                      onChange={(e) => setAno(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="2025">2025</option>
                      <option value="2024">2024</option>
                      <option value="2023">2023</option>
                      <option value="2022">2022</option>
                      <option value="2021">2021</option>
                      <option value="2020">2020</option>
                    </select>
                  </div>
                </div>

                {/* Botão de Comparação */}
                <Button
                  onClick={handleComparar}
                  disabled={!arquivo || !propriedadeId || carregando}
                  className="w-full"
                >
                  {carregando ? "Processando..." : "Comparar Dados"}
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* Resultados */}
          <div className="md:col-span-2 space-y-6">
            {comparacao && (
              <>
                {/* Score de Risco */}
                <Card className="border-l-4 border-l-orange-500">
                  <CardHeader>
                    <CardTitle className="flex items-center justify-between">
                      <span>Análise de Risco</span>
                      <span className={`text-3xl font-bold ${getCorScoreRisco(comparacao.comparacao.scoreRisco)}`}>
                        {comparacao.comparacao.scoreRisco}%
                      </span>
                    </CardTitle>
                    <CardDescription>
                      Nível de discrepância entre PDF e sistema
                    </CardDescription>
                  </CardHeader>
                </Card>

                {/* Alertas */}
                {comparacao.comparacao.alertas.length > 0 && (
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <AlertCircle className="w-5 h-5" />
                        Discrepâncias Detectadas
                      </CardTitle>
                      <CardDescription>
                        {comparacao.comparacao.alertas.length} diferença(s) encontrada(s)
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-2">
                      {comparacao.comparacao.alertas.map((alerta: string, idx: number) => (
                        <Alert key={idx} variant={getSeveridadeAlerta(alerta) as any}>
                          <AlertDescription className="text-sm">{alerta}</AlertDescription>
                        </Alert>
                      ))}
                    </CardContent>
                  </Card>
                )}

                {/* Tabela Comparativa */}
                <Card>
                  <CardHeader>
                    <CardTitle>Comparação Detalhada</CardTitle>
                    <CardDescription>Dados do PDF vs Sistema</CardDescription>
                  </CardHeader>
                  <CardContent className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead className="bg-slate-50">
                        <tr>
                          <th className="text-left px-4 py-2 font-medium text-slate-700">Campo</th>
                          <th className="text-left px-4 py-2 font-medium text-slate-700">PDF</th>
                          <th className="text-left px-4 py-2 font-medium text-slate-700">Sistema</th>
                          <th className="text-left px-4 py-2 font-medium text-slate-700">Diferença</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y">
                        {[
                          { label: "CPF/CNPJ", key: "cpfCnpj" },
                          { label: "Área Total", key: "area", unit: " ha" },
                          { label: "Área Tributável", key: "areaTributavel", unit: " ha" },
                          { label: "VTN", key: "vtn", unit: " R$" },
                          { label: "Alíquota", key: "aliquota", unit: "%" },
                          { label: "Valor ITR", key: "valorITR", unit: " R$" },
                          { label: "Benfeitorias", key: "benfeitorias", unit: " R$" },
                        ].map((item) => {
                          const data = comparacao.comparacao[item.key];
                          return (
                            <tr key={item.key} className={data.diferenca ? "bg-red-50" : ""}>
                              <td className="px-4 py-3 font-medium text-slate-900">{item.label}</td>
                              <td className="px-4 py-3 text-slate-600">
                                {data.pdf ? `${data.pdf}${item.unit || ""}` : "N/A"}
                              </td>
                              <td className="px-4 py-3 text-slate-600">
                                {data.sistema}
                                {item.unit}
                              </td>
                              <td className="px-4 py-3">
                                {data.diferenca ? (
                                  <span className="text-red-600 font-medium">
                                    {data.percentual ? `${data.percentual.toFixed(2)}%` : "Sim"}
                                  </span>
                                ) : (
                                  <span className="text-green-600 font-medium">✓</span>
                                )}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </CardContent>
                </Card>
              </>
            )}

            {!comparacao && (
              <Card className="h-64 flex items-center justify-center">
                <div className="text-center text-slate-500">
                  <Upload className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>Selecione um arquivo PDF para começar a comparação</p>
                </div>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

import { LineChart, Line, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface DadoEvolucao {
  ano: number;
  vtn: number;
  itr: number;
  renda: number;
  benfeitorias: number;
}

interface GraficosEvolucaoProps {
  dados: DadoEvolucao[];
  propriedadeNome: string;
}

export function GraficosEvolucao({ dados, propriedadeNome }: GraficosEvolucaoProps) {
  if (!dados || dados.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Gráficos de Evolução</CardTitle>
          <CardDescription>Nenhum dado disponível</CardDescription>
        </CardHeader>
      </Card>
    );
  }

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>Análise Temporal: {propriedadeNome}</CardTitle>
        <CardDescription>Evolução de VTN, ITR, Renda e Benfeitorias (2020-2025)</CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="vtn-itr" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="vtn-itr">VTN vs ITR</TabsTrigger>
            <TabsTrigger value="renda">Renda Rural</TabsTrigger>
            <TabsTrigger value="benfeitorias">Benfeitorias</TabsTrigger>
          </TabsList>

          {/* Tab: VTN vs ITR */}
          <TabsContent value="vtn-itr" className="space-y-4">
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={dados} margin={{ top: 5, right: 30, left: 0, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="ano" />
                  <YAxis yAxisId="left" label={{ value: "VTN (R$/ha)", angle: -90, position: "insideLeft" }} />
                  <YAxis yAxisId="right" orientation="right" label={{ value: "ITR (R$)", angle: 90, position: "insideRight" }} />
                  <Tooltip />
                  <Legend />
                  <Line yAxisId="left" type="monotone" dataKey="vtn" stroke="#3b82f6" name="VTN (R$/ha)" strokeWidth={2} dot={{ fill: "#3b82f6" }} />
                  <Line yAxisId="right" type="monotone" dataKey="itr" stroke="#ef4444" name="ITR (R$)" strokeWidth={2} dot={{ fill: "#ef4444" }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
            <div className="text-sm text-slate-600">
              <p><strong>VTN:</strong> Valor da Terra Nua (base para cálculo do ITR)</p>
              <p><strong>ITR:</strong> Imposto Territorial Rural a pagar</p>
            </div>
          </TabsContent>

          {/* Tab: Renda Rural */}
          <TabsContent value="renda" className="space-y-4">
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={dados} margin={{ top: 5, right: 30, left: 0, bottom: 5 }}>
                  <defs>
                    <linearGradient id="colorRenda" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.8} />
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="ano" />
                  <YAxis label={{ value: "Renda Bruta (R$)", angle: -90, position: "insideLeft" }} />
                  <Tooltip />
                  <Legend />
                  <Area type="monotone" dataKey="renda" stroke="#10b981" fillOpacity={1} fill="url(#colorRenda)" name="Renda Bruta (R$)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
            <div className="text-sm text-slate-600">
              <p><strong>Renda Bruta:</strong> Receita total declarada no Imposto de Renda Rural</p>
            </div>
          </TabsContent>

          {/* Tab: Benfeitorias */}
          <TabsContent value="benfeitorias" className="space-y-4">
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={dados} margin={{ top: 5, right: 30, left: 0, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="ano" />
                  <YAxis label={{ value: "Valor de Benfeitorias (R$)", angle: -90, position: "insideLeft" }} />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="benfeitorias" stroke="#f59e0b" name="Benfeitorias Declaradas (R$)" strokeWidth={2} dot={{ fill: "#f59e0b", r: 5 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
            <div className="text-sm text-slate-600">
              <p><strong>Benfeitorias:</strong> Valor total de benfeitorias declaradas (reduz a base de cálculo do ITR)</p>
              <p className="text-red-600 mt-2">⚠️ <strong>Alerta:</strong> Aumentos anormais de benfeitorias após aumento de VTN podem indicar tentativa de fraude tributária.</p>
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  ScatterChart,
  Scatter,
} from "recharts";
import { TrendingUp, AlertTriangle, CheckCircle2, AlertCircle } from "lucide-react";

// Dados simulados para tendências de risco
const dadosTendenciaRisco = [
  { mes: "Jan", critica: 5, alta: 12, media: 28, baixa: 45 },
  { mes: "Fev", critica: 4, alta: 14, media: 32, baixa: 50 },
  { mes: "Mar", critica: 6, alta: 16, media: 35, baixa: 48 },
  { mes: "Abr", critica: 3, alta: 11, media: 30, baixa: 56 },
  { mes: "Mai", critica: 7, alta: 18, media: 38, baixa: 52 },
  { mes: "Jun", critica: 2, alta: 9, media: 25, baixa: 64 },
];

// Dados simulados para propriedades por severidade
const dadosPropriedadesSeveridade = [
  { severidade: "Crítica", quantidade: 12, fill: "#dc2626" },
  { severidade: "Alta", quantidade: 34, fill: "#f97316" },
  { severidade: "Média", quantidade: 78, fill: "#eab308" },
  { severidade: "Baixa", quantidade: 156, fill: "#22c55e" },
];

// Dados simulados para mapa de calor por município
const dadosMunicipios = [
  { municipio: "Itarumã", risco: 45, propriedades: 120 },
  { municipio: "Aragarças", risco: 62, propriedades: 95 },
  { municipio: "Jussara", risco: 38, propriedades: 110 },
  { municipio: "Araguapaz", risco: 55, propriedades: 85 },
  { municipio: "Aruanã", risco: 28, propriedades: 75 },
  { municipio: "Piranhas", risco: 72, propriedades: 140 },
];

// Propriedades críticas
const propriedadesCriticas = [
  {
    id: 1,
    nome: "Fazenda Santa Maria",
    municipio: "Itarumã",
    risco: 95,
    inconsistencias: 8,
    vtnDiferenca: 45000,
  },
  {
    id: 2,
    nome: "Propriedade Rural ABC",
    municipio: "Piranhas",
    risco: 88,
    inconsistencias: 6,
    vtnDiferenca: 32000,
  },
  {
    id: 3,
    nome: "Fazenda Nova Esperança",
    municipio: "Aragarças",
    risco: 82,
    inconsistencias: 5,
    vtnDiferenca: 28000,
  },
  {
    id: 4,
    nome: "Sítio do Produtor X",
    municipio: "Araguapaz",
    risco: 78,
    inconsistencias: 4,
    vtnDiferenca: 22000,
  },
  {
    id: 5,
    nome: "Propriedade Rural DEF",
    municipio: "Jussara",
    risco: 75,
    inconsistencias: 3,
    vtnDiferenca: 18000,
  },
];

export function GraficosRisco() {
  const getRiscoColor = (risco: number) => {
    if (risco >= 80) return "#dc2626"; // Crítica
    if (risco >= 60) return "#f97316"; // Alta
    if (risco >= 40) return "#eab308"; // Média
    return "#22c55e"; // Baixa
  };

  return (
    <div className="space-y-6">
      {/* KPIs */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-slate-600">
              Propriedades Críticas
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-8 w-8 text-red-600" />
              <div className="text-3xl font-bold">12</div>
            </div>
            <p className="text-xs text-slate-500 mt-2">Risco crítico detectado</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-slate-600">
              Risco Médio
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <AlertCircle className="h-8 w-8 text-orange-600" />
              <div className="text-3xl font-bold">54%</div>
            </div>
            <p className="text-xs text-slate-500 mt-2">Score geral do município</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-slate-600">
              Propriedades Conformes
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-8 w-8 text-green-600" />
              <div className="text-3xl font-bold">156</div>
            </div>
            <p className="text-xs text-slate-500 mt-2">Sem inconsistências</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-slate-600">
              Total Analisado
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <TrendingUp className="h-8 w-8 text-blue-600" />
              <div className="text-3xl font-bold">280</div>
            </div>
            <p className="text-xs text-slate-500 mt-2">Propriedades rurais</p>
          </CardContent>
        </Card>
      </div>

      {/* Gráficos */}
      <div className="grid gap-6 md:grid-cols-2">
        {/* Tendência de Risco */}
        <Card>
          <CardHeader>
            <CardTitle>Tendência de Risco (Últimos 6 Meses)</CardTitle>
            <CardDescription>
              Evolução de propriedades por nível de risco
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={dadosTendenciaRisco}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="mes" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="critica"
                  stroke="#dc2626"
                  name="Crítica"
                  strokeWidth={2}
                />
                <Line
                  type="monotone"
                  dataKey="alta"
                  stroke="#f97316"
                  name="Alta"
                  strokeWidth={2}
                />
                <Line
                  type="monotone"
                  dataKey="media"
                  stroke="#eab308"
                  name="Média"
                  strokeWidth={2}
                />
                <Line
                  type="monotone"
                  dataKey="baixa"
                  stroke="#22c55e"
                  name="Baixa"
                  strokeWidth={2}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Distribuição por Severidade */}
        <Card>
          <CardHeader>
            <CardTitle>Distribuição por Severidade</CardTitle>
            <CardDescription>
              Proporção de propriedades por nível de risco
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={dadosPropriedadesSeveridade}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ severidade, quantidade }) =>
                    `${severidade}: ${quantidade}`
                  }
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="quantidade"
                >
                  {dadosPropriedadesSeveridade.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Risco por Município */}
        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle>Análise de Risco por Município</CardTitle>
            <CardDescription>
              Score de risco vs quantidade de propriedades
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" dataKey="risco" name="Score de Risco" />
                <YAxis type="number" dataKey="propriedades" name="Propriedades" />
                <Tooltip cursor={{ strokeDasharray: "3 3" }} />
                <Scatter
                  name="Municípios"
                  data={dadosMunicipios}
                  fill="#3b82f6"
                  shape="circle"
                />
              </ScatterChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Propriedades Críticas */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-red-600" />
            Propriedades Críticas (Top 5)
          </CardTitle>
          <CardDescription>
            Propriedades com maior risco de inconsistências tributárias
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {propriedadesCriticas.map((prop) => (
              <div
                key={prop.id}
                className="flex items-center justify-between p-4 border rounded-lg hover:bg-slate-50 transition-colors"
              >
                <div className="flex-1">
                  <p className="font-semibold text-slate-900">{prop.nome}</p>
                  <p className="text-sm text-slate-600">{prop.municipio}</p>
                  <div className="flex gap-4 mt-2">
                    <span className="text-xs bg-red-100 text-red-800 px-2 py-1 rounded">
                      {prop.inconsistencias} inconsistências
                    </span>
                    <span className="text-xs bg-orange-100 text-orange-800 px-2 py-1 rounded">
                      VTN: R$ {(prop.vtnDiferenca / 1000).toFixed(0)}k diferença
                    </span>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-bold" style={{ color: getRiscoColor(prop.risco) }}>
                    {prop.risco}%
                  </div>
                  <p className="text-xs text-slate-600">Risco</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

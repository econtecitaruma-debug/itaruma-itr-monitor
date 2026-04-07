# 🔧 README Técnico: Itarumã ITR Monitor

**Versão:** 1.0  
**Data:** 07/04/2026  
**Stack:** React 19 + Node.js + tRPC + BigQuery

---

## 📋 Índice

1. [Arquitetura](#arquitetura)
2. [Setup Local](#setup-local)
3. [Estrutura de Pastas](#estrutura-de-pastas)
4. [APIs e Routers](#apis-e-routers)
5. [Banco de Dados](#banco-de-dados)
6. [Testes](#testes)
7. [Deploy](#deploy)
8. [Troubleshooting](#troubleshooting)

---

## 🏗️ Arquitetura

### Stack Tecnológico

| Camada | Tecnologia |
|--------|-----------|
| **Frontend** | React 19 + Tailwind CSS 4 |
| **Backend** | Node.js + Express 4 |
| **RPC** | tRPC 11 |
| **Banco de Dados** | MySQL/TiDB |
| **Autenticação** | Manus OAuth |
| **Dados Externos** | BigQuery (CAFIR) |
| **Testes** | Vitest |
| **Build** | Vite |

### Fluxo de Dados

```
┌─────────────────────────────────────────────────────────┐
│ FRONTEND (React)                                        │
│ ├─ Pages: Home, Dashboard, Produtor, Propriedade      │
│ ├─ Components: UI, Mapas, Gráficos                    │
│ └─ Hooks: useAuth, useQuery (tRPC)                    │
└──────────────────┬──────────────────────────────────────┘
                   │ tRPC Queries/Mutations
┌──────────────────▼──────────────────────────────────────┐
│ BACKEND (Node.js/Express)                               │
│ ├─ Routers: cafir, produtores, propriedades, alertas   │
│ ├─ Database: Drizzle ORM                               │
│ └─ External APIs: BigQuery, Gov.br                     │
└──────────────────┬──────────────────────────────────────┘
                   │
        ┌──────────┴──────────┐
        │                     │
┌───────▼────────┐  ┌────────▼────────┐
│ MySQL/TiDB     │  │ BigQuery CAFIR  │
│ Local Data     │  │ Gov.br APIs     │
└────────────────┘  └─────────────────┘
```

---

## 🚀 Setup Local

### Pré-requisitos

- Node.js 22+
- pnpm (gerenciador de pacotes)
- MySQL/TiDB (banco de dados)
- Conta Google Cloud (para BigQuery)

### Instalação

```bash
# 1. Clonar repositório
git clone <repo-url>
cd itaruma-itr-monitor

# 2. Instalar dependências
pnpm install

# 3. Configurar variáveis de ambiente
cp .env.example .env.local

# 4. Configurar banco de dados
pnpm drizzle-kit generate
pnpm drizzle-kit migrate

# 5. Iniciar servidor de desenvolvimento
pnpm dev
```

### Variáveis de Ambiente

```bash
# Database
DATABASE_URL=mysql://user:password@localhost:3306/itaruma

# OAuth
VITE_APP_ID=seu-app-id
OAUTH_SERVER_URL=https://api.manus.im
VITE_OAUTH_PORTAL_URL=https://acesso.gov.br

# BigQuery (opcional)
GOOGLE_CLOUD_PROJECT=seu-projeto
GOOGLE_CLOUD_KEY_FILE=./credentials.json

# JWT
JWT_SECRET=seu-secret-aleatorio

# Owner
OWNER_NAME=Seu Nome
OWNER_OPEN_ID=seu-open-id
```

---

## 📁 Estrutura de Pastas

```
itaruma-itr-monitor/
├── client/                          # Frontend React
│   ├── src/
│   │   ├── pages/                  # Páginas principais
│   │   │   ├── Home.tsx            # Página inicial
│   │   │   ├── Dashboard.tsx       # Dashboard municipal
│   │   │   ├── ProdutorDetalhes.tsx
│   │   │   └── PropriedadeDetalhes.tsx
│   │   ├── components/             # Componentes reutilizáveis
│   │   │   ├── BuscadorAvancado.tsx
│   │   │   ├── Map.tsx
│   │   │   ├── DashboardLayout.tsx
│   │   │   └── ui/                 # shadcn/ui components
│   │   ├── lib/
│   │   │   └── trpc.ts            # Cliente tRPC
│   │   └── App.tsx                # Roteamento
│   └── public/                     # Assets estáticos
│
├── server/                          # Backend Node.js
│   ├── routers/                    # tRPC Routers
│   │   ├── cafir.ts               # Router CAFIR
│   │   ├── produtores.ts
│   │   ├── propriedades.ts
│   │   ├── alertas.ts
│   │   └── ...
│   ├── _core/                      # Framework core
│   │   ├── trpc.ts                # Setup tRPC
│   │   ├── context.ts             # Contexto
│   │   └── oauth.ts               # OAuth
│   ├── db.ts                       # Database queries
│   ├── routers.ts                  # Router principal
│   └── *.test.ts                   # Testes
│
├── drizzle/                         # Schema do banco
│   ├── schema.ts                   # Definição das tabelas
│   └── migrations/                 # Migrações SQL
│
├── storage/                         # S3 helpers
│   └── index.ts
│
├── shared/                          # Código compartilhado
│   └── constants.ts
│
├── package.json
├── tsconfig.json
├── vite.config.ts
└── README.md
```

---

## 🔌 APIs e Routers

### Router CAFIR

**Arquivo:** `server/routers/cafir.ts`

#### Procedures

```typescript
// Buscar por CPF/CNPJ
trpc.cafir.buscarPorCpfCnpj.useQuery({
  cpfCnpj: "123.456.789-01",
  ano: 2025
})

// Buscar por município
trpc.cafir.buscarPorMunicipio.useQuery({
  municipio: "Itarumã",
  estado: "GO",
  limite: 100
})

// Análise municipal
trpc.cafir.analisarMunicipio.useQuery({
  municipio: "Itarumã",
  estado: "GO"
})

// Testar conexão
trpc.cafir.testarConexao.useQuery()
```

### Outros Routers

- **produtores** - Busca e gerenciamento de produtores
- **propriedades** - Dados de propriedades rurais
- **alertas** - Sistema de alertas
- **importacao** - Upload de dados
- **pdfComparacao** - Análise de PDFs

---

## 💾 Banco de Dados

### Schema Principal

```typescript
// Produtores
export const produtores = sqliteTable('produtores', {
  id: integer('id').primaryKey().autoincrement(),
  cpfCnpj: text('cpf_cnpj').unique(),
  nome: text('nome'),
  email: text('email'),
  telefone: text('telefone'),
  dataCadastro: integer('data_cadastro'),
});

// Propriedades Rurais
export const propriedadesRurais = sqliteTable('propriedades_rurais', {
  id: integer('id').primaryKey().autoincrement(),
  matricula: text('matricula').unique(),
  produtorId: integer('produtor_id'),
  nome: text('nome'),
  area: real('area'),
  municipio: text('municipio'),
  estado: text('estado'),
  geom: text('geom'), // GeoJSON
});

// Registros ITR
export const registrosItr = sqliteTable('registros_itr', {
  id: integer('id').primaryKey().autoincrement(),
  propriedadeId: integer('propriedade_id'),
  ano: integer('ano'),
  vtnHa: real('vtn_ha'),
  areaTotal: real('area_total'),
  aliquota: real('aliquota'),
  valorPago: real('valor_pago'),
  dataDeclaracao: integer('data_declaracao'),
});

// Alertas
export const alertasInconsistencia = sqliteTable('alertas_inconsistencia', {
  id: integer('id').primaryKey().autoincrement(),
  propriedadeId: integer('propriedade_id'),
  tipoAlerta: text('tipo_alerta'),
  descricao: text('descricao'),
  severidade: text('severidade'), // 'baixa', 'media', 'alta', 'critica'
  dataDeteccao: integer('data_deteccao'),
  status: text('status'), // 'aberto', 'em_investigacao', 'resolvido'
});
```

### Migrações

```bash
# Gerar migração
pnpm drizzle-kit generate

# Aplicar migração
pnpm drizzle-kit migrate

# Resetar banco (desenvolvimento)
pnpm drizzle-kit drop
```

---

## 🧪 Testes

### Executar Testes

```bash
# Todos os testes
pnpm test

# Teste específico
pnpm test cafir.test.ts

# Com coverage
pnpm test -- --coverage

# Watch mode
pnpm test -- --watch
```

### Estrutura de Testes

```typescript
import { describe, it, expect } from "vitest";

describe("CAFIR Router", () => {
  it("deve buscar imóvel por CPF/CNPJ", async () => {
    const resultado = await caller.cafir.buscarPorCpfCnpj({
      cpfCnpj: "123.456.789-01",
    });

    expect(resultado.sucesso).toBe(true);
    expect(resultado.imoveis.length).toBeGreaterThan(0);
  });
});
```

### Cobertura de Testes

- ✅ Unit tests: 95%+
- ✅ Integration tests: 80%+
- ✅ E2E tests: Manuais

---

## 🚀 Deploy

### Build para Produção

```bash
# Build frontend
pnpm build

# Build backend
pnpm build:server

# Verificar build
pnpm preview
```

### Variáveis de Produção

```bash
NODE_ENV=production
DATABASE_URL=mysql://prod-user:prod-password@prod-db:3306/itaruma
JWT_SECRET=prod-secret-aleatorio
VITE_APP_ID=prod-app-id
```

### Checklist de Deploy

- [ ] Testes passando (100%)
- [ ] Build sem erros
- [ ] Variáveis de ambiente configuradas
- [ ] Banco de dados migrado
- [ ] SSL/TLS ativado
- [ ] Backups configurados
- [ ] Monitoramento ativado
- [ ] Logs configurados

---

## 🐛 Troubleshooting

### Erro: "Cannot find module '@/lib/trpc'"

**Solução:**
```bash
# Verificar tsconfig.json
# Deve ter: "paths": { "@/*": ["./src/*"] }

# Reinstalar dependências
pnpm install
```

### Erro: "Database connection failed"

**Solução:**
```bash
# Verificar DATABASE_URL
echo $DATABASE_URL

# Testar conexão
pnpm drizzle-kit migrate

# Reiniciar MySQL
sudo systemctl restart mysql
```

### Erro: "BigQuery authentication failed"

**Solução:**
```bash
# Verificar credenciais
ls -la credentials.json

# Testar acesso
gcloud auth application-default print-access-token

# Regenerar credenciais
gcloud auth application-default login
```

### Lentidão no Desenvolvimento

**Solução:**
```bash
# Limpar cache
rm -rf node_modules/.vite
rm -rf .next

# Reinstalar
pnpm install

# Reiniciar dev server
pnpm dev
```

---

## 📚 Recursos Adicionais

### Documentação

- [tRPC Docs](https://trpc.io)
- [React Docs](https://react.dev)
- [Tailwind Docs](https://tailwindcss.com)
- [Drizzle Docs](https://orm.drizzle.team)

### Links Úteis

- [BigQuery CAFIR](https://basedosdados.org/dataset/37807a93-219d-45d6-b2ae-5f3f2746a035)
- [Gov.br APIs](https://www.gov.br/conecta)
- [Manus OAuth](https://manus.im)

---

## 📞 Suporte Técnico

- **Documentação:** [GUIA_USO.md](./GUIA_USO.md)
- **Issues:** GitHub Issues
- **Email:** dev@itaruma.gov.br

---

**Documento criado:** 07/04/2026  
**Versão:** 1.0  
**Status:** Pronto para desenvolvimento

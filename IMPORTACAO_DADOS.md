# Sistema de Importação de Dados - Itarumã ITR Monitor

## Fontes de Dados Disponíveis

### 1. INCRA (Instituto Nacional de Colonização e Reforma Agrária)

**Dados Disponíveis:**
- Cadastro de Imóveis Rurais (SNCR)
- Informações sobre propriedades rurais
- Dados georreferenciados
- Histórico de alterações

**Acesso:**
- Portal de Dados Abertos: https://www.gov.br/incra/pt-br/acesso-a-informacao/dados-abertos
- Consulta Pública: https://sncr.serpro.gov.br/sncr-web/consultaPublica.jsf
- Acervo Fundiário: https://acervofundiario.incra.gov.br/

**Formato:**
- CSV/Excel
- JSON (via API)
- Geojson (dados geoespaciais)

**Campos Disponíveis:**
- Código do imóvel rural
- Área total (hectares)
- Localização (município, estado)
- Coordenadas (latitude, longitude)
- Tipo de imóvel
- Situação cadastral
- Data de cadastro

---

### 2. Receita Federal - ITR

**Dados Disponíveis:**
- Valor da Terra Nua (VTN) por município e ano
- Arrecadação de ITR
- Estatísticas de Imóveis Rurais (CAFIR)
- Dados de Imposto de Renda Rural

**Acesso:**
- Dados Abertos: https://www.gov.br/receitafederal/pt-br/acesso-a-informacao/dados-abertos
- Arrecadação ITR: https://www.gov.br/receitafederal/dados/arrecadacao-itr.csv/view
- Painel Gerencial: https://app.powerbi.com/view?r=eyJrIjoiMDZlNTM0YjgtMTU0Yi00YWE2LTkwNGEtNjBhNjI5ODkyMjViIiwidCI6IjZmNDlhYTQzLTgyMmEtNGMyMC05NjcwLWRiNzcwMGJmMWViMCJ9

**Formato:**
- CSV
- Excel
- JSON (via API)
- Power BI (dashboards)

**Campos Disponíveis:**
- Município
- Ano
- VTN (Valor da Terra Nua) por hectare
- Alíquota de ITR
- Valor total arrecadado
- Número de propriedades
- Área total declarada

---

### 3. Google Earth Engine - Imagens de Satélite

**Dados Disponíveis:**
- Sentinel-2 (10-60m resolução)
- Landsat 8-9 (30m resolução)
- NDVI (Normalized Difference Vegetation Index)
- Classificação de uso do solo
- Análise temporal de mudanças

**Acesso:**
- Earth Engine: https://earthengine.google.com/
- Documentação: https://developers.google.com/earth-engine
- Data Catalog: https://developers.google.com/earth-engine/datasets

**Formato:**
- GeoTIFF
- NetCDF
- JSON (metadados)

**Campos Disponíveis:**
- Data de captura
- NDVI médio
- Classificação de uso (água, floresta, agricultura, urbano, etc)
- Índices espectrais (NDBI, NDMI, etc)
- Nuvem (%)
- Resolução espacial

---

### 4. Prefeitura de Itarumã - Dados Municipais

**Dados Potencialmente Disponíveis:**
- Cadastro de produtores rurais
- Informações de propriedades
- Histórico de VTN municipal
- Dados de fiscalização

**Acesso:**
- Site da Prefeitura: https://itaruma.go.gov.br/
- Secretaria de Finanças (contato direto)
- Portal de Transparência (se disponível)

**Formato:**
- Planilhas Excel
- CSV
- Banco de dados (acesso via sistema)

---

## Arquitetura de Importação

```
┌─────────────────────────────────────────────────────────────┐
│                    FONTES DE DADOS                          │
├─────────────────────────────────────────────────────────────┤
│  INCRA    │  Receita Federal  │  Earth Engine  │  Prefeitura │
└─────────────────────────────────────────────────────────────┘
                           ↓
┌─────────────────────────────────────────────────────────────┐
│              CAMADA DE INTEGRAÇÃO (APIs)                    │
├─────────────────────────────────────────────────────────────┤
│  • Conectores específicos para cada fonte                   │
│  • Normalização de dados                                    │
│  • Validação e limpeza                                      │
│  • Tratamento de erros                                      │
└─────────────────────────────────────────────────────────────┘
                           ↓
┌─────────────────────────────────────────────────────────────┐
│           BANCO DE DADOS LOCAL (Manus)                      │
├─────────────────────────────────────────────────────────────┤
│  • produtores                                               │
│  • propriedades_rurais                                      │
│  • registros_itr                                            │
│  • imagens_satelite                                         │
│  • imposto_renda_rural                                      │
│  • benfeitorias_declaradas                                  │
│  • alertas_inconsistencia                                   │
└─────────────────────────────────────────────────────────────┘
                           ↓
┌─────────────────────────────────────────────────────────────┐
│           ANÁLISE E CRUZAMENTO DE DADOS                     │
├─────────────────────────────────────────────────────────────┤
│  • Detecção de inconsistências                              │
│  • Cálculo de score de risco                                │
│  • Geração de alertas                                       │
└─────────────────────────────────────────────────────────────┘
```

---

## Fluxo de Importação

### 1. Importação Manual (Upload de Arquivos)

**Processo:**
1. Usuário acessa painel de administração
2. Seleciona tipo de importação (INCRA, ITR, Prefeitura)
3. Faz upload do arquivo (Excel/CSV)
4. Sistema valida dados
5. Dados são inseridos/atualizados no banco
6. Relatório de importação é gerado

**Campos Mapeados:**
- INCRA → propriedades_rurais
- ITR → registros_itr
- Imposto de Renda → imposto_renda_rural
- Benfeitorias → benfeitorias_declaradas

---

### 2. Importação Automática (APIs)

**Processo:**
1. Agendador executa importação em horário definido
2. Sistema conecta a cada fonte
3. Busca dados atualizados desde última importação
4. Valida e normaliza dados
5. Insere/atualiza no banco
6. Gera log de importação

**Frequência Recomendada:**
- INCRA: Mensalmente
- Receita Federal: Anualmente (após publicação de VTN)
- Earth Engine: Trimestralmente (novas imagens)
- Prefeitura: Conforme disponibilidade

---

### 3. Importação de Imagens de Satélite

**Processo:**
1. Sistema recebe coordenadas de propriedade
2. Consulta Earth Engine para imagens disponíveis
3. Baixa imagens Sentinel-2 e Landsat
4. Calcula NDVI e índices espectrais
5. Classifica uso do solo
6. Armazena em S3
7. Registra metadados no banco

---

## Validação de Dados

**Regras de Validação:**

| Campo | Validação | Ação em Erro |
|-------|-----------|-------------|
| CPF/CNPJ | Formato válido | Rejeitar registro |
| Área (ha) | > 0 e < 100000 | Avisar usuário |
| VTN | > 0 | Rejeitar |
| Coordenadas | Lat/Long válidas | Rejeitar |
| Data | Formato ISO 8601 | Rejeitar |
| Alíquota | 0-100 | Avisar se fora do intervalo |
| NDVI | -1 a 1 | Rejeitar se fora |

---

## Tratamento de Erros

**Estratégias:**

1. **Retry Automático**: Até 3 tentativas com backoff exponencial
2. **Logging Detalhado**: Registra todos os erros com stack trace
3. **Notificação**: Alerta administrador em caso de falha
4. **Rollback**: Desfaz importação em caso de erro crítico
5. **Relatório**: Gera relatório com erros e avisos

---

## Segurança

**Medidas:**

1. **Autenticação**: Apenas usuários admin podem importar
2. **Validação**: Todos os dados são validados antes de inserir
3. **Auditoria**: Log completo de todas as importações
4. **Backup**: Backup automático antes de importação
5. **Rate Limiting**: Proteção contra abuso de API

---

## Implementação

### APIs a Implementar

1. **POST /api/importacao/upload**
   - Upload de arquivo (Excel/CSV)
   - Validação de formato
   - Retorna preview dos dados

2. **POST /api/importacao/processar**
   - Processa dados validados
   - Insere/atualiza no banco
   - Retorna resultado

3. **GET /api/importacao/historico**
   - Lista histórico de importações
   - Filtros: data, tipo, status

4. **GET /api/importacao/status/:id**
   - Status de importação em andamento
   - Progresso (%)

5. **POST /api/importacao/agendar**
   - Agenda importação automática
   - Configuração de frequência

6. **GET /api/importacao/logs/:id**
   - Logs detalhados de importação
   - Erros e avisos

---

## Próximos Passos

1. ✅ Documentar fontes de dados
2. ⏳ Implementar conectores para cada fonte
3. ⏳ Criar interface de upload
4. ⏳ Implementar validação e limpeza
5. ⏳ Testar com dados reais
6. ⏳ Configurar importação automática
7. ⏳ Criar dashboard de monitoramento


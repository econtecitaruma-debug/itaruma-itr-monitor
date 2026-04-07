# 📖 Guia de Uso: Itarumã ITR Monitor

**Versão:** 1.0  
**Data:** 07/04/2026  
**Público:** Gestores municipais, auditores, fiscais

---

## 🎯 Visão Geral

O **Itarumã ITR Monitor** é uma plataforma de monitoramento e auditoria de ITR (Imposto sobre a Propriedade Territorial Rural) que integra dados reais do CAFIR (Cadastro de Imóveis Rurais) da Receita Federal.

### Principais Funcionalidades

✅ **Busca de Propriedades** - Encontre propriedades por CPF/CNPJ ou município  
✅ **Análise de Dados** - Visualize dados completos e traduzidos do CAFIR  
✅ **Detecção de Anomalias** - Identifique atrasos de ITR e discrepâncias  
✅ **Relatórios** - Gere relatórios em PDF com análises detalhadas  
✅ **Dashboard** - Visualize KPIs e tendências do município  

---

## 🚀 Como Começar

### 1. Acessar o Sistema

1. Abra o navegador
2. Acesse: `https://itarumamon-okw4b5zl.manus.space`
3. Faça login com suas credenciais

### 2. Página Inicial

A página inicial apresenta:

- **Buscador Rápido** - Busque por CPF/CNPJ, nome ou matrícula
- **Buscador Avançado** - Busque em múltiplas fontes (Sistema Local + Gov.br)
- **Estatísticas** - Resumo de alertas e propriedades
- **Recursos** - Acesso rápido às principais funcionalidades

---

## 🔍 Buscando Propriedades

### Busca Rápida

1. Na página inicial, localize o campo "Buscar Produtor Rural"
2. Digite:
   - **CPF/CNPJ** (ex: 123.456.789-01)
   - **Nome** (ex: João Silva)
   - **Matrícula** (ex: 2500-001-00001)
3. Clique em "Buscar" ou pressione Enter
4. Resultados aparecerão abaixo

### Busca Avançada

1. Clique em "Buscador Avançado"
2. Selecione a fonte de busca:
   - **Sistema Local** - Dados armazenados localmente
   - **Gov.br** - Dados em tempo real do governo
   - **Consolidado** - Combina ambas as fontes
3. Digite o CPF/CNPJ, nome ou matrícula
4. Clique em "Buscar"

### Resultados

Os resultados mostram:
- **ID do Imóvel** - Identificador único na Receita Federal
- **Nome** - Nome da propriedade
- **Área** - Área em hectares
- **Status** - Ativo, Inativo, Cancelado
- **VTN** - Valor da Terra Nua por hectare
- **ITR** - Imposto calculado e pago

---

## 📊 Visualizando Detalhes

### Página de Detalhes da Propriedade

Ao clicar em uma propriedade, você verá:

#### **Abas Disponíveis:**

1. **Informações Gerais**
   - Nome e localização
   - Área total
   - Proprietário
   - Data de inscrição

2. **Dados Fiscais**
   - VTN (Valor da Terra Nua)
   - ITR Calculado
   - ITR Pago
   - Alíquota
   - Status de pagamento

3. **Mapa**
   - Localização da propriedade no mapa
   - Camada de satélite
   - Marcadores e informações

4. **Upload PDF**
   - Faça upload de documentos ITR
   - Compare com dados do sistema
   - Identifique discrepâncias

5. **Análise**
   - Histórico de ITR
   - Tendências de VTN
   - Alertas e anomalias

---

## 📈 Dashboard Municipal

### Acessar o Dashboard

1. Clique em "Dashboard" no menu lateral
2. Selecione o município (padrão: Itarumã)

### Informações Exibidas

#### **KPIs Principais (4 cards)**
- **Total de Imóveis** - Quantidade de propriedades
- **Área Total** - Soma de todas as áreas
- **VTN Média** - Valor médio da terra nua
- **ITR Total** - Arrecadação total

#### **Gráficos**
- **Tendências de Risco** - Evolução temporal
- **Propriedades por Severidade** - Distribuição
- **Risco por Município** - Comparação
- **Top 5 Propriedades Críticas** - Maiores atrasos

---

## 🚨 Entendendo Alertas

### Tipos de Alertas

| Tipo | Descrição | Ação |
|------|-----------|------|
| 🔴 Crítico | Atraso > 30% do ITR | Ação imediata |
| 🟠 Alto | Atraso 15-30% do ITR | Investigar |
| 🟡 Médio | Atraso 5-15% do ITR | Monitorar |
| 🟢 Baixo | Atraso < 5% do ITR | Acompanhar |

### Filtrar Alertas

1. Na página inicial, use o filtro "Filtrar por severidade"
2. Selecione:
   - **Todas** - Mostra todos os alertas
   - **Críticos** - Apenas alertas críticos
   - **Altos** - Alertas altos e críticos
   - **Médios** - Alertas médios e acima

---

## 📄 Gerando Relatórios

### Upload e Análise de PDF

1. Acesse a página de detalhes de uma propriedade
2. Clique na aba "Upload PDF"
3. Faça upload de um documento ITR em PDF
4. O sistema irá:
   - Extrair dados do PDF
   - Comparar com dados do sistema
   - Identificar discrepâncias
   - Gerar score de risco

### Exportar Relatório

1. Após análise, clique em "Exportar PDF"
2. Um relatório será gerado com:
   - Dados da propriedade
   - Comparação PDF vs Sistema
   - Inconsistências detectadas
   - Score de risco
   - Recomendações

---

## 🔐 Segurança e Privacidade

### Autenticação

- Sistema usa OAuth Manus
- Seus dados são protegidos
- Logout automático após inatividade

### Dados

- Dados do CAFIR são públicos (Receita Federal)
- Dados locais são criptografados
- Sem compartilhamento com terceiros

---

## ⚙️ Configurações

### Preferências de Usuário

1. Clique em seu nome (canto superior direito)
2. Selecione "Configurações"
3. Customize:
   - Município padrão
   - Filtros padrão
   - Notificações

### Exportar Dados

1. Em qualquer tabela, clique em "Exportar"
2. Escolha o formato:
   - CSV
   - Excel
   - PDF

---

## 🆘 Troubleshooting

### Problema: "Dados não encontrados"

**Solução:**
- Verifique se o CPF/CNPJ está correto
- Tente sem formatação (ex: 12345678901234)
- Verifique se a propriedade existe no CAFIR

### Problema: "Erro ao carregar mapa"

**Solução:**
- Recarregue a página (F5)
- Limpe cache do navegador
- Tente em outro navegador

### Problema: "PDF não processa"

**Solução:**
- Verifique se o PDF é válido
- Tente outro arquivo
- Contate o suporte técnico

### Problema: "Lentidão no carregamento"

**Solução:**
- Reduza o filtro (ex: busque por município menor)
- Limpe cache do navegador
- Tente em horário de menor uso

---

## 📞 Suporte

### Contatos

- **Email:** suporte@itaruma.gov.br
- **Telefone:** (62) 3000-0000
- **WhatsApp:** (62) 99999-9999

### Horário de Atendimento

- **Segunda a Sexta:** 8:00 - 17:00
- **Sábado:** 8:00 - 12:00
- **Domingo:** Fechado

---

## 📚 Recursos Adicionais

### Documentação Técnica

- [Setup BigQuery CAFIR](./SETUP_BIGQUERY_CAFIR_COMPLETO.md)
- [Integração Query Real](./INTEGRACAO_QUERY_REAL_CAFIR.md)
- [Análise Financeira](./ANALISE_IMPACTO_FINANCEIRO_DETALHADO.md)

### Links Úteis

- [CAFIR - Receita Federal](https://www.gov.br/receitafederal)
- [INCRA - SNCR](https://www.incra.gov.br)
- [CAR - Cadastro Ambiental](https://www.car.gov.br)

---

## 🎓 Dicas e Truques

### Busca Rápida

- Pressione `Ctrl+K` para abrir busca global
- Use `/` para filtros avançados
- Pressione `?` para atalhos

### Navegação

- Clique em "Voltar" para retornar à página anterior
- Use breadcrumbs no topo para navegar
- Pressione `Esc` para fechar modais

### Exportação

- Selecione múltiplas propriedades com `Ctrl+Click`
- Exporte em lote para economizar tempo
- Agende exportações automáticas

---

## 📋 Checklist de Uso

Ao começar a usar o sistema:

- [ ] Fazer login com suas credenciais
- [ ] Explorar a página inicial
- [ ] Fazer uma busca de teste
- [ ] Visualizar detalhes de uma propriedade
- [ ] Acessar o dashboard
- [ ] Fazer upload de um PDF de teste
- [ ] Gerar um relatório
- [ ] Explorar filtros e alertas
- [ ] Testar exportação de dados
- [ ] Contatar suporte se tiver dúvidas

---

**Documento criado:** 07/04/2026  
**Versão:** 1.0  
**Status:** Pronto para uso

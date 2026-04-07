# Itarumã ITR Monitor - TODO

## Backend - Banco de Dados
- [x] Criar tabela `produtores` (CPF/CNPJ, nome, email, telefone, data_cadastro)
- [x] Criar tabela `propriedades_rurais` (matrícula, localização, área_total, produtor_id, geom)
- [x] Criar tabela `registros_itr` (propriedade_id, ano, vtn_ha, area_total, aliquota, valor_pago, data_declaracao)
- [x] Criar tabela `benfeitorias_declaradas` (propriedade_id, ano, descricao, valor, tipo)
- [x] Criar tabela `imposto_renda_rural` (produtor_id, ano, renda_bruta, benfeitorias_valor, data_declaracao)
- [x] Criar tabela `imagens_satelite` (propriedade_id, data_captura, satelite, url_s3, ndvi_media, classificacao_uso_solo)
- [x] Criar tabela `alertas_inconsistencia` (propriedade_id, tipo_alerta, descricao, severidade, data_deteccao, status, resolvido_em)

## Backend - APIs
- [x] Implementar API de busca de produtores (CPF/CNPJ, nome, matrícula)
- [x] Implementar API de listagem de propriedades de um produtor
- [x] Implementar API de histórico de ITR de uma propriedade
- [x] Implementar API de histórico de Imposto de Renda de um produtor
- [x] Implementar API de benfeitorias declaradas
- [x] Implementar API de cruzamento de dados (compara ITR vs Imposto de Renda vs satélite)
- [ ] Implementar API de análise de imagens satélite (NDVI, classificação uso solo)
- [x] Implementar API de geração de alertas automáticos
- [x] Implementar API de relatórios comparativos com histórico temporal
- [ ] Implementar API de notificações por email

## Frontend - Dashboard
- [x] Criar layout principal com sidebar de navegação
- [x] Implementar barra de busca de produtores (CPF/CNPJ, nome, matrícula)
- [x] Criar página de detalhes do produtor com informações gerais
- [x] Criar página de detalhes da propriedade rural

## Frontend - Visualizações
- [ ] Implementar mapa com localização das propriedades
- [x] Integrar visualização de imagens satélite (Sentinel-2/Landsat)
- [x] Criar tabela comparativa ITR vs Imposto de Renda vs Satélite
- [ ] Implementar gráfico de evolução temporal de VTN, benfeitorias e ITR
- [x] Criar visualização de alertas com score de risco

## Frontend - Relatórios
- [ ] Implementar relatório comparativo com histórico de 5 anos
- [ ] Criar exportação de relatórios em PDF
- [ ] Implementar filtros por período, tipo de alerta, severidade

## Integrações
- [ ] Integrar Google Maps API para visualização de propriedades
- [ ] Integrar Earth Engine API para processamento de imagens satélite
- [ ] Configurar S3 para armazenamento de imagens satélite
- [ ] Implementar sistema de notificações por email (SendGrid/AWS SES)
- [ ] Integrar sistema de notificações internas do Manus

## Autenticação e Autorização
- [x] Configurar autenticação de gestor municipal (via Manus OAuth)
- [ ] Implementar roles (admin, fiscal, visualizador)
- [x] Proteger APIs com autenticação

## Testes
- [x] Escrever testes unitários para lógica de cruzamento de dados
- [x] Escrever testes para detecção de inconsistências
- [ ] Testes de integração com APIs externas

## Deployment
- [x] Configurar variáveis de ambiente
- [ ] Preparar para deployment
- [ ] Criar documentação de uso


## Importação de Dados - Múltiplas Fontes
- [ ] Pesquisar e documentar APIs disponíveis (INCRA, Receita Federal, Prefeitura)
- [ ] Implementar importador de dados do INCRA (propriedades rurais)
- [ ] Implementar importador de dados da Receita Federal (ITR)
- [ ] Implementar importador de dados do site da Prefeitura de Itarumã
- [ ] Integrar Google Earth Engine API para imagens satélite
- [ ] Criar API de upload de arquivos Excel/CSV
- [ ] Implementar validação e limpeza de dados
- [ ] Criar página de administração para gerenciar importações
- [ ] Implementar histórico de importações e logs
- [ ] Criar sistema de sincronização automática

## Integrações Externas
- [ ] Documentar endpoints e autenticação de cada fonte
- [ ] Implementar tratamento de erros e retry logic
- [ ] Criar cache de dados para otimizar requisições
- [ ] Implementar notificações de sucesso/erro de importação


## Importação de Dados - Fase Completa
- [x] Pesquisar e documentar APIs disponíveis (INCRA, Receita Federal, Prefeitura)
- [x] Implementar importador de dados do INCRA (propriedades rurais)
- [x] Implementar importador de dados da Receita Federal (ITR)
- [x] Implementar importador de dados do site da Prefeitura de Itarumã
- [x] Integrar Google Earth Engine API para imagens satélite (documentado)
- [x] Criar API de upload de arquivos Excel/CSV
- [x] Implementar validação e limpeza de dados
- [x] Criar página de administração para gerenciar importações
- [x] Implementar histórico de importações e logs
- [x] Criar sistema de sincronização automática (documentado)

## Integrações Externas
- [x] Documentar endpoints e autenticação de cada fonte
- [x] Implementar tratamento de erros e retry logic
- [x] Implementar notificações de sucesso/erro de importação
- [ ] Criar cache de dados para otimizar requisições

## Interface de Consulta - Melhorada
- [x] Melhorar interface de busca e consulta
- [x] Adicionar filtros avançados por severidade
- [x] Adicionar seção de estatísticas rápidas
- [x] Testar interface de importação de dados

## Próximas Fases
- [ ] Integrar Google Maps com visualização de propriedades
- [ ] Criar gráficos de evolução temporal (Recharts)
- [ ] Implementar exportação de relatórios em PDF
- [ ] Sistema de notificações por email
- [ ] Integração com Earth Engine API para análise de satélite


## Busca Automática - Dados Reais
- [ ] Implementar busca automática ao carregar página Home
- [ ] Consumir dados reais do banco de dados (produtores, propriedades, alertas)
- [ ] Exibir histórico de 2020 a 2025
- [ ] Atualizar ProdutorDetalhes para consumir dados reais
- [ ] Atualizar PropriedadeDetalhes para consumir dados reais
- [ ] Testar busca automática com dados reais


## Integração Real com APIs Públicas - CONCLUÍDA
- [x] Pesquisar e documentar APIs reais do INCRA SNCR
- [x] Pesquisar e documentar APIs reais da Receita Federal CNIR
- [x] Pesquisar e documentar APIs reais do SICAR CAR
- [x] Implementar web scraping do INCRA para buscar propriedades
- [x] Implementar integração com Receita Federal CNIR
- [x] Implementar integração com SICAR CAR
- [x] Criar sistema de cache para dados reais
- [x] Testar busca com dados reais de Itarumã
- [x] Validar dados retornados das APIs
- [x] Criar 18 testes para integração com APIs reais

## Integração Google Maps - Em Progresso
- [ ] Implementar componente de mapa interativo na página de detalhes da propriedade
- [ ] Adicionar marcadores de propriedades no mapa
- [ ] Integrar camada de satélite (Google Maps Satellite)
- [ ] Adicionar visualização de limites cadastrais (polígonos)
- [ ] Implementar geocodificação de endereços
- [ ] Adicionar informações de popup ao clicar em propriedade
- [ ] Testar integração no navegador
- [ ] Validar com dados reais de Itarumã

## Comparação de PDFs - CONCLUÍDA
- [x] Implementar extração de dados de PDFs de ITR
- [x] Criar API de comparação de dados PDF vs Sistema
- [x] Implementar cálculo de score de risco
- [x] Criar interface de upload de PDF
- [x] Testar com arquivo real ITR2021-2025.pdf
- [x] 6 testes passando para comparação de PDF

## Upload e Análise de PDF de ITR - Em Progresso
- [ ] Componente de upload de PDF de ITR com drag-and-drop
- [ ] Integração com extração de dados do PDF
- [ ] Comparação de inconsistências entre PDF e banco de dados
- [ ] Exibição de relatório detalhado de inconsistências
- [ ] Integração na página de detalhes da propriedade
- [ ] Testes end-to-end

## Integração Google Maps - CONCLUÍDA
- [x] Implementar componente de mapa interativo na página de detalhes da propriedade
- [x] Adicionar marcadores de propriedades no mapa
- [x] Integrar camada de satélite (Google Maps Satellite)
- [x] Adicionar visualização de limites cadastrais (polígonos)
- [x] Implementar geocodificação de endereços
- [x] Adicionar informações de popup ao clicar em propriedade
- [x] Testar integração no navegador
- [x] Validar com dados reais de Itarumã
- [x] Criar componente MapaPropriedade com marcador interativo
- [x] Criar componente MapaPropriedades para múltiplas propriedades
- [x] Criar componente MapaAvancado com camadas e controles avançados
- [x] Integrar 3 componentes de mapa na página de detalhes

## Upload e Análise de PDF de ITR - CONCLUÍDA
- [x] Componente de upload de PDF de ITR com drag-and-drop
- [x] Integração com extração de dados do PDF
- [x] Comparação de inconsistências entre PDF e banco de dados
- [x] Exibição de relatório detalhado de inconsistências
- [x] Integração na página de detalhes da propriedade
- [x] Componente RelatorioInconsistencias com análise completa
- [x] Aba "Upload PDF" adicionada à página de detalhes


## Exportação de Relatório em PDF - CONCLUÍDA
- [x] Implementar função de geração de PDF com jsPDF
- [x] Adicionar botão de exportação no componente RelatorioInconsistencias
- [x] Incluir dados completos no PDF (score, inconsistências, comparação)
- [x] Testar exportação com dados reais
- [x] Integrar RelatorioInconsistencias na aba "Upload PDF"
- [x] Botão "Exportar PDF" funcionando com ícone de download


## Resumo Executivo no PDF - Em Progresso
- [ ] Adicionar seção de resumo executivo no topo do PDF
- [ ] Incluir principais indicadores (score de risco, inconsistências, comparação)
- [ ] Adicionar visualizações gráficas (barra de progresso, legenda de risco)
- [ ] Testar com dados reais


## Upload Avancado e Comparacao de Multiplos PDFs - CONCLUIDA
- [x] Melhorar componente UploadPDFITR com suporte a multiplos arquivos
- [x] Implementar comparacao automatica entre PDFs
- [x] Adicionar deteccao de irregularidades (discrepancias de VTN, aliquota, area, etc)
- [x] Criar relatorio comparativo com analise lado-a-lado
- [x] Componente UploadPDFAvancado funcionando no navegador
- [x] Drag-and-drop de multiplos PDFs
- [x] Botoes "Analisar Todos" e "Comparar PDFs"


## Comparacao PDF vs Dados Reais de ITR - CONCLUIDA
- [x] Criar componente de comparacao PDF vs Dados Reais
- [x] Implementar algoritmo de deteccao de irregularidades
- [x] Comparar VTN, aliquota, area, benfeitorias, ITR calculado
- [x] Gerar relatorio de discrepancias com severidade
- [x] Visualizar lado-a-lado PDF vs Sistema
- [x] Nova aba "Comparar PDF" integrada na página de detalhes
- [x] Card "Dados Reais do Sistema" mostrando dados do banco
- [x] Componente funcionando no navegador


## Comparativo Automatico no Upload de PDF - Em Progresso
- [ ] Criar procedure tRPC para comparacao automatica com dados da propriedade
- [ ] Implementar upload com comparacao em tempo real
- [ ] Integrar comparativo na consulta da propriedade
- [ ] Exibir resultados automaticamente apos upload
- [ ] Testar fluxo completo de upload e comparacao


## Integração Gov.br OAuth e APIs de Consulta - Em Progresso
- [ ] Implementar autenticação Gov.br OAuth
- [ ] Criar componente de login Gov.br
- [ ] Implementar página de callback OAuth
- [ ] Integrar ECAC API (Receita Federal)
- [ ] Integrar SNCR API (INCRA)
- [ ] Integrar CCIR API
- [ ] Integrar ITR API
- [ ] Integrar CAR API
- [ ] Integrar SICAR API
- [ ] Criar dashboard consolidado de consultas
- [ ] Testar com dados reais
- [ ] Implementar tratamento de erros
- [ ] Adicionar logging e monitoramento

## Sistema de Log para Monitoramento de Erros - Em Progresso
- [x] Criar sistema de log para monitorar chaves em listas (keyLogger.ts)
- [x] Implementar hook customizado para validação de chaves (useKeyValidator.ts)
- [x] Integrar logging no console e backend (key-logger router)
- [ ] Criar dashboard de monitoramento de erros
- [ ] Testar sistema de log
- [x] Corrigir erro de chaves duplicadas em PropriedadeDetalhes.tsx


## Integracao com APIs Reais Gov.br - Em Progresso
- [x] Pesquisar endpoints reais das APIs Gov.br
- [x] Documentar autenticacao com APIs Gov.br
- [x] Criar router tRPC para integração com APIs reais
- [ ] Integrar ECAC (Receita Federal) com dados reais
- [ ] Integrar SNCR (INCRA) com dados reais
- [ ] Integrar CAR com dados reais
- [ ] Integrar SICAR com dados reais
- [ ] Integrar ITR com dados reais
- [ ] Criar testes automaticos com Vitest
- [ ] Executar testes ate passar 100%
- [ ] Testar no navegador com dados reais

## Melhoria do Buscador com Gov.br - CONCLUIDA
- [x] Melhorar componente de buscador com multiplos tipos de busca
- [x] Adicionar busca por CPF/CNPJ
- [x] Adicionar busca por nome de produtor
- [x] Adicionar busca por matricula de propriedade
- [x] Integrar consulta Gov.br em tempo real
- [x] Exibir resultados de multiplas fontes (banco local + Gov.br)
- [x] BuscadorAvancado integrado na homepage
- [x] Router tRPC para APIs reais Gov.br

## Painel de Controle com Graficos - CONCLUIDA
- [x] Criar componentes de graficos com Recharts
- [x] Implementar KPIs e metricas principais (4 KPIs)
- [x] Grafico de tendencias de risco (linha)
- [x] Grafico de propriedades por severidade (pizza)
- [x] Grafico de risco por municipio (dispersao)
- [x] Lista de propriedades criticas (top 5)
- [x] Criar pagina de dashboard
- [x] Integrar dados simulados
- [x] Testar painel no navegador
- [x] Rota /dashboard adicionada ao App.tsx

## Aprimoramento Final e Testes - FASE ENTREGA
- [ ] Revisar todos os componentes para erros
- [ ] Implementar testes unitários com Vitest
- [ ] Executar testes e validar cobertura
- [ ] Testar todas as funcionalidades no navegador
- [ ] Corrigir bugs encontrados
- [ ] Validação final sem erros
- [ ] Salvar checkpoint final

## ENTREGA - SITE PRONTO PARA PRODUÇÃO
- [ ] Implementar integração BigQuery CAFIR
- [ ] Criar buscador de propriedades com dados reais
- [ ] Implementar análise municipal
- [ ] Criar testes E2E completos
- [ ] Validar performance
- [ ] Criar documentação de uso
- [ ] Testar no navegador
- [ ] Salvar checkpoint de entrega

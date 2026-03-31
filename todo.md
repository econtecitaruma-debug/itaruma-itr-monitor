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

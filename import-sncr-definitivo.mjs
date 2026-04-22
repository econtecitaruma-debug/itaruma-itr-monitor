#!/usr/bin/env node
/**
 * Script definitivo para importar dados SNCR no banco de dados
 * Lê o arquivo JSON processado e importa na tabela propriedadesRurais
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function loadJsonData(jsonFile) {
  console.log(`📂 Carregando arquivo JSON: ${jsonFile}`);
  
  const data = JSON.parse(fs.readFileSync(jsonFile, 'utf-8'));
  
  console.log(`✅ Arquivo carregado com sucesso`);
  console.log(`   Total de imóveis: ${data.total_imoveis}`);
  console.log(`   Total de proprietários: ${data.total_proprietarios}`);
  console.log(`   Área total: ${data.area_total.toFixed(2)} hectares\n`);
  
  return data;
}

async function generateSqlStatements(data) {
  console.log(`🔄 Gerando ${data.imoveis.length} statements SQL...`);
  
  const statements = [];
  
  for (const imovel of data.imoveis) {
    const codigo = imovel.codigo;
    const nome = imovel.nome.replace(/'/g, "\\'");
    const municipio = imovel.municipio.replace(/'/g, "\\'");
    const estado = imovel.estado;
    const area = parseFloat(imovel.area);
    
    const sql = `INSERT INTO propriedades_rurais (matricula, nome, areaTotalHectares, municipio, estado, produtorId, createdAt, updatedAt)
VALUES ('${codigo}', '${nome}', ${area}, '${municipio}', '${estado}', 1, NOW(), NOW())
ON DUPLICATE KEY UPDATE
    nome = '${nome}',
    areaTotalHectares = ${area},
    updatedAt = NOW();`;
    
    statements.push(sql);
  }
  
  console.log(`✅ ${statements.length} statements SQL gerados\n`);
  
  return statements;
}

async function saveSqlFile(statements, outputFile) {
  console.log(`💾 Salvando SQL em: ${outputFile}`);
  
  const content = `-- Importação de dados SNCR - Propriedades Rurais
-- Data: ${new Date().toISOString()}
-- Total de statements: ${statements.length}

${statements.join('\n\n')}`;
  
  fs.writeFileSync(outputFile, content, 'utf-8');
  
  console.log(`✅ SQL salvo com sucesso`);
  console.log(`   Arquivo: ${outputFile}`);
  console.log(`   Linhas: ${statements.length}\n`);
  
  return outputFile;
}

async function generateReport(data, sqlFile) {
  console.log(`📋 Gerando relatório...`);
  
  const report = `================================================================================
✅ RELATÓRIO DE IMPORTAÇÃO DEFINITIVA - SNCR ITARUMÃ
================================================================================

📊 RESUMO GERAL:
   Data: ${new Date().toLocaleString('pt-BR')}
   Status: ✅ PRONTO PARA IMPORTAÇÃO
   
   Imóveis para Importar: ${data.total_imoveis}
   Proprietários: ${data.total_proprietarios}
   Área Total: ${data.area_total.toFixed(2)} hectares
   Área Média: ${(data.area_total / data.imoveis.length).toFixed(2)} hectares

🏘️ DISTRIBUIÇÃO:
   Município: ITARUMÃ
   Estado: GO
   Código IBGE: 5211305

📁 ARQUIVO SQL GERADO:
   ${sqlFile}

✅ PRÓXIMOS PASSOS:
   1. Executar SQL no banco de dados:
      mysql -h seu_host -u seu_usuario -p seu_banco < ${sqlFile}
   
   2. Acessar o site:
      https://3000-iuap8dtnn0xulmf99w8n7-37b378d1.us1.manus.computer
   
   3. Buscar por CPF/CNPJ ou nome de imóvel
   
   4. Consultar estatísticas por município
   
   5. Integrar com CAFIR e ITR

================================================================================
`;
  
  const reportFile = '/home/ubuntu/relatorio_importacao_definitiva.txt';
  fs.writeFileSync(reportFile, report);
  
  console.log(`✅ Relatório salvo: ${reportFile}\n`);
  
  return report;
}

async function main() {
  console.log('='.repeat(80));
  console.log('🔄 IMPORTAÇÃO DEFINITIVA - SNCR ITARUMÃ');
  console.log('='.repeat(80) + '\n');
  
  try {
    // Carregar dados JSON
    const jsonFile = '/home/ubuntu/upload/sncr_imoveis_processados.json';
    const data = await loadJsonData(jsonFile);
    
    // Gerar statements SQL
    const statements = await generateSqlStatements(data);
    
    // Salvar arquivo SQL
    const sqlFile = '/home/ubuntu/import_propriedades_rurais.sql';
    await saveSqlFile(statements, sqlFile);
    
    // Gerar relatório
    const report = await generateReport(data, sqlFile);
    
    console.log('='.repeat(80));
    console.log('✅ PREPARAÇÃO CONCLUÍDA COM SUCESSO!');
    console.log('='.repeat(80));
    console.log('\n📝 Arquivo SQL pronto para importação:');
    console.log(`   ${sqlFile}`);
    console.log('\n🚀 Para importar no banco de dados, execute:');
    console.log(`   mysql -h seu_host -u seu_usuario -p seu_banco < ${sqlFile}`);
    
    process.exit(0);
  } catch (error) {
    console.error('\n❌ Erro:', error);
    process.exit(1);
  }
}

main();

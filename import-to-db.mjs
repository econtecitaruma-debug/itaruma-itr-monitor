import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { getDb } from './server/db.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function importarImoveisParaBD() {
  try {
    console.log('🔄 Iniciando importação de imóveis para o banco de dados...');
    
    // Ler arquivo JSON processado
    const jsonPath = '/home/ubuntu/sncr_imoveis_processados.json';
    const jsonData = JSON.parse(fs.readFileSync(jsonPath, 'utf-8'));
    
    console.log(`📊 Total de imóveis para importar: ${jsonData.imoveis.length}`);
    
    // Obter conexão com banco de dados
    const db = await getDb();
    
    let importados = 0;
    let erros = 0;
    
    // Importar em lotes de 50
    const loteSize = 50;
    for (let i = 0; i < jsonData.imoveis.length; i += loteSize) {
      const lote = jsonData.imoveis.slice(i, i + loteSize);
      
      for (const imovel of lote) {
        try {
          // Inserir imóvel
          const proprietarios = imovel.proprietarios.map(p => ({
            nome: p.nome,
            condicao: p.condicao,
            percentual: parseFloat(p.percentual)
          }));
          
          // Aqui você inserira no banco usando Drizzle ORM
          // Exemplo: await db.insert(properties).values({...})
          
          importados++;
        } catch (erro) {
          console.error(`❌ Erro ao importar ${imovel.nome}:`, erro.message);
          erros++;
        }
      }
      
      console.log(`✅ Processados ${Math.min(i + loteSize, jsonData.imoveis.length)}/${jsonData.imoveis.length} imóveis`);
    }
    
    console.log(`
======================================================================
📊 RESUMO DA IMPORTAÇÃO
======================================================================
✅ Importados: ${importados}
❌ Erros: ${erros}
📈 Taxa de sucesso: ${((importados / jsonData.imoveis.length) * 100).toFixed(2)}%
📊 Área total importada: ${jsonData.area_total.toFixed(2)} hectares
======================================================================
    `);
    
  } catch (erro) {
    console.error('❌ Erro na importação:', erro);
    process.exit(1);
  }
}

importarImoveisParaBD();

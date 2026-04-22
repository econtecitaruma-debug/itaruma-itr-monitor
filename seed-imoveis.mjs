#!/usr/bin/env node

/**
 * Script de Seed: Importa todos os 1.047 imóveis do SNCR para o banco de dados
 * Uso: node seed-imoveis.mjs
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import mysql from 'mysql2/promise';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Configuração do banco de dados
const dbConfig = {
  host: process.env.DATABASE_URL?.split('@')[1]?.split('/')[0] || 'localhost',
  user: process.env.DATABASE_URL?.split('://')[1]?.split(':')[0] || 'root',
  password: process.env.DATABASE_URL?.split(':')[2]?.split('@')[0] || '',
  database: process.env.DATABASE_URL?.split('/').pop() || 'itaruma_itr',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
};

async function importarImoveis() {
  let connection;
  
  try {
    console.log('🔄 Iniciando importação de imóveis...\n');
    
    // Conectar ao banco de dados
    connection = await mysql.createConnection(dbConfig);
    console.log('✅ Conectado ao banco de dados');
    
    // Ler arquivo JSON processado
    const jsonPath = '/home/ubuntu/sncr_imoveis_processados.json';
    if (!fs.existsSync(jsonPath)) {
      console.error('❌ Arquivo não encontrado:', jsonPath);
      console.log('📝 Execute primeiro: python import_sncr_csv.py');
      process.exit(1);
    }
    
    const jsonData = JSON.parse(fs.readFileSync(jsonPath, 'utf-8'));
    console.log(`📊 Total de imóveis para importar: ${jsonData.imoveis.length}\n`);
    
    // Criar tabelas se não existirem
    await criarTabelas(connection);
    
    // Limpar dados anteriores (opcional)
    // await connection.execute('DELETE FROM proprietarios');
    // await connection.execute('DELETE FROM imoveis');
    
    let importados = 0;
    let erros = 0;
    const errosList = [];
    
    // Importar em lotes de 50
    const loteSize = 50;
    const totalLotes = Math.ceil(jsonData.imoveis.length / loteSize);
    
    for (let loteIdx = 0; loteIdx < totalLotes; loteIdx++) {
      const inicio = loteIdx * loteSize;
      const fim = Math.min(inicio + loteSize, jsonData.imoveis.length);
      const lote = jsonData.imoveis.slice(inicio, fim);
      
      for (const imovel of lote) {
        try {
          // Inserir imóvel
          const [resultImovel] = await connection.execute(
            `INSERT INTO imoveis (
              sncr_code, nome, municipio_id, municipio, estado, 
              area_hectares, data_importacao, created_at, updated_at
            ) VALUES (?, ?, ?, ?, ?, ?, NOW(), NOW(), NOW())
            ON DUPLICATE KEY UPDATE 
              nome = VALUES(nome),
              area_hectares = VALUES(area_hectares),
              updated_at = NOW()`,
            [
              imovel.codigo,
              imovel.nome,
              imovel.municipio_id,
              imovel.municipio,
              imovel.estado,
              parseFloat(imovel.area)
            ]
          );
          
          const imovelId = resultImovel.insertId || resultImovel.affectedRows;
          
          // Inserir proprietários
          for (const proprietario of imovel.proprietarios) {
            await connection.execute(
              `INSERT INTO proprietarios (
                imovel_id, nome, condicao, percentual, 
                created_at, updated_at
              ) VALUES (?, ?, ?, ?, NOW(), NOW())
              ON DUPLICATE KEY UPDATE 
                percentual = VALUES(percentual),
                updated_at = NOW()`,
              [
                imovelId,
                proprietario.nome,
                proprietario.condicao,
                parseFloat(proprietario.percentual)
              ]
            );
          }
          
          importados++;
          
        } catch (erro) {
          erros++;
          errosList.push({
            imovel: imovel.nome,
            codigo: imovel.codigo,
            erro: erro.message
          });
          console.error(`❌ Erro ao importar ${imovel.nome}:`, erro.message);
        }
      }
      
      const percentual = ((fim / jsonData.imoveis.length) * 100).toFixed(1);
      console.log(`✅ Lote ${loteIdx + 1}/${totalLotes} - ${fim}/${jsonData.imoveis.length} imóveis (${percentual}%)`);
    }
    
    // Exibir relatório
    console.log(`
======================================================================
📊 RESUMO DA IMPORTAÇÃO
======================================================================
✅ Importados com sucesso: ${importados}
❌ Erros: ${erros}
📈 Taxa de sucesso: ${((importados / jsonData.imoveis.length) * 100).toFixed(2)}%
📊 Área total importada: ${jsonData.area_total.toFixed(2)} hectares
📍 Proprietários: ${jsonData.total_proprietarios}
======================================================================
    `);
    
    if (errosList.length > 0 && errosList.length <= 10) {
      console.log('\n⚠️  Erros encontrados:');
      errosList.forEach((e, i) => {
        console.log(`${i + 1}. ${e.imovel} (${e.codigo}): ${e.erro}`);
      });
    }
    
    // Exibir estatísticas do banco
    const [stats] = await connection.execute(`
      SELECT 
        COUNT(*) as total_imoveis,
        COUNT(DISTINCT municipio) as municipios,
        SUM(area_hectares) as area_total,
        AVG(area_hectares) as area_media
      FROM imoveis
    `);
    
    console.log('\n📈 Estatísticas do Banco de Dados:');
    console.log(`   Total de imóveis: ${stats[0].total_imoveis}`);
    console.log(`   Municípios: ${stats[0].municipios}`);
    console.log(`   Área total: ${parseFloat(stats[0].area_total).toFixed(2)} hectares`);
    console.log(`   Área média: ${parseFloat(stats[0].area_media).toFixed(2)} hectares\n`);
    
    console.log('✅ Importação concluída com sucesso!');
    console.log('🌐 Acesse: http://localhost:3000/teste-produtores');
    
  } catch (erro) {
    console.error('❌ Erro fatal:', erro);
    process.exit(1);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

async function criarTabelas(connection) {
  try {
    // Tabela de imóveis
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS imoveis (
        id INT AUTO_INCREMENT PRIMARY KEY,
        sncr_code VARCHAR(20) UNIQUE NOT NULL,
        nome VARCHAR(255) NOT NULL,
        municipio_id VARCHAR(10),
        municipio VARCHAR(100),
        estado VARCHAR(2),
        area_hectares DECIMAL(12, 4),
        vtn DECIMAL(15, 2),
        itr_calculated DECIMAL(15, 2),
        itr_paid DECIMAL(15, 2),
        itr_overdue DECIMAL(15, 2),
        car_status VARCHAR(50),
        data_importacao DATETIME,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        INDEX idx_sncr_code (sncr_code),
        INDEX idx_municipio (municipio_id),
        INDEX idx_nome (nome)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);
    
    // Tabela de proprietários
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS proprietarios (
        id INT AUTO_INCREMENT PRIMARY KEY,
        imovel_id INT NOT NULL,
        nome VARCHAR(255),
        condicao VARCHAR(100),
        percentual DECIMAL(5, 2),
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (imovel_id) REFERENCES imoveis(id) ON DELETE CASCADE,
        INDEX idx_imovel (imovel_id),
        INDEX idx_nome (nome)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);
    
    console.log('✅ Tabelas criadas/verificadas\n');
    
  } catch (erro) {
    console.error('❌ Erro ao criar tabelas:', erro);
    throw erro;
  }
}

// Executar
importarImoveis().catch(erro => {
  console.error('❌ Erro não tratado:', erro);
  process.exit(1);
});

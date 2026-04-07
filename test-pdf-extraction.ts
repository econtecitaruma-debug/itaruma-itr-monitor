import { extrairDadosITRPDF } from './server/pdf-extrator';

async function test() {
  try {
    const dados = await extrairDadosITRPDF('/home/ubuntu/upload/ITR2021-2025.pdf');
    console.log('✅ Dados extraídos do PDF:');
    console.log(JSON.stringify(dados, null, 2));
  } catch (error) {
    console.error('❌ Erro:', error);
  }
}

test();

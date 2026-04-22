import fs from 'fs';
import path from 'path';

// Ler arquivo CSV
const csvPath = '/home/ubuntu/upload/Imoveis_5211305(1).csv';
const csvContent = fs.readFileSync(csvPath, 'utf-8');
const linhas = csvContent.trim().split('\n');

// Pular cabeçalho
const dados = linhas.slice(1).map(linha => {
  const campos = linha.split(';').map(c => c.replace(/"/g, ''));
  return {
    codigoSncr: campos[0],
    nomeImovel: campos[1],
    codigoMunicipio: campos[2],
    municipio: campos[3],
    estado: campos[4],
    area: parseFloat(campos[5].replace(',', '.')),
    proprietario: campos[6],
    tipoProprietario: campos[8],
    percentualParticipacao: parseFloat(campos[9].replace(',', '.')),
    pais: campos[10]
  };
});

// Agrupar por imóvel único (codigoSncr + nomeImovel)
const imovelUnicos = {};
dados.forEach(d => {
  const chave = `${d.codigoSncr}|${d.nomeImovel}`;
  if (!imovelUnicos[chave]) {
    imovelUnicos[chave] = {
      codigoSncr: d.codigoSncr,
      nomeImovel: d.nomeImovel,
      municipio: d.municipio,
      estado: d.estado,
      area: d.area,
      proprietarios: []
    };
  }
  imovelUnicos[chave].proprietarios.push({
    nome: d.proprietario,
    tipo: d.tipoProprietario,
    percentual: d.percentualParticipacao
  });
});

const imovelArray = Object.values(imovelUnicos);

console.log('📊 ANÁLISE DO ARQUIVO CSV');
console.log('═'.repeat(60));
console.log(`Total de linhas: ${linhas.length - 1}`);
console.log(`Imóveis únicos: ${imovelArray.length}`);
console.log(`Município: ${imovelArray[0]?.municipio}`);
console.log(`Estado: ${imovelArray[0]?.estado}`);

// Calcular estatísticas
const areaTotal = imovelArray.reduce((sum, i) => sum + i.area, 0);
const areaMedia = areaTotal / imovelArray.length;
const areaMinima = Math.min(...imovelArray.map(i => i.area));
const areaMaxima = Math.max(...imovelArray.map(i => i.area));

console.log(`\n📈 ESTATÍSTICAS DE ÁREA`);
console.log('═'.repeat(60));
console.log(`Área total: ${areaTotal.toFixed(2)} ha`);
console.log(`Área média: ${areaMedia.toFixed(2)} ha`);
console.log(`Área mínima: ${areaMinima.toFixed(2)} ha`);
console.log(`Área máxima: ${areaMaxima.toFixed(2)} ha`);

console.log(`\n🏘️  PRIMEIROS 10 IMÓVEIS`);
console.log('═'.repeat(60));
imovelArray.slice(0, 10).forEach((imovel, idx) => {
  console.log(`${idx + 1}. ${imovel.nomeImovel}`);
  console.log(`   Código SNCR: ${imovel.codigoSncr}`);
  console.log(`   Área: ${imovel.area} ha`);
  console.log(`   Proprietários: ${imovel.proprietarios.length}`);
});

console.log(`\n✅ PRONTO PARA IMPORTAR`);
console.log('═'.repeat(60));
console.log(`${imovelArray.length} imóveis reais de Itarumã prontos para serem importados!`);

// Salvar JSON para referência
fs.writeFileSync(
  '/home/ubuntu/imoveis-itaruma-processados.json',
  JSON.stringify(imovelArray, null, 2)
);
console.log(`\n📁 Dados salvos em: /home/ubuntu/imoveis-itaruma-processados.json`);

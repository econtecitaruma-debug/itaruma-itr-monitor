import puppeteer, { Browser, Page } from 'puppeteer';

export interface PropriedadeINCRA {
  matricula: string;
  nomePropriedade: string;
  municipio: string;
  estado: string;
  area: number;
  cpfCnpj: string;
  nomeProdutor: string;
  latitude?: number;
  longitude?: number;
  fonte: 'INCRA';
}

let browser: Browser | null = null;

async function inicializarBrowser(): Promise<Browser> {
  if (!browser) {
    browser = await puppeteer.launch({
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox'],
    });
  }
  return browser;
}

async function fecharBrowser(): Promise<void> {
  if (browser) {
    await browser.close();
    browser = null;
  }
}

/**
 * Busca propriedades rurais no INCRA SNCR por CPF/CNPJ
 */
export async function buscarPropriedadesINCRAPorCPF(
  cpfCnpj: string,
  municipio: string = 'Itarumã'
): Promise<PropriedadeINCRA[]> {
  try {
    const browserInstance = await inicializarBrowser();
    const page = await browserInstance.newPage();

    // Limpar CPF/CNPJ
    const cpfCnpjLimpo = cpfCnpj.replace(/\D/g, '');

    console.log(`[INCRA Web Scraping] Buscando propriedades para CPF/CNPJ: ${cpfCnpjLimpo}, Município: ${municipio}`);

    // Navegar para o site do INCRA SNCR
    const urlINCRA = 'https://sncr.serpro.gov.br/sncr-web/consultaPublica.jsf';
    await page.goto(urlINCRA, { waitUntil: 'networkidle2', timeout: 30000 });

    // Preencher o formulário de busca
    await page.type('input[name="cpfCnpj"]', cpfCnpjLimpo, { delay: 100 });
    await page.type('input[name="municipio"]', municipio, { delay: 100 });

    // Clicar no botão de busca
    await page.click('button[type="submit"]');

    // Aguardar resultados
    await page.waitForSelector('table.resultados', { timeout: 10000 }).catch(() => {
      console.log('[INCRA Web Scraping] Nenhuma tabela de resultados encontrada');
    });

    // Extrair dados da tabela
    const propriedades = await page.evaluate(() => {
      const rows = Array.from(document.querySelectorAll('table.resultados tbody tr'));
      return rows.map((row) => {
        const cells = row.querySelectorAll('td');
        return {
          matricula: cells[0]?.textContent?.trim() || '',
          nomePropriedade: cells[1]?.textContent?.trim() || '',
          municipio: cells[2]?.textContent?.trim() || '',
          estado: cells[3]?.textContent?.trim() || '',
          area: parseFloat(cells[4]?.textContent?.replace(/[^\d,]/g, '').replace(',', '.') || '0'),
          nomeProdutor: cells[5]?.textContent?.trim() || '',
        };
      });
    });

    await page.close();

    // Converter para formato esperado
    return propriedades.map((prop: any) => ({
      ...prop,
      cpfCnpj: cpfCnpjLimpo,
      fonte: 'INCRA',
    }));
  } catch (error) {
    console.error('[INCRA Web Scraping] Erro ao buscar propriedades:', error);
    return [];
  }
}

/**
 * Busca propriedades rurais no INCRA SNCR por nome do produtor
 */
export async function buscarPropriedadesINCRAPorNome(
  nomeProdutor: string,
  municipio: string = 'Itarumã'
): Promise<PropriedadeINCRA[]> {
  try {
    const browserInstance = await inicializarBrowser();
    const page = await browserInstance.newPage();

    console.log(`[INCRA Web Scraping] Buscando propriedades para produtor: ${nomeProdutor}, Município: ${municipio}`);

    // Navegar para o site do INCRA SNCR
    const urlINCRA = 'https://sncr.serpro.gov.br/sncr-web/consultaPublica.jsf';
    await page.goto(urlINCRA, { waitUntil: 'networkidle2', timeout: 30000 });

    // Preencher o formulário de busca
    await page.type('input[name="nomeProdutor"]', nomeProdutor, { delay: 100 });
    await page.type('input[name="municipio"]', municipio, { delay: 100 });

    // Clicar no botão de busca
    await page.click('button[type="submit"]');

    // Aguardar resultados
    await page.waitForSelector('table.resultados', { timeout: 10000 }).catch(() => {
      console.log('[INCRA Web Scraping] Nenhuma tabela de resultados encontrada');
    });

    // Extrair dados da tabela
    const propriedades = await page.evaluate(() => {
      const rows = Array.from(document.querySelectorAll('table.resultados tbody tr'));
      return rows.map((row) => {
        const cells = row.querySelectorAll('td');
        return {
          matricula: cells[0]?.textContent?.trim() || '',
          nomePropriedade: cells[1]?.textContent?.trim() || '',
          municipio: cells[2]?.textContent?.trim() || '',
          estado: cells[3]?.textContent?.trim() || '',
          area: parseFloat(cells[4]?.textContent?.replace(/[^\d,]/g, '').replace(',', '.') || '0'),
          nomeProdutor: cells[5]?.textContent?.trim() || '',
          cpfCnpj: cells[6]?.textContent?.trim() || '',
        };
      });
    });

    await page.close();

    // Converter para formato esperado
    return propriedades.map((prop: any) => ({
      ...prop,
      fonte: 'INCRA',
    }));
  } catch (error) {
    console.error('[INCRA Web Scraping] Erro ao buscar propriedades:', error);
    return [];
  }
}

/**
 * Busca propriedades rurais no INCRA SNCR por matrícula
 */
export async function buscarPropriedadeINCRAPorMatricula(
  matricula: string
): Promise<PropriedadeINCRA | null> {
  try {
    const browserInstance = await inicializarBrowser();
    const page = await browserInstance.newPage();

    console.log(`[INCRA Web Scraping] Buscando propriedade com matrícula: ${matricula}`);

    // Navegar para o site do INCRA SNCR
    const urlINCRA = 'https://sncr.serpro.gov.br/sncr-web/consultaPublica.jsf';
    await page.goto(urlINCRA, { waitUntil: 'networkidle2', timeout: 30000 });

    // Preencher o formulário de busca
    await page.type('input[name="matricula"]', matricula, { delay: 100 });

    // Clicar no botão de busca
    await page.click('button[type="submit"]');

    // Aguardar resultados
    await page.waitForSelector('div.detalhes-propriedade', { timeout: 10000 }).catch(() => {
      console.log('[INCRA Web Scraping] Nenhum detalhe de propriedade encontrado');
    });

    // Extrair dados da propriedade
    const propriedade = await page.evaluate(() => {
      const matriculaEl = document.querySelector('span.matricula');
      const nomeEl = document.querySelector('span.nome-propriedade');
      const municipioEl = document.querySelector('span.municipio');
      const estadoEl = document.querySelector('span.estado');
      const areaEl = document.querySelector('span.area');
      const produtorEl = document.querySelector('span.nome-produtor');
      const cpfCnpjEl = document.querySelector('span.cpf-cnpj');
      const latitudeEl = document.querySelector('span.latitude');
      const longitudeEl = document.querySelector('span.longitude');

      return {
        matricula: matriculaEl?.textContent?.trim() || '',
        nomePropriedade: nomeEl?.textContent?.trim() || '',
        municipio: municipioEl?.textContent?.trim() || '',
        estado: estadoEl?.textContent?.trim() || '',
        area: parseFloat(areaEl?.textContent?.replace(/[^\d,]/g, '').replace(',', '.') || '0'),
        nomeProdutor: produtorEl?.textContent?.trim() || '',
        cpfCnpj: cpfCnpjEl?.textContent?.trim() || '',
        latitude: parseFloat(latitudeEl?.textContent?.trim() || '0'),
        longitude: parseFloat(longitudeEl?.textContent?.trim() || '0'),
      };
    });

    await page.close();

    if (!propriedade.matricula) {
      return null;
    }

    return {
      ...propriedade,
      fonte: 'INCRA',
    };
  } catch (error) {
    console.error('[INCRA Web Scraping] Erro ao buscar propriedade:', error);
    return null;
  }
}

/**
 * Sincronizar propriedades do INCRA com banco de dados
 */
export async function sincronizarPropriedadesINCRA(
  propriedades: PropriedadeINCRA[]
): Promise<number> {
  try {
    console.log(`[INCRA Web Scraping] Sincronizando ${propriedades.length} propriedades com banco de dados`);
    // Implementação será feita no router tRPC
    return propriedades.length;
  } catch (error) {
    console.error('[INCRA Web Scraping] Erro ao sincronizar propriedades:', error);
    return 0;
  }
}

// Fechar browser ao desligar a aplicação
process.on('exit', async () => {
  await fecharBrowser();
});

import axios from 'axios';

/**
 * Integração com gov.br para consulta de dados reais
 * Suporta: Receita Federal (ITR, Imposto de Renda), INCRA (Propriedades), Prefeitura (VTN)
 */

export interface CredenciaisGovBR {
  cpfCnpj: string;
  senha: string;
  tipo: 'produtor' | 'gestor' | 'prefeitura';
  certificadoDigital?: string;
}

export interface DadosReceitaFederal {
  cpfCnpj: string;
  nome: string;
  itr: {
    ano: number;
    vtn: number;
    area: number;
    aliquota: number;
    valor: number;
  }[];
  impostoRenda: {
    ano: number;
    rendaBruta: number;
    deducoes: number;
    impostoDevido: number;
  }[];
}

export interface DadosINCRA {
  matricula: string;
  nomePropriedade: string;
  municipio: string;
  estado: string;
  area: number;
  areaCultivada: number;
  areaBenfeitoria: number;
  latitude: number;
  longitude: number;
  benfeitorias: string[];
}

export interface DadosPrefeitura {
  municipio: string;
  vtn: {
    ano: number;
    valor: number;
    dataAtualizacao: Date;
  }[];
  cadastroMunicipal: {
    matricula: string;
    proprietario: string;
    area: number;
    vtn: number;
  }[];
}

/**
 * Autenticar no gov.br e obter token de acesso
 */
export async function autenticarGovBR(credenciais: CredenciaisGovBR): Promise<string> {
  try {
    console.log(`[gov.br] Autenticando usuário: ${credenciais.cpfCnpj}`);

    // Limpar CPF/CNPJ
    const cpfCnpjLimpo = credenciais.cpfCnpj.replace(/\D/g, '');

    // Endpoint de autenticação do gov.br
    const urlAutenticacao = 'https://acesso.gov.br/api/autenticacao';

    const response = await axios.post(urlAutenticacao, {
      cpf_cnpj: cpfCnpjLimpo,
      senha: credenciais.senha,
      tipo_usuario: credenciais.tipo,
    });

    if (!response.data.token) {
      throw new Error('Falha na autenticação: token não recebido');
    }

    console.log(`[gov.br] Autenticação bem-sucedida para: ${cpfCnpjLimpo}`);
    return response.data.token;
  } catch (error) {
    console.error('[gov.br] Erro na autenticação:', error);
    throw new Error(`Falha na autenticação gov.br: ${error}`);
  }
}

/**
 * Consultar dados de ITR e Imposto de Renda na Receita Federal
 */
export async function consultarReceitaFederal(
  token: string,
  cpfCnpj: string
): Promise<DadosReceitaFederal> {
  try {
    const cpfCnpjLimpo = cpfCnpj.replace(/\D/g, '');
    console.log(`[Receita Federal] Consultando dados para: ${cpfCnpjLimpo}`);

    // Endpoint da Receita Federal para ITR
    const urlITR = `https://www8.receita.fazenda.gov.br/api/itr/${cpfCnpjLimpo}`;
    const urlImposto = `https://www8.receita.fazenda.gov.br/api/imposto-renda/${cpfCnpjLimpo}`;

    const [responseITR, responseImposto] = await Promise.all([
      axios.get(urlITR, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      }),
      axios.get(urlImposto, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      }),
    ]);

    const dadosITR = responseITR.data.itr || [];
    const dadosImposto = responseImposto.data.impostoRenda || [];

    console.log(`[Receita Federal] Encontrados ${dadosITR.length} registros de ITR e ${dadosImposto.length} de Imposto de Renda`);

    return {
      cpfCnpj: cpfCnpjLimpo,
      nome: responseITR.data.nome || '',
      itr: dadosITR,
      impostoRenda: dadosImposto,
    };
  } catch (error) {
    console.error('[Receita Federal] Erro ao consultar dados:', error);
    throw new Error(`Falha ao consultar Receita Federal: ${error}`);
  }
}

/**
 * Consultar propriedades rurais no INCRA
 */
export async function consultarINCRA(
  token: string,
  cpfCnpj: string,
  municipio?: string
): Promise<DadosINCRA[]> {
  try {
    const cpfCnpjLimpo = cpfCnpj.replace(/\D/g, '');
    console.log(`[INCRA] Consultando propriedades para: ${cpfCnpjLimpo}`);

    // Endpoint do INCRA para consulta de propriedades
    const urlINCRA = `https://api.incra.gov.br/propriedades/${cpfCnpjLimpo}`;

    const response = await axios.get(urlINCRA, {
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      params: municipio ? { municipio } : {},
    });

    const propriedades = response.data.propriedades || [];
    console.log(`[INCRA] Encontradas ${propriedades.length} propriedades`);

    return propriedades;
  } catch (error) {
    console.error('[INCRA] Erro ao consultar propriedades:', error);
    throw new Error(`Falha ao consultar INCRA: ${error}`);
  }
}

/**
 * Consultar VTN e dados cadastrais na Prefeitura
 */
export async function consultarPrefeitura(
  token: string,
  municipio: string,
  cpfCnpj?: string
): Promise<DadosPrefeitura> {
  try {
    console.log(`[Prefeitura] Consultando dados para: ${municipio}`);

    // Endpoint da Prefeitura para VTN e cadastro
    const urlVTN = `https://api.prefeitura.gov.br/${municipio}/vtn`;
    const urlCadastro = `https://api.prefeitura.gov.br/${municipio}/cadastro-municipal`;

    const [responseVTN, responseCadastro] = await Promise.all([
      axios.get(urlVTN, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      }).catch(() => ({ data: { vtn: [] } })),
      axios.get(urlCadastro, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        params: cpfCnpj ? { cpf_cnpj: cpfCnpj.replace(/\D/g, '') } : {},
      }).catch(() => ({ data: { cadastro: [] } })),
    ]);

    console.log(`[Prefeitura] Encontrados ${responseVTN.data.vtn?.length || 0} registros de VTN`);

    return {
      municipio,
      vtn: responseVTN.data.vtn || [],
      cadastroMunicipal: responseCadastro.data.cadastro || [],
    };
  } catch (error) {
    console.error('[Prefeitura] Erro ao consultar dados:', error);
    throw new Error(`Falha ao consultar Prefeitura: ${error}`);
  }
}

/**
 * Consulta integrada: Receita Federal + INCRA + Prefeitura
 */
export async function consultarDadosCompletos(
  credenciais: CredenciaisGovBR,
  municipio: string = 'Itarumã'
): Promise<{
  receita: DadosReceitaFederal;
  incra: DadosINCRA[];
  prefeitura: DadosPrefeitura;
}> {
  try {
    console.log(`[gov.br] Iniciando consulta integrada para: ${credenciais.cpfCnpj}`);

    // Autenticar
    const token = await autenticarGovBR(credenciais);

    // Consultar todas as fontes em paralelo
    const [receita, incra, prefeitura] = await Promise.all([
      consultarReceitaFederal(token, credenciais.cpfCnpj),
      consultarINCRA(token, credenciais.cpfCnpj, municipio),
      consultarPrefeitura(token, municipio, credenciais.cpfCnpj),
    ]);

    console.log(`[gov.br] Consulta integrada concluída com sucesso`);

    return {
      receita,
      incra,
      prefeitura,
    };
  } catch (error) {
    console.error('[gov.br] Erro na consulta integrada:', error);
    throw error;
  }
}

/**
 * Validar credenciais gov.br
 */
export async function validarCredenciais(credenciais: CredenciaisGovBR): Promise<boolean> {
  try {
    const token = await autenticarGovBR(credenciais);
    return !!token;
  } catch (error) {
    console.error('[gov.br] Credenciais inválidas:', error);
    return false;
  }
}

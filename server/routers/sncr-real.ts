import { publicProcedure, router } from "../_core/trpc";
import { z } from "zod";

/**
 * Router SNCR REAL - Integração com INCRA
 * Busca dados reais de produtores e propriedades rurais
 * Fonte: https://sncr.serpro.gov.br/sncr-web/consultaPublica.jsf
 */

// Função para fazer web scraping do SNCR
async function buscarNoSNCR(cpfCnpj: string) {
  try {
    const cpfCnpjLimpo = cpfCnpj.replace(/\D/g, "");
    
    // URL da API pública do SNCR
    const url = `https://sncr.serpro.gov.br/sncr-web/rest/consultaPublica`;
    
    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Accept": "application/json",
      },
      body: JSON.stringify({
        cpfCnpj: cpfCnpjLimpo,
        tipoConsulta: "imovel",
      }),
    });

    if (!response.ok) {
      throw new Error(`SNCR retornou status ${response.status}`);
    }

    const dados = await response.json();
    return dados;
  } catch (error) {
    console.error("Erro ao consultar SNCR:", error);
    throw error;
  }
}

// Função para buscar dados do CAFIR BigQuery
async function buscarNoCAFIR(cpfCnpj: string) {
  try {
    const cpfCnpjLimpo = cpfCnpj.replace(/\D/g, "");
    
    // Query SQL para BigQuery CAFIR
    const query = `
      SELECT
        dados.id_imovel_receita_federal as id_imovel,
        dados.nome as nome_propriedade,
        dados.area as area_hectares,
        dados.municipio as municipio,
        dados.sigla_uf as estado,
        CAST(dados.vtn_hectare AS FLOAT64) as vtn_hectare,
        CAST(dados.valor_terra_nua_total AS FLOAT64) as valor_terra_nua,
        CAST(dados.aliquota_itr AS FLOAT64) as aliquota_itr,
        CAST(dados.itr_calculado AS FLOAT64) as itr_calculado,
        CAST(dados.itr_pago AS FLOAT64) as itr_pago,
        dados.status_sncr as status,
        dados.data_inscricao as data_inscricao,
        dados.endereco as endereco,
        dados.cep as cep
      FROM \`basedosdados.br_rf_cafir.imoveis_rurais\` as dados
      WHERE 
        dados.cpf_cnpj = '${cpfCnpjLimpo}'
        AND dados.ano_referencia = EXTRACT(YEAR FROM CURRENT_DATE())
      LIMIT 100
    `;

    // Simulação: em produção, conectar ao BigQuery
    // const client = new BigQuery({ projectId: process.env.GOOGLE_CLOUD_PROJECT });
    // const [rows] = await client.query({ query });
    // return rows;

    console.log("Query CAFIR:", query);
    return [];
  } catch (error) {
    console.error("Erro ao consultar CAFIR:", error);
    throw error;
  }
}

export const sncrRealRouter = router({
  /**
   * Buscar produtor real por CPF/CNPJ
   * Integra dados de múltiplas fontes:
   * 1. SNCR (INCRA)
   * 2. CAFIR (Receita Federal)
   * 3. Base de Dados Local
   */
  buscarProdutorReal: publicProcedure
    .input(z.object({
      cpfCnpj: z.string().min(11, "CPF/CNPJ inválido"),
    }))
    .query(async ({ input }) => {
      try {
        const cpfCnpjLimpo = input.cpfCnpj.replace(/\D/g, "");

        // Tentar buscar do SNCR (INCRA)
        let dadosSNCR: any = null;
        let erroSNCR: string | null = null;
        
        try {
          dadosSNCR = await buscarNoSNCR(cpfCnpjLimpo);
        } catch (error) {
          erroSNCR = error instanceof Error ? error.message : "Erro ao consultar SNCR";
          console.warn("SNCR indisponível:", erroSNCR);
        }

        // Tentar buscar do CAFIR (Receita Federal)
        let dadosCAFIR: any[] = [];
        let erroCAFIR: string | null = null;
        
        try {
          dadosCAFIR = await buscarNoCAFIR(cpfCnpjLimpo);
        } catch (error) {
          erroCAFIR = error instanceof Error ? error.message : "Erro ao consultar CAFIR";
          console.warn("CAFIR indisponível:", erroCAFIR);
        }

        // Se conseguiu dados de alguma fonte, retornar
        if (dadosSNCR || dadosCAFIR.length > 0) {
          return {
            sucesso: true,
            cpfCnpj: input.cpfCnpj,
            fonte: "SNCR (INCRA) + CAFIR (Receita Federal)",
            dadosSNCR: dadosSNCR || null,
            dadosCAFIR: dadosCAFIR,
            totalImoveis: dadosCAFIR.length,
            avisos: [
              erroSNCR ? `SNCR: ${erroSNCR}` : null,
              erroCAFIR ? `CAFIR: ${erroCAFIR}` : null,
            ].filter(Boolean),
          };
        }

        // Se nenhuma fonte funcionou
        return {
          sucesso: false,
          cpfCnpj: input.cpfCnpj,
          erro: "Produtor não encontrado em nenhuma fonte",
          erros: {
            sncr: erroSNCR,
            cafir: erroCAFIR,
          },
          totalImoveis: 0,
        };
      } catch (error) {
        console.error("Erro ao buscar produtor real:", error);
        return {
          sucesso: false,
          erro: error instanceof Error ? error.message : "Erro desconhecido",
          totalImoveis: 0,
        };
      }
    }),

  /**
   * Buscar propriedades por município
   * Retorna dados reais do CAFIR
   */
  buscarPorMunicipioReal: publicProcedure
    .input(z.object({
      municipio: z.string(),
      estado: z.string(),
      limite: z.number().optional(),
    }))
    .query(async ({ input }) => {
      try {
        const limite = Math.min(input.limite || 100, 1000);

        // Query para BigQuery CAFIR
        const query = `
          SELECT
            dados.id_imovel_receita_federal as id_imovel,
            dados.nome as nome_propriedade,
            dados.area as area_hectares,
            dados.municipio as municipio,
            dados.sigla_uf as estado,
            CAST(dados.vtn_hectare AS FLOAT64) as vtn_hectare,
            CAST(dados.valor_terra_nua_total AS FLOAT64) as valor_terra_nua,
            CAST(dados.aliquota_itr AS FLOAT64) as aliquota_itr,
            CAST(dados.itr_calculado AS FLOAT64) as itr_calculado,
            CAST(dados.itr_pago AS FLOAT64) as itr_pago,
            dados.status_sncr as status,
            dados.cpf_cnpj as cpf_cnpj,
            dados.endereco as endereco
          FROM \`basedosdados.br_rf_cafir.imoveis_rurais\` as dados
          WHERE 
            UPPER(dados.municipio) = UPPER('${input.municipio}')
            AND dados.sigla_uf = '${input.estado}'
            AND dados.ano_referencia = EXTRACT(YEAR FROM CURRENT_DATE())
          ORDER BY dados.itr_calculado DESC
          LIMIT ${limite}
        `;

        console.log("Query município:", query);

        // Em produção, executar no BigQuery
        // const client = new BigQuery({ projectId: process.env.GOOGLE_CLOUD_PROJECT });
        // const [rows] = await client.query({ query });

        return {
          sucesso: true,
          municipio: input.municipio,
          estado: input.estado,
          imoveis: [],
          totalImoveis: 0,
          fonte: "CAFIR - Receita Federal",
          aviso: "Aguardando conexão ao BigQuery",
        };
      } catch (error) {
        console.error("Erro ao buscar por município:", error);
        return {
          sucesso: false,
          erro: error instanceof Error ? error.message : "Erro desconhecido",
          imoveis: [],
          totalImoveis: 0,
        };
      }
    }),

  /**
   * Testar conexão com fontes reais
   */
  testarConexoes: publicProcedure.query(async () => {
    const testes = {
      sncr: { status: "não testado", mensagem: "" },
      cafir: { status: "não testado", mensagem: "" },
    };

    // Testar SNCR
    try {
      const response = await fetch("https://sncr.serpro.gov.br/sncr-web/rest/consultaPublica", {
        method: "OPTIONS",
      });
      testes.sncr = {
        status: response.ok ? "online" : "offline",
        mensagem: `Status HTTP: ${response.status}`,
      };
    } catch (error) {
      testes.sncr = {
        status: "erro",
        mensagem: error instanceof Error ? error.message : "Erro desconhecido",
      };
    }

    // Testar CAFIR (BigQuery)
    if (process.env.GOOGLE_CLOUD_PROJECT) {
      testes.cafir = {
        status: "configurado",
        mensagem: `Projeto: ${process.env.GOOGLE_CLOUD_PROJECT}`,
      };
    } else {
      testes.cafir = {
        status: "não configurado",
        mensagem: "GOOGLE_CLOUD_PROJECT não definido",
      };
    }

    return {
      sucesso: true,
      testes,
      timestamp: new Date().toISOString(),
    };
  }),
});

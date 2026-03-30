import { eq, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, users, produtores, propriedadesRurais, registrosItr, benfeitoriasDeclaradas, impostoRendaRural, imagensSatelite, alertasInconsistencia } from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// Produtores
export async function searchProdutores(searchTerm: string) {
  const db = await getDb();
  if (!db) return [];
  
  const term = `%${searchTerm}%`;
  return await db.select().from(produtores)
    .where((col) => sql`${col.cpfCnpj} LIKE ${term} OR ${col.nome} LIKE ${term}`)
    .limit(50);
}

export async function getProdutorById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db.select().from(produtores).where(eq(produtores.id, id)).limit(1);
  return result[0];
}

// Propriedades Rurais
export async function getPropriedadesByProdutor(produtorId: number) {
  const db = await getDb();
  if (!db) return [];
  
  return await db.select().from(propriedadesRurais)
    .where(eq(propriedadesRurais.produtorId, produtorId));
}

export async function getPropriedadeById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db.select().from(propriedadesRurais).where(eq(propriedadesRurais.id, id)).limit(1);
  return result[0];
}

// Registros ITR
export async function getHistoricoItr(propriedadeId: number) {
  const db = await getDb();
  if (!db) return [];
  
  return await db.select().from(registrosItr)
    .where(eq(registrosItr.propriedadeId, propriedadeId))
    .orderBy((col) => sql`${col.ano} DESC`);
}

// Benfeitorias
export async function getBenfeitoriasDeclaradas(propriedadeId: number, ano?: number) {
  const db = await getDb();
  if (!db) return [];
  
  return await db.select().from(benfeitoriasDeclaradas)
    .where(eq(benfeitoriasDeclaradas.propriedadeId, propriedadeId));
}

// Imposto de Renda
export async function getHistoricoImpostoRenda(produtorId: number) {
  const db = await getDb();
  if (!db) return [];
  
  return await db.select().from(impostoRendaRural)
    .where(eq(impostoRendaRural.produtorId, produtorId))
    .orderBy((col) => sql`${col.ano} DESC`);
}

// Imagens de Satélite
export async function getImagensSatelite(propriedadeId: number) {
  const db = await getDb();
  if (!db) return [];
  
  return await db.select().from(imagensSatelite)
    .where(eq(imagensSatelite.propriedadeId, propriedadeId))
    .orderBy((col) => sql`${col.dataCaptura} DESC`);
}

// Alertas
export async function getAlertasPropriedade(propriedadeId: number, status?: string) {
  const db = await getDb();
  if (!db) return [];
  
  return await db.select().from(alertasInconsistencia)
    .where(eq(alertasInconsistencia.propriedadeId, propriedadeId))
    .orderBy(alertasInconsistencia.dataDeteccao);
}

export async function getAllAlertas(status?: string, severidade?: string) {
  const db = await getDb();
  if (!db) return [];
  
  return await db.select().from(alertasInconsistencia)
    .orderBy(alertasInconsistencia.dataDeteccao);
}

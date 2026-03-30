import { decimal, int, mysqlEnum, mysqlTable, text, timestamp, varchar, date, json } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = mysqlTable("users", {
  /**
   * Surrogate primary key. Auto-incremented numeric value managed by the database.
   * Use this for relations between tables.
   */
  id: int("id").autoincrement().primaryKey(),
  /** Manus OAuth identifier (openId) returned from the OAuth callback. Unique per user. */
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

// Produtores Rurais
export const produtores = mysqlTable("produtores", {
  id: int("id").autoincrement().primaryKey(),
  cpfCnpj: varchar("cpfCnpj", { length: 20 }).notNull().unique(),
  nome: varchar("nome", { length: 255 }).notNull(),
  email: varchar("email", { length: 320 }),
  telefone: varchar("telefone", { length: 20 }),
  tipoProdutor: mysqlEnum("tipoProdutor", ["pessoa_fisica", "pessoa_juridica"]).notNull(),
  dataCadastro: timestamp("dataCadastro").defaultNow().notNull(),
  ativo: int("ativo").default(1).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Produtor = typeof produtores.$inferSelect;
export type InsertProdutor = typeof produtores.$inferInsert;

// Propriedades Rurais
export const propriedadesRurais = mysqlTable("propriedades_rurais", {
  id: int("id").autoincrement().primaryKey(),
  produtorId: int("produtorId").notNull(),
  matricula: varchar("matricula", { length: 50 }).notNull().unique(),
  nome: varchar("nome", { length: 255 }).notNull(),
  areaTotalHectares: decimal("areaTotalHectares", { precision: 12, scale: 2 }).notNull(),
  latitude: decimal("latitude", { precision: 10, scale: 8 }),
  longitude: decimal("longitude", { precision: 11, scale: 8 }),
  municipio: varchar("municipio", { length: 100 }).notNull(),
  estado: varchar("estado", { length: 2 }).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type PropriedadeRural = typeof propriedadesRurais.$inferSelect;
export type InsertPropriedadeRural = typeof propriedadesRurais.$inferInsert;

// Registros ITR
export const registrosItr = mysqlTable("registros_itr", {
  id: int("id").autoincrement().primaryKey(),
  propriedadeId: int("propriedadeId").notNull(),
  ano: int("ano").notNull(),
  vtnHectare: decimal("vtnHectare", { precision: 12, scale: 2 }).notNull(),
  areaTotalDeclarada: decimal("areaTotalDeclarada", { precision: 12, scale: 2 }).notNull(),
  aliquota: decimal("aliquota", { precision: 5, scale: 2 }).notNull(),
  valorItrPago: decimal("valorItrPago", { precision: 14, scale: 2 }).notNull(),
  dataDeclaracao: date("dataDeclaracao"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type RegistroItr = typeof registrosItr.$inferSelect;
export type InsertRegistroItr = typeof registrosItr.$inferInsert;

// Benfeitorias Declaradas
export const benfeitoriasDeclaradas = mysqlTable("benfeitorias_declaradas", {
  id: int("id").autoincrement().primaryKey(),
  propriedadeId: int("propriedadeId").notNull(),
  ano: int("ano").notNull(),
  tipo: varchar("tipo", { length: 100 }).notNull(),
  descricao: text("descricao"),
  valor: decimal("valor", { precision: 14, scale: 2 }).notNull(),
  dataDeclaracao: date("dataDeclaracao"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type BenfeitoriaDeclarada = typeof benfeitoriasDeclaradas.$inferSelect;
export type InsertBenfeitoriaDeclarada = typeof benfeitoriasDeclaradas.$inferInsert;

// Imposto de Renda Rural
export const impostoRendaRural = mysqlTable("imposto_renda_rural", {
  id: int("id").autoincrement().primaryKey(),
  produtorId: int("produtorId").notNull(),
  ano: int("ano").notNull(),
  rendaBruta: decimal("rendaBruta", { precision: 14, scale: 2 }).notNull(),
  benfeitoriasValor: decimal("benfeitoriasValor", { precision: 14, scale: 2 }),
  dataDeclaracao: date("dataDeclaracao"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type ImpostoRendaRural = typeof impostoRendaRural.$inferSelect;
export type InsertImpostoRendaRural = typeof impostoRendaRural.$inferInsert;

// Imagens de Satélite
export const imagensSatelite = mysqlTable("imagens_satelite", {
  id: int("id").autoincrement().primaryKey(),
  propriedadeId: int("propriedadeId").notNull(),
  dataCaptura: date("dataCaptura").notNull(),
  satelite: varchar("satelite", { length: 50 }).notNull(),
  urlS3: varchar("urlS3", { length: 500 }).notNull(),
  ndviMedia: decimal("ndviMedia", { precision: 5, scale: 3 }),
  classificacaoUsoSolo: varchar("classificacaoUsoSolo", { length: 100 }),
  metadadosJson: json("metadadosJson"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type ImagemSatelite = typeof imagensSatelite.$inferSelect;
export type InsertImagemSatelite = typeof imagensSatelite.$inferInsert;

// Alertas de Inconsistência
export const alertasInconsistencia = mysqlTable("alertas_inconsistencia", {
  id: int("id").autoincrement().primaryKey(),
  propriedadeId: int("propriedadeId").notNull(),
  tipoAlerta: varchar("tipoAlerta", { length: 100 }).notNull(),
  descricao: text("descricao").notNull(),
  severidade: mysqlEnum("severidade", ["baixa", "media", "alta", "critica"]).notNull(),
  scoreRisco: decimal("scoreRisco", { precision: 5, scale: 2 }),
  dataDeteccao: timestamp("dataDeteccao").defaultNow().notNull(),
  status: mysqlEnum("status", ["novo", "em_analise", "resolvido", "falso_positivo"]).default("novo").notNull(),
  resolvidoEm: timestamp("resolvidoEm"),
  notas: text("notas"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type AlertaInconsistencia = typeof alertasInconsistencia.$inferSelect;
export type InsertAlertaInconsistencia = typeof alertasInconsistencia.$inferInsert;
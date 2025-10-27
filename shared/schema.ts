import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, real, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Inventory Items
export const inventoryItems = pgTable("inventory_items", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull().unique(),
  quantity: real("quantity").notNull().default(0),
  unit: text("unit").notNull(),
  shelfLifeDays: integer("shelf_life_days").notNull(),
  acquired: timestamp("acquired").notNull().defaultNow(),
});

export const insertInventoryItemSchema = createInsertSchema(inventoryItems).omit({
  id: true,
}).extend({
  acquired: z.coerce.date(),
});

export type InventoryItem = typeof inventoryItems.$inferSelect;
export type InsertInventoryItem = z.infer<typeof insertInventoryItemSchema>;

// Recipes
export const recipes = pgTable("recipes", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull().unique(),
  ingredients: text("ingredients").notNull(),
  cost: real("cost").notNull(),
  price: real("price").notNull(),
});

export const insertRecipeSchema = createInsertSchema(recipes).omit({
  id: true,
});

export type Recipe = typeof recipes.$inferSelect;
export type InsertRecipe = z.infer<typeof insertRecipeSchema>;

// GraceChain Entries
export const graceChainEntries = pgTable("grace_chain_entries", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  type: text("type").notNull(),
  data: text("data").notNull(),
  ethicalScore: real("ethical_score").notNull(),
  scripture: text("scripture").notNull(),
  timestamp: timestamp("timestamp").notNull().defaultNow(),
});

export const insertGraceChainEntrySchema = createInsertSchema(graceChainEntries).omit({
  id: true,
  timestamp: true,
});

export type GraceChainEntry = typeof graceChainEntries.$inferSelect;
export type InsertGraceChainEntry = z.infer<typeof insertGraceChainEntrySchema>;

// TypeScript interfaces for runtime data
export interface CubitTekScales {
  prepScaleG: number;
  barMatOz: number;
  shelfMatLb: number;
}

export interface DashboardMetrics {
  salesToday: number;
  roi: number;
  electancy: number;
  orderCount: number;
  newsStatus: string;
}

export interface AISpecial {
  id: string;
  name: string;
  price: number;
  uses: Record<string, number>;
  margin: number;
  daysLeft: number;
  ethicalScore: number;
  scripture: string;
}

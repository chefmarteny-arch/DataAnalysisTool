import {
  type InventoryItem,
  type InsertInventoryItem,
  type Recipe,
  type InsertRecipe,
  type GraceChainEntry,
  type InsertGraceChainEntry,
  type CubitTekScales,
  type DashboardMetrics,
  type AISpecial,
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Inventory
  getAllInventory(): Promise<InventoryItem[]>;
  getInventoryItem(id: string): Promise<InventoryItem | undefined>;
  createInventoryItem(item: InsertInventoryItem): Promise<InventoryItem>;
  updateInventoryItem(id: string, updates: Partial<InsertInventoryItem>): Promise<InventoryItem | undefined>;
  deleteInventoryItem(id: string): Promise<boolean>;

  // Recipes
  getAllRecipes(): Promise<Recipe[]>;
  getRecipe(id: string): Promise<Recipe | undefined>;
  createRecipe(recipe: InsertRecipe): Promise<Recipe>;
  updateRecipe(id: string, updates: Partial<InsertRecipe>): Promise<Recipe | undefined>;
  deleteRecipe(id: string): Promise<boolean>;

  // GraceChain
  getAllGraceChainEntries(): Promise<GraceChainEntry[]>;
  createGraceChainEntry(entry: InsertGraceChainEntry): Promise<GraceChainEntry>;

  // Runtime Data
  getCubitTekScales(): CubitTekScales;
  getDashboardMetrics(): DashboardMetrics;
}

export class MemStorage implements IStorage {
  private inventory: Map<string, InventoryItem>;
  private recipes: Map<string, Recipe>;
  private graceChain: Map<string, GraceChainEntry>;
  private cubitTekScales: CubitTekScales;
  private baseMetrics: DashboardMetrics;

  constructor() {
    this.inventory = new Map();
    this.recipes = new Map();
    this.graceChain = new Map();
    
    this.cubitTekScales = {
      prepScaleG: 0,
      barMatOz: 0,
      shelfMatLb: 0,
    };

    this.baseMetrics = {
      salesToday: 1842,
      roi: 28.4,
      electancy: 97,
      orderCount: 486,
      newsStatus: "Trends Up",
    };

    this.initializeData();
    this.startScalePolling();
  }

  private initializeData() {
    const now = new Date();
    
    const apples: InventoryItem = {
      id: randomUUID(),
      name: "Apples",
      quantity: 48,
      unit: "each",
      shelfLifeDays: 7,
      acquired: new Date(now.getTime() - 4 * 24 * 60 * 60 * 1000),
    };

    const porkChops: InventoryItem = {
      id: randomUUID(),
      name: "Pork Chops",
      quantity: 32,
      unit: "lb",
      shelfLifeDays: 5,
      acquired: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000),
    };

    const salmon: InventoryItem = {
      id: randomUUID(),
      name: "Salmon",
      quantity: 25,
      unit: "lb",
      shelfLifeDays: 3,
      acquired: new Date(now.getTime() - 1 * 24 * 60 * 60 * 1000),
    };

    const lettuce: InventoryItem = {
      id: randomUUID(),
      name: "Lettuce",
      quantity: 15,
      unit: "heads",
      shelfLifeDays: 5,
      acquired: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000),
    };

    this.inventory.set(apples.id, apples);
    this.inventory.set(porkChops.id, porkChops);
    this.inventory.set(salmon.id, salmon);
    this.inventory.set(lettuce.id, lettuce);

    const recipe1: Recipe = {
      id: randomUUID(),
      name: "Apple Chutney Porkchop",
      ingredients: JSON.stringify({ "Apples": 6, "Pork Chops": 1.5 }),
      cost: 6.50,
      price: 14.99,
    };

    const recipe2: Recipe = {
      id: randomUUID(),
      name: "Salmon Caesar Wrap",
      ingredients: JSON.stringify({ "Salmon": 0.5, "Lettuce": 1 }),
      cost: 5.80,
      price: 12.99,
    };

    this.recipes.set(recipe1.id, recipe1);
    this.recipes.set(recipe2.id, recipe2);
  }

  private startScalePolling() {
    setInterval(() => {
      this.cubitTekScales = {
        prepScaleG: Math.random() * 2000 + 1,
        barMatOz: Math.random() * 16 + 0.1,
        shelfMatLb: Math.random() * 50 + 1,
      };
    }, 3000);
  }

  // Inventory Methods
  async getAllInventory(): Promise<InventoryItem[]> {
    return Array.from(this.inventory.values());
  }

  async getInventoryItem(id: string): Promise<InventoryItem | undefined> {
    return this.inventory.get(id);
  }

  async createInventoryItem(item: InsertInventoryItem): Promise<InventoryItem> {
    const id = randomUUID();
    const newItem: InventoryItem = { ...item, id };
    this.inventory.set(id, newItem);
    return newItem;
  }

  async updateInventoryItem(id: string, updates: Partial<InsertInventoryItem>): Promise<InventoryItem | undefined> {
    const item = this.inventory.get(id);
    if (!item) return undefined;
    
    const updated = { ...item, ...updates };
    this.inventory.set(id, updated);
    return updated;
  }

  async deleteInventoryItem(id: string): Promise<boolean> {
    return this.inventory.delete(id);
  }

  // Recipe Methods
  async getAllRecipes(): Promise<Recipe[]> {
    return Array.from(this.recipes.values());
  }

  async getRecipe(id: string): Promise<Recipe | undefined> {
    return this.recipes.get(id);
  }

  async createRecipe(recipe: InsertRecipe): Promise<Recipe> {
    const id = randomUUID();
    const newRecipe: Recipe = { ...recipe, id };
    this.recipes.set(id, newRecipe);
    return newRecipe;
  }

  async updateRecipe(id: string, updates: Partial<InsertRecipe>): Promise<Recipe | undefined> {
    const recipe = this.recipes.get(id);
    if (!recipe) return undefined;
    
    const updated = { ...recipe, ...updates };
    this.recipes.set(id, updated);
    return updated;
  }

  async deleteRecipe(id: string): Promise<boolean> {
    return this.recipes.delete(id);
  }

  // GraceChain Methods
  async getAllGraceChainEntries(): Promise<GraceChainEntry[]> {
    return Array.from(this.graceChain.values());
  }

  async createGraceChainEntry(entry: InsertGraceChainEntry): Promise<GraceChainEntry> {
    const id = randomUUID();
    const newEntry: GraceChainEntry = {
      ...entry,
      id,
      timestamp: new Date(),
    };
    this.graceChain.set(id, newEntry);
    return newEntry;
  }

  // Runtime Data
  getCubitTekScales(): CubitTekScales {
    return { ...this.cubitTekScales };
  }

  getDashboardMetrics(): DashboardMetrics {
    const variableSales = Math.floor(Math.random() * 1000) + 1200;
    const roi = ((variableSales - variableSales * 0.68) / (variableSales * 0.68)) * 100;
    
    return {
      ...this.baseMetrics,
      salesToday: variableSales,
      roi,
    };
  }
}

export const storage = new MemStorage();

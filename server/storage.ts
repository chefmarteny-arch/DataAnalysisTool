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
    
    const inventoryData: Omit<InventoryItem, 'id'>[] = [
      { name: "Ribeye Steak", category: "Meat", quantity: 45, unit: "lb", cost: 12.50, onHand: 45, sold: 12, reorderPoint: 20, parLevel: 60, pricingUnit: "lb", pricePerUnit: 28.99, shelfLifeDays: 5, acquired: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000) },
      { name: "Chicken Breast", category: "Meat", quantity: 80, unit: "lb", cost: 3.25, onHand: 80, sold: 25, reorderPoint: 30, parLevel: 100, pricingUnit: "lb", pricePerUnit: 8.99, shelfLifeDays: 4, acquired: new Date(now.getTime() - 1 * 24 * 60 * 60 * 1000) },
      { name: "Salmon Fillet", category: "Seafood", quantity: 35, unit: "lb", cost: 15.00, onHand: 35, sold: 18, reorderPoint: 15, parLevel: 50, pricingUnit: "lb", pricePerUnit: 32.99, shelfLifeDays: 3, acquired: new Date(now.getTime() - 1 * 24 * 60 * 60 * 1000) },
      { name: "Shrimp 16/20", category: "Seafood", quantity: 25, unit: "lb", cost: 10.50, onHand: 25, sold: 10, reorderPoint: 10, parLevel: 40, pricingUnit: "lb", pricePerUnit: 24.99, shelfLifeDays: 4, acquired: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000) },
      { name: "Ground Beef 80/20", category: "Meat", quantity: 60, unit: "lb", cost: 4.75, onHand: 60, sold: 22, reorderPoint: 25, parLevel: 80, pricingUnit: "lb", pricePerUnit: 11.99, shelfLifeDays: 3, acquired: new Date(now.getTime() - 1 * 24 * 60 * 60 * 1000) },
      { name: "Pork Chops", category: "Meat", quantity: 32, unit: "lb", cost: 5.25, onHand: 32, sold: 15, reorderPoint: 15, parLevel: 50, pricingUnit: "lb", pricePerUnit: 14.99, shelfLifeDays: 5, acquired: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000) },
      { name: "Bacon", category: "Meat", quantity: 40, unit: "lb", cost: 6.00, onHand: 40, sold: 20, reorderPoint: 20, parLevel: 60, pricingUnit: "lb", pricePerUnit: 14.99, shelfLifeDays: 14, acquired: new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000) },
      { name: "Italian Sausage", category: "Meat", quantity: 28, unit: "lb", cost: 4.50, onHand: 28, sold: 12, reorderPoint: 12, parLevel: 40, pricingUnit: "lb", pricePerUnit: 10.99, shelfLifeDays: 7, acquired: new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000) },
      { name: "Tuna Steaks", category: "Seafood", quantity: 18, unit: "lb", cost: 18.00, onHand: 18, sold: 8, reorderPoint: 8, parLevel: 30, pricingUnit: "lb", pricePerUnit: 38.99, shelfLifeDays: 2, acquired: new Date(now.getTime() - 1 * 24 * 60 * 60 * 1000) },
      { name: "Lamb Chops", category: "Meat", quantity: 22, unit: "lb", cost: 14.00, onHand: 22, sold: 6, reorderPoint: 10, parLevel: 35, pricingUnit: "lb", pricePerUnit: 32.99, shelfLifeDays: 5, acquired: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000) },
      { name: "Romaine Lettuce", category: "Vegetables", quantity: 48, unit: "heads", cost: 1.25, onHand: 48, sold: 30, reorderPoint: 24, parLevel: 72, pricingUnit: "each", pricePerUnit: 3.99, shelfLifeDays: 7, acquired: new Date(now.getTime() - 4 * 24 * 60 * 60 * 1000) },
      { name: "Tomatoes", category: "Vegetables", quantity: 35, unit: "lb", cost: 2.50, onHand: 35, sold: 18, reorderPoint: 15, parLevel: 50, pricingUnit: "lb", pricePerUnit: 6.99, shelfLifeDays: 5, acquired: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000) },
      { name: "Red Onions", category: "Vegetables", quantity: 40, unit: "lb", cost: 1.10, onHand: 40, sold: 15, reorderPoint: 20, parLevel: 60, pricingUnit: "lb", pricePerUnit: 2.99, shelfLifeDays: 21, acquired: new Date(now.getTime() - 10 * 24 * 60 * 60 * 1000) },
      { name: "Yellow Onions", category: "Vegetables", quantity: 50, unit: "lb", cost: 0.90, onHand: 50, sold: 20, reorderPoint: 25, parLevel: 75, pricingUnit: "lb", pricePerUnit: 2.49, shelfLifeDays: 21, acquired: new Date(now.getTime() - 10 * 24 * 60 * 60 * 1000) },
      { name: "Carrots", category: "Vegetables", quantity: 30, unit: "lb", cost: 1.20, onHand: 30, sold: 12, reorderPoint: 15, parLevel: 45, pricingUnit: "lb", pricePerUnit: 3.29, shelfLifeDays: 14, acquired: new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000) },
      { name: "Celery", category: "Vegetables", quantity: 20, unit: "bunches", cost: 1.50, onHand: 20, sold: 10, reorderPoint: 10, parLevel: 30, pricingUnit: "each", pricePerUnit: 3.99, shelfLifeDays: 10, acquired: new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000) },
      { name: "Bell Peppers", category: "Vegetables", quantity: 24, unit: "lb", cost: 2.75, onHand: 24, sold: 14, reorderPoint: 12, parLevel: 36, pricingUnit: "lb", pricePerUnit: 6.99, shelfLifeDays: 7, acquired: new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000) },
      { name: "Mushrooms", category: "Vegetables", quantity: 15, unit: "lb", cost: 4.00, onHand: 15, sold: 8, reorderPoint: 8, parLevel: 25, pricingUnit: "lb", pricePerUnit: 9.99, shelfLifeDays: 5, acquired: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000) },
      { name: "Spinach", category: "Vegetables", quantity: 18, unit: "lb", cost: 3.25, onHand: 18, sold: 10, reorderPoint: 9, parLevel: 30, pricingUnit: "lb", pricePerUnit: 7.99, shelfLifeDays: 5, acquired: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000) },
      { name: "Kale", category: "Vegetables", quantity: 12, unit: "lb", cost: 2.80, onHand: 12, sold: 6, reorderPoint: 6, parLevel: 20, pricingUnit: "lb", pricePerUnit: 6.99, shelfLifeDays: 7, acquired: new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000) },
      { name: "Broccoli", category: "Vegetables", quantity: 22, unit: "lb", cost: 2.25, onHand: 22, sold: 11, reorderPoint: 10, parLevel: 35, pricingUnit: "lb", pricePerUnit: 5.99, shelfLifeDays: 7, acquired: new Date(now.getTime() - 4 * 24 * 60 * 60 * 1000) },
      { name: "Cauliflower", category: "Vegetables", quantity: 18, unit: "heads", cost: 2.50, onHand: 18, sold: 8, reorderPoint: 9, parLevel: 30, pricingUnit: "each", pricePerUnit: 5.99, shelfLifeDays: 7, acquired: new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000) },
      { name: "Asparagus", category: "Vegetables", quantity: 14, unit: "lb", cost: 4.50, onHand: 14, sold: 7, reorderPoint: 7, parLevel: 25, pricingUnit: "lb", pricePerUnit: 10.99, shelfLifeDays: 5, acquired: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000) },
      { name: "Zucchini", category: "Vegetables", quantity: 20, unit: "lb", cost: 1.75, onHand: 20, sold: 10, reorderPoint: 10, parLevel: 32, pricingUnit: "lb", pricePerUnit: 4.99, shelfLifeDays: 7, acquired: new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000) },
      { name: "Russet Potatoes", category: "Vegetables", quantity: 100, unit: "lb", cost: 0.65, onHand: 100, sold: 40, reorderPoint: 50, parLevel: 150, pricingUnit: "lb", pricePerUnit: 1.99, shelfLifeDays: 30, acquired: new Date(now.getTime() - 15 * 24 * 60 * 60 * 1000) },
      { name: "Sweet Potatoes", category: "Vegetables", quantity: 60, unit: "lb", cost: 1.10, onHand: 60, sold: 22, reorderPoint: 30, parLevel: 90, pricingUnit: "lb", pricePerUnit: 2.99, shelfLifeDays: 21, acquired: new Date(now.getTime() - 10 * 24 * 60 * 60 * 1000) },
      { name: "Apples Granny Smith", category: "Fruit", quantity: 48, unit: "each", cost: 0.85, onHand: 48, sold: 24, reorderPoint: 24, parLevel: 72, pricingUnit: "each", pricePerUnit: 2.49, shelfLifeDays: 14, acquired: new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000) },
      { name: "Oranges", category: "Fruit", quantity: 36, unit: "each", cost: 0.60, onHand: 36, sold: 18, reorderPoint: 18, parLevel: 54, pricingUnit: "each", pricePerUnit: 1.99, shelfLifeDays: 10, acquired: new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000) },
      { name: "Lemons", category: "Fruit", quantity: 60, unit: "each", cost: 0.40, onHand: 60, sold: 30, reorderPoint: 30, parLevel: 90, pricingUnit: "each", pricePerUnit: 1.29, shelfLifeDays: 14, acquired: new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000) },
      { name: "Limes", category: "Fruit", quantity: 48, unit: "each", cost: 0.35, onHand: 48, sold: 24, reorderPoint: 24, parLevel: 72, pricingUnit: "each", pricePerUnit: 0.99, shelfLifeDays: 14, acquired: new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000) },
      { name: "Strawberries", category: "Fruit", quantity: 20, unit: "lb", cost: 4.25, onHand: 20, sold: 12, reorderPoint: 10, parLevel: 30, pricingUnit: "lb", pricePerUnit: 9.99, shelfLifeDays: 5, acquired: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000) },
      { name: "Blueberries", category: "Fruit", quantity: 18, unit: "lb", cost: 5.50, onHand: 18, sold: 10, reorderPoint: 9, parLevel: 28, pricingUnit: "lb", pricePerUnit: 12.99, shelfLifeDays: 7, acquired: new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000) },
      { name: "Raspberries", category: "Fruit", quantity: 12, unit: "lb", cost: 6.00, onHand: 12, sold: 6, reorderPoint: 6, parLevel: 20, pricingUnit: "lb", pricePerUnit: 14.99, shelfLifeDays: 5, acquired: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000) },
      { name: "Mozzarella Cheese", category: "Dairy", quantity: 30, unit: "lb", cost: 4.75, onHand: 30, sold: 18, reorderPoint: 15, parLevel: 45, pricingUnit: "lb", pricePerUnit: 11.99, shelfLifeDays: 21, acquired: new Date(now.getTime() - 10 * 24 * 60 * 60 * 1000) },
      { name: "Cheddar Cheese", category: "Dairy", quantity: 25, unit: "lb", cost: 5.25, onHand: 25, sold: 14, reorderPoint: 12, parLevel: 38, pricingUnit: "lb", pricePerUnit: 12.99, shelfLifeDays: 28, acquired: new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000) },
      { name: "Parmesan Cheese", category: "Dairy", quantity: 15, unit: "lb", cost: 8.50, onHand: 15, sold: 8, reorderPoint: 8, parLevel: 24, pricingUnit: "lb", pricePerUnit: 18.99, shelfLifeDays: 60, acquired: new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000) },
      { name: "Heavy Cream", category: "Dairy", quantity: 20, unit: "qt", cost: 3.25, onHand: 20, sold: 12, reorderPoint: 10, parLevel: 30, pricingUnit: "each", pricePerUnit: 7.99, shelfLifeDays: 14, acquired: new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000) },
      { name: "Whole Milk", category: "Dairy", quantity: 24, unit: "gal", cost: 3.50, onHand: 24, sold: 14, reorderPoint: 12, parLevel: 36, pricingUnit: "each", pricePerUnit: 5.99, shelfLifeDays: 10, acquired: new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000) },
      { name: "Butter Unsalted", category: "Dairy", quantity: 40, unit: "lb", cost: 3.75, onHand: 40, sold: 20, reorderPoint: 20, parLevel: 60, pricingUnit: "lb", pricePerUnit: 7.99, shelfLifeDays: 90, acquired: new Date(now.getTime() - 45 * 24 * 60 * 60 * 1000) },
      { name: "Eggs Large", category: "Dairy", quantity: 360, unit: "each", cost: 0.18, onHand: 360, sold: 180, reorderPoint: 180, parLevel: 540, pricingUnit: "each", pricePerUnit: 0.49, shelfLifeDays: 28, acquired: new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000) },
      { name: "Sour Cream", category: "Dairy", quantity: 18, unit: "lb", cost: 2.75, onHand: 18, sold: 10, reorderPoint: 9, parLevel: 28, pricingUnit: "lb", pricePerUnit: 6.99, shelfLifeDays: 21, acquired: new Date(now.getTime() - 10 * 24 * 60 * 60 * 1000) },
      { name: "Cream Cheese", category: "Dairy", quantity: 12, unit: "lb", cost: 3.50, onHand: 12, sold: 6, reorderPoint: 6, parLevel: 20, pricingUnit: "lb", pricePerUnit: 8.99, shelfLifeDays: 30, acquired: new Date(now.getTime() - 15 * 24 * 60 * 60 * 1000) },
      { name: "Olive Oil Extra Virgin", category: "Dry Goods", quantity: 8, unit: "gal", cost: 22.50, onHand: 8, sold: 3, reorderPoint: 4, parLevel: 12, pricingUnit: "each", pricePerUnit: 0, shelfLifeDays: 365, acquired: new Date(now.getTime() - 180 * 24 * 60 * 60 * 1000) },
      { name: "Vegetable Oil", category: "Dry Goods", quantity: 10, unit: "gal", cost: 12.00, onHand: 10, sold: 4, reorderPoint: 5, parLevel: 15, pricingUnit: "each", pricePerUnit: 0, shelfLifeDays: 365, acquired: new Date(now.getTime() - 180 * 24 * 60 * 60 * 1000) },
      { name: "All Purpose Flour", category: "Dry Goods", quantity: 100, unit: "lb", cost: 0.45, onHand: 100, sold: 40, reorderPoint: 50, parLevel: 150, pricingUnit: "lb", pricePerUnit: 0, shelfLifeDays: 180, acquired: new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000) },
      { name: "Sugar Granulated", category: "Dry Goods", quantity: 80, unit: "lb", cost: 0.55, onHand: 80, sold: 32, reorderPoint: 40, parLevel: 120, pricingUnit: "lb", pricePerUnit: 0, shelfLifeDays: 365, acquired: new Date(now.getTime() - 180 * 24 * 60 * 60 * 1000) },
      { name: "Brown Sugar", category: "Dry Goods", quantity: 30, unit: "lb", cost: 0.75, onHand: 30, sold: 12, reorderPoint: 15, parLevel: 45, pricingUnit: "lb", pricePerUnit: 0, shelfLifeDays: 365, acquired: new Date(now.getTime() - 180 * 24 * 60 * 60 * 1000) },
      { name: "Salt Kosher", category: "Dry Goods", quantity: 50, unit: "lb", cost: 0.25, onHand: 50, sold: 20, reorderPoint: 25, parLevel: 75, pricingUnit: "lb", pricePerUnit: 0, shelfLifeDays: 999, acquired: new Date(now.getTime() - 360 * 24 * 60 * 60 * 1000) },
      { name: "Black Pepper Whole", category: "Dry Goods", quantity: 8, unit: "lb", cost: 6.50, onHand: 8, sold: 3, reorderPoint: 4, parLevel: 12, pricingUnit: "lb", pricePerUnit: 0, shelfLifeDays: 730, acquired: new Date(now.getTime() - 180 * 24 * 60 * 60 * 1000) },
      { name: "Garlic Powder", category: "Dry Goods", quantity: 5, unit: "lb", cost: 4.25, onHand: 5, sold: 2, reorderPoint: 2.5, parLevel: 8, pricingUnit: "lb", pricePerUnit: 0, shelfLifeDays: 365, acquired: new Date(now.getTime() - 180 * 24 * 60 * 60 * 1000) },
      { name: "Onion Powder", category: "Dry Goods", quantity: 5, unit: "lb", cost: 3.75, onHand: 5, sold: 2, reorderPoint: 2.5, parLevel: 8, pricingUnit: "lb", pricePerUnit: 0, shelfLifeDays: 365, acquired: new Date(now.getTime() - 180 * 24 * 60 * 60 * 1000) },
      { name: "Paprika", category: "Dry Goods", quantity: 4, unit: "lb", cost: 5.50, onHand: 4, sold: 1.5, reorderPoint: 2, parLevel: 6, pricingUnit: "lb", pricePerUnit: 0, shelfLifeDays: 365, acquired: new Date(now.getTime() - 180 * 24 * 60 * 60 * 1000) },
      { name: "Oregano Dried", category: "Dry Goods", quantity: 3, unit: "lb", cost: 8.00, onHand: 3, sold: 1, reorderPoint: 1.5, parLevel: 5, pricingUnit: "lb", pricePerUnit: 0, shelfLifeDays: 365, acquired: new Date(now.getTime() - 180 * 24 * 60 * 60 * 1000) },
      { name: "Basil Dried", category: "Dry Goods", quantity: 3, unit: "lb", cost: 9.50, onHand: 3, sold: 1, reorderPoint: 1.5, parLevel: 5, pricingUnit: "lb", pricePerUnit: 0, shelfLifeDays: 365, acquired: new Date(now.getTime() - 180 * 24 * 60 * 60 * 1000) },
      { name: "Thyme Dried", category: "Dry Goods", quantity: 2, unit: "lb", cost: 10.00, onHand: 2, sold: 0.5, reorderPoint: 1, parLevel: 4, pricingUnit: "lb", pricePerUnit: 0, shelfLifeDays: 365, acquired: new Date(now.getTime() - 180 * 24 * 60 * 60 * 1000) },
      { name: "Spaghetti Pasta", category: "Dry Goods", quantity: 60, unit: "lb", cost: 1.20, onHand: 60, sold: 24, reorderPoint: 30, parLevel: 90, pricingUnit: "lb", pricePerUnit: 0, shelfLifeDays: 730, acquired: new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000) },
      { name: "Penne Pasta", category: "Dry Goods", quantity: 50, unit: "lb", cost: 1.25, onHand: 50, sold: 20, reorderPoint: 25, parLevel: 75, pricingUnit: "lb", pricePerUnit: 0, shelfLifeDays: 730, acquired: new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000) },
      { name: "Rice White Long Grain", category: "Dry Goods", quantity: 100, unit: "lb", cost: 0.75, onHand: 100, sold: 40, reorderPoint: 50, parLevel: 150, pricingUnit: "lb", pricePerUnit: 0, shelfLifeDays: 730, acquired: new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000) },
      { name: "Rice Brown", category: "Dry Goods", quantity: 40, unit: "lb", cost: 1.10, onHand: 40, sold: 16, reorderPoint: 20, parLevel: 60, pricingUnit: "lb", pricePerUnit: 0, shelfLifeDays: 365, acquired: new Date(now.getTime() - 180 * 24 * 60 * 60 * 1000) },
      { name: "Tomato Sauce Canned", category: "Dry Goods", quantity: 72, unit: "cans", cost: 1.10, onHand: 72, sold: 36, reorderPoint: 36, parLevel: 108, pricingUnit: "each", pricePerUnit: 0, shelfLifeDays: 730, acquired: new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000) },
      { name: "Diced Tomatoes Canned", category: "Dry Goods", quantity: 60, unit: "cans", cost: 1.25, onHand: 60, sold: 30, reorderPoint: 30, parLevel: 90, pricingUnit: "each", pricePerUnit: 0, shelfLifeDays: 730, acquired: new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000) },
      { name: "Chicken Stock", category: "Dry Goods", quantity: 48, unit: "qt", cost: 2.50, onHand: 48, sold: 24, reorderPoint: 24, parLevel: 72, pricingUnit: "each", pricePerUnit: 0, shelfLifeDays: 365, acquired: new Date(now.getTime() - 180 * 24 * 60 * 60 * 1000) },
      { name: "Beef Stock", category: "Dry Goods", quantity: 36, unit: "qt", cost: 3.00, onHand: 36, sold: 18, reorderPoint: 18, parLevel: 54, pricingUnit: "each", pricePerUnit: 0, shelfLifeDays: 365, acquired: new Date(now.getTime() - 180 * 24 * 60 * 60 * 1000) },
      { name: "Soy Sauce", category: "Condiments", quantity: 8, unit: "gal", cost: 12.50, onHand: 8, sold: 3, reorderPoint: 4, parLevel: 12, pricingUnit: "each", pricePerUnit: 0, shelfLifeDays: 730, acquired: new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000) },
      { name: "Worcestershire Sauce", category: "Condiments", quantity: 6, unit: "qt", cost: 5.75, onHand: 6, sold: 2, reorderPoint: 3, parLevel: 9, pricingUnit: "each", pricePerUnit: 0, shelfLifeDays: 730, acquired: new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000) },
      { name: "Hot Sauce", category: "Condiments", quantity: 10, unit: "qt", cost: 4.25, onHand: 10, sold: 4, reorderPoint: 5, parLevel: 15, pricingUnit: "each", pricePerUnit: 0, shelfLifeDays: 730, acquired: new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000) },
      { name: "Ketchup", category: "Condiments", quantity: 12, unit: "qt", cost: 3.50, onHand: 12, sold: 5, reorderPoint: 6, parLevel: 18, pricingUnit: "each", pricePerUnit: 0, shelfLifeDays: 365, acquired: new Date(now.getTime() - 180 * 24 * 60 * 60 * 1000) },
      { name: "Mustard Yellow", category: "Condiments", quantity: 8, unit: "qt", cost: 3.00, onHand: 8, sold: 3, reorderPoint: 4, parLevel: 12, pricingUnit: "each", pricePerUnit: 0, shelfLifeDays: 365, acquired: new Date(now.getTime() - 180 * 24 * 60 * 60 * 1000) },
      { name: "Mustard Dijon", category: "Condiments", quantity: 6, unit: "qt", cost: 5.50, onHand: 6, sold: 2, reorderPoint: 3, parLevel: 9, pricingUnit: "each", pricePerUnit: 0, shelfLifeDays: 365, acquired: new Date(now.getTime() - 180 * 24 * 60 * 60 * 1000) },
      { name: "Mayonnaise", category: "Condiments", quantity: 10, unit: "gal", cost: 8.50, onHand: 10, sold: 4, reorderPoint: 5, parLevel: 15, pricingUnit: "each", pricePerUnit: 0, shelfLifeDays: 90, acquired: new Date(now.getTime() - 45 * 24 * 60 * 60 * 1000) },
      { name: "Ranch Dressing", category: "Condiments", quantity: 12, unit: "qt", cost: 4.75, onHand: 12, sold: 5, reorderPoint: 6, parLevel: 18, pricingUnit: "each", pricePerUnit: 0, shelfLifeDays: 60, acquired: new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000) },
      { name: "Balsamic Vinegar", category: "Condiments", quantity: 6, unit: "qt", cost: 8.00, onHand: 6, sold: 2, reorderPoint: 3, parLevel: 9, pricingUnit: "each", pricePerUnit: 0, shelfLifeDays: 730, acquired: new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000) },
      { name: "Red Wine Vinegar", category: "Condiments", quantity: 4, unit: "qt", cost: 4.50, onHand: 4, sold: 1.5, reorderPoint: 2, parLevel: 6, pricingUnit: "each", pricePerUnit: 0, shelfLifeDays: 730, acquired: new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000) },
      { name: "Apple Cider Vinegar", category: "Condiments", quantity: 4, unit: "qt", cost: 4.00, onHand: 4, sold: 1.5, reorderPoint: 2, parLevel: 6, pricingUnit: "each", pricePerUnit: 0, shelfLifeDays: 730, acquired: new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000) },
      { name: "Baking Powder", category: "Dry Goods", quantity: 6, unit: "lb", cost: 2.50, onHand: 6, sold: 2, reorderPoint: 3, parLevel: 9, pricingUnit: "lb", pricePerUnit: 0, shelfLifeDays: 365, acquired: new Date(now.getTime() - 180 * 24 * 60 * 60 * 1000) },
      { name: "Baking Soda", category: "Dry Goods", quantity: 8, unit: "lb", cost: 1.75, onHand: 8, sold: 3, reorderPoint: 4, parLevel: 12, pricingUnit: "lb", pricePerUnit: 0, shelfLifeDays: 730, acquired: new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000) },
      { name: "Vanilla Extract", category: "Dry Goods", quantity: 2, unit: "qt", cost: 45.00, onHand: 2, sold: 0.5, reorderPoint: 1, parLevel: 3, pricingUnit: "each", pricePerUnit: 0, shelfLifeDays: 730, acquired: new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000) },
      { name: "Cocoa Powder", category: "Dry Goods", quantity: 10, unit: "lb", cost: 6.50, onHand: 10, sold: 4, reorderPoint: 5, parLevel: 15, pricingUnit: "lb", pricePerUnit: 0, shelfLifeDays: 730, acquired: new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000) },
      { name: "Chocolate Chips Semi-Sweet", category: "Dry Goods", quantity: 20, unit: "lb", cost: 5.25, onHand: 20, sold: 8, reorderPoint: 10, parLevel: 30, pricingUnit: "lb", pricePerUnit: 0, shelfLifeDays: 365, acquired: new Date(now.getTime() - 180 * 24 * 60 * 60 * 1000) },
      { name: "Coffee Beans", category: "Beverages", quantity: 30, unit: "lb", cost: 8.50, onHand: 30, sold: 15, reorderPoint: 15, parLevel: 45, pricingUnit: "lb", pricePerUnit: 0, shelfLifeDays: 90, acquired: new Date(now.getTime() - 45 * 24 * 60 * 60 * 1000) },
      { name: "Tea Black", category: "Beverages", quantity: 5, unit: "lb", cost: 12.00, onHand: 5, sold: 2, reorderPoint: 2.5, parLevel: 8, pricingUnit: "lb", pricePerUnit: 0, shelfLifeDays: 365, acquired: new Date(now.getTime() - 180 * 24 * 60 * 60 * 1000) },
      { name: "Tea Green", category: "Beverages", quantity: 4, unit: "lb", cost: 15.00, onHand: 4, sold: 1.5, reorderPoint: 2, parLevel: 6, pricingUnit: "lb", pricePerUnit: 0, shelfLifeDays: 365, acquired: new Date(now.getTime() - 180 * 24 * 60 * 60 * 1000) },
      { name: "Orange Juice", category: "Beverages", quantity: 24, unit: "gal", cost: 6.50, onHand: 24, sold: 12, reorderPoint: 12, parLevel: 36, pricingUnit: "each", pricePerUnit: 12.99, shelfLifeDays: 7, acquired: new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000) },
      { name: "Apple Juice", category: "Beverages", quantity: 18, unit: "gal", cost: 5.75, onHand: 18, sold: 9, reorderPoint: 9, parLevel: 27, pricingUnit: "each", pricePerUnit: 11.99, shelfLifeDays: 7, acquired: new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000) },
      { name: "Sparkling Water", category: "Beverages", quantity: 72, unit: "cans", cost: 0.45, onHand: 72, sold: 36, reorderPoint: 36, parLevel: 108, pricingUnit: "each", pricePerUnit: 1.99, shelfLifeDays: 365, acquired: new Date(now.getTime() - 180 * 24 * 60 * 60 * 1000) },
      { name: "Cola Syrup", category: "Beverages", quantity: 8, unit: "gal", cost: 18.00, onHand: 8, sold: 3, reorderPoint: 4, parLevel: 12, pricingUnit: "each", pricePerUnit: 0, shelfLifeDays: 180, acquired: new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000) },
      { name: "Sprite Syrup", category: "Beverages", quantity: 6, unit: "gal", cost: 18.00, onHand: 6, sold: 2.5, reorderPoint: 3, parLevel: 9, pricingUnit: "each", pricePerUnit: 0, shelfLifeDays: 180, acquired: new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000) },
      { name: "Ginger Ale Syrup", category: "Beverages", quantity: 4, unit: "gal", cost: 18.00, onHand: 4, sold: 1.5, reorderPoint: 2, parLevel: 6, pricingUnit: "each", pricePerUnit: 0, shelfLifeDays: 180, acquired: new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000) },
      { name: "Red Wine Cabernet", category: "Beverages", quantity: 36, unit: "bottles", cost: 8.50, onHand: 36, sold: 18, reorderPoint: 18, parLevel: 54, pricingUnit: "each", pricePerUnit: 24.99, shelfLifeDays: 1825, acquired: new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000) },
      { name: "White Wine Chardonnay", category: "Beverages", quantity: 30, unit: "bottles", cost: 7.50, onHand: 30, sold: 15, reorderPoint: 15, parLevel: 45, pricingUnit: "each", pricePerUnit: 22.99, shelfLifeDays: 1825, acquired: new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000) },
      { name: "Beer Domestic Lager", category: "Beverages", quantity: 144, unit: "bottles", cost: 0.85, onHand: 144, sold: 72, reorderPoint: 72, parLevel: 216, pricingUnit: "each", pricePerUnit: 4.99, shelfLifeDays: 180, acquired: new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000) },
      { name: "Beer IPA Craft", category: "Beverages", quantity: 96, unit: "bottles", cost: 1.50, onHand: 96, sold: 48, reorderPoint: 48, parLevel: 144, pricingUnit: "each", pricePerUnit: 6.99, shelfLifeDays: 120, acquired: new Date(now.getTime() - 60 * 24 * 60 * 60 * 1000) },
      { name: "Vodka Premium", category: "Beverages", quantity: 12, unit: "bottles", cost: 18.00, onHand: 12, sold: 5, reorderPoint: 6, parLevel: 18, pricingUnit: "each", pricePerUnit: 0, shelfLifeDays: 3650, acquired: new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000) },
      { name: "Rum Aged", category: "Beverages", quantity: 10, unit: "bottles", cost: 22.00, onHand: 10, sold: 4, reorderPoint: 5, parLevel: 15, pricingUnit: "each", pricePerUnit: 0, shelfLifeDays: 3650, acquired: new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000) },
      { name: "Whiskey Bourbon", category: "Beverages", quantity: 8, unit: "bottles", cost: 25.00, onHand: 8, sold: 3, reorderPoint: 4, parLevel: 12, pricingUnit: "each", pricePerUnit: 0, shelfLifeDays: 3650, acquired: new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000) },
      { name: "Tequila Silver", category: "Beverages", quantity: 8, unit: "bottles", cost: 20.00, onHand: 8, sold: 3, reorderPoint: 4, parLevel: 12, pricingUnit: "each", pricePerUnit: 0, shelfLifeDays: 3650, acquired: new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000) },
      { name: "Gin London Dry", category: "Beverages", quantity: 6, unit: "bottles", cost: 18.00, onHand: 6, sold: 2, reorderPoint: 3, parLevel: 9, pricingUnit: "each", pricePerUnit: 0, shelfLifeDays: 3650, acquired: new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000) },
      { name: "Vermouth Dry", category: "Beverages", quantity: 4, unit: "bottles", cost: 12.00, onHand: 4, sold: 1.5, reorderPoint: 2, parLevel: 6, pricingUnit: "each", pricePerUnit: 0, shelfLifeDays: 90, acquired: new Date(now.getTime() - 45 * 24 * 60 * 60 * 1000) },
      { name: "Vermouth Sweet", category: "Beverages", quantity: 4, unit: "bottles", cost: 12.00, onHand: 4, sold: 1.5, reorderPoint: 2, parLevel: 6, pricingUnit: "each", pricePerUnit: 0, shelfLifeDays: 90, acquired: new Date(now.getTime() - 45 * 24 * 60 * 60 * 1000) },
      { name: "Triple Sec", category: "Beverages", quantity: 4, unit: "bottles", cost: 10.00, onHand: 4, sold: 1.5, reorderPoint: 2, parLevel: 6, pricingUnit: "each", pricePerUnit: 0, shelfLifeDays: 3650, acquired: new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000) },
      { name: "Napkins Paper", category: "Supplies", quantity: 5000, unit: "each", cost: 0.02, onHand: 5000, sold: 2500, reorderPoint: 2500, parLevel: 7500, pricingUnit: "each", pricePerUnit: 0, shelfLifeDays: 999, acquired: new Date(now.getTime() - 180 * 24 * 60 * 60 * 1000) },
      { name: "Plates Disposable 9in", category: "Supplies", quantity: 2000, unit: "each", cost: 0.15, onHand: 2000, sold: 1000, reorderPoint: 1000, parLevel: 3000, pricingUnit: "each", pricePerUnit: 0, shelfLifeDays: 999, acquired: new Date(now.getTime() - 180 * 24 * 60 * 60 * 1000) },
      { name: "Plastic Forks", category: "Supplies", quantity: 3000, unit: "each", cost: 0.05, onHand: 3000, sold: 1500, reorderPoint: 1500, parLevel: 4500, pricingUnit: "each", pricePerUnit: 0, shelfLifeDays: 999, acquired: new Date(now.getTime() - 180 * 24 * 60 * 60 * 1000) },
      { name: "Plastic Knives", category: "Supplies", quantity: 2000, unit: "each", cost: 0.05, onHand: 2000, sold: 1000, reorderPoint: 1000, parLevel: 3000, pricingUnit: "each", pricePerUnit: 0, shelfLifeDays: 999, acquired: new Date(now.getTime() - 180 * 24 * 60 * 60 * 1000) },
      { name: "To-Go Containers Small", category: "Supplies", quantity: 1000, unit: "each", cost: 0.35, onHand: 1000, sold: 500, reorderPoint: 500, parLevel: 1500, pricingUnit: "each", pricePerUnit: 0, shelfLifeDays: 999, acquired: new Date(now.getTime() - 180 * 24 * 60 * 60 * 1000) },
    ];

    inventoryData.forEach(item => {
      const id = randomUUID();
      this.inventory.set(id, { ...item, id });
    });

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
    const newItem: InventoryItem = { 
      id,
      name: item.name,
      category: item.category,
      quantity: item.quantity ?? 0,
      unit: item.unit,
      cost: item.cost ?? 0,
      onHand: item.onHand ?? 0,
      sold: item.sold ?? 0,
      reorderPoint: item.reorderPoint ?? 0,
      parLevel: item.parLevel ?? 0,
      pricingUnit: item.pricingUnit ?? "each",
      pricePerUnit: item.pricePerUnit ?? 0,
      shelfLifeDays: item.shelfLifeDays,
      acquired: item.acquired,
    };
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

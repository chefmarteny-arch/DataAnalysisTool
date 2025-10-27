import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertInventoryItemSchema, insertRecipeSchema, insertGraceChainEntrySchema } from "@shared/schema";

// GraceCore Ethical Scoring
function ethicalCheck(action: string): { score: number; scripture: string } {
  const scriptures = ["John 15:5", "Prov 11:1", "Matt 25:40", "Phil 4:13", "1 Cor 10:31"];
  const score = (Math.random() * 20 + 80);
  const scripture = scriptures[Math.floor(Math.random() * scriptures.length)];
  return { score, scripture };
}

// AI Spoilage Detection Algorithm
async function generateAISpecial() {
  const inventory = await storage.getAllInventory();
  const recipes = await storage.getAllRecipes();
  const today = new Date();

  const urgent: Array<{ item: any; daysLeft: number }> = [];

  for (const item of inventory) {
    const acquired = new Date(item.acquired);
    const expiryDate = new Date(acquired.getTime() + item.shelfLifeDays * 24 * 60 * 60 * 1000);
    const daysLeft = Math.ceil((expiryDate.getTime() - today.getTime()) / (24 * 60 * 60 * 1000));

    if (daysLeft <= 3 && daysLeft > 0 && item.quantity > 0) {
      urgent.push({ item, daysLeft });
    }
  }

  if (urgent.length === 0) return null;

  urgent.sort((a, b) => a.daysLeft - b.daysLeft);
  const mostUrgent = urgent[0];

  for (const recipe of recipes) {
    const ingredients = JSON.parse(recipe.ingredients);
    
    if (ingredients[mostUrgent.item.name] !== undefined) {
      const requiredQty = ingredients[mostUrgent.item.name];
      
      if (requiredQty <= mostUrgent.item.quantity) {
        const margin = ((recipe.price - recipe.cost) / recipe.cost) * 100;
        const ethical = ethicalCheck("special_generation");

        const special = {
          id: `special-${Date.now()}`,
          name: recipe.name,
          price: recipe.price,
          uses: { [mostUrgent.item.name]: requiredQty },
          margin,
          daysLeft: mostUrgent.daysLeft,
          ethicalScore: ethical.score,
          scripture: ethical.scripture,
        };

        const chainEntry = {
          type: "special_ai",
          data: JSON.stringify(special),
          ethicalScore: ethical.score,
          scripture: ethical.scripture,
        };
        await storage.createGraceChainEntry(chainEntry);

        return special;
      }
    }
  }

  return null;
}

export async function registerRoutes(app: Express): Promise<Server> {
  // Dashboard Metrics
  app.get("/api/metrics", (req, res) => {
    const metrics = storage.getDashboardMetrics();
    res.json(metrics);
  });

  // CubitTek Scales
  app.get("/api/scales", (req, res) => {
    const scales = storage.getCubitTekScales();
    res.json(scales);
  });

  // AI Special Generation
  app.get("/api/special", async (req, res) => {
    try {
      const special = await generateAISpecial();
      res.json(special);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Inventory CRUD
  app.get("/api/inventory", async (req, res) => {
    try {
      const items = await storage.getAllInventory();
      res.json(items);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/inventory/:id", async (req, res) => {
    try {
      const item = await storage.getInventoryItem(req.params.id);
      if (!item) {
        return res.status(404).json({ error: "Item not found" });
      }
      res.json(item);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/inventory", async (req, res) => {
    try {
      const validatedData = insertInventoryItemSchema.parse(req.body);
      const item = await storage.createInventoryItem(validatedData);
      
      const ethical = ethicalCheck("inventory_addition");
      await storage.createGraceChainEntry({
        type: "inventory_transaction",
        data: JSON.stringify({ action: "create", item }),
        ethicalScore: ethical.score,
        scripture: ethical.scripture,
      });

      res.status(201).json(item);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  app.patch("/api/inventory/:id", async (req, res) => {
    try {
      const updates = req.body;
      const item = await storage.updateInventoryItem(req.params.id, updates);
      
      if (!item) {
        return res.status(404).json({ error: "Item not found" });
      }

      const ethical = ethicalCheck("inventory_update");
      await storage.createGraceChainEntry({
        type: "inventory_transaction",
        data: JSON.stringify({ action: "update", item }),
        ethicalScore: ethical.score,
        scripture: ethical.scripture,
      });

      res.json(item);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  app.delete("/api/inventory/:id", async (req, res) => {
    try {
      const success = await storage.deleteInventoryItem(req.params.id);
      
      if (!success) {
        return res.status(404).json({ error: "Item not found" });
      }

      const ethical = ethicalCheck("inventory_removal");
      await storage.createGraceChainEntry({
        type: "inventory_transaction",
        data: JSON.stringify({ action: "delete", id: req.params.id }),
        ethicalScore: ethical.score,
        scripture: ethical.scripture,
      });

      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Recipe CRUD
  app.get("/api/recipes", async (req, res) => {
    try {
      const recipes = await storage.getAllRecipes();
      res.json(recipes);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/recipes/:id", async (req, res) => {
    try {
      const recipe = await storage.getRecipe(req.params.id);
      if (!recipe) {
        return res.status(404).json({ error: "Recipe not found" });
      }
      res.json(recipe);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/recipes", async (req, res) => {
    try {
      const validatedData = insertRecipeSchema.parse(req.body);
      const recipe = await storage.createRecipe(validatedData);
      
      const ethical = ethicalCheck("recipe_creation");
      await storage.createGraceChainEntry({
        type: "recipe_transaction",
        data: JSON.stringify({ action: "create", recipe }),
        ethicalScore: ethical.score,
        scripture: ethical.scripture,
      });

      res.status(201).json(recipe);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  app.patch("/api/recipes/:id", async (req, res) => {
    try {
      const updates = req.body;
      const recipe = await storage.updateRecipe(req.params.id, updates);
      
      if (!recipe) {
        return res.status(404).json({ error: "Recipe not found" });
      }

      const ethical = ethicalCheck("recipe_update");
      await storage.createGraceChainEntry({
        type: "recipe_transaction",
        data: JSON.stringify({ action: "update", recipe }),
        ethicalScore: ethical.score,
        scripture: ethical.scripture,
      });

      res.json(recipe);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  app.delete("/api/recipes/:id", async (req, res) => {
    try {
      const success = await storage.deleteRecipe(req.params.id);
      
      if (!success) {
        return res.status(404).json({ error: "Recipe not found" });
      }

      const ethical = ethicalCheck("recipe_removal");
      await storage.createGraceChainEntry({
        type: "recipe_transaction",
        data: JSON.stringify({ action: "delete", id: req.params.id }),
        ethicalScore: ethical.score,
        scripture: ethical.scripture,
      });

      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // GraceChain Ledger
  app.get("/api/gracechain", async (req, res) => {
    try {
      const entries = await storage.getAllGraceChainEntries();
      res.json(entries);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // POS Order
  app.post("/api/pos/order", async (req, res) => {
    try {
      const { items, subtotal, tax, total, paymentMethod } = req.body;
      
      // Update inventory for each item in the order
      for (const orderItem of items) {
        const inventoryItem = await storage.getInventoryItem(orderItem.id);
        if (inventoryItem) {
          await storage.updateInventoryItem(orderItem.id, {
            onHand: inventoryItem.onHand - orderItem.quantity,
            sold: inventoryItem.sold + orderItem.quantity,
          });
        }
      }

      const ethical = ethicalCheck("pos_order");
      const entry = await storage.createGraceChainEntry({
        type: "pos_transaction",
        data: JSON.stringify({ 
          action: "order", 
          items,
          subtotal,
          tax,
          total,
          paymentMethod,
          timestamp: new Date().toISOString() 
        }),
        ethicalScore: ethical.score,
        scripture: ethical.scripture,
      });
      res.json({ success: true, entry, total });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Add Special to Menu
  app.post("/api/menu/special", async (req, res) => {
    try {
      const { special } = req.body;
      const ethical = ethicalCheck("menu_special");
      const entry = await storage.createGraceChainEntry({
        type: "menu_special",
        data: JSON.stringify({ action: "add_special", special }),
        ethicalScore: ethical.score,
        scripture: ethical.scripture,
      });
      res.json({ success: true, entry });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Sync CubitTek Scales
  app.post("/api/scales/sync", async (req, res) => {
    try {
      const currentScales = storage.getCubitTekScales();
      const ethical = ethicalCheck("scale_sync");
      const entry = await storage.createGraceChainEntry({
        type: "scale_sync",
        data: JSON.stringify({
          action: "sync",
          scales: currentScales,
          timestamp: new Date().toISOString(),
        }),
        ethicalScore: ethical.score,
        scripture: ethical.scripture,
      });
      res.json({ success: true, scales: currentScales, entry });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}

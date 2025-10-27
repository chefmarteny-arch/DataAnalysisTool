import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertInventoryItemSchema, type InventoryItem, type InsertInventoryItem } from "@shared/schema";
import { Plus, Trash2, ArrowLeft, Edit, Search } from "lucide-react";
import { useLocation } from "wouter";
import { useToast } from "@/hooks/use-toast";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function Inventory() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<InventoryItem | null>(null);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");

  const { data: inventory, isLoading } = useQuery<InventoryItem[]>({
    queryKey: ["/api/inventory"],
  });

  const form = useForm<InsertInventoryItem>({
    resolver: zodResolver(insertInventoryItemSchema),
    defaultValues: {
      name: "",
      category: "Meat",
      quantity: 0,
      unit: "",
      cost: 0,
      onHand: 0,
      sold: 0,
      reorderPoint: 0,
      parLevel: 0,
      pricingUnit: "lb",
      pricePerUnit: 0,
      shelfLifeDays: 7,
      acquired: new Date(),
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: InsertInventoryItem) => {
      return await apiRequest("POST", "/api/inventory", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/inventory"] });
      setIsAddDialogOpen(false);
      form.reset();
      toast({
        title: "Item Added",
        description: "Inventory item has been added successfully.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<InsertInventoryItem> }) => {
      return await apiRequest("PATCH", `/api/inventory/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/inventory"] });
      setIsEditDialogOpen(false);
      setEditingItem(null);
      form.reset();
      toast({
        title: "Item Updated",
        description: "Inventory item has been updated successfully.",
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      return await apiRequest("DELETE", `/api/inventory/${id}`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/inventory"] });
      toast({
        title: "Item Deleted",
        description: "Inventory item has been removed.",
      });
    },
  });

  const getUrgency = (shelfLifeDays: number, acquired: Date | string) => {
    const acquiredDate = new Date(acquired);
    const now = new Date();
    const daysPassed = Math.floor((now.getTime() - acquiredDate.getTime()) / (1000 * 60 * 60 * 24));
    const daysLeft = shelfLifeDays - daysPassed;
    
    if (daysLeft <= 2) {
      return <Badge variant="destructive" className="text-xs">Critical</Badge>;
    } else if (daysLeft <= 5) {
      return <Badge className="text-xs bg-warning text-warning-foreground">Urgent</Badge>;
    }
    return <Badge variant="outline" className="text-xs bg-success/10 text-success">Good</Badge>;
  };

  const getDaysLeft = (shelfLifeDays: number, acquired: Date | string) => {
    const acquiredDate = new Date(acquired);
    const now = new Date();
    const daysPassed = Math.floor((now.getTime() - acquiredDate.getTime()) / (1000 * 60 * 60 * 24));
    return shelfLifeDays - daysPassed;
  };

  const onSubmit = (data: InsertInventoryItem) => {
    if (editingItem) {
      updateMutation.mutate({ id: editingItem.id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  const handleEdit = (item: InventoryItem) => {
    setEditingItem(item);
    form.reset({
      name: item.name,
      category: item.category,
      quantity: item.quantity,
      unit: item.unit,
      cost: item.cost,
      onHand: item.onHand,
      sold: item.sold,
      reorderPoint: item.reorderPoint,
      parLevel: item.parLevel,
      pricingUnit: item.pricingUnit,
      pricePerUnit: item.pricePerUnit,
      shelfLifeDays: item.shelfLifeDays,
      acquired: new Date(item.acquired),
    });
    setIsEditDialogOpen(true);
  };

  const handleCloseDialog = () => {
    if (isEditDialogOpen) {
      setIsEditDialogOpen(false);
      setEditingItem(null);
    } else {
      setIsAddDialogOpen(false);
    }
    form.reset();
  };

  const filteredInventory = inventory?.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = categoryFilter === "all" || item.category === categoryFilter;
    return matchesSearch && matchesCategory;
  }) || [];

  const categories = Array.from(new Set(inventory?.map(i => i.category) || []));

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground font-mono">Loading inventory...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="h-20 border-b border-border px-6 flex items-center justify-between sticky top-0 z-50 bg-background/95 backdrop-blur">
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setLocation("/")}
            data-testid="button-back-dashboard"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div>
            <h1 className="text-2xl font-display font-bold text-foreground" data-testid="text-page-title">
              Inventory Control System
            </h1>
            <p className="text-xs text-muted-foreground font-mono">{filteredInventory.length} items • Bio Provisions™ Database</p>
          </div>
        </div>
        <Dialog open={isAddDialogOpen || isEditDialogOpen} onOpenChange={handleCloseDialog}>
          <DialogTrigger asChild>
            <Button data-testid="button-add-inventory">
              <Plus className="w-4 h-4 mr-2" />
              Add Item
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto" data-testid={isEditDialogOpen ? "dialog-edit-inventory" : "dialog-add-inventory"}>
            <DialogHeader>
              <DialogTitle className="font-display">{editingItem ? "Edit Inventory Item" : "Add Inventory Item"}</DialogTitle>
              <DialogDescription>
                {editingItem ? "Update the inventory item details" : "Enter the details of the new inventory item"}
              </DialogDescription>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Item Name</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g., Ribeye Steak" {...field} data-testid="input-item-name" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="category"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Category</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl>
                            <SelectTrigger data-testid="select-category">
                              <SelectValue placeholder="Select category" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="Meat">Meat</SelectItem>
                            <SelectItem value="Seafood">Seafood</SelectItem>
                            <SelectItem value="Vegetables">Vegetables</SelectItem>
                            <SelectItem value="Fruit">Fruit</SelectItem>
                            <SelectItem value="Dairy">Dairy</SelectItem>
                            <SelectItem value="Dry Goods">Dry Goods</SelectItem>
                            <SelectItem value="Condiments">Condiments</SelectItem>
                            <SelectItem value="Beverages">Beverages</SelectItem>
                            <SelectItem value="Supplies">Supplies</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                
                <div className="grid grid-cols-3 gap-4">
                  <FormField
                    control={form.control}
                    name="cost"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Cost</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            step="0.01"
                            {...field}
                            onChange={(e) => field.onChange(parseFloat(e.target.value))}
                            data-testid="input-cost"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="onHand"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>On Hand</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            step="0.1"
                            {...field}
                            onChange={(e) => field.onChange(parseFloat(e.target.value))}
                            data-testid="input-on-hand"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="unit"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Unit</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g., lb, oz, each" {...field} data-testid="input-unit" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <FormField
                    control={form.control}
                    name="sold"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Amount Sold</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            step="0.1"
                            {...field}
                            onChange={(e) => field.onChange(parseFloat(e.target.value))}
                            data-testid="input-sold"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="reorderPoint"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Reorder Point</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            step="0.1"
                            {...field}
                            onChange={(e) => field.onChange(parseFloat(e.target.value))}
                            data-testid="input-reorder-point"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="parLevel"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Par Level</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            step="0.1"
                            {...field}
                            onChange={(e) => field.onChange(parseFloat(e.target.value))}
                            data-testid="input-par-level"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="pricingUnit"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Pricing Unit</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl>
                            <SelectTrigger data-testid="select-pricing-unit">
                              <SelectValue placeholder="Select pricing unit" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="lb">Per Pound</SelectItem>
                            <SelectItem value="oz">Per Ounce</SelectItem>
                            <SelectItem value="each">Per Each</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="pricePerUnit"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Price Per Unit</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            step="0.01"
                            {...field}
                            onChange={(e) => field.onChange(parseFloat(e.target.value))}
                            data-testid="input-price-per-unit"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="shelfLifeDays"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Shelf Life (Days)</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          {...field}
                          onChange={(e) => field.onChange(parseInt(e.target.value))}
                          data-testid="input-shelf-life"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="flex gap-3 pt-4">
                  <Button
                    type="submit"
                    disabled={createMutation.isPending || updateMutation.isPending}
                    data-testid="button-submit-inventory"
                  >
                    {createMutation.isPending || updateMutation.isPending ? "Saving..." : (editingItem ? "Save Changes" : "Add Item")}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleCloseDialog}
                    data-testid="button-cancel"
                  >
                    Cancel
                  </Button>
                </div>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </header>

      <div className="p-6">
        <div className="flex gap-4 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search items..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
              data-testid="input-search"
            />
          </div>
          <Select value={categoryFilter} onValueChange={setCategoryFilter}>
            <SelectTrigger className="w-48" data-testid="select-category-filter">
              <SelectValue placeholder="All Categories" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              {categories.map(cat => (
                <SelectItem key={cat} value={cat}>{cat}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="border border-border rounded-md overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-card border-b border-border">
                <tr className="font-mono text-xs">
                  <th className="text-left p-3 font-semibold text-foreground min-w-[180px]">Item Name</th>
                  <th className="text-left p-3 font-semibold text-foreground min-w-[100px]">Category</th>
                  <th className="text-right p-3 font-semibold text-foreground min-w-[80px]">Cost</th>
                  <th className="text-right p-3 font-semibold text-foreground min-w-[90px]">On Hand</th>
                  <th className="text-right p-3 font-semibold text-foreground min-w-[80px]">Sold</th>
                  <th className="text-right p-3 font-semibold text-foreground min-w-[100px]">Reorder At</th>
                  <th className="text-right p-3 font-semibold text-foreground min-w-[80px]">Par</th>
                  <th className="text-left p-3 font-semibold text-foreground min-w-[100px]">Pricing</th>
                  <th className="text-center p-3 font-semibold text-foreground min-w-[90px]">Days Left</th>
                  <th className="text-center p-3 font-semibold text-foreground min-w-[100px]">Status</th>
                  <th className="text-right p-3 font-semibold text-foreground min-w-[120px]">Actions</th>
                </tr>
              </thead>
              <tbody className="font-mono">
                {filteredInventory.map((item, index) => (
                  <tr
                    key={item.id}
                    className={`border-b border-border hover-elevate ${index % 2 === 0 ? 'bg-background' : 'bg-card/30'}`}
                    data-testid={`row-inventory-${item.id}`}
                  >
                    <td className="p-3 text-foreground font-medium">{item.name}</td>
                    <td className="p-3 text-muted-foreground">{item.category}</td>
                    <td className="p-3 text-right text-success font-mono">${item.cost.toFixed(2)}</td>
                    <td className="p-3 text-right text-primary font-semibold">{item.onHand} {item.unit}</td>
                    <td className="p-3 text-right text-muted-foreground">{item.sold}</td>
                    <td className="p-3 text-right text-warning">{item.reorderPoint} {item.unit}</td>
                    <td className="p-3 text-right text-muted-foreground">{item.parLevel}</td>
                    <td className="p-3 text-muted-foreground">
                      {item.pricePerUnit > 0 ? `$${item.pricePerUnit.toFixed(2)}/${item.pricingUnit}` : '-'}
                    </td>
                    <td className="p-3 text-center">
                      <span className={`font-semibold ${getDaysLeft(item.shelfLifeDays, item.acquired) <= 2 ? 'text-destructive' : getDaysLeft(item.shelfLifeDays, item.acquired) <= 5 ? 'text-warning' : 'text-success'}`}>
                        {getDaysLeft(item.shelfLifeDays, item.acquired)}d
                      </span>
                    </td>
                    <td className="p-3 text-center">
                      {getUrgency(item.shelfLifeDays, item.acquired)}
                    </td>
                    <td className="p-3 text-right">
                      <div className="flex gap-2 justify-end">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleEdit(item)}
                          data-testid={`button-edit-${item.id}`}
                        >
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => deleteMutation.mutate(item.id)}
                          data-testid={`button-delete-${item.id}`}
                        >
                          <Trash2 className="w-4 h-4 text-destructive" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {  Plus, Minus, Trash2, ArrowLeft, ShoppingCart, CreditCard, DollarSign, Search } from "lucide-react";
import { useLocation } from "wouter";
import { useToast } from "@/hooks/use-toast";
import type { InventoryItem } from "@shared/schema";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface CartItem {
  item: InventoryItem;
  quantity: number;
}

export default function POS() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [cart, setCart] = useState<CartItem[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [paymentMethod, setPaymentMethod] = useState<"cash" | "card">("card");

  const { data: inventory, isLoading } = useQuery<InventoryItem[]>({
    queryKey: ["/api/inventory"],
  });

  const placeOrderMutation = useMutation({
    mutationFn: async (orderData: any) => {
      return await apiRequest("POST", "/api/pos/order", orderData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/inventory"] });
      setCart([]);
      toast({
        title: "Order Placed",
        description: "Order has been successfully processed and logged to GraceChain!",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Order Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const addToCart = (item: InventoryItem) => {
    const existing = cart.find(c => c.item.id === item.id);
    if (existing) {
      if (existing.quantity >= item.onHand) {
        toast({
          title: "Insufficient Stock",
          description: `Only ${item.onHand} ${item.unit} available`,
          variant: "destructive",
        });
        return;
      }
      setCart(cart.map(c => 
        c.item.id === item.id 
          ? { ...c, quantity: c.quantity + 1 }
          : c
      ));
    } else {
      if (item.onHand < 1) {
        toast({
          title: "Out of Stock",
          description: `${item.name} is currently out of stock`,
          variant: "destructive",
        });
        return;
      }
      setCart([...cart, { item, quantity: 1 }]);
    }
  };

  const updateQuantity = (itemId: string, delta: number) => {
    const cartItem = cart.find(c => c.item.id === itemId);
    if (!cartItem) return;

    const newQuantity = cartItem.quantity + delta;
    
    if (newQuantity <= 0) {
      removeFromCart(itemId);
      return;
    }

    if (newQuantity > cartItem.item.onHand) {
      toast({
        title: "Insufficient Stock",
        description: `Only ${cartItem.item.onHand} ${cartItem.item.unit} available`,
        variant: "destructive",
      });
      return;
    }

    setCart(cart.map(c => 
      c.item.id === itemId 
        ? { ...c, quantity: newQuantity }
        : c
    ));
  };

  const removeFromCart = (itemId: string) => {
    setCart(cart.filter(c => c.item.id !== itemId));
  };

  const calculateTotal = () => {
    return cart.reduce((sum, c) => {
      const price = c.item.pricePerUnit > 0 ? c.item.pricePerUnit : c.item.cost * 2.5;
      return sum + (price * c.quantity);
    }, 0);
  };

  const calculateTax = () => {
    return calculateTotal() * 0.08; // 8% tax
  };

  const calculateGrandTotal = () => {
    return calculateTotal() + calculateTax();
  };

  const handleCheckout = () => {
    if (cart.length === 0) {
      toast({
        title: "Empty Cart",
        description: "Please add items to cart before checkout",
        variant: "destructive",
      });
      return;
    }

    const orderData = {
      items: cart.map(c => ({
        id: c.item.id,
        name: c.item.name,
        quantity: c.quantity,
        price: c.item.pricePerUnit > 0 ? c.item.pricePerUnit : c.item.cost * 2.5,
      })),
      subtotal: calculateTotal(),
      tax: calculateTax(),
      total: calculateGrandTotal(),
      paymentMethod,
    };

    placeOrderMutation.mutate(orderData);
  };

  const filteredInventory = inventory?.filter(item => {
    if (item.pricePerUnit <= 0) return false; // Only show items with pricing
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
          <p className="text-muted-foreground font-mono">Loading POS system...</p>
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
              Madekem POS Terminal
            </h1>
            <p className="text-xs text-muted-foreground font-mono">Point of Sale • GraceChain Integration</p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <Badge variant="outline" className="font-mono">
            <ShoppingCart className="w-3 h-3 mr-1" />
            {cart.length} items
          </Badge>
          <Badge className="font-mono bg-success text-success-foreground">
            <DollarSign className="w-3 h-3" />
            {calculateGrandTotal().toFixed(2)}
          </Badge>
        </div>
      </header>

      <div className="flex h-[calc(100vh-5rem)]">
        <div className="flex-1 p-6 overflow-y-auto">
          <div className="flex gap-4 mb-6">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search menu items..."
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

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {filteredInventory.map((item) => (
              <Card 
                key={item.id} 
                className="hover-elevate cursor-pointer"
                onClick={() => addToCart(item)}
                data-testid={`card-item-${item.id}`}
              >
                <CardHeader className="pb-3">
                  <CardTitle className="text-base font-display flex items-start justify-between gap-2">
                    <span className="line-clamp-2">{item.name}</span>
                    <Badge variant="outline" className="text-xs shrink-0">{item.category}</Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Price:</span>
                      <span className="text-lg font-bold text-success font-mono">
                        ${item.pricePerUnit.toFixed(2)}/{item.pricingUnit}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-muted-foreground">In Stock:</span>
                      <span className="text-sm font-mono text-primary">{item.onHand} {item.unit}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        <div className="w-96 border-l border-border bg-card p-6 flex flex-col">
          <h2 className="text-xl font-display font-bold mb-4">Current Order</h2>
          
          <div className="flex-1 overflow-y-auto space-y-3 mb-4">
            {cart.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">
                <ShoppingCart className="w-12 h-12 mx-auto mb-3 opacity-50" />
                <p className="text-sm">Cart is empty</p>
                <p className="text-xs">Click items to add them</p>
              </div>
            ) : (
              cart.map((cartItem) => (
                <Card key={cartItem.item.id} data-testid={`cart-item-${cartItem.item.id}`}>
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <div className="flex-1">
                        <p className="font-medium text-sm">{cartItem.item.name}</p>
                        <p className="text-xs text-muted-foreground font-mono">
                          ${cartItem.item.pricePerUnit.toFixed(2)} × {cartItem.quantity}
                        </p>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8"
                        onClick={() => removeFromCart(cartItem.item.id)}
                        data-testid={`button-remove-${cartItem.item.id}`}
                      >
                        <Trash2 className="w-4 h-4 text-destructive" />
                      </Button>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="icon"
                        className="h-8 w-8"
                        onClick={() => updateQuantity(cartItem.item.id, -1)}
                        data-testid={`button-decrease-${cartItem.item.id}`}
                      >
                        <Minus className="w-4 h-4" />
                      </Button>
                      <span className="font-mono text-sm flex-1 text-center">
                        {cartItem.quantity} {cartItem.item.unit}
                      </span>
                      <Button
                        variant="outline"
                        size="icon"
                        className="h-8 w-8"
                        onClick={() => updateQuantity(cartItem.item.id, 1)}
                        data-testid={`button-increase-${cartItem.item.id}`}
                      >
                        <Plus className="w-4 h-4" />
                      </Button>
                      <div className="font-mono font-bold text-success ml-2">
                        ${(cartItem.item.pricePerUnit * cartItem.quantity).toFixed(2)}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>

          <div className="space-y-4 border-t border-border pt-4">
            <div className="space-y-2 font-mono text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Subtotal:</span>
                <span className="font-semibold">${calculateTotal().toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Tax (8%):</span>
                <span className="font-semibold">${calculateTax().toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-lg border-t border-border pt-2">
                <span className="font-bold">Total:</span>
                <span className="font-bold text-success">${calculateGrandTotal().toFixed(2)}</span>
              </div>
            </div>

            <Select value={paymentMethod} onValueChange={(val: "cash" | "card") => setPaymentMethod(val)}>
              <SelectTrigger data-testid="select-payment-method">
                <SelectValue placeholder="Payment Method" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="card">
                  <div className="flex items-center gap-2">
                    <CreditCard className="w-4 h-4" />
                    <span>Credit/Debit Card</span>
                  </div>
                </SelectItem>
                <SelectItem value="cash">
                  <div className="flex items-center gap-2">
                    <DollarSign className="w-4 h-4" />
                    <span>Cash</span>
                  </div>
                </SelectItem>
              </SelectContent>
            </Select>

            <Button
              className="w-full"
              size="lg"
              onClick={handleCheckout}
              disabled={cart.length === 0 || placeOrderMutation.isPending}
              data-testid="button-checkout"
            >
              {placeOrderMutation.isPending ? (
                "Processing..."
              ) : (
                <>
                  <CreditCard className="w-4 h-4 mr-2" />
                  Complete Order ${calculateGrandTotal().toFixed(2)}
                </>
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

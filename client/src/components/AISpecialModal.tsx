import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Sparkles, TrendingUp, Clock, BookOpen } from "lucide-react";
import type { AISpecial } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";

interface AISpecialModalProps {
  open: boolean;
  onClose: () => void;
  special: AISpecial;
}

export function AISpecialModal({ open, onClose, special }: AISpecialModalProps) {
  const { toast } = useToast();
  
  const addToMenuMutation = useMutation({
    mutationFn: async (specialData: AISpecial) => {
      return await apiRequest("POST", "/api/menu/special", { special: specialData });
    },
    onSuccess: () => {
      toast({
        title: "Special Added to Menu",
        description: `"${special.name}" has been added to today's specials menu and logged to GraceChain!`,
      });
      onClose();
    },
  });

  const handleAddToMenu = () => {
    addToMenuMutation.mutate(special);
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md" data-testid="modal-ai-special">
        <DialogHeader>
          <div className="flex items-center gap-2 mb-2">
            <Sparkles className="w-5 h-5 text-accent" />
            <DialogTitle className="text-xl font-display" data-testid="text-special-title">
              AI Daily Special
            </DialogTitle>
          </div>
          <DialogDescription>
            Smart menu suggestion based on inventory analysis
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Special Name & Price */}
          <div className="text-center">
            <h3 className="text-2xl font-bold text-foreground mb-2" data-testid="text-special-name">
              {special.name}
            </h3>
            <div className="text-3xl font-mono font-bold text-success" data-testid="text-special-price">
              ${special.price.toFixed(2)}
            </div>
          </div>

          {/* Key Metrics Grid */}
          <div className="grid grid-cols-2 gap-3">
            <div className="p-3 bg-muted/30 rounded-lg border border-border">
              <div className="flex items-center gap-2 mb-1">
                <TrendingUp className="w-4 h-4 text-success" />
                <span className="text-xs font-semibold text-muted-foreground">Margin</span>
              </div>
              <div className="text-2xl font-mono font-bold text-success" data-testid="text-special-margin">
                +{special.margin.toFixed(0)}%
              </div>
            </div>

            <div className="p-3 bg-muted/30 rounded-lg border border-border">
              <div className="flex items-center gap-2 mb-1">
                <Clock className="w-4 h-4 text-warning" />
                <span className="text-xs font-semibold text-muted-foreground">Urgency</span>
              </div>
              <div className="text-2xl font-mono font-bold text-warning" data-testid="text-special-days">
                {special.daysLeft} days
              </div>
            </div>
          </div>

          {/* Ingredients Used */}
          <div className="p-4 bg-card border border-card-border rounded-lg">
            <div className="text-sm font-semibold text-foreground mb-2">Ingredients Used:</div>
            <div className="space-y-1">
              {Object.entries(special.uses).map(([ingredient, qty]) => (
                <div key={ingredient} className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">{ingredient}</span>
                  <Badge variant="outline" className="font-mono">
                    {qty} units
                  </Badge>
                </div>
              ))}
            </div>
          </div>

          {/* Ethical Score */}
          <div className="p-4 bg-gradient-to-r from-primary/10 to-accent/10 border border-primary/30 rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <BookOpen className="w-4 h-4 text-primary" />
              <span className="text-sm font-semibold text-foreground">GraceCore Ethics</span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="text-2xl font-mono font-bold text-primary">
                  {special.ethicalScore.toFixed(1)}%
                </div>
                <span className="text-xs text-muted-foreground">Aligned</span>
              </div>
              <Badge variant="outline" className="bg-primary/10 text-primary border-primary/30">
                {special.scripture}
              </Badge>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3 pt-2">
            <Button
              variant="outline"
              className="flex-1"
              onClick={onClose}
              data-testid="button-dismiss-special"
            >
              Dismiss
            </Button>
            <Button
              className="flex-1 bg-accent hover:bg-accent/90 text-accent-foreground"
              onClick={handleAddToMenu}
              disabled={addToMenuMutation.isPending}
              data-testid="button-add-special"
            >
              <Sparkles className="w-4 h-4 mr-2" />
              {addToMenuMutation.isPending ? "Adding..." : "Add to Menu"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

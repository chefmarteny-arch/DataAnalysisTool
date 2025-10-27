import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Activity, Scale, Leaf, UtensilsCrossed, Newspaper, TrendingUp, Zap } from "lucide-react";
import type { DashboardMetrics, CubitTekScales, AISpecial } from "@shared/schema";
import { AISpecialModal } from "@/components/AISpecialModal";
import { CubitTekLogo } from "@/components/CubitTekLogo";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

export default function Dashboard() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [currentTime, setCurrentTime] = useState(new Date());
  const [showSpecialModal, setShowSpecialModal] = useState(false);
  const [aiSpecial, setAiSpecial] = useState<AISpecial | null>(null);

  const { data: metrics } = useQuery<DashboardMetrics>({
    queryKey: ["/api/metrics"],
    refetchInterval: 3000,
  });

  const { data: scales } = useQuery<CubitTekScales>({
    queryKey: ["/api/scales"],
    refetchInterval: 3000,
  });

  const { data: special, refetch: refetchSpecial } = useQuery<AISpecial | null>({
    queryKey: ["/api/special"],
    refetchInterval: 30000,
  });

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (special) {
      setAiSpecial(special);
      setShowSpecialModal(true);
    }
  }, [special]);

  const handleTriggerSpecial = () => {
    refetchSpecial();
  };

  const posOrderMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest("POST", "/api/pos/order", {});
    },
    onSuccess: () => {
      toast({
        title: "POS Order Sent",
        description: "Order has been sent to the kitchen and logged to GraceChain!",
      });
    },
  });

  const syncScalesMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest("POST", "/api/scales/sync", {});
    },
    onSuccess: (data: any) => {
      const scaleData = data.scales;
      toast({
        title: "CubitTek™ Scales Synced",
        description: `Prep: ${scaleData.prepScaleG.toFixed(1)}g | Bar: ${scaleData.barMatOz.toFixed(1)}oz | Shelf: ${scaleData.shelfMatLb.toFixed(1)}lb - Logged to GraceChain!`,
      });
    },
  });

  const handleSyncScales = () => {
    syncScalesMutation.mutate();
  };

  const handlePOSOrder = () => {
    posOrderMutation.mutate();
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="h-20 border-b border-border px-6 flex items-center justify-between sticky top-0 z-50 bg-background/95 backdrop-blur">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-primary to-accent flex items-center justify-center">
            <Zap className="w-6 h-6 text-primary-foreground" />
          </div>
          <div>
            <h1 className="text-2xl font-display font-bold text-foreground" data-testid="text-app-title">
              GraceNetOS™
            </h1>
            <p className="text-xs text-muted-foreground">Built on Faith | Powering Hospitality</p>
          </div>
        </div>
        <div className="text-right">
          <div className="text-lg font-mono font-semibold text-foreground" data-testid="text-current-time">
            {currentTime.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" })}
          </div>
          <div className="text-xs text-muted-foreground">
            {currentTime.toLocaleDateString("en-US", { month: "short", day: "numeric" })}
          </div>
        </div>
      </header>

      {/* CubitTek Branding */}
      <div className="h-24 border-b border-border bg-card flex items-center justify-center gap-8 px-6">
        <CubitTekLogo />
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-success animate-pulse" />
          <span className="text-xs font-mono text-success uppercase tracking-wider">Live Connection</span>
        </div>
      </div>

      {/* Main Grid */}
      <main className="max-w-[1920px] mx-auto p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-6">
          {/* Madekem - Sales */}
          <Card className="min-h-[280px] hover-elevate" data-testid="card-module-madekem">
            <CardHeader className="border-b border-card-border pb-4">
              <CardTitle className="flex items-center gap-2 text-lg">
                <Activity className="w-5 h-5 text-primary" />
                Madekem
                <Badge variant="outline" className="ml-auto text-xs">Sales</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="space-y-4">
                <div>
                  <div className="text-4xl font-mono font-bold text-success" data-testid="text-sales-today">
                    ${metrics?.salesToday.toLocaleString() || "0"}
                  </div>
                  <div className="text-sm text-muted-foreground mt-1">Sales Today</div>
                </div>
                <div className="h-12 bg-muted/30 rounded relative overflow-hidden">
                  <div
                    className="absolute inset-y-0 left-0 bg-gradient-to-r from-success/20 to-success/10 rounded"
                    style={{ width: `${Math.min(((metrics?.salesToday || 0) / 3000) * 100, 100)}%` }}
                  />
                  <div className="absolute inset-0 flex items-center justify-center text-xs font-mono text-muted-foreground">
                    Target: $3,000
                  </div>
                </div>
                <Button
                  className="w-full"
                  onClick={handlePOSOrder}
                  data-testid="button-pos-order"
                >
                  POS Order
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* CubitTek Scales */}
          <Card className="min-h-[280px] hover-elevate" data-testid="card-module-cubittek">
            <CardHeader className="border-b border-card-border pb-4">
              <CardTitle className="flex items-center gap-2 text-lg">
                <Scale className="w-5 h-5 text-primary" />
                CubitTek™ Scales
                <div className="ml-auto flex gap-1">
                  <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                  <div className="w-2 h-2 rounded-full bg-accent animate-pulse animation-delay-150" />
                  <div className="w-2 h-2 rounded-full bg-warning animate-pulse animation-delay-300" />
                </div>
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="space-y-4">
                <div className="grid grid-cols-3 gap-3">
                  <div className="text-center">
                    <div className="text-2xl font-mono font-bold text-primary" data-testid="text-scale-prep">
                      {((scales?.prepScaleG || 0) / 100).toFixed(1)}
                    </div>
                    <div className="text-xs text-muted-foreground mt-1">cg</div>
                  </div>
                  <div className="text-center border-x border-border">
                    <div className="text-2xl font-mono font-bold text-accent" data-testid="text-scale-bar">
                      {(scales?.barMatOz || 0).toFixed(1)}
                    </div>
                    <div className="text-xs text-muted-foreground mt-1">oz</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-mono font-bold text-warning" data-testid="text-scale-shelf">
                      {(scales?.shelfMatLb || 0).toFixed(1)}
                    </div>
                    <div className="text-xs text-muted-foreground mt-1">lb</div>
                  </div>
                </div>
                <div className="text-xs text-center text-muted-foreground font-mono">
                  Prep Scale | Bar Mat | Shelf Mat
                </div>
                <Button
                  variant="outline"
                  className="w-full"
                  onClick={handleSyncScales}
                  data-testid="button-sync-scales"
                >
                  Sync Scales
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Bio Provisions */}
          <Card className="min-h-[280px] hover-elevate" data-testid="card-module-bio">
            <CardHeader className="border-b border-card-border pb-4">
              <CardTitle className="flex items-center gap-2 text-lg">
                <Leaf className="w-5 h-5 text-success" />
                Bio Provisions
                <Badge variant="outline" className="ml-auto text-xs bg-success/10 text-success border-success/30">
                  Active
                </Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6 flex flex-col items-center justify-center">
              <div className="relative w-32 h-32 mb-4">
                <svg className="w-full h-full transform -rotate-90">
                  <circle
                    cx="64"
                    cy="64"
                    r="56"
                    stroke="currentColor"
                    strokeWidth="8"
                    fill="none"
                    className="text-muted"
                  />
                  <circle
                    cx="64"
                    cy="64"
                    r="56"
                    stroke="currentColor"
                    strokeWidth="8"
                    fill="none"
                    strokeDasharray={`${2 * Math.PI * 56}`}
                    strokeDashoffset={`${2 * Math.PI * 56 * (1 - ((metrics?.electancy || 0) / 100))}`}
                    className="text-success transition-all duration-500"
                  />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="text-3xl font-bold font-mono text-success" data-testid="text-electancy">
                    {metrics?.electancy || 0}%
                  </div>
                </div>
              </div>
              <div className="text-sm text-muted-foreground">Electancy</div>
              <div className="text-xs text-muted-foreground mt-1">Sustainability Score</div>
            </CardContent>
          </Card>

          {/* WhatSoup */}
          <Card className="min-h-[280px] hover-elevate" data-testid="card-module-whatsoup">
            <CardHeader className="border-b border-card-border pb-4">
              <CardTitle className="flex items-center gap-2 text-lg">
                <UtensilsCrossed className="w-5 h-5 text-warning" />
                WhatSoup
                <Badge variant="outline" className="ml-auto text-xs">Orders</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="space-y-4">
                <div>
                  <div className="text-4xl font-mono font-bold text-primary" data-testid="text-order-count">
                    {metrics?.orderCount || 0}
                  </div>
                  <div className="text-sm text-muted-foreground mt-1">Total Orders</div>
                </div>
                <div className="p-3 bg-muted/30 rounded-lg border border-border">
                  <div className="text-xs font-semibold text-foreground mb-1">AI Optimization</div>
                  <div className="text-xs text-muted-foreground">
                    Monitoring inventory for special opportunities
                  </div>
                </div>
                <Button
                  className="w-full bg-accent hover:bg-accent/90 text-accent-foreground"
                  onClick={handleTriggerSpecial}
                  data-testid="button-ai-special"
                >
                  Generate AI Special
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Media */}
          <Card className="min-h-[280px] hover-elevate" data-testid="card-module-media">
            <CardHeader className="border-b border-card-border pb-4">
              <CardTitle className="flex items-center gap-2 text-lg">
                <Newspaper className="w-5 h-5 text-info" />
                MEDIA
                <Badge variant="outline" className="ml-auto text-xs">News</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="space-y-3">
                <div className="p-3 bg-primary/5 border-l-4 border-primary rounded">
                  <div className="text-sm font-semibold text-foreground" data-testid="text-news-status">
                    {metrics?.newsStatus || "All Systems Operational"}
                  </div>
                  <div className="text-xs text-muted-foreground mt-1">Industry Trends</div>
                </div>
                <div className="space-y-2">
                  <div className="text-xs text-muted-foreground">Recent Updates:</div>
                  <div className="text-xs text-foreground">• Customer satisfaction up 12%</div>
                  <div className="text-xs text-foreground">• New menu items performing well</div>
                  <div className="text-xs text-foreground">• Supply chain optimized</div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Investor Hub */}
          <Card className="min-h-[280px] hover-elevate" data-testid="card-module-investor">
            <CardHeader className="border-b border-card-border pb-4">
              <CardTitle className="flex items-center gap-2 text-lg">
                <TrendingUp className="w-5 h-5 text-warning" />
                INVESTOR HUB
                <Badge variant="outline" className="ml-auto text-xs bg-warning/10 text-warning border-warning/30">
                  Growth
                </Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6 flex flex-col items-center justify-center">
              <div className="text-5xl font-mono font-bold text-warning mb-2" data-testid="text-roi">
                {metrics?.roi.toFixed(1) || "0.0"}%
              </div>
              <div className="text-sm text-muted-foreground mb-4">Return on Investment</div>
              <div className="w-full h-16 relative">
                <div className="absolute inset-0 flex items-end justify-around gap-1">
                  {[65, 72, 68, 78, 85, 82, metrics?.roi || 75].map((value, i) => (
                    <div key={i} className="flex-1 bg-warning/20 rounded-t relative overflow-hidden">
                      <div
                        className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-warning to-warning/50 rounded-t transition-all duration-300"
                        style={{ height: `${value}%` }}
                      />
                    </div>
                  ))}
                </div>
              </div>
              <div className="text-xs text-muted-foreground mt-2">7-Day Trend</div>
            </CardContent>
          </Card>
        </div>

        {/* Bottom Navigation */}
        <div className="fixed bottom-0 left-0 right-0 h-16 bg-card border-t border-border flex items-center justify-center gap-3 px-6 z-40">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setLocation("/inventory")}
            data-testid="button-nav-inventory"
          >
            <Activity className="w-4 h-4 mr-2" />
            Inventory
          </Button>
          <Button variant="ghost" size="sm" data-testid="button-nav-forecast">
            <TrendingUp className="w-4 h-4 mr-2" />
            Forecast
          </Button>
          <Button variant="ghost" size="sm" data-testid="button-nav-analytics">
            <Newspaper className="w-4 h-4 mr-2" />
            Analytics
          </Button>
          <Button variant="ghost" size="sm" data-testid="button-nav-settings">
            <Zap className="w-4 h-4 mr-2" />
            Settings
          </Button>
        </div>
      </main>

      {/* AI Special Modal */}
      {aiSpecial && (
        <AISpecialModal
          open={showSpecialModal}
          onClose={() => setShowSpecialModal(false)}
          special={aiSpecial}
        />
      )}
    </div>
  );
}

import { AlertTriangle, ArrowRight, TrendingDown } from "lucide-react";

interface Alert {
  product: string;
  sku: string;
  type: "critical" | "low";
  message: string;
  suggestedAction: string;
  quantity: number;
}

const alerts: Alert[] = [
  { product: "Whole Wheat Pasta 500g", sku: "PAS-112", type: "critical", message: "Stock at 8% of optimal level", suggestedAction: "Order 138 units", quantity: 138 },
  { product: "Greek Yogurt 500g", sku: "YOG-089", type: "critical", message: "Stock at 7% of optimal level", suggestedAction: "Order 112 units", quantity: 112 },
  { product: "Premium Olive Oil 500ml", sku: "OIL-023", type: "low", message: "Below reorder point (80)", suggestedAction: "Order 155 units", quantity: 155 },
  { product: "Basmati Rice 2kg", sku: "RIC-034", type: "low", message: "Below reorder point (60)", suggestedAction: "Order 152 units", quantity: 152 },
];

const typeConfig = {
  critical: { badge: "bg-critical/10 text-critical", icon: "text-critical" },
  low: { badge: "bg-warning/10 text-warning", icon: "text-warning" },
};

const StockAlerts = () => {
  return (
    <div className="bg-card rounded-xl border border-border">
      <div className="px-5 py-4 border-b border-border flex items-center justify-between">
        <div className="flex items-center gap-2">
          <AlertTriangle className="h-4 w-4 text-warning" />
          <h3 className="text-sm font-semibold font-display text-card-foreground">
            Smart Reorder Suggestions
          </h3>
        </div>
        <span className="text-xs text-muted-foreground">
          {alerts.length} actions needed
        </span>
      </div>
      <div className="divide-y divide-border">
        {alerts.map((alert) => {
          const config = typeConfig[alert.type];
          return (
            <div key={alert.sku} className="px-5 py-4 flex items-center gap-4 hover:bg-secondary/30 transition-colors">
              <div className={`p-2 rounded-lg ${alert.type === "critical" ? "bg-critical/10" : "bg-warning/10"}`}>
                <TrendingDown className={`h-4 w-4 ${config.icon}`} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <p className="text-sm font-medium text-card-foreground">{alert.product}</p>
                  <span className={`px-1.5 py-0.5 rounded text-[10px] font-semibold uppercase ${config.badge}`}>
                    {alert.type}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground mt-0.5">{alert.message}</p>
              </div>
              <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary/10 text-primary text-xs font-medium hover:bg-primary/20 transition-colors whitespace-nowrap">
                {alert.suggestedAction}
                <ArrowRight className="h-3 w-3" />
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default StockAlerts;

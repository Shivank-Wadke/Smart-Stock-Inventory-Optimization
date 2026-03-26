import AppShell from "@/components/AppShell";
import StockAlerts from "@/components/StockAlerts";

const Alerts = () => (
  <AppShell>
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold font-display text-foreground">Alerts</h1>
        <p className="text-sm text-muted-foreground mt-1">Stock alerts and smart reorder suggestions</p>
      </div>
      <StockAlerts />
    </div>
  </AppShell>
);

export default Alerts;

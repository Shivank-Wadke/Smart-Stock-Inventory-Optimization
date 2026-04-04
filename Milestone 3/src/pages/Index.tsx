import AppShell from "@/components/AppShell";
import StatsGrid from "@/components/StatsGrid";
import StockCharts from "@/components/StockCharts";
import InventoryTable from "@/components/InventoryTable";
import StockAlerts from "@/components/StockAlerts";

const Index = () => {
  return (
    <AppShell>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold font-display text-foreground">
            Dashboard
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Real-time inventory insights and optimization recommendations
          </p>
        </div>
        <StatsGrid />
        <StockCharts />
        <InventoryTable />
        <StockAlerts />
      </div>
    </AppShell>
  );
};

export default Index;

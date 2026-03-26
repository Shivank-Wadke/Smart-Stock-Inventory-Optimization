import AppShell from "@/components/AppShell";
import StockCharts from "@/components/StockCharts";
import StatsGrid from "@/components/StatsGrid";

const Analytics = () => (
  <AppShell>
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold font-display text-foreground">Analytics</h1>
        <p className="text-sm text-muted-foreground mt-1">Visualize trends and stock performance</p>
      </div>
      <StatsGrid />
      <StockCharts />
    </div>
  </AppShell>
);

export default Analytics;

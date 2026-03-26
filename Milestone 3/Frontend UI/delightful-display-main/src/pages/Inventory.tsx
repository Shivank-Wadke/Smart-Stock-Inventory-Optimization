import AppShell from "@/components/AppShell";
import InventoryTable from "@/components/InventoryTable";
import StockActions from "@/components/StockActions";

const Inventory = () => (
  <AppShell>
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold font-display text-foreground">Inventory</h1>
          <p className="text-sm text-muted-foreground mt-1">Manage your stock levels and products</p>
        </div>
        <StockActions />
      </div>
      <InventoryTable />
    </div>
  </AppShell>
);

export default Inventory;

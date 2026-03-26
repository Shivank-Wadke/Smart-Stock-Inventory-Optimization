import { useState } from "react";
import { ArrowUpDown, MoreHorizontal } from "lucide-react";
import { useInventory, type Status } from "@/contexts/InventoryContext";

const statusConfig: Record<Status, { label: string; className: string }> = {
  optimal: { label: "Optimal", className: "bg-success/10 text-success" },
  low: { label: "Low", className: "bg-warning/10 text-warning" },
  critical: { label: "Critical", className: "bg-critical/10 text-critical" },
  overstock: { label: "Overstock", className: "bg-info/10 text-info" },
};

const filters: { label: string; value: string }[] = [
  { label: "All", value: "all" },
  { label: "Critical", value: "critical" },
  { label: "Low", value: "low" },
  { label: "Optimal", value: "optimal" },
  { label: "Overstock", value: "overstock" },
];

const InventoryTable = () => {
  const { products } = useInventory();
  const [filter, setFilter] = useState("all");
  const [sortAsc, setSortAsc] = useState(true);

  const filtered = products
    .filter((p) => filter === "all" || p.status === filter)
    .sort((a, b) => (sortAsc ? a.name.localeCompare(b.name) : b.name.localeCompare(a.name)));

  return (
    <div className="bg-card rounded-xl border border-border">
      <div className="px-5 py-4 border-b border-border flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <h3 className="text-sm font-semibold font-display text-card-foreground">Inventory Overview</h3>
        <div className="flex gap-1.5">
          {filters.map((f) => (
            <button
              key={f.value}
              onClick={() => setFilter(f.value)}
              className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${
                filter === f.value
                  ? "bg-primary text-primary-foreground"
                  : "bg-secondary text-secondary-foreground hover:bg-secondary/80"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border">
              <th className="text-left px-5 py-3 text-xs font-medium text-muted-foreground">
                <button onClick={() => setSortAsc(!sortAsc)} className="flex items-center gap-1 hover:text-foreground transition-colors">
                  Product <ArrowUpDown className="h-3 w-3" />
                </button>
              </th>
              <th className="text-left px-5 py-3 text-xs font-medium text-muted-foreground">SKU</th>
              <th className="text-left px-5 py-3 text-xs font-medium text-muted-foreground">Category</th>
              <th className="text-left px-5 py-3 text-xs font-medium text-muted-foreground">Stock</th>
              <th className="text-left px-5 py-3 text-xs font-medium text-muted-foreground">Reorder Pt</th>
              <th className="text-left px-5 py-3 text-xs font-medium text-muted-foreground">Optimal</th>
              <th className="text-left px-5 py-3 text-xs font-medium text-muted-foreground">Unit Cost</th>
              <th className="text-left px-5 py-3 text-xs font-medium text-muted-foreground">Status</th>
              <th className="px-5 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((product) => {
              const stockPercent = (product.currentStock / product.optimalStock) * 100;
              const barColor =
                stockPercent > 100 ? "bg-info" : stockPercent > 50 ? "bg-success" : stockPercent > 25 ? "bg-warning" : "bg-critical";
              return (
                <tr key={product.id} className="border-b border-border last:border-0 hover:bg-secondary/30 transition-colors">
                  <td className="px-5 py-3 font-medium text-card-foreground">{product.name}</td>
                  <td className="px-5 py-3 text-muted-foreground font-mono text-xs">{product.sku}</td>
                  <td className="px-5 py-3 text-muted-foreground">{product.category}</td>
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-2">
                      <span className="text-card-foreground font-medium w-8">{product.currentStock}</span>
                      <div className="flex-1 h-1.5 bg-secondary rounded-full overflow-hidden max-w-[80px]">
                        <div className={`h-full rounded-full ${barColor}`} style={{ width: `${Math.min(stockPercent, 100)}%` }} />
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-3 text-muted-foreground">{product.reorderPoint}</td>
                  <td className="px-5 py-3 text-muted-foreground">{product.optimalStock}</td>
                  <td className="px-5 py-3 text-muted-foreground">${product.unitCost.toFixed(2)}</td>
                  <td className="px-5 py-3">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${statusConfig[product.status].className}`}>
                      {statusConfig[product.status].label}
                    </span>
                  </td>
                  <td className="px-5 py-3">
                    <button className="p-1 rounded hover:bg-secondary transition-colors">
                      <MoreHorizontal className="h-4 w-4 text-muted-foreground" />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default InventoryTable;

import { useState } from "react";
import { Plus, Minus, X } from "lucide-react";
import { useInventory } from "@/contexts/InventoryContext";

const categories = ["Beverages", "Condiments", "Grains", "Dairy", "Dairy Alt", "Snacks", "Frozen"];

const StockActions = () => {
  const [showAdd, setShowAdd] = useState(false);
  const [showSell, setShowSell] = useState(false);

  return (
    <>
      <div className="flex gap-2">
        <button
          onClick={() => setShowAdd(true)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors"
        >
          <Plus className="h-4 w-4" /> Add Stock
        </button>
        <button
          onClick={() => setShowSell(true)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-secondary text-secondary-foreground text-sm font-medium hover:bg-secondary/80 transition-colors"
        >
          <Minus className="h-4 w-4" /> Sell Stock
        </button>
      </div>

      {showAdd && <AddStockModal onClose={() => setShowAdd(false)} />}
      {showSell && <SellStockModal onClose={() => setShowSell(false)} />}
    </>
  );
};

const AddStockModal = ({ onClose }: { onClose: () => void }) => {
  const { addStock } = useInventory();
  const [form, setForm] = useState({
    name: "", sku: "", category: categories[0], currentStock: "", reorderPoint: "", optimalStock: "", unitCost: "",
  });
  const [error, setError] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!form.name.trim() || !form.sku.trim()) {
      setError("Product name and SKU are required");
      return;
    }
    const stock = parseInt(form.currentStock);
    const reorder = parseInt(form.reorderPoint);
    const optimal = parseInt(form.optimalStock);
    const cost = parseFloat(form.unitCost);
    if (isNaN(stock) || isNaN(reorder) || isNaN(optimal) || isNaN(cost) || stock < 0 || reorder < 0 || optimal < 0 || cost < 0) {
      setError("Please enter valid positive numbers");
      return;
    }
    addStock({
      name: form.name.trim(),
      sku: form.sku.trim().toUpperCase(),
      category: form.category,
      currentStock: stock,
      reorderPoint: reorder,
      optimalStock: optimal,
      unitCost: cost,
    });
    onClose();
  };

  return (
    <ModalWrapper title="Add New Stock" onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <Field label="Product Name" value={form.name} onChange={(v) => setForm({ ...form, name: v })} placeholder="e.g. Organic Coffee Beans" />
        <div className="grid grid-cols-2 gap-3">
          <Field label="SKU / Product Code" value={form.sku} onChange={(v) => setForm({ ...form, sku: v })} placeholder="e.g. COF-001" />
          <div>
            <label className="text-sm font-medium text-foreground mb-1.5 block">Category</label>
            <select
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="w-full h-10 px-3 rounded-lg border border-input bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            >
              {categories.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-3">
          <Field label="Initial Stock" value={form.currentStock} onChange={(v) => setForm({ ...form, currentStock: v })} type="number" placeholder="0" />
          <Field label="Reorder Point" value={form.reorderPoint} onChange={(v) => setForm({ ...form, reorderPoint: v })} type="number" placeholder="0" />
          <Field label="Optimal Stock" value={form.optimalStock} onChange={(v) => setForm({ ...form, optimalStock: v })} type="number" placeholder="0" />
        </div>
        <Field label="Unit Cost ($)" value={form.unitCost} onChange={(v) => setForm({ ...form, unitCost: v })} type="number" placeholder="0.00" />
        {error && <p className="text-sm text-destructive bg-destructive/10 px-3 py-2 rounded-lg">{error}</p>}
        <button type="submit" className="w-full h-10 rounded-lg bg-primary text-primary-foreground font-medium text-sm hover:bg-primary/90 transition-colors">
          Add Product
        </button>
      </form>
    </ModalWrapper>
  );
};

const SellStockModal = ({ onClose }: { onClose: () => void }) => {
  const { products, sellStock } = useInventory();
  const [sku, setSku] = useState("");
  const [quantity, setQuantity] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const selectedProduct = products.find((p) => p.sku === sku);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    const qty = parseInt(quantity);
    if (!sku) { setError("Please select a product"); return; }
    if (isNaN(qty) || qty <= 0) { setError("Enter a valid quantity"); return; }
    if (selectedProduct && qty > selectedProduct.currentStock) {
      setError(`Insufficient stock. Available: ${selectedProduct.currentStock}`);
      return;
    }
    const ok = sellStock(sku, qty);
    if (ok) {
      setSuccess(`Sold ${qty} units of ${sku}`);
      setQuantity("");
      setTimeout(onClose, 1200);
    } else {
      setError("Failed to process sale");
    }
  };

  return (
    <ModalWrapper title="Sell Stock" onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="text-sm font-medium text-foreground mb-1.5 block">Select Product</label>
          <select
            value={sku}
            onChange={(e) => setSku(e.target.value)}
            className="w-full h-10 px-3 rounded-lg border border-input bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-ring"
          >
            <option value="">Choose a product...</option>
            {products.map((p) => (
              <option key={p.sku} value={p.sku}>{p.name} ({p.sku}) — Stock: {p.currentStock}</option>
            ))}
          </select>
        </div>
        {selectedProduct && (
          <div className="bg-secondary/50 rounded-lg p-3 text-xs text-muted-foreground space-y-1">
            <p>Current Stock: <span className="font-semibold text-foreground">{selectedProduct.currentStock}</span></p>
            <p>Unit Cost: <span className="font-semibold text-foreground">${selectedProduct.unitCost.toFixed(2)}</span></p>
          </div>
        )}
        <Field label="Quantity to Sell" value={quantity} onChange={setQuantity} type="number" placeholder="0" />
        {error && <p className="text-sm text-destructive bg-destructive/10 px-3 py-2 rounded-lg">{error}</p>}
        {success && <p className="text-sm text-success bg-success/10 px-3 py-2 rounded-lg">{success}</p>}
        <button type="submit" className="w-full h-10 rounded-lg bg-primary text-primary-foreground font-medium text-sm hover:bg-primary/90 transition-colors">
          Confirm Sale
        </button>
      </form>
    </ModalWrapper>
  );
};

const ModalWrapper = ({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) => (
  <div className="fixed inset-0 z-50 flex items-center justify-center">
    <div className="absolute inset-0 bg-foreground/40 backdrop-blur-sm" onClick={onClose} />
    <div className="relative bg-card rounded-2xl border border-border shadow-xl w-full max-w-lg mx-4 p-6">
      <div className="flex items-center justify-between mb-5">
        <h2 className="text-lg font-semibold font-display text-card-foreground">{title}</h2>
        <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-secondary transition-colors">
          <X className="h-4 w-4 text-muted-foreground" />
        </button>
      </div>
      {children}
    </div>
  </div>
);

const Field = ({ label, value, onChange, type = "text", placeholder }: { label: string; value: string; onChange: (v: string) => void; type?: string; placeholder?: string }) => (
  <div>
    <label className="text-sm font-medium text-foreground mb-1.5 block">{label}</label>
    <input
      type={type}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      maxLength={100}
      className="w-full h-10 px-3 rounded-lg border border-input bg-background text-foreground text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
    />
  </div>
);

export default StockActions;

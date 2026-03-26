import { createContext, useContext, useState, ReactNode } from "react";

export type Status = "optimal" | "low" | "critical" | "overstock";

export interface Product {
  id: number;
  name: string;
  sku: string;
  category: string;
  currentStock: number;
  reorderPoint: number;
  optimalStock: number;
  unitCost: number;
  status: Status;
}

const initialProducts: Product[] = [
  { id: 1, name: "Organic Coffee Beans 1kg", sku: "COF-001", category: "Beverages", currentStock: 342, reorderPoint: 100, optimalStock: 400, unitCost: 12.5, status: "optimal" },
  { id: 2, name: "Premium Olive Oil 500ml", sku: "OIL-023", category: "Condiments", currentStock: 45, reorderPoint: 80, optimalStock: 200, unitCost: 8.99, status: "low" },
  { id: 3, name: "Whole Wheat Pasta 500g", sku: "PAS-112", category: "Grains", currentStock: 12, reorderPoint: 50, optimalStock: 150, unitCost: 2.49, status: "critical" },
  { id: 4, name: "Almond Milk 1L", sku: "MLK-045", category: "Dairy Alt", currentStock: 580, reorderPoint: 100, optimalStock: 300, unitCost: 3.99, status: "overstock" },
  { id: 5, name: "Dark Chocolate Bar 100g", sku: "CHO-067", category: "Snacks", currentStock: 198, reorderPoint: 75, optimalStock: 250, unitCost: 4.5, status: "optimal" },
  { id: 6, name: "Basmati Rice 2kg", sku: "RIC-034", category: "Grains", currentStock: 28, reorderPoint: 60, optimalStock: 180, unitCost: 5.99, status: "low" },
  { id: 7, name: "Greek Yogurt 500g", sku: "YOG-089", category: "Dairy", currentStock: 8, reorderPoint: 40, optimalStock: 120, unitCost: 3.29, status: "critical" },
  { id: 8, name: "Sparkling Water 12pk", sku: "WAT-012", category: "Beverages", currentStock: 445, reorderPoint: 80, optimalStock: 200, unitCost: 6.99, status: "overstock" },
];

function computeStatus(current: number, reorder: number, optimal: number): Status {
  if (current <= reorder * 0.3) return "critical";
  if (current <= reorder) return "low";
  if (current > optimal * 1.3) return "overstock";
  return "optimal";
}

interface InventoryContextType {
  products: Product[];
  addStock: (product: Omit<Product, "id" | "status">) => void;
  sellStock: (sku: string, quantity: number) => boolean;
  restockProduct: (sku: string, quantity: number) => boolean;
}

const InventoryContext = createContext<InventoryContextType>({} as InventoryContextType);

export const InventoryProvider = ({ children }: { children: ReactNode }) => {
  const [products, setProducts] = useState<Product[]>(initialProducts);

  const addStock = (product: Omit<Product, "id" | "status">) => {
    const status = computeStatus(product.currentStock, product.reorderPoint, product.optimalStock);
    setProducts((prev) => [
      ...prev,
      { ...product, id: Date.now(), status },
    ]);
  };

  const sellStock = (sku: string, quantity: number) => {
    const product = products.find((p) => p.sku === sku);
    if (!product || product.currentStock < quantity) return false;
    setProducts((prev) =>
      prev.map((p) => {
        if (p.sku !== sku) return p;
        const newStock = p.currentStock - quantity;
        return { ...p, currentStock: newStock, status: computeStatus(newStock, p.reorderPoint, p.optimalStock) };
      })
    );
    return true;
  };

  const restockProduct = (sku: string, quantity: number) => {
    const product = products.find((p) => p.sku === sku);
    if (!product) return false;
    setProducts((prev) =>
      prev.map((p) => {
        if (p.sku !== sku) return p;
        const newStock = p.currentStock + quantity;
        return { ...p, currentStock: newStock, status: computeStatus(newStock, p.reorderPoint, p.optimalStock) };
      })
    );
    return true;
  };

  return (
    <InventoryContext.Provider value={{ products, addStock, sellStock, restockProduct }}>
      {children}
    </InventoryContext.Provider>
  );
};

export const useInventory = () => useContext(InventoryContext);

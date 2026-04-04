import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
} from "recharts";

const categoryData = [
  { name: "Beverages", stock: 1230, value: 45000 },
  { name: "Grains", stock: 890, value: 28000 },
  { name: "Dairy", stock: 650, value: 32000 },
  { name: "Snacks", stock: 520, value: 18000 },
  { name: "Condiments", stock: 380, value: 15000 },
  { name: "Frozen", stock: 290, value: 22000 },
];

const statusData = [
  { name: "Optimal", value: 65, color: "hsl(152, 60%, 42%)" },
  { name: "Low Stock", value: 18, color: "hsl(38, 92%, 55%)" },
  { name: "Critical", value: 8, color: "hsl(0, 72%, 51%)" },
  { name: "Overstock", value: 9, color: "hsl(210, 80%, 52%)" },
];

const trendData = [
  { month: "Sep", stockLevel: 82, turnover: 3.8 },
  { month: "Oct", stockLevel: 78, turnover: 4.0 },
  { month: "Nov", stockLevel: 85, turnover: 4.1 },
  { month: "Dec", stockLevel: 91, turnover: 4.5 },
  { month: "Jan", stockLevel: 88, turnover: 4.2 },
  { month: "Feb", stockLevel: 86, turnover: 4.2 },
];

const chartTooltipStyle = {
  background: "hsl(0, 0%, 100%)",
  border: "1px solid hsl(220, 16%, 88%)",
  borderRadius: "8px",
  fontSize: "12px",
};

const axisTick = { fontSize: 11, fill: "hsl(220, 10%, 50%)" };

const StockCharts = () => {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
      {/* Bar Chart */}
      <div className="bg-card rounded-xl border border-border p-5">
        <h3 className="text-sm font-semibold font-display text-card-foreground mb-4">
          Stock by Category
        </h3>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={categoryData}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(220, 16%, 88%)" />
            <XAxis dataKey="name" tick={axisTick} />
            <YAxis tick={axisTick} />
            <Tooltip contentStyle={chartTooltipStyle} />
            <Bar dataKey="stock" fill="hsl(152, 60%, 42%)" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Pie Chart */}
      <div className="bg-card rounded-xl border border-border p-5">
        <h3 className="text-sm font-semibold font-display text-card-foreground mb-4">
          Status Distribution
        </h3>
        <ResponsiveContainer width="100%" height={220}>
          <PieChart>
            <Pie
              data={statusData}
              cx="50%"
              cy="50%"
              innerRadius={50}
              outerRadius={80}
              paddingAngle={3}
              dataKey="value"
            >
              {statusData.map((entry, index) => (
                <Cell key={index} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip contentStyle={chartTooltipStyle} />
          </PieChart>
        </ResponsiveContainer>
        <div className="flex flex-wrap gap-3 mt-2 justify-center">
          {statusData.map((s) => (
            <div key={s.name} className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
              <span className="w-2.5 h-2.5 rounded-full" style={{ background: s.color }} />
              {s.name} ({s.value}%)
            </div>
          ))}
        </div>
      </div>

      {/* Line Chart */}
      <div className="bg-card rounded-xl border border-border p-5">
        <h3 className="text-sm font-semibold font-display text-card-foreground mb-4">
          Stock Level Trend
        </h3>
        <ResponsiveContainer width="100%" height={220}>
          <LineChart data={trendData}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(220, 16%, 88%)" />
            <XAxis dataKey="month" tick={axisTick} />
            <YAxis tick={axisTick} />
            <Tooltip contentStyle={chartTooltipStyle} />
            <Line
              type="monotone"
              dataKey="stockLevel"
              stroke="hsl(152, 60%, 42%)"
              strokeWidth={2}
              dot={{ fill: "hsl(152, 60%, 42%)", r: 3 }}
            />
            <Line
              type="monotone"
              dataKey="turnover"
              stroke="hsl(210, 80%, 52%)"
              strokeWidth={2}
              dot={{ fill: "hsl(210, 80%, 52%)", r: 3 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default StockCharts;

import { Package, TrendingUp, AlertTriangle, DollarSign } from "lucide-react";

const stats = [
  {
    title: "Total SKUs",
    value: "2,847",
    change: "+12%",
    trend: "up" as const,
    icon: Package,
    color: "text-info",
    bg: "bg-info/10",
  },
  {
    title: "Stock Value",
    value: "$1.2M",
    change: "+8.3%",
    trend: "up" as const,
    icon: DollarSign,
    color: "text-success",
    bg: "bg-success/10",
  },
  {
    title: "Turnover Rate",
    value: "4.2x",
    change: "+0.6",
    trend: "up" as const,
    icon: TrendingUp,
    color: "text-primary",
    bg: "bg-primary/10",
  },
  {
    title: "Low Stock Alerts",
    value: "23",
    change: "+5",
    trend: "down" as const,
    icon: AlertTriangle,
    color: "text-warning",
    bg: "bg-warning/10",
  },
];

const StatsGrid = () => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {stats.map((stat) => (
        <div
          key={stat.title}
          className="bg-card rounded-xl border border-border p-5 flex items-start justify-between transition-shadow hover:shadow-sm"
        >
          <div>
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
              {stat.title}
            </p>
            <p className="text-2xl font-bold font-display text-card-foreground mt-1">
              {stat.value}
            </p>
            <p
              className={`text-xs mt-1 font-medium ${
                stat.trend === "up" ? "text-success" : "text-critical"
              }`}
            >
              {stat.change}{" "}
              <span className="text-muted-foreground font-normal">
                vs last month
              </span>
            </p>
          </div>
          <div className={`${stat.bg} p-2.5 rounded-lg`}>
            <stat.icon className={`h-5 w-5 ${stat.color}`} />
          </div>
        </div>
      ))}
    </div>
  );
};

export default StatsGrid;

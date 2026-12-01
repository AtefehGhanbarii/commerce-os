import type { LucideIcon } from "lucide-react";

interface StatCardProps {
  title: string;
  value: string;
  change: string;
  description: string;
  icon: LucideIcon;
  trend: "up" | "down";
}

export function StatCard({
  title,
  value,
  change,
  description,
  icon: Icon,
  trend,
}: StatCardProps) {
  const isPositive = trend === "up";

  return (
    <div className="rounded-xl border border-border bg-background p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">{title}</p>

        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-secondary">
          <Icon size={20} className="text-secondary-foreground" />
        </div>
      </div>

      <div className="mt-5">
        <h3 className="text-2xl font-bold tracking-tight">{value}</h3>
      </div>

      <div className="mt-4 flex items-center gap-2 text-xs">
        <span
          className={
            isPositive
              ? "font-semibold text-success"
              : "font-semibold text-danger"
          }
        >
          {change}
        </span>

        <span className="text-muted-foreground">{description}</span>
      </div>
    </div>
  );
}

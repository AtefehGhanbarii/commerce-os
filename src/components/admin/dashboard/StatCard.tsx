import type { LucideIcon } from "lucide-react";

interface StatCardProps {
  title: string;
  value: string;
  description: string;
  icon: LucideIcon;
}

export function StatCard({
  title,
  value,
  description,
  icon: Icon,
}: StatCardProps) {
  return (
    <div className="min-w-0 rounded-xl border border-border bg-background p-5">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">{title}</p>

        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-secondary">
          <Icon size={20} className="text-secondary-foreground" />
        </div>
      </div>

      <div className="mt-5">
        <h3 className="break-words text-xl font-bold tracking-tight sm:text-2xl">
          {value}
        </h3>
      </div>

      <p className="mt-4 text-xs leading-6 text-muted-foreground">
        {description}
      </p>
    </div>
  );
}

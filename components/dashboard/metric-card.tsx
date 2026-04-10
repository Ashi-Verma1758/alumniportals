import type { LucideIcon } from "lucide-react";

interface MetricCardProps {
  detail: React.ReactNode;
  icon: LucideIcon;
  label: string;
  tone: "amber" | "jade" | "slate";
  value: number;
}

export function MetricCard({ detail, icon: Icon, label, tone, value }: MetricCardProps) {
  const getToneClasses = () => {
    switch (tone) {
      case "amber":
        return "text-secondary border-border hover:border-secondary shadow-sm";
      case "jade":
        return "text-primary border-border hover:border-primary shadow-sm";
      default:
        return "text-foreground border-border hover:border-foreground shadow-sm";
    }
  };

  const toneClass = getToneClasses();

  return (
    <div className={`ghost-border bg-card p-6 border transition-all duration-300 group ${toneClass}`}>
      <div className="flex items-center gap-3 mb-4">
        <Icon className="w-4 h-4 opacity-70 group-hover:opacity-100 transition-opacity" />
        <span className="label-mono font-bold">{label}</span>
      </div>
      <p className="font-serif text-5xl font-bold text-foreground">{value.toLocaleString()}</p>
      <p className="mt-4 text-xs font-serif text-muted-foreground leading-relaxed uppercase tracking-widest">{detail}</p>
    </div>
  );
}

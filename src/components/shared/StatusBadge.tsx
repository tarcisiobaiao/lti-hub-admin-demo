import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const variantStyles: Record<string, string> = {
  success: "bg-success/10 text-success border-success/20",
  warning: "bg-warning/10 text-warning border-warning/20",
  error: "bg-destructive/10 text-destructive border-destructive/20",
  info: "bg-info/10 text-info border-info/20",
  active: "bg-success/10 text-success border-success/20",
  inactive: "bg-muted text-muted-foreground border-border",
  draft: "bg-warning/10 text-warning border-warning/20",
  published: "bg-success/10 text-success border-success/20",
  closed: "bg-muted text-muted-foreground border-border",
  default: "bg-muted text-muted-foreground border-border",
};

interface StatusBadgeProps {
  status: string;
  variant?: string;
  className?: string;
}

export function StatusBadge({ status, variant, className }: StatusBadgeProps) {
  const key = variant || status.toLowerCase();
  const style = variantStyles[key] || variantStyles.default;

  return (
    <Badge variant="outline" className={cn("text-xs font-medium", style, className)}>
      {status}
    </Badge>
  );
}

import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface StatusBadgeProps {
  status: "pending" | "uploaded" | "synced" | "failed" | "processing";
  className?: string;
}

const statusConfig = {
  pending: {
    label: "Pending",
    variant: "secondary" as const,
    className: "bg-secondary text-secondary-foreground",
  },
  uploaded: {
    label: "Uploaded",
    variant: "default" as const,
    className: "bg-info text-info-foreground",
  },
  synced: {
    label: "Synced",
    variant: "default" as const,
    className: "bg-success text-success-foreground",
  },
  failed: {
    label: "Failed",
    variant: "destructive" as const,
    className: "bg-destructive text-destructive-foreground",
  },
  processing: {
    label: "Processing",
    variant: "default" as const,
    className: "bg-warning text-warning-foreground animate-pulse",
  },
};

export const StatusBadge = ({ status, className }: StatusBadgeProps) => {
  const config = statusConfig[status];
  
  return (
    <Badge 
      variant={config.variant}
      className={cn(config.className, className)}
    >
      {config.label}
    </Badge>
  );
};
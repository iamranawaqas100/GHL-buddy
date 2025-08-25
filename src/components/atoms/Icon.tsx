import { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface IconProps {
  icon: LucideIcon;
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  variant?: "default" | "primary" | "secondary" | "muted" | "success" | "warning" | "destructive";
  className?: string;
}

const sizeClasses = {
  xs: "h-3 w-3",
  sm: "h-4 w-4",
  md: "h-5 w-5",
  lg: "h-6 w-6",
  xl: "h-8 w-8",
};

const variantClasses = {
  default: "text-foreground",
  primary: "text-primary",
  secondary: "text-secondary-foreground",
  muted: "text-muted-foreground",
  success: "text-success",
  warning: "text-warning",
  destructive: "text-destructive",
};

export const Icon = ({ 
  icon: IconComponent, 
  size = "md", 
  variant = "default",
  className,
  ...props 
}: IconProps) => {
  return (
    <IconComponent 
      className={cn(
        sizeClasses[size],
        variantClasses[variant],
        className
      )}
      {...props}
    />
  );
};
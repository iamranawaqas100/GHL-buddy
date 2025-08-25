import { cn } from "@/lib/utils";

interface LogoProps {
  size?: "sm" | "md" | "lg";
  variant?: "default" | "white" | "dark";
  className?: string;
}

const sizeClasses = {
  sm: "h-8 w-auto",
  md: "h-10 w-auto",
  lg: "h-12 w-auto",
};

export const Logo = ({ size = "md", variant = "default", className }: LogoProps) => {
  return (
    <div className={cn("flex items-center space-x-2", className)}>
      <div className="relative">
        <div className="h-8 w-8 rounded-lg bg-gradient-primary shadow-elegant flex items-center justify-center">
          <span className="text-primary-foreground font-bold text-lg">R</span>
        </div>
      </div>
      <div className="flex flex-col">
        <span className={cn(
          "font-bold leading-none",
          variant === "white" ? "text-white" : 
          variant === "dark" ? "text-foreground" : "text-foreground",
          size === "sm" ? "text-lg" : size === "lg" ? "text-2xl" : "text-xl"
        )}>
          Review Engine
        </span>
        <span className={cn(
          "text-xs leading-none",
          variant === "white" ? "text-white/70" : 
          variant === "dark" ? "text-muted-foreground" : "text-muted-foreground"
        )}>
          Onboarding Dashboard
        </span>
      </div>
    </div>
  );
};
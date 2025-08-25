import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { Icon } from "@/components/atoms/Icon";
import { AlertCircle, CheckCircle } from "lucide-react";

interface FormFieldProps {
  label: string;
  id: string;
  type?: "text" | "email" | "tel" | "textarea";
  placeholder?: string;
  value?: string;
  error?: string;
  success?: boolean;
  required?: boolean;
  disabled?: boolean;
  className?: string;
  onChange?: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
}

export const FormField = ({
  label,
  id,
  type = "text",
  placeholder,
  value,
  error,
  success,
  required,
  disabled,
  className,
  onChange,
}: FormFieldProps) => {
  const InputComponent = type === "textarea" ? Textarea : Input;
  
  return (
    <div className={cn("space-y-2", className)}>
      <Label 
        htmlFor={id}
        className={cn(
          "text-sm font-medium",
          error ? "text-destructive" : "text-foreground"
        )}
      >
        {label}
        {required && <span className="text-destructive ml-1">*</span>}
      </Label>
      
      <div className="relative">
        <InputComponent
          id={id}
          type={type === "textarea" ? undefined : type}
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          disabled={disabled}
          className={cn(
            "transition-smooth",
            error && "border-destructive focus-visible:ring-destructive",
            success && "border-success focus-visible:ring-success",
            "pr-10"
          )}
        />
        
        {(error || success) && (
          <div className="absolute right-3 top-1/2 -translate-y-1/2">
            {error ? (
              <Icon icon={AlertCircle} size="sm" variant="destructive" />
            ) : (
              <Icon icon={CheckCircle} size="sm" variant="success" />
            )}
          </div>
        )}
      </div>
      
      {error && (
        <p className="text-sm text-destructive animate-slide-up">
          {error}
        </p>
      )}
    </div>
  );
};
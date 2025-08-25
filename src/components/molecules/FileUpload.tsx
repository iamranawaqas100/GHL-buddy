import { useCallback, useState, useRef } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/atoms/Icon";
import { Upload, FileText, X, AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";

interface FileUploadProps {
  onFileSelect: (file: File) => void;
  onFileRemove?: () => void;
  accept?: string;
  maxSize?: number; // in MB
  selectedFile?: File | null;
  error?: string;
  disabled?: boolean;
  className?: string;
}

export const FileUpload = ({
  onFileSelect,
  onFileRemove,
  accept = ".csv",
  maxSize = 5,
  selectedFile,
  error,
  disabled,
  className,
}: FileUploadProps) => {
  const [dragActive, setDragActive] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (disabled) return;

    const files = e.dataTransfer.files;
    if (files && files[0]) {
      const file = files[0];
      if (file.size > maxSize * 1024 * 1024) {
        return; // Handle error in parent component
      }
      onFileSelect(file);
    }
  }, [disabled, maxSize, onFileSelect]);

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (disabled) return;

    const files = e.target.files;
    if (files && files[0]) {
      const file = files[0];
      if (file.size > maxSize * 1024 * 1024) {
        return; // Handle error in parent component
      }
      onFileSelect(file);
    }
  };

  if (selectedFile) {
    return (
      <Card className={cn(
        "p-4 border-border bg-gradient-card shadow-card",
        error && "border-destructive",
        className
      )}>
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="h-10 w-10 rounded-lg bg-success/10 flex items-center justify-center">
              <Icon icon={FileText} size="sm" variant="success" />
            </div>
            <div>
              <p className="font-medium text-foreground">{selectedFile.name}</p>
              <p className="text-sm text-muted-foreground">
                {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
              </p>
            </div>
          </div>
          
          {onFileRemove && (
            <Button
              variant="ghost"
              size="sm"
              onClick={onFileRemove}
              disabled={disabled}
              className="text-muted-foreground hover:text-destructive"
            >
              <Icon icon={X} size="sm" />
            </Button>
          )}
        </div>
        
        {error && (
          <div className="flex items-center space-x-2 mt-3 text-sm text-destructive">
            <Icon icon={AlertCircle} size="xs" />
            <span>{error}</span>
          </div>
        )}
      </Card>
    );
  }

  return (
    <Card
      className={cn(
        "border-2 border-dashed transition-smooth cursor-pointer",
        dragActive && !disabled ? "border-primary bg-primary/5" : "border-border",
        error && "border-destructive",
        disabled && "opacity-50 cursor-not-allowed",
        className
      )}
      onDragEnter={handleDrag}
      onDragLeave={handleDrag}
      onDragOver={handleDrag}
      onDrop={handleDrop}
    >
      <label className="block p-8 text-center cursor-pointer">
        <input
          ref={inputRef}
          type="file"
          className="sr-only"
          accept={accept}
          onChange={handleFileInput}
          disabled={disabled}
        />
        
        <div className="space-y-4">
          <div className="mx-auto h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center">
            <Icon icon={Upload} size="lg" variant="primary" />
          </div>
          
          <div>
            <p className="text-lg font-medium text-foreground">
              Drop your CSV file here
            </p>
            <p className="text-sm text-muted-foreground mt-1">
              or click to browse (max {maxSize}MB)
            </p>
          </div>
          
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={disabled}
            onClick={(e) => {
              e.preventDefault();
              if (disabled) return;
              inputRef.current?.click();
            }}
          >
            Choose File
          </Button>
        </div>
        
        {error && (
          <div className="flex items-center justify-center space-x-2 mt-4 text-sm text-destructive">
            <Icon icon={AlertCircle} size="xs" />
            <span>{error}</span>
          </div>
        )}
      </label>
    </Card>
  );
};
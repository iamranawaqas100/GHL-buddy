import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/molecules/FormField";
import { Icon } from "@/components/atoms/Icon";
import { MessageSquare, Building, User, Image, Save } from "lucide-react";
import { cn } from "@/lib/utils";

interface MessagingConfig {
  ownerName: string;
  businessName: string;
  reviewTemplate: string;
  followUpTemplate: string;
  logoUrl?: string;
}

interface MessagingConfigFormProps {
  onConfigSave: (config: MessagingConfig) => void;
  initialConfig?: Partial<MessagingConfig>;
  isLoading?: boolean;
  className?: string;
}

export const MessagingConfigForm = ({
  onConfigSave,
  initialConfig = {},
  isLoading = false,
  className,
}: MessagingConfigFormProps) => {
  const [config, setConfig] = useState<MessagingConfig>({
    ownerName: initialConfig.ownerName || "",
    businessName: initialConfig.businessName || "",
    reviewTemplate: initialConfig.reviewTemplate || "Hi {{firstName}}, we'd love to hear about your experience with {{businessName}}. Could you please leave us a review?",
    followUpTemplate: initialConfig.followUpTemplate || "Hi {{firstName}}, just following up on our request for a review. Your feedback means a lot to {{businessName}}!",
    logoUrl: initialConfig.logoUrl || "",
  });

  const [errors, setErrors] = useState<Partial<Record<keyof MessagingConfig, string>>>({});

  const validateConfig = (): boolean => {
    const newErrors: Partial<Record<keyof MessagingConfig, string>> = {};

    if (!config.ownerName.trim()) {
      newErrors.ownerName = "Owner name is required";
    }

    if (!config.businessName.trim()) {
      newErrors.businessName = "Business name is required";
    }

    if (!config.reviewTemplate.trim()) {
      newErrors.reviewTemplate = "Review message template is required";
    }

    if (!config.followUpTemplate.trim()) {
      newErrors.followUpTemplate = "Follow-up message template is required";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = () => {
    if (validateConfig()) {
      onConfigSave(config);
    }
  };

  const handleChange = (field: keyof MessagingConfig) => (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setConfig(prev => ({ ...prev, [field]: e.target.value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: undefined }));
    }
  };

  return (
    <Card className={cn("p-6 shadow-card bg-gradient-card", className)}>
      <div className="space-y-6">
        <div className="flex items-center space-x-3">
          <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
            <Icon icon={MessageSquare} size="sm" variant="primary" />
          </div>
          <div>
            <h2 className="text-xl font-semibold text-foreground">Messaging Configuration</h2>
            <p className="text-sm text-muted-foreground">
              Set up your review request messages and business details
            </p>
          </div>
        </div>

        <div className="space-y-6">
          {/* Business Information */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium text-foreground flex items-center space-x-2">
              <Icon icon={Building} size="sm" />
              <span>Business Information</span>
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                label="Owner/Manager Name"
                id="ownerName"
                value={config.ownerName}
                onChange={handleChange("ownerName")}
                error={errors.ownerName}
                required
                disabled={isLoading}
                placeholder="Enter owner or manager name"
              />
              
              <FormField
                label="Business Name"
                id="businessName"
                value={config.businessName}
                onChange={handleChange("businessName")}
                error={errors.businessName}
                required
                disabled={isLoading}
                placeholder="Enter business name"
              />
            </div>
          </div>

          {/* Message Templates */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium text-foreground flex items-center space-x-2">
              <Icon icon={MessageSquare} size="sm" />
              <span>Message Templates</span>
            </h3>
            
            <FormField
              label="Initial Review Request Message"
              id="reviewTemplate"
              type="textarea"
              value={config.reviewTemplate}
              onChange={handleChange("reviewTemplate")}
              error={errors.reviewTemplate}
              required
              disabled={isLoading}
              placeholder="Enter your review request message template"
            />
            
            <FormField
              label="Follow-up Message Template"
              id="followUpTemplate"
              type="textarea"
              value={config.followUpTemplate}
              onChange={handleChange("followUpTemplate")}
              error={errors.followUpTemplate}
              required
              disabled={isLoading}
              placeholder="Enter your follow-up message template"
            />
            
            <div className="text-sm text-muted-foreground bg-muted/30 p-3 rounded-lg">
              <p className="font-medium mb-2">Available Placeholders:</p>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div>• <code>{"{{firstName}}"}</code> - Contact's first name</div>
                <div>• <code>{"{{lastName}}"}</code> - Contact's last name</div>
                <div>• <code>{"{{businessName}}"}</code> - Your business name</div>
                <div>• <code>{"{{ownerName}}"}</code> - Owner/manager name</div>
              </div>
            </div>
          </div>

          {/* Logo Upload (Future Enhancement) */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium text-foreground flex items-center space-x-2">
              <Icon icon={Image} size="sm" />
              <span>Branding (Optional)</span>
            </h3>
            
            <FormField
              label="Logo URL"
              id="logoUrl"
              value={config.logoUrl}
              onChange={handleChange("logoUrl")}
              error={errors.logoUrl}
              disabled={isLoading}
              placeholder="Enter logo URL (optional)"
            />
          </div>

          <Button
            onClick={handleSubmit}
            disabled={isLoading}
            className="w-full"
          >
            <Icon icon={Save} size="sm" className="mr-2" />
            {isLoading ? "Saving Configuration..." : "Save Configuration"}
          </Button>
        </div>
      </div>
    </Card>
  );
};
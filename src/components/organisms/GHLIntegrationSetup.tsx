import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Icon } from "@/components/atoms/Icon";
import { StatusBadge } from "@/components/atoms/StatusBadge";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { CheckCircle, AlertCircle, ExternalLink, Key, Building2, Zap, Shield, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import apiClient from "@/lib/api";
import { toast } from "sonner";

interface GHLIntegrationConfig {
  apiKey: string;
  accountId: string;
  webhookUrl?: string;
  syncSettings: {
    contactSync: boolean;
    opportunitySync: boolean;
    conversationSync: boolean;
  };
}

interface GHLIntegrationSetupProps {
  onIntegrationComplete: (config: GHLIntegrationConfig) => void;
  onSkip?: () => void;
  initialConfig?: Partial<GHLIntegrationConfig>;
  isLoading?: boolean;
  allowSkip?: boolean;
}

export function GHLIntegrationSetup({
  onIntegrationComplete,
  onSkip,
  initialConfig,
  isLoading = false,
  allowSkip = true,
}: GHLIntegrationSetupProps) {
  const [config, setConfig] = useState<GHLIntegrationConfig>({
    apiKey: initialConfig?.apiKey || "",
    accountId: initialConfig?.accountId || "",
    webhookUrl: initialConfig?.webhookUrl || "",
    syncSettings: {
      contactSync: initialConfig?.syncSettings?.contactSync ?? true,
      opportunitySync: initialConfig?.syncSettings?.opportunitySync ?? true,
      conversationSync: initialConfig?.syncSettings?.conversationSync ?? false,
      ...initialConfig?.syncSettings,
    },
  });

  const [testStatus, setTestStatus] = useState<"idle" | "testing" | "success" | "error">("idle");
  const [testError, setTestError] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Check if there's an existing integration
  useEffect(() => {
    const checkExistingIntegration = async () => {
      try {
        const response = await apiClient.getGHLIntegration();
        if (response.success && response.data) {
          setConfig(prevConfig => ({
            ...prevConfig,
            ...response.data,
            apiKey: "", // Don't prefill API key for security
          }));
          setTestStatus("success");
        }
      } catch (error) {
        // No existing integration, which is fine
      }
    };

    checkExistingIntegration();
  }, []);

  const handleInputChange = (field: keyof GHLIntegrationConfig, value: any) => {
    setConfig(prev => ({
      ...prev,
      [field]: value,
    }));
    
    // Reset test status when credentials change
    if (field === "apiKey" || field === "accountId") {
      setTestStatus("idle");
      setTestError("");
    }
  };

  const handleSyncSettingChange = (setting: keyof typeof config.syncSettings, value: boolean) => {
    setConfig(prev => ({
      ...prev,
      syncSettings: {
        ...prev.syncSettings,
        [setting]: value,
      },
    }));
  };

  const testConnection = async () => {
    if (!config.apiKey.trim() || !config.accountId.trim()) {
      toast.error("Please enter both API Key and Account ID before testing");
      return;
    }

    setTestStatus("testing");
    setTestError("");

    try {
      const response = await apiClient.testGHLConnection({
        apiKey: config.apiKey,
        accountId: config.accountId,
      });

      if (response.success) {
        setTestStatus("success");
        toast.success("GHL connection test successful!");
      } else {
        throw new Error(response.message || "Connection test failed");
      }
    } catch (error: any) {
      setTestStatus("error");
      setTestError(error.message || "Connection test failed");
      toast.error(`GHL connection failed: ${error.message}`);
    }
  };

  const handleSubmit = async () => {
    if (testStatus !== "success") {
      toast.error("Please test the connection successfully before saving");
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await apiClient.setupGHLIntegration(config);

      if (response.success) {
        toast.success("GHL integration configured successfully!");
        onIntegrationComplete(config);
      } else {
        throw new Error(response.message || "Failed to configure GHL integration");
      }
    } catch (error: any) {
      toast.error(`Failed to setup GHL integration: ${error.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const isFormValid = config.apiKey.trim() && config.accountId.trim();

  return (
    <Card className="shadow-card bg-gradient-card">
      <CardHeader className="space-y-4">
        <div className="flex items-center space-x-3">
          <div className="p-2 rounded-full bg-primary/10">
            <Icon icon={Zap} className="text-primary" />
          </div>
          <div>
            <CardTitle className="text-2xl">GoHighLevel Integration</CardTitle>
            <CardDescription>
              Connect your GHL account to sync contacts and automate your review requests
            </CardDescription>
          </div>
        </div>

        {/* Benefits Section */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 bg-muted/30 rounded-lg">
          <div className="flex items-center space-x-2">
            <Icon icon={Shield} size="sm" className="text-success" />
            <span className="text-sm font-medium">Secure Sync</span>
          </div>
          <div className="flex items-center space-x-2">
            <Icon icon={Zap} size="sm" className="text-success" />
            <span className="text-sm font-medium">Real-time Updates</span>
          </div>
          <div className="flex items-center space-x-2">
            <Icon icon={Building2} size="sm" className="text-success" />
            <span className="text-sm font-medium">Full Automation</span>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-6">
        {/* Connection Status */}
        {testStatus !== "idle" && (
          <Alert className={cn(
            testStatus === "success" && "border-success/20 bg-success/5",
            testStatus === "error" && "border-destructive/20 bg-destructive/5",
            testStatus === "testing" && "border-warning/20 bg-warning/5"
          )}>
            <Icon 
              icon={testStatus === "success" ? CheckCircle : AlertCircle} 
              className={cn(
                testStatus === "success" && "text-success",
                testStatus === "error" && "text-destructive",
                testStatus === "testing" && "text-warning"
              )}
            />
            <AlertDescription>
              {testStatus === "success" && "✅ GHL connection verified successfully!"}
              {testStatus === "testing" && "🔄 Testing GHL connection..."}
              {testStatus === "error" && `❌ Connection failed: ${testError}`}
            </AlertDescription>
          </Alert>
        )}

        {/* API Credentials */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold">API Credentials</h3>
            <Badge variant="outline">
              <Icon icon={Key} size="sm" className="mr-1" />
              Required
            </Badge>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="apiKey">GHL API Key</Label>
              <Input
                id="apiKey"
                type="password"
                placeholder="Enter your GHL API key"
                value={config.apiKey}
                onChange={(e) => handleInputChange("apiKey", e.target.value)}
                disabled={isLoading}
              />
              <p className="text-xs text-muted-foreground">
                Found in GHL Settings → API Keys
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="accountId">Account ID (Location ID)</Label>
              <Input
                id="accountId"
                placeholder="Enter your GHL Account/Location ID"
                value={config.accountId}
                onChange={(e) => handleInputChange("accountId", e.target.value)}
                disabled={isLoading}
              />
              <p className="text-xs text-muted-foreground">
                Found in GHL Settings → Company
              </p>
            </div>
          </div>

          <Button
            variant="outline"
            onClick={testConnection}
            disabled={!isFormValid || testStatus === "testing"}
            className="w-full md:w-auto"
          >
            {testStatus === "testing" ? (
              <>
                <Icon icon={Zap} className="mr-2 animate-spin" />
                Testing Connection...
              </>
            ) : (
              <>
                <Icon icon={Shield} className="mr-2" />
                Test Connection
              </>
            )}
          </Button>
        </div>

        <Separator />

        {/* Sync Settings */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold">Sync Settings</h3>
          <p className="text-sm text-muted-foreground">
            Choose what data to synchronize between Review Engine and GHL
          </p>

          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 border rounded-lg">
              <div>
                <label className="font-medium">Contact Sync</label>
                <p className="text-sm text-muted-foreground">
                  Automatically sync uploaded contacts to GHL
                </p>
              </div>
              <input
                type="checkbox"
                checked={config.syncSettings.contactSync}
                onChange={(e) => handleSyncSettingChange("contactSync", e.target.checked)}
                className="toggle"
              />
            </div>

            <div className="flex items-center justify-between p-3 border rounded-lg">
              <div>
                <label className="font-medium">Opportunity Sync</label>
                <p className="text-sm text-muted-foreground">
                  Sync opportunities and deals (coming soon)
                </p>
              </div>
              <input
                type="checkbox"
                checked={config.syncSettings.opportunitySync}
                onChange={(e) => handleSyncSettingChange("opportunitySync", e.target.checked)}
                disabled={true}
                className="toggle"
              />
            </div>

            <div className="flex items-center justify-between p-3 border rounded-lg">
              <div>
                <label className="font-medium">Conversation Sync</label>
                <p className="text-sm text-muted-foreground">
                  Sync messages and conversations (coming soon)
                </p>
              </div>
              <input
                type="checkbox"
                checked={config.syncSettings.conversationSync}
                onChange={(e) => handleSyncSettingChange("conversationSync", e.target.checked)}
                disabled={true}
                className="toggle"
              />
            </div>
          </div>
        </div>

        {/* Help Section */}
        <Alert>
          <Icon icon={ExternalLink} />
          <AlertDescription>
            Need help finding your GHL credentials?{" "}
            <a 
              href="https://help.gohighlevel.com/support/solutions/articles/48001182927-how-to-get-your-api-key-and-location-id" 
              target="_blank" 
              rel="noopener noreferrer"
              className="text-primary hover:underline"
            >
              View our setup guide →
            </a>
          </AlertDescription>
        </Alert>
      </CardContent>

      <CardFooter className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          {allowSkip && (
            <Button
              variant="ghost"
              onClick={onSkip}
              disabled={isLoading || isSubmitting}
            >
              Skip for Now
            </Button>
          )}
        </div>

        <div className="flex items-center space-x-2">
          <StatusBadge 
            status={testStatus === "success" ? "synced" : testStatus === "error" ? "failed" : "pending"} 
          />
          <Button
            onClick={handleSubmit}
            disabled={!isFormValid || testStatus !== "success" || isLoading || isSubmitting}
          >
            {isSubmitting ? (
              <>
                <Icon icon={Zap} className="mr-2 animate-spin" />
                Setting up...
              </>
            ) : (
              <>
                Complete Setup
                <Icon icon={ArrowRight} className="ml-2" />
              </>
            )}
          </Button>
        </div>
      </CardFooter>
    </Card>
  );
}

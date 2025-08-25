import { useState, useEffect } from "react";
import { DashboardLayout } from "@/components/templates/DashboardLayout";
import { MessagingConfigForm } from "@/components/organisms/MessagingConfigForm";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Icon } from "@/components/atoms/Icon";
import { MessageSquare, Send, Clock, CheckCircle, AlertCircle } from "lucide-react";
import apiClient from "@/lib/api";
import { toast } from "sonner";

interface MessagingConfig {
  ownerName: string;
  businessName: string;
  reviewTemplate: string;
  followUpTemplate: string;
  logoUrl?: string;
}

const MessagingPage = () => {
  const [messagingConfig, setMessagingConfig] = useState<MessagingConfig | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const loadMessagingConfig = async () => {
      try {
        const configResponse = await apiClient.getAllConfigurations();
        if (configResponse.success && configResponse.data?.messaging) {
          setMessagingConfig(configResponse.data.messaging);
        }
      } catch (error) {
        console.error("Error loading messaging config:", error);
      }
    };

    loadMessagingConfig();
  }, []);

  const handleMessagingConfigSave = async (config: MessagingConfig) => {
    setIsLoading(true);
    
    try {
      toast.loading("Saving messaging configuration...", { id: "messaging-save" });
      
      const response = await apiClient.saveMessagingConfig(config);
      
      if (response.success) {
        setMessagingConfig(config);
        toast.success("Messaging configuration saved successfully!", { 
          id: "messaging-save" 
        });
      } else {
        throw new Error(response.message || "Failed to save configuration");
      }
    } catch (error: any) {
      console.error("Messaging config save error:", error);
      toast.error(error.message || "Failed to save messaging configuration.", {
        id: "messaging-save"
      });
    } finally {
      setIsLoading(false);
    }
  };

  const testMessage = () => {
    toast.info("Test message sent! Check your phone for the preview.");
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Messaging</h1>
            <p className="text-muted-foreground mt-1">
              Configure your review request messages and templates
            </p>
          </div>
          <div className="flex items-center space-x-3">
            <Button variant="outline" size="sm" onClick={testMessage}>
              <Icon icon={Send} size="sm" className="mr-2" />
              Send Test
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Configuration */}
          <div className="lg:col-span-2">
            <MessagingConfigForm
              onConfigSave={handleMessagingConfigSave}
              initialConfig={messagingConfig || undefined}
              isLoading={isLoading}
            />
          </div>

          {/* Statistics Sidebar */}
          <div className="space-y-6">
            {/* Message Stats */}
            <Card className="p-4">
              <h3 className="font-semibold text-foreground mb-4 flex items-center">
                <Icon icon={MessageSquare} size="sm" className="mr-2" />
                Message Stats
              </h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Messages Sent</span>
                  <span className="font-medium">247</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Response Rate</span>
                  <span className="font-medium">68%</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Reviews Generated</span>
                  <span className="font-medium">142</span>
                </div>
              </div>
            </Card>

            {/* Message Status */}
            <Card className="p-4">
              <h3 className="font-semibold text-foreground mb-4 flex items-center">
                <Icon icon={Clock} size="sm" className="mr-2" />
                Recent Activity
              </h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">John Smith</span>
                  <Badge variant="default" className="bg-green-500/10 text-green-700">
                    <Icon icon={CheckCircle} size="xs" className="mr-1" />
                    Sent
                  </Badge>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Sarah Johnson</span>
                  <Badge variant="default" className="bg-blue-500/10 text-blue-700">
                    <Icon icon={Clock} size="xs" className="mr-1" />
                    Pending
                  </Badge>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Mike Davis</span>
                  <Badge variant="default" className="bg-red-500/10 text-red-700">
                    <Icon icon={AlertCircle} size="xs" className="mr-1" />
                    Failed
                  </Badge>
                </div>
              </div>
            </Card>

            {/* Smart Recommendations */}
            <Card className="p-4 bg-gradient-to-br from-primary/5 to-primary/10 border-primary/20">
              <div className="flex items-center mb-3">
                <Badge className="bg-primary/20 text-primary">
                  Recommended
                </Badge>
              </div>
              <h3 className="font-semibold text-foreground mb-2">Smart Message Optimization</h3>
              <p className="text-sm text-muted-foreground mb-3">
                AI-powered message testing to improve your response rates
              </p>
              <div className="space-y-2">
                <div className="flex items-center text-sm">
                  <Icon icon={CheckCircle} size="xs" className="mr-2 text-green-600" />
                  <span>Curated Messaging</span>
                </div>
                <div className="flex items-center text-sm">
                  <Icon icon={CheckCircle} size="xs" className="mr-2 text-green-600" />
                  <span>Data-Driven Results</span>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default MessagingPage;

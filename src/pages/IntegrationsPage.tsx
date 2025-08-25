import { useState, useEffect } from "react";
import { DashboardLayout } from "@/components/templates/DashboardLayout";
import { GHLIntegrationSetup } from "@/components/organisms/GHLIntegrationSetup";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Icon } from "@/components/atoms/Icon";
import { Zap, Settings, Check, AlertCircle, ExternalLink } from "lucide-react";
import apiClient from "@/lib/api";
import { toast } from "sonner";

interface Integration {
  id: string;
  name: string;
  description: string;
  icon: any;
  status: "connected" | "disconnected" | "error";
  lastSync?: Date;
  features: string[];
}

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

const integrations: Integration[] = [
  {
    id: "ghl",
    name: "GoHighLevel",
    description: "Sync contacts, opportunities, and conversations with your GHL account",
    icon: Zap,
    status: "connected",
    lastSync: new Date("2024-01-15T10:30:00Z"),
    features: ["Contact Sync", "Opportunity Tracking", "Conversation History", "Webhook Support"]
  },
  {
    id: "zapier",
    name: "Zapier",
    description: "Connect with 5000+ apps through Zapier automation",
    icon: Zap,
    status: "disconnected",
    features: ["Workflow Automation", "Custom Triggers", "Multi-app Connections"]
  },
  {
    id: "google",
    name: "Google My Business",
    description: "Monitor and respond to Google reviews automatically",
    icon: ExternalLink,
    status: "disconnected",
    features: ["Review Monitoring", "Auto-responses", "Rating Analytics"]
  },
  {
    id: "yelp",
    name: "Yelp",
    description: "Track Yelp reviews and manage your business presence",
    icon: ExternalLink,
    status: "error",
    features: ["Review Tracking", "Business Analytics", "Response Management"]
  }
];

const IntegrationsPage = () => {
  const [ghlConfig, setGHLConfig] = useState<GHLIntegrationConfig | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [activeIntegrations, setActiveIntegrations] = useState(integrations);

  useEffect(() => {
    const loadGHLIntegration = async () => {
      try {
        const ghlResponse = await apiClient.getGHLIntegration();
        if (ghlResponse.success && ghlResponse.data) {
          setGHLConfig(ghlResponse.data);
          // Update GHL status to connected
          setActiveIntegrations(prev => 
            prev.map(integration => 
              integration.id === "ghl" 
                ? { ...integration, status: "connected" as const }
                : integration
            )
          );
        } else {
          // Update GHL status to disconnected
          setActiveIntegrations(prev => 
            prev.map(integration => 
              integration.id === "ghl" 
                ? { ...integration, status: "disconnected" as const }
                : integration
            )
          );
        }
      } catch (error) {
        console.warn("No GHL integration found:", error);
        setActiveIntegrations(prev => 
          prev.map(integration => 
            integration.id === "ghl" 
              ? { ...integration, status: "disconnected" as const }
              : integration
          )
        );
      }
    };

    loadGHLIntegration();
  }, []);

  const handleGHLIntegrationComplete = async (config: GHLIntegrationConfig) => {
    setGHLConfig(config);
    setActiveIntegrations(prev => 
      prev.map(integration => 
        integration.id === "ghl" 
          ? { ...integration, status: "connected" as const, lastSync: new Date() }
          : integration
      )
    );
    toast.success("GoHighLevel integration connected successfully!");
  };

  const handleGHLSkip = () => {
    toast.info("You can set up GHL integration later from this page");
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "connected":
        return "bg-green-500/10 text-green-700";
      case "error":
        return "bg-red-500/10 text-red-700";
      case "disconnected":
      default:
        return "bg-gray-500/10 text-gray-700";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "connected":
        return Check;
      case "error":
        return AlertCircle;
      default:
        return Settings;
    }
  };

  const handleConnect = (integrationId: string) => {
    if (integrationId === "ghl") {
      // GHL is handled by the setup form below
      return;
    }
    toast.info(`${integrationId} integration coming soon!`);
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Integrations</h1>
            <p className="text-muted-foreground mt-1">
              Connect your favorite tools and platforms to streamline your workflow
            </p>
          </div>
        </div>

        {/* Integration Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {activeIntegrations.map((integration) => (
            <Card key={integration.id} className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center space-x-3">
                  <div className="h-10 w-10 bg-primary/10 rounded-lg flex items-center justify-center">
                    <Icon icon={integration.icon} size="sm" className="text-primary" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-foreground">{integration.name}</h3>
                    <p className="text-sm text-muted-foreground">{integration.description}</p>
                  </div>
                </div>
                <Badge className={getStatusColor(integration.status)}>
                  <Icon icon={getStatusIcon(integration.status)} size="xs" className="mr-1" />
                  {integration.status}
                </Badge>
              </div>

              <div className="mb-4">
                <h4 className="text-sm font-medium text-foreground mb-2">Features</h4>
                <div className="flex flex-wrap gap-2">
                  {integration.features.map((feature) => (
                    <Badge key={feature} variant="outline" className="text-xs">
                      {feature}
                    </Badge>
                  ))}
                </div>
              </div>

              {integration.lastSync && (
                <p className="text-xs text-muted-foreground mb-4">
                  Last sync: {integration.lastSync.toLocaleString()}
                </p>
              )}

              <div className="flex items-center justify-between">
                <div>
                  {integration.status === "connected" && (
                    <Button variant="outline" size="sm">
                      <Icon icon={Settings} size="sm" className="mr-2" />
                      Configure
                    </Button>
                  )}
                  {integration.status === "disconnected" && (
                    <Button size="sm" onClick={() => handleConnect(integration.id)}>
                      Connect
                    </Button>
                  )}
                  {integration.status === "error" && (
                    <Button variant="destructive" size="sm">
                      <Icon icon={AlertCircle} size="sm" className="mr-2" />
                      Fix Connection
                    </Button>
                  )}
                </div>
                {integration.status === "connected" && (
                  <Button variant="ghost" size="sm">
                    Disconnect
                  </Button>
                )}
              </div>
            </Card>
          ))}
        </div>

        {/* GHL Integration Setup */}
        {activeIntegrations.find(i => i.id === "ghl")?.status !== "connected" && (
          <div>
            <h2 className="text-xl font-semibold text-foreground mb-4">
              Setup GoHighLevel Integration
            </h2>
            <GHLIntegrationSetup
              onIntegrationComplete={handleGHLIntegrationComplete}
              onSkip={handleGHLSkip}
              initialConfig={ghlConfig || undefined}
              isLoading={isLoading}
            />
          </div>
        )}

        {/* Coming Soon */}
        <Card className="p-6">
          <div className="text-center">
            <h3 className="text-lg font-semibold text-foreground mb-2">More Integrations Coming Soon</h3>
            <p className="text-muted-foreground mb-4">
              We're working on adding more integrations to help you streamline your workflow.
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <Badge variant="outline">Salesforce</Badge>
              <Badge variant="outline">HubSpot</Badge>
              <Badge variant="outline">Mailchimp</Badge>
              <Badge variant="outline">Slack</Badge>
              <Badge variant="outline">Microsoft Teams</Badge>
            </div>
          </div>
        </Card>
      </div>
    </DashboardLayout>
  );
};

export default IntegrationsPage;

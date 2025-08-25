import { useState, useEffect } from "react";
import { DashboardLayout } from "@/components/templates/DashboardLayout";
import { ContactUploadForm } from "@/components/organisms/ContactUploadForm";
import apiClient from "@/lib/api";
import { toast } from "sonner";
import { MessagingConfigForm } from "@/components/organisms/MessagingConfigForm";
import { SchedulingPreferences } from "@/components/organisms/SchedulingPreferences";
import { AISettingsCard } from "@/components/organisms/AISettingsCard";
import { ContactsList } from "@/components/organisms/ContactsList";
import { GHLIntegrationSetup } from "@/components/organisms/GHLIntegrationSetup";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Icon } from "@/components/atoms/Icon";
import { StatusBadge } from "@/components/atoms/StatusBadge";
import { CheckCircle, Circle, ArrowRight, Users, MessageSquare, Clock, Bot, Zap } from "lucide-react";
import { cn } from "@/lib/utils";

// Types
interface Contact {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  company?: string;
  address?: string;
  city?: string;
  state?: string;
  zip?: string;
  tags?: string[];
  customField1?: string;
  customField2?: string;
  status: "pending" | "uploaded" | "synced" | "failed" | "processing";
  uploadedAt: Date;
}

interface MessagingConfig {
  ownerName: string;
  businessName: string;
  reviewTemplate: string;
  followUpTemplate: string;
  logoUrl?: string;
}

interface SchedulingConfig {
  sendImmediately: boolean;
  initialDelay: number;
  enableFollowUps: boolean;
  followUpDelay: number;
  maxFollowUps: number;
  followUpFrequency: "daily" | "weekly" | "biweekly";
  businessHoursOnly: boolean;
  preferredSendTime: string;
}

interface AISettings {
  enabled: boolean;
  responseStyle: "professional" | "friendly" | "casual";
  autoRespond: boolean;
  sentimentAnalysis: boolean;
  responseDelay: number;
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

// Steps configuration
const ONBOARDING_STEPS = [
  { id: "ghl", label: "Connect GHL", icon: Zap },
  { id: "contacts", label: "Upload Contacts", icon: Users },
  { id: "messaging", label: "Configure Messages", icon: MessageSquare },
  { id: "scheduling", label: "Set Schedule", icon: Clock },
  { id: "ai", label: "AI Settings", icon: Bot },
] as const;

type OnboardingStep = typeof ONBOARDING_STEPS[number]["id"];

const OnboardingDashboard = () => {
  const [currentStep, setCurrentStep] = useState<OnboardingStep>("ghl");
  const [completedSteps, setCompletedSteps] = useState<OnboardingStep[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  
  // Data state
  const [ghlConfig, setGHLConfig] = useState<GHLIntegrationConfig | null>(null);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [messagingConfig, setMessagingConfig] = useState<MessagingConfig | null>(null);
  const [schedulingConfig, setSchedulingConfig] = useState<SchedulingConfig | null>(null);
  const [aiSettings, setAISettings] = useState<AISettings | null>(null);

  // Load existing data on mount
  useEffect(() => {
    const loadExistingData = async () => {
      try {
        // Load GHL integration
        try {
          const ghlResponse = await apiClient.getGHLIntegration();
          if (ghlResponse.success && ghlResponse.data) {
            setGHLConfig(ghlResponse.data);
            if (!completedSteps.includes("ghl")) {
              setCompletedSteps(prev => [...prev, "ghl"]);
            }
          }
        } catch (error) {
          console.warn("No GHL integration found (expected for new users):", error);
        }

        // Load contacts
        const contactsResponse = await apiClient.getContacts({ limit: 100 });
        if (contactsResponse.success && contactsResponse.data) {
          const formattedContacts = contactsResponse.data.map((contact: any) => ({
            id: contact._id,
            firstName: contact.firstName,
            lastName: contact.lastName,
            email: contact.email,
            phone: contact.phone || "",
            company: contact.company || "",
            address: contact.address || "",
            city: contact.city || "",
            state: contact.state || "",
            zip: contact.zip || "",
            tags: contact.tags || [],
            customField1: contact.customFields?.customField1 || "",
            customField2: contact.customFields?.customField2 || "",
            status: contact.status as Contact["status"],
            uploadedAt: new Date(contact.uploadedAt || contact.createdAt),
          }));
          setContacts(formattedContacts);
          
          // Mark contacts step as completed if we have contacts
          if (formattedContacts.length > 0 && !completedSteps.includes("contacts")) {
            setCompletedSteps(prev => [...prev, "contacts"]);
          }
        }

        // Load configurations
        try {
          const configResponse = await apiClient.getAllConfigurations();
          if (configResponse.success && configResponse.data) {
            const { messaging, scheduling, aiSettings } = configResponse.data;
            
            if (messaging) {
              setMessagingConfig(messaging);
              if (!completedSteps.includes("messaging")) {
                setCompletedSteps(prev => [...prev, "messaging"]);
              }
            }
            
            if (scheduling) {
              setSchedulingConfig(scheduling);
              if (!completedSteps.includes("scheduling")) {
                setCompletedSteps(prev => [...prev, "scheduling"]);
              }
            }
            
            if (aiSettings) {
              setAISettings(aiSettings);
              if (!completedSteps.includes("ai")) {
                setCompletedSteps(prev => [...prev, "ai"]);
              }
            }
          }
        } catch (error) {
          console.warn("Could not load configurations:", error);
        }
      } catch (error) {
        console.error("Error loading existing data:", error);
        toast.error("Could not load existing data");
      }
    };

    loadExistingData();
  }, []);

  // Use authenticated user data from AuthContext via DashboardLayout

  const handleGHLIntegrationComplete = async (config: GHLIntegrationConfig) => {
    setGHLConfig(config);
    
    if (!completedSteps.includes("ghl")) {
      setCompletedSteps(prev => [...prev, "ghl"]);
    }
    
    // Auto-advance to contacts step
    setTimeout(() => setCurrentStep("contacts"), 500);
  };

  const handleGHLSkip = () => {
    toast.info("You can set up GHL integration later from the settings page");
    setCurrentStep("contacts");
  };

  const handleContactsUpload = async (newContacts: Omit<Contact, "id" | "status" | "uploadedAt">[]) => {
    setIsLoading(true);
    
    try {
      // Map frontend contact shape to backend expected payload
      const formattedContacts = newContacts.map((contact) => {
        const { customField1, customField2, tags, ...rest } = contact as any;
        const customFields: Record<string, any> = {};
        if (customField1) customFields.customField1 = customField1;
        if (customField2) customFields.customField2 = customField2;

        return {
          ...rest,
          tags: tags || [],
          customFields,
          source: "csv",
        };
      });

      // Show processing state
      toast.loading("Uploading contacts...", { id: "contact-upload" });

      const response = await apiClient.uploadContacts(formattedContacts);

      if (response.success && response.data) {
        const uploadedContacts = response.data.contacts.map((contact: any) => ({
          id: contact.id,
          firstName: contact.firstName,
          lastName: contact.lastName,
          email: contact.email,
          phone: contact.phone || "",
          company: contact.company || "",
          address: contact.address || "",
          city: contact.city || "",
          state: contact.state || "",
          zip: contact.zip || "",
          tags: contact.tags || [],
          customField1: contact.customFields?.customField1 || "",
          customField2: contact.customFields?.customField2 || "",
          status: contact.status as Contact["status"],
          uploadedAt: new Date(contact.uploadedAt),
        }));
        
        setContacts(prev => [...prev, ...uploadedContacts]);
        
        toast.success(`Successfully uploaded ${response.data.uploaded} contacts!`, { 
          id: "contact-upload" 
        });
        
        // Show errors if any
        if (response.errors && response.errors.length > 0) {
          toast.warning(`${response.data.failed} contacts failed to upload. Check the console for details.`);
          console.warn("Contact upload errors:", response.errors);
        }
        
        // Mark step as completed
        if (!completedSteps.includes("contacts")) {
          setCompletedSteps(prev => [...prev, "contacts"]);
        }
        
        // Try to sync contacts to GHL if integration is set up
        if (ghlConfig) {
          try {
            toast.loading("Syncing contacts to GHL...", { id: "ghl-sync", duration: 3000 });
            
            const syncResponse = await apiClient.bulkSyncContacts(
              uploadedContacts.map(c => c.id)
            );
            
            if (syncResponse.success) {
              toast.success(`Synced ${syncResponse.data.synced} contacts to GHL!`, {
                id: "ghl-sync"
              });
              
              // Update contact statuses to synced
              setContacts(prev => prev.map(contact => {
                if (uploadedContacts.find(uc => uc.id === contact.id)) {
                  return { ...contact, status: "synced" as const };
                }
                return contact;
              }));
            }
          } catch (syncError: any) {
            console.warn("GHL sync failed:", syncError);
            toast.warning(`GHL sync failed: ${syncError.message}. Please check your GHL integration.`, {
              id: "ghl-sync",
              duration: 4000
            });
          }
        } else {
          toast.info("Contacts uploaded successfully! Set up GHL integration to automatically sync contacts.", {
            id: "ghl-sync",
            duration: 4000
          });
        }
        
        // Auto-advance to next step if this is the first upload
        if (contacts.length === 0) {
          setTimeout(() => setCurrentStep("messaging"), 1000);
        }
      } else {
        throw new Error(response.message || "Upload failed");
      }
    } catch (error: any) {
      console.error("Contact upload error:", error);
      toast.error(error.message || "Failed to upload contacts. Please try again.", {
        id: "contact-upload"
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleMessagingConfigSave = async (config: MessagingConfig) => {
    setIsLoading(true);
    
    try {
      toast.loading("Saving messaging configuration...", { id: "messaging-save" });
      
      const response = await apiClient.saveMessagingConfig(config);
      
      if (response.success) {
        setMessagingConfig(config);
        
        if (!completedSteps.includes("messaging")) {
          setCompletedSteps(prev => [...prev, "messaging"]);
        }
        
        toast.success("Messaging configuration saved successfully!", { 
          id: "messaging-save" 
        });
        setTimeout(() => setCurrentStep("scheduling"), 500);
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

  const handleSchedulingConfigSave = async (config: SchedulingConfig) => {
    setIsLoading(true);
    
    try {
      toast.loading("Saving scheduling configuration...", { id: "scheduling-save" });
      
      const response = await apiClient.saveSchedulingConfig(config);
      
      if (response.success) {
        setSchedulingConfig(config);
        
        if (!completedSteps.includes("scheduling")) {
          setCompletedSteps(prev => [...prev, "scheduling"]);
        }
        
        toast.success("Scheduling preferences saved successfully!", {
          id: "scheduling-save"
        });
        setTimeout(() => setCurrentStep("ai"), 500);
      } else {
        throw new Error(response.message || "Failed to save configuration");
      }
    } catch (error: any) {
      console.error("Scheduling config save error:", error);
      toast.error(error.message || "Failed to save scheduling preferences.", {
        id: "scheduling-save"
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleAISettingsSave = async (settings: AISettings) => {
    setIsLoading(true);
    
    try {
      toast.loading("Saving AI settings...", { id: "ai-save" });
      
      const response = await apiClient.saveAISettings(settings);
      
      if (response.success) {
        setAISettings(settings);
        
        if (!completedSteps.includes("ai")) {
          setCompletedSteps(prev => [...prev, "ai"]);
        }
        
        toast.success("AI settings saved successfully!", {
          id: "ai-save"
        });
        
        // If all steps are complete, show completion message
        if (completedSteps.length === 4) { // Will be 5 after this save
          setTimeout(() => {
            toast.success("🎉 Onboarding complete! Your review engine is ready to launch.");
          }, 1000);
        }
      } else {
        throw new Error(response.message || "Failed to save settings");
      }
    } catch (error: any) {
      console.error("AI settings save error:", error);
      toast.error(error.message || "Failed to save AI settings.", {
        id: "ai-save"
      });
    } finally {
      setIsLoading(false);
    }
  };

  const getStepStatus = (stepId: OnboardingStep) => {
    if (completedSteps.includes(stepId)) return "completed";
    if (currentStep === stepId) return "current";
    return "pending";
  };

  const progressPercentage = (completedSteps.length / ONBOARDING_STEPS.length) * 100;

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Progress Header */}
        <Card className="p-6 shadow-card bg-gradient-card">
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold text-foreground">
                  Welcome to Review Engine
                </h1>
                <p className="text-muted-foreground mt-2">
                  Let's get your review automation set up in just a few simple steps
                </p>
              </div>
              <div className="text-right">
                <div className="text-2xl font-bold text-primary">
                  {Math.round(progressPercentage)}%
                </div>
                <p className="text-sm text-muted-foreground">Complete</p>
              </div>
            </div>

            <Progress value={progressPercentage} className="h-2" />

            {/* Step Navigation */}
            <div className="flex items-center justify-between">
              {ONBOARDING_STEPS.map((step, index) => {
                const status = getStepStatus(step.id);
                const isClickable = status === "completed" || status === "current";
                
                return (
                  <div key={step.id} className="flex items-center">
                    <button
                      onClick={() => isClickable && setCurrentStep(step.id)}
                      disabled={!isClickable}
                      className={cn(
                        "flex items-center space-x-3 p-3 rounded-lg transition-smooth",
                        status === "current" && "bg-primary/10 border border-primary/20",
                        status === "completed" && "bg-success/10 hover:bg-success/20",
                        status === "pending" && "opacity-50 cursor-not-allowed"
                      )}
                    >
                      <div className={cn(
                        "h-8 w-8 rounded-full flex items-center justify-center",
                        status === "completed" && "bg-success text-success-foreground",
                        status === "current" && "bg-primary text-primary-foreground",
                        status === "pending" && "bg-muted text-muted-foreground"
                      )}>
                        {status === "completed" ? (
                          <Icon icon={CheckCircle} size="sm" />
                        ) : (
                          <Icon icon={step.icon} size="sm" />
                        )}
                      </div>
                      
                      <div className="text-left">
                        <p className="font-medium text-sm">{step.label}</p>
                        <StatusBadge 
                          status={status === "completed" ? "synced" : status === "current" ? "processing" : "pending"}
                          className="text-xs"
                        />
                      </div>
                    </button>
                    
                    {index < ONBOARDING_STEPS.length - 1 && (
                      <Icon icon={ArrowRight} size="sm" className="mx-4 text-muted-foreground" />
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </Card>

        {/* Step Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            {currentStep === "ghl" && (
              <GHLIntegrationSetup
                onIntegrationComplete={handleGHLIntegrationComplete}
                onSkip={handleGHLSkip}
                initialConfig={ghlConfig || undefined}
                isLoading={isLoading}
              />
            )}
            
            {currentStep === "contacts" && (
              <ContactUploadForm
                onContactsUpload={handleContactsUpload}
                isLoading={isLoading}
              />
            )}
            
            {currentStep === "messaging" && (
              <MessagingConfigForm
                onConfigSave={handleMessagingConfigSave}
                initialConfig={messagingConfig || undefined}
                isLoading={isLoading}
              />
            )}
            
            {currentStep === "scheduling" && (
              <SchedulingPreferences
                onConfigSave={handleSchedulingConfigSave}
                initialConfig={schedulingConfig || undefined}
                isLoading={isLoading}
              />
            )}
            
            {currentStep === "ai" && (
              <AISettingsCard
                onSettingsSave={handleAISettingsSave}
                initialSettings={aiSettings || undefined}
                isLoading={isLoading}
              />
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Quick Stats */}
            <Card className="p-4 shadow-card bg-gradient-card">
              <h3 className="font-semibold text-foreground mb-4">Quick Stats</h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Contacts</span>
                  <span className="font-medium">{contacts.length}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Completed Steps</span>
                  <span className="font-medium">{completedSteps.length}/5</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Status</span>
                  <StatusBadge 
                    status={completedSteps.length === 5 ? "synced" : "processing"} 
                  />
                </div>
              </div>
            </Card>

            {/* Recent Contacts */}
            {contacts.length > 0 && (
              <Card className="p-4 shadow-card bg-gradient-card">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold text-foreground">Recent Contacts</h3>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentStep("contacts")}
                  >
                    View All
                  </Button>
                </div>
                <div className="space-y-2">
                  {contacts.slice(-3).map((contact) => (
                    <div key={contact.id} className="flex items-center justify-between text-sm">
                      <span className="truncate">{contact.firstName} {contact.lastName}</span>
                      <StatusBadge status={contact.status} className="scale-75" />
                    </div>
                  ))}
                </div>
              </Card>
            )}
          </div>
        </div>

        {/* Contacts List (when on contacts step and contacts exist) */}
        {currentStep === "contacts" && contacts.length > 0 && (
          <ContactsList
            contacts={contacts}
            onContactSelect={(contact) => {
              toast.info(`Contact: ${contact.firstName} ${contact.lastName}`);
            }}
            onBulkAction={(action, contactIds) => {
              toast.info(`Bulk action: ${action} on ${contactIds.length} contacts`);
            }}
          />
        )}
      </div>
    </DashboardLayout>
  );
};

export default OnboardingDashboard;
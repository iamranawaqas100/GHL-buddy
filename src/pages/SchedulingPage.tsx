import { useState, useEffect } from "react";
import { DashboardLayout } from "@/components/templates/DashboardLayout";
import { SchedulingPreferences } from "@/components/organisms/SchedulingPreferences";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Icon } from "@/components/atoms/Icon";
import { Clock, Calendar, Play, Pause } from "lucide-react";
import apiClient from "@/lib/api";
import { toast } from "sonner";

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

const SchedulingPage = () => {
  const [schedulingConfig, setSchedulingConfig] = useState<SchedulingConfig | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isSchedulingActive, setIsSchedulingActive] = useState(true);

  useEffect(() => {
    const loadSchedulingConfig = async () => {
      try {
        const configResponse = await apiClient.getAllConfigurations();
        if (configResponse.success && configResponse.data?.scheduling) {
          setSchedulingConfig(configResponse.data.scheduling);
        }
      } catch (error) {
        console.error("Error loading scheduling config:", error);
      }
    };

    loadSchedulingConfig();
  }, []);

  const handleSchedulingConfigSave = async (config: SchedulingConfig) => {
    setIsLoading(true);
    
    try {
      toast.loading("Saving scheduling configuration...", { id: "scheduling-save" });
      
      const response = await apiClient.saveSchedulingConfig(config);
      
      if (response.success) {
        setSchedulingConfig(config);
        toast.success("Scheduling preferences saved successfully!", {
          id: "scheduling-save"
        });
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

  const toggleScheduling = () => {
    setIsSchedulingActive(!isSchedulingActive);
    toast.info(isSchedulingActive ? "Scheduling paused" : "Scheduling activated");
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Request Scheduling</h1>
            <p className="text-muted-foreground mt-1">
              Configure when and how often to send review requests
            </p>
          </div>
          <div className="flex items-center space-x-3">
            <Button
              variant={isSchedulingActive ? "destructive" : "default"}
              size="sm"
              onClick={toggleScheduling}
            >
              <Icon 
                icon={isSchedulingActive ? Pause : Play} 
                size="sm" 
                className="mr-2" 
              />
              {isSchedulingActive ? "Pause" : "Start"} Scheduling
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Configuration */}
          <div className="lg:col-span-2">
            <SchedulingPreferences
              onConfigSave={handleSchedulingConfigSave}
              initialConfig={schedulingConfig || undefined}
              isLoading={isLoading}
            />
          </div>

          {/* Status Sidebar */}
          <div className="space-y-6">
            {/* Scheduling Status */}
            <Card className="p-4">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-foreground">Status</h3>
                <Badge 
                  variant={isSchedulingActive ? "default" : "secondary"}
                  className={isSchedulingActive ? "bg-green-500/10 text-green-700" : ""}
                >
                  {isSchedulingActive ? "Active" : "Paused"}
                </Badge>
              </div>
              <div className="space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Pending Requests</span>
                  <span className="font-medium">23</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Sent Today</span>
                  <span className="font-medium">12</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Next Send</span>
                  <span className="font-medium">2:30 PM</span>
                </div>
              </div>
            </Card>

            {/* Upcoming Sends */}
            <Card className="p-4">
              <h3 className="font-semibold text-foreground mb-4 flex items-center">
                <Icon icon={Calendar} size="sm" className="mr-2" />
                Upcoming Sends
              </h3>
              <div className="space-y-3">
                <div className="border-l-2 border-primary pl-3">
                  <p className="text-sm font-medium">John Smith</p>
                  <p className="text-xs text-muted-foreground">Today, 2:30 PM</p>
                </div>
                <div className="border-l-2 border-muted pl-3">
                  <p className="text-sm font-medium">Sarah Johnson</p>
                  <p className="text-xs text-muted-foreground">Today, 3:15 PM</p>
                </div>
                <div className="border-l-2 border-muted pl-3">
                  <p className="text-sm font-medium">Mike Davis</p>
                  <p className="text-xs text-muted-foreground">Tomorrow, 10:00 AM</p>
                </div>
              </div>
            </Card>

            {/* Performance Stats */}
            <Card className="p-4">
              <h3 className="font-semibold text-foreground mb-4 flex items-center">
                <Icon icon={Clock} size="sm" className="mr-2" />
                Performance
              </h3>
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-muted-foreground">Delivery Rate</span>
                    <span className="font-medium">94%</span>
                  </div>
                  <div className="w-full bg-secondary rounded-full h-2">
                    <div className="bg-primary h-2 rounded-full" style={{ width: "94%" }}></div>
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-muted-foreground">Response Rate</span>
                    <span className="font-medium">68%</span>
                  </div>
                  <div className="w-full bg-secondary rounded-full h-2">
                    <div className="bg-green-500 h-2 rounded-full" style={{ width: "68%" }}></div>
                  </div>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default SchedulingPage;

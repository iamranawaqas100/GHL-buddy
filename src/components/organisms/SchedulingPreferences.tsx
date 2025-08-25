import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import { Icon } from "@/components/atoms/Icon";
import { Clock, Calendar, Repeat, Save } from "lucide-react";
import { cn } from "@/lib/utils";

interface SchedulingConfig {
  sendImmediately: boolean;
  initialDelay: number; // in hours
  enableFollowUps: boolean;
  followUpDelay: number; // in days
  maxFollowUps: number;
  followUpFrequency: "daily" | "weekly" | "biweekly";
  businessHoursOnly: boolean;
  preferredSendTime: string; // HH:MM format
}

interface SchedulingPreferencesProps {
  onConfigSave: (config: SchedulingConfig) => void;
  initialConfig?: Partial<SchedulingConfig>;
  isLoading?: boolean;
  className?: string;
}

export const SchedulingPreferences = ({
  onConfigSave,
  initialConfig = {},
  isLoading = false,
  className,
}: SchedulingPreferencesProps) => {
  const [config, setConfig] = useState<SchedulingConfig>({
    sendImmediately: initialConfig.sendImmediately ?? false,
    initialDelay: initialConfig.initialDelay ?? 24,
    enableFollowUps: initialConfig.enableFollowUps ?? true,
    followUpDelay: initialConfig.followUpDelay ?? 3,
    maxFollowUps: initialConfig.maxFollowUps ?? 2,
    followUpFrequency: initialConfig.followUpFrequency ?? "weekly",
    businessHoursOnly: initialConfig.businessHoursOnly ?? true,
    preferredSendTime: initialConfig.preferredSendTime ?? "10:00",
  });

  const handleConfigChange = (updates: Partial<SchedulingConfig>) => {
    setConfig(prev => ({ ...prev, ...updates }));
  };

  const handleSubmit = () => {
    onConfigSave(config);
  };

  return (
    <Card className={cn("p-6 shadow-card bg-gradient-card", className)}>
      <div className="space-y-6">
        <div className="flex items-center space-x-3">
          <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
            <Icon icon={Clock} size="sm" variant="primary" />
          </div>
          <div>
            <h2 className="text-xl font-semibold text-foreground">Scheduling Preferences</h2>
            <p className="text-sm text-muted-foreground">
              Configure when and how review requests are sent
            </p>
          </div>
        </div>

        <div className="space-y-6">
          {/* Initial Send Settings */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium text-foreground flex items-center space-x-2">
              <Icon icon={Calendar} size="sm" />
              <span>Initial Review Request</span>
            </h3>

            <div className="flex items-center justify-between p-4 border border-border rounded-lg">
              <div className="space-y-1">
                <Label className="text-sm font-medium">Send Immediately</Label>
                <p className="text-xs text-muted-foreground">
                  Send review requests as soon as contacts are uploaded
                </p>
              </div>
              <Switch
                checked={config.sendImmediately}
                onCheckedChange={(checked) => 
                  handleConfigChange({ sendImmediately: checked })
                }
                disabled={isLoading}
              />
            </div>

            {!config.sendImmediately && (
              <div className="space-y-3">
                <Label className="text-sm font-medium">
                  Initial Delay: {config.initialDelay} hours
                </Label>
                <Slider
                  value={[config.initialDelay]}
                  onValueChange={([value]) => 
                    handleConfigChange({ initialDelay: value })
                  }
                  max={168} // 7 days in hours
                  min={1}
                  step={1}
                  disabled={isLoading}
                  className="w-full"
                />
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>1 hour</span>
                  <span>7 days</span>
                </div>
              </div>
            )}
          </div>

          {/* Follow-up Settings */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium text-foreground flex items-center space-x-2">
              <Icon icon={Repeat} size="sm" />
              <span>Follow-up Messages</span>
            </h3>

            <div className="flex items-center justify-between p-4 border border-border rounded-lg">
              <div className="space-y-1">
                <Label className="text-sm font-medium">Enable Follow-ups</Label>
                <p className="text-xs text-muted-foreground">
                  Send additional messages if no review is received
                </p>
              </div>
              <Switch
                checked={config.enableFollowUps}
                onCheckedChange={(checked) => 
                  handleConfigChange({ enableFollowUps: checked })
                }
                disabled={isLoading}
              />
            </div>

            {config.enableFollowUps && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="text-sm font-medium">Follow-up Frequency</Label>
                    <Select
                      value={config.followUpFrequency}
                      onValueChange={(value: "daily" | "weekly" | "biweekly") =>
                        handleConfigChange({ followUpFrequency: value })
                      }
                      disabled={isLoading}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="daily">Daily</SelectItem>
                        <SelectItem value="weekly">Weekly</SelectItem>
                        <SelectItem value="biweekly">Bi-weekly</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-sm font-medium">
                      Max Follow-ups: {config.maxFollowUps}
                    </Label>
                    <Slider
                      value={[config.maxFollowUps]}
                      onValueChange={([value]) => 
                        handleConfigChange({ maxFollowUps: value })
                      }
                      max={5}
                      min={1}
                      step={1}
                      disabled={isLoading}
                      className="w-full"
                    />
                  </div>
                </div>

                <div className="space-y-3">
                  <Label className="text-sm font-medium">
                    First Follow-up Delay: {config.followUpDelay} days
                  </Label>
                  <Slider
                    value={[config.followUpDelay]}
                    onValueChange={([value]) => 
                      handleConfigChange({ followUpDelay: value })
                    }
                    max={30}
                    min={1}
                    step={1}
                    disabled={isLoading}
                    className="w-full"
                  />
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>1 day</span>
                    <span>30 days</span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Send Time Preferences */}
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 border border-border rounded-lg">
              <div className="space-y-1">
                <Label className="text-sm font-medium">Business Hours Only</Label>
                <p className="text-xs text-muted-foreground">
                  Only send messages during business hours (9 AM - 6 PM)
                </p>
              </div>
              <Switch
                checked={config.businessHoursOnly}
                onCheckedChange={(checked) => 
                  handleConfigChange({ businessHoursOnly: checked })
                }
                disabled={isLoading}
              />
            </div>

            <div className="space-y-2">
              <Label className="text-sm font-medium">Preferred Send Time</Label>
              <Select
                value={config.preferredSendTime}
                onValueChange={(value) =>
                  handleConfigChange({ preferredSendTime: value })
                }
                disabled={isLoading}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="09:00">9:00 AM</SelectItem>
                  <SelectItem value="10:00">10:00 AM</SelectItem>
                  <SelectItem value="11:00">11:00 AM</SelectItem>
                  <SelectItem value="12:00">12:00 PM</SelectItem>
                  <SelectItem value="13:00">1:00 PM</SelectItem>
                  <SelectItem value="14:00">2:00 PM</SelectItem>
                  <SelectItem value="15:00">3:00 PM</SelectItem>
                  <SelectItem value="16:00">4:00 PM</SelectItem>
                  <SelectItem value="17:00">5:00 PM</SelectItem>
                  <SelectItem value="18:00">6:00 PM</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <Button
            onClick={handleSubmit}
            disabled={isLoading}
            className="w-full"
          >
            <Icon icon={Save} size="sm" className="mr-2" />
            {isLoading ? "Saving Preferences..." : "Save Preferences"}
          </Button>
        </div>
      </div>
    </Card>
  );
};
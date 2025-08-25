import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Icon } from "@/components/atoms/Icon";
import { Bot, Zap, MessageCircle, Save, Info } from "lucide-react";
import { cn } from "@/lib/utils";

interface AISettings {
  enabled: boolean;
  responseStyle: "professional" | "friendly" | "casual";
  autoRespond: boolean;
  sentimentAnalysis: boolean;
  responseDelay: number; // in minutes
}

interface AISettingsCardProps {
  onSettingsSave: (settings: AISettings) => void;
  initialSettings?: Partial<AISettings>;
  isLoading?: boolean;
  className?: string;
}

export const AISettingsCard = ({
  onSettingsSave,
  initialSettings = {},
  isLoading = false,
  className,
}: AISettingsCardProps) => {
  const [settings, setSettings] = useState<AISettings>({
    enabled: initialSettings.enabled ?? true,
    responseStyle: initialSettings.responseStyle ?? "professional",
    autoRespond: initialSettings.autoRespond ?? false,
    sentimentAnalysis: initialSettings.sentimentAnalysis ?? true,
    responseDelay: initialSettings.responseDelay ?? 5,
  });

  const handleSettingChange = (updates: Partial<AISettings>) => {
    setSettings(prev => ({ ...prev, ...updates }));
  };

  const handleSubmit = () => {
    onSettingsSave(settings);
  };

  return (
    <Card className={cn("p-6 shadow-card bg-gradient-card", className)}>
      <div className="space-y-6">
        <div className="flex items-center space-x-3">
          <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
            <Icon icon={Bot} size="sm" variant="primary" />
          </div>
          <div>
            <h2 className="text-xl font-semibold text-foreground">AI Response Settings</h2>
            <p className="text-sm text-muted-foreground">
              Configure how AI handles review responses and interactions
            </p>
          </div>
        </div>

        <div className="space-y-6">
          {/* Main AI Toggle */}
          <div className="flex items-center justify-between p-4 border border-border rounded-lg">
            <div className="space-y-1">
              <Label className="text-sm font-medium flex items-center space-x-2">
                <Icon icon={Zap} size="sm" />
                <span>Enable AI Responses</span>
              </Label>
              <p className="text-xs text-muted-foreground">
                Automatically generate responses to customer reviews using AI
              </p>
            </div>
            <Switch
              checked={settings.enabled}
              onCheckedChange={(checked) => 
                handleSettingChange({ enabled: checked })
              }
              disabled={isLoading}
            />
          </div>

          {settings.enabled && (
            <>
              {/* Response Style */}
              <div className="space-y-3">
                <Label className="text-sm font-medium">Response Style</Label>
                <Select
                  value={settings.responseStyle}
                  onValueChange={(value: "professional" | "friendly" | "casual") =>
                    handleSettingChange({ responseStyle: value })
                  }
                  disabled={isLoading}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="professional">
                      <div className="space-y-1">
                        <div className="font-medium">Professional</div>
                        <div className="text-xs text-muted-foreground">
                          Formal, business-focused responses
                        </div>
                      </div>
                    </SelectItem>
                    <SelectItem value="friendly">
                      <div className="space-y-1">
                        <div className="font-medium">Friendly</div>
                        <div className="text-xs text-muted-foreground">
                          Warm, personable responses
                        </div>
                      </div>
                    </SelectItem>
                    <SelectItem value="casual">
                      <div className="space-y-1">
                        <div className="font-medium">Casual</div>
                        <div className="text-xs text-muted-foreground">
                          Relaxed, conversational responses
                        </div>
                      </div>
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Auto-Respond Toggle */}
              <div className="flex items-center justify-between p-4 border border-border rounded-lg">
                <div className="space-y-1">
                  <Label className="text-sm font-medium flex items-center space-x-2">
                    <Icon icon={MessageCircle} size="sm" />
                    <span>Auto-Respond to Reviews</span>
                  </Label>
                  <p className="text-xs text-muted-foreground">
                    Automatically send AI-generated responses to new reviews
                  </p>
                </div>
                <Switch
                  checked={settings.autoRespond}
                  onCheckedChange={(checked) => 
                    handleSettingChange({ autoRespond: checked })
                  }
                  disabled={isLoading}
                />
              </div>

              {settings.autoRespond && (
                <div className="space-y-3">
                  <Label className="text-sm font-medium">
                    Response Delay: {settings.responseDelay} minutes
                  </Label>
                  <Select
                    value={settings.responseDelay.toString()}
                    onValueChange={(value) =>
                      handleSettingChange({ responseDelay: parseInt(value) })
                    }
                    disabled={isLoading}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="0">Immediate</SelectItem>
                      <SelectItem value="5">5 minutes</SelectItem>
                      <SelectItem value="15">15 minutes</SelectItem>
                      <SelectItem value="30">30 minutes</SelectItem>
                      <SelectItem value="60">1 hour</SelectItem>
                      <SelectItem value="240">4 hours</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              )}

              {/* Sentiment Analysis */}
              <div className="flex items-center justify-between p-4 border border-border rounded-lg">
                <div className="space-y-1">
                  <Label className="text-sm font-medium">Sentiment Analysis</Label>
                  <p className="text-xs text-muted-foreground">
                    Analyze review sentiment to customize response tone
                  </p>
                </div>
                <Switch
                  checked={settings.sentimentAnalysis}
                  onCheckedChange={(checked) => 
                    handleSettingChange({ sentimentAnalysis: checked })
                  }
                  disabled={isLoading}
                />
              </div>

              {/* Info Box */}
              <div className="bg-info/10 border border-info/20 rounded-lg p-4">
                <div className="flex items-start space-x-3">
                  <Icon icon={Info} size="sm" variant="primary" className="mt-0.5" />
                  <div className="space-y-2 text-sm">
                    <p className="font-medium text-info">AI Response Guidelines</p>
                    <ul className="space-y-1 text-xs text-muted-foreground">
                      <li>• AI responses are reviewed before sending if auto-respond is disabled</li>
                      <li>• Negative reviews receive more careful, empathetic responses</li>
                      <li>• All responses include your business name and owner information</li>
                      <li>• Responses are customized based on review content and sentiment</li>
                    </ul>
                  </div>
                </div>
              </div>
            </>
          )}

          <Button
            onClick={handleSubmit}
            disabled={isLoading}
            className="w-full"
          >
            <Icon icon={Save} size="sm" className="mr-2" />
            {isLoading ? "Saving Settings..." : "Save AI Settings"}
          </Button>
        </div>
      </div>
    </Card>
  );
};
import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Icon } from "@/components/atoms/Icon";
import { StatusBadge } from "@/components/atoms/StatusBadge";
import { 
  CheckCircle, 
  XCircle, 
  AlertTriangle, 
  Copy, 
  Users, 
  Shield, 
  TrendingUp,
  FileText,
  RefreshCw,
  Upload
} from "lucide-react";
import { cn } from "@/lib/utils";

interface Contact {
  id?: string;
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
  status?: "pending" | "uploaded" | "synced" | "failed" | "processing";
  uploadedAt?: Date;
}

interface ValidationError {
  field: string;
  message: string;
  severity: "error" | "warning";
}

interface ValidationResult {
  isValid: boolean;
  errors: ValidationError[];
  warnings: ValidationError[];
  cleanedContact?: Contact;
}

interface DuplicationResult {
  hasDuplicates: boolean;
  duplicateGroups: Contact[][];
  duplicateFields: string[];
}

interface DataQualityScore {
  overallScore: number;
  completenessScore: number;
  validityScore: number;
  duplicateScore: number;
  recommendations: string[];
}

interface DataValidationResultsProps {
  validContacts: Contact[];
  invalidContacts: Contact[];
  validationResults: ValidationResult[];
  duplicateInfo: DuplicationResult;
  qualityScore: DataQualityScore;
  onFixIssues?: () => void;
  onUploadValidContacts?: (contacts: Contact[]) => void;
  onRemoveDuplicates?: (contacts: Contact[]) => void;
  isLoading?: boolean;
  className?: string;
}

export const DataValidationResults = ({
  validContacts,
  invalidContacts,
  validationResults,
  duplicateInfo,
  qualityScore,
  onFixIssues,
  onUploadValidContacts,
  onRemoveDuplicates,
  isLoading = false,
  className
}: DataValidationResultsProps) => {
  const [selectedTab, setSelectedTab] = useState<'overview' | 'errors' | 'duplicates' | 'quality'>('overview');

  const getScoreColor = (score: number): string => {
    if (score >= 90) return "text-green-600";
    if (score >= 70) return "text-yellow-600";
    return "text-red-600";
  };

  const getScoreVariant = (score: number): "default" | "destructive" | "secondary" => {
    if (score >= 90) return "default";
    if (score >= 70) return "secondary";
    return "destructive";
  };

  const totalContacts = validContacts.length + invalidContacts.length;
  const duplicateContacts = duplicateInfo.duplicateGroups.reduce((sum, group) => sum + group.length - 1, 0);

  const renderOverview = () => (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="p-4 text-center bg-gradient-card">
          <div className="flex items-center justify-center mb-2">
            <Icon icon={Users} size="sm" variant="primary" />
          </div>
          <div className="text-2xl font-bold text-foreground">{totalContacts}</div>
          <p className="text-sm text-muted-foreground">Total Contacts</p>
        </Card>

        <Card className="p-4 text-center bg-gradient-card">
          <div className="flex items-center justify-center mb-2">
            <Icon icon={CheckCircle} size="sm" variant="success" />
          </div>
          <div className="text-2xl font-bold text-green-600">{validContacts.length}</div>
          <p className="text-sm text-muted-foreground">Valid Contacts</p>
        </Card>

        <Card className="p-4 text-center bg-gradient-card">
          <div className="flex items-center justify-center mb-2">
            <Icon icon={XCircle} size="sm" variant="destructive" />
          </div>
          <div className="text-2xl font-bold text-red-600">{invalidContacts.length}</div>
          <p className="text-sm text-muted-foreground">Invalid Contacts</p>
        </Card>

        <Card className="p-4 text-center bg-gradient-card">
          <div className="flex items-center justify-center mb-2">
            <Icon icon={Copy} size="sm" variant="warning" />
          </div>
          <div className="text-2xl font-bold text-yellow-600">{duplicateContacts}</div>
          <p className="text-sm text-muted-foreground">Duplicates</p>
        </Card>
      </div>

      {/* Data Quality Score */}
      <Card className="p-6 bg-gradient-card">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-3">
            <Icon icon={Shield} size="sm" variant="primary" />
            <h3 className="text-lg font-semibold text-foreground">Data Quality Score</h3>
          </div>
          <Badge variant={getScoreVariant(qualityScore.overallScore)} className="text-lg px-3 py-1">
            {qualityScore.overallScore}%
          </Badge>
        </div>

        <div className="space-y-4">
          <div>
            <div className="flex justify-between text-sm mb-1">
              <span>Overall Quality</span>
              <span className={getScoreColor(qualityScore.overallScore)}>
                {qualityScore.overallScore}%
              </span>
            </div>
            <Progress value={qualityScore.overallScore} className="h-2" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span>Completeness</span>
                <span className={getScoreColor(qualityScore.completenessScore)}>
                  {qualityScore.completenessScore}%
                </span>
              </div>
              <Progress value={qualityScore.completenessScore} className="h-1" />
            </div>

            <div>
              <div className="flex justify-between text-sm mb-1">
                <span>Validity</span>
                <span className={getScoreColor(qualityScore.validityScore)}>
                  {qualityScore.validityScore}%
                </span>
              </div>
              <Progress value={qualityScore.validityScore} className="h-1" />
            </div>

            <div>
              <div className="flex justify-between text-sm mb-1">
                <span>Uniqueness</span>
                <span className={getScoreColor(qualityScore.duplicateScore)}>
                  {qualityScore.duplicateScore}%
                </span>
              </div>
              <Progress value={qualityScore.duplicateScore} className="h-1" />
            </div>
          </div>
        </div>

        {/* Recommendations */}
        {qualityScore.recommendations.length > 0 && (
          <div className="mt-6">
            <h4 className="text-sm font-medium text-foreground mb-2">Recommendations</h4>
            <div className="space-y-2">
              {qualityScore.recommendations.map((recommendation, index) => (
                <Alert key={index}>
                  <AlertTriangle className="h-4 w-4" />
                  <AlertDescription className="text-sm">
                    {recommendation}
                  </AlertDescription>
                </Alert>
              ))}
            </div>
          </div>
        )}
      </Card>

      {/* Action Buttons */}
      <div className="flex flex-wrap gap-4">
        <Button
          onClick={() => onUploadValidContacts?.(validContacts)}
          disabled={validContacts.length === 0 || isLoading}
          className="flex-1 min-w-[200px]"
        >
          <Icon icon={Upload} size="sm" className="mr-2" />
          Upload {validContacts.length} Valid Contacts
        </Button>

        {invalidContacts.length > 0 && (
          <Button
            variant="outline"
            onClick={() => setSelectedTab('errors')}
            className="flex-1 min-w-[200px]"
          >
            <Icon icon={AlertTriangle} size="sm" className="mr-2" />
            Fix {invalidContacts.length} Issues
          </Button>
        )}

        {duplicateInfo.hasDuplicates && (
          <Button
            variant="outline"
            onClick={() => setSelectedTab('duplicates')}
            className="flex-1 min-w-[200px]"
          >
            <Icon icon={Copy} size="sm" className="mr-2" />
            Review {duplicateContacts} Duplicates
          </Button>
        )}
      </div>
    </div>
  );

  const renderErrors = () => (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-foreground">Validation Issues</h3>
        <Badge variant="destructive">{invalidContacts.length} contacts need attention</Badge>
      </div>

      <Accordion type="single" collapsible className="w-full">
        {validationResults.map((result, index) => {
          if (result.isValid) return null;
          
          const contact = invalidContacts.find((_, i) => i === index);
          if (!contact) return null;

          return (
            <AccordionItem key={index} value={`error-${index}`}>
              <AccordionTrigger className="text-left">
                <div className="flex items-center justify-between w-full pr-4">
                  <span className="font-medium">
                    {contact.firstName} {contact.lastName} ({contact.email})
                  </span>
                  <Badge variant="destructive" className="ml-2">
                    {result.errors.length} errors
                  </Badge>
                </div>
              </AccordionTrigger>
              <AccordionContent>
                <div className="space-y-3">
                  {result.errors.map((error, errorIndex) => (
                    <Alert key={errorIndex} variant="destructive">
                      <XCircle className="h-4 w-4" />
                      <AlertDescription>
                        <strong>{error.field}:</strong> {error.message}
                      </AlertDescription>
                    </Alert>
                  ))}
                  
                  {result.warnings.map((warning, warningIndex) => (
                    <Alert key={warningIndex}>
                      <AlertTriangle className="h-4 w-4" />
                      <AlertDescription>
                        <strong>{warning.field}:</strong> {warning.message}
                      </AlertDescription>
                    </Alert>
                  ))}
                </div>
              </AccordionContent>
            </AccordionItem>
          );
        })}
      </Accordion>

      {onFixIssues && (
        <Button onClick={onFixIssues} variant="outline" className="w-full">
          <Icon icon={RefreshCw} size="sm" className="mr-2" />
          Auto-fix Issues Where Possible
        </Button>
      )}
    </div>
  );

  const renderDuplicates = () => (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-foreground">Duplicate Contacts</h3>
        <Badge variant="secondary">
          {duplicateInfo.duplicateGroups.length} groups found
        </Badge>
      </div>

      {duplicateInfo.duplicateGroups.length === 0 ? (
        <Card className="p-8 text-center bg-gradient-card">
          <Icon icon={CheckCircle} size="lg" variant="success" className="mx-auto mb-4" />
          <h4 className="text-lg font-medium text-foreground mb-2">No Duplicates Found</h4>
          <p className="text-muted-foreground">All contacts appear to be unique!</p>
        </Card>
      ) : (
        <Accordion type="single" collapsible className="w-full">
          {duplicateInfo.duplicateGroups.map((group, groupIndex) => (
            <AccordionItem key={groupIndex} value={`duplicate-${groupIndex}`}>
              <AccordionTrigger className="text-left">
                <div className="flex items-center justify-between w-full pr-4">
                  <span className="font-medium">
                    Duplicate Group {groupIndex + 1}
                  </span>
                  <Badge variant="secondary" className="ml-2">
                    {group.length} contacts
                  </Badge>
                </div>
              </AccordionTrigger>
              <AccordionContent>
                <div className="space-y-3">
                  {group.map((contact, contactIndex) => (
                    <Card key={contactIndex} className="p-4 bg-muted/30">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-medium">
                            {contact.firstName} {contact.lastName}
                          </p>
                          <p className="text-sm text-muted-foreground">{contact.email}</p>
                          {contact.phone && (
                            <p className="text-sm text-muted-foreground">{contact.phone}</p>
                          )}
                        </div>
                        <div className="text-right">
                          <StatusBadge status={contactIndex === 0 ? "synced" : "pending"} />
                          {contactIndex === 0 && (
                            <p className="text-xs text-muted-foreground mt-1">Keep this one</p>
                          )}
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      )}

      {duplicateInfo.hasDuplicates && onRemoveDuplicates && (
        <Button onClick={() => onRemoveDuplicates(validContacts)} variant="outline" className="w-full">
          <Icon icon={Copy} size="sm" className="mr-2" />
          Remove Duplicates Automatically
        </Button>
      )}
    </div>
  );

  const renderQuality = () => (
    <div className="space-y-6">
      <div className="text-center">
        <div className="inline-flex items-center justify-center w-24 h-24 rounded-full bg-primary/10 mb-4">
          <span className={cn("text-3xl font-bold", getScoreColor(qualityScore.overallScore))}>
            {qualityScore.overallScore}
          </span>
        </div>
        <h3 className="text-xl font-semibold text-foreground mb-2">Data Quality Report</h3>
        <p className="text-muted-foreground">
          Overall assessment of your contact data quality
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="p-4 text-center bg-gradient-card">
          <Icon icon={FileText} size="sm" variant="primary" className="mx-auto mb-2" />
          <div className="text-lg font-semibold text-foreground mb-1">
            {qualityScore.completenessScore}%
          </div>
          <p className="text-sm text-muted-foreground mb-2">Completeness</p>
          <Progress value={qualityScore.completenessScore} className="h-1" />
        </Card>

        <Card className="p-4 text-center bg-gradient-card">
          <Icon icon={Shield} size="sm" variant="success" className="mx-auto mb-2" />
          <div className="text-lg font-semibold text-foreground mb-1">
            {qualityScore.validityScore}%
          </div>
          <p className="text-sm text-muted-foreground mb-2">Validity</p>
          <Progress value={qualityScore.validityScore} className="h-1" />
        </Card>

        <Card className="p-4 text-center bg-gradient-card">
          <Icon icon={Users} size="sm" variant="warning" className="mx-auto mb-2" />
          <div className="text-lg font-semibold text-foreground mb-1">
            {qualityScore.duplicateScore}%
          </div>
          <p className="text-sm text-muted-foreground mb-2">Uniqueness</p>
          <Progress value={qualityScore.duplicateScore} className="h-1" />
        </Card>
      </div>

      <Card className="p-6 bg-gradient-card">
        <h4 className="text-lg font-semibold text-foreground mb-4">Detailed Analysis</h4>
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <span className="text-muted-foreground">Total Contacts Processed</span>
            <span className="font-medium">{totalContacts}</span>
          </div>
          <Separator />
          <div className="flex justify-between items-center">
            <span className="text-muted-foreground">Valid for Upload</span>
            <span className="font-medium text-green-600">{validContacts.length}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-muted-foreground">Require Attention</span>
            <span className="font-medium text-red-600">{invalidContacts.length}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-muted-foreground">Duplicate Contacts</span>
            <span className="font-medium text-yellow-600">{duplicateContacts}</span>
          </div>
        </div>
      </Card>
    </div>
  );

  return (
    <Card className={cn("shadow-card bg-gradient-card", className)}>
      <div className="p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-3">
            <Icon icon={TrendingUp} size="sm" variant="primary" />
            <div>
              <h2 className="text-xl font-semibold text-foreground">Data Validation Results</h2>
              <p className="text-sm text-muted-foreground">
                Review your contact data quality before uploading to GHL
              </p>
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex flex-wrap gap-2 mb-6 p-1 bg-muted rounded-lg">
          {[
            { id: 'overview', label: 'Overview', icon: TrendingUp },
            { id: 'errors', label: `Errors (${invalidContacts.length})`, icon: XCircle },
            { id: 'duplicates', label: `Duplicates (${duplicateContacts})`, icon: Copy },
            { id: 'quality', label: 'Quality Report', icon: Shield }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setSelectedTab(tab.id as any)}
              className={cn(
                "flex items-center space-x-2 px-3 py-2 rounded-md text-sm font-medium transition-smooth",
                selectedTab === tab.id
                  ? "bg-background text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <Icon icon={tab.icon} size="xs" />
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <div className="min-h-[400px]">
          {selectedTab === 'overview' && renderOverview()}
          {selectedTab === 'errors' && renderErrors()}
          {selectedTab === 'duplicates' && renderDuplicates()}
          {selectedTab === 'quality' && renderQuality()}
        </div>
      </div>
    </Card>
  );
};

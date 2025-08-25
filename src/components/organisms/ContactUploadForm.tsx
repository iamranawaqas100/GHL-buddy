import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { FormField } from "@/components/molecules/FormField";
import { FileUpload } from "@/components/molecules/FileUpload";
import { DataValidationResults } from "./DataValidationResults";
import { Icon } from "@/components/atoms/Icon";
import { Upload, UserPlus, Users, CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { ContactValidator, DataQualityAnalyzer } from "@/lib/contact-validation";
import { toast } from "sonner";

interface Contact {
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
}

interface ContactUploadFormProps {
  onContactsUpload: (contacts: Contact[]) => void;
  isLoading?: boolean;
  className?: string;
}

export const ContactUploadForm = ({ 
  onContactsUpload, 
  isLoading = false,
  className 
}: ContactUploadFormProps) => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploadError, setUploadError] = useState<string>("");
  const [showValidationResults, setShowValidationResults] = useState(false);
  const [validationData, setValidationData] = useState<{
    validContacts: Contact[];
    invalidContacts: Contact[];
    validationResults: any[];
    duplicateInfo: any;
    qualityScore: any;
  } | null>(null);
  
  // Manual contact form state
  const [contact, setContact] = useState<Contact>({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    company: "",
    address: "",
    city: "",
    state: "",
    zip: "",
    tags: [],
    customField1: "",
    customField2: "",
  });
  const [contactErrors, setContactErrors] = useState<Partial<Record<keyof Contact, string>>>({});

  const handleFileSelect = (file: File) => {
    setSelectedFile(file);
    setUploadError("");
    setShowValidationResults(false);
    
    // Parse CSV file
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const csv = e.target?.result as string;
        const contacts = parseCSV(csv);
        
        // Validate contacts using the new validation system
        const validation = ContactValidator.validateContacts(contacts);
        const qualityScore = DataQualityAnalyzer.analyzeDataQuality(contacts);
        
        setValidationData({
          validContacts: validation.validContacts,
          invalidContacts: validation.invalidContacts,
          validationResults: validation.validationResults,
          duplicateInfo: validation.duplicateInfo,
          qualityScore
        });
        
        setShowValidationResults(true);
        
        toast.success(`Processed ${contacts.length} contacts. Review validation results.`);
      } catch (error) {
        setUploadError("Failed to parse CSV file. Please check the format.");
        toast.error("CSV parsing failed. Please check your file format.");
      }
    };
    reader.readAsText(file);
  };

  const parseCSV = (csv: string): Contact[] => {
    const lines = csv.split('\n').filter(line => line.trim());
    if (lines.length < 2) throw new Error("CSV must have headers and at least one contact");
    
    // Enhanced CSV parsing to handle quoted values and complex fields
    const parseCSVLine = (line: string): string[] => {
      const result: string[] = [];
      let current = '';
      let inQuotes = false;
      
      for (let i = 0; i < line.length; i++) {
        const char = line[i];
        
        if (char === '"') {
          inQuotes = !inQuotes;
        } else if (char === ',' && !inQuotes) {
          result.push(current.trim());
          current = '';
        } else {
          current += char;
        }
      }
      
      result.push(current.trim());
      return result;
    };
    
    const headers = parseCSVLine(lines[0]).map(h => h.trim().toLowerCase().replace(/['"]/g, ''));
    const contacts: Contact[] = [];
    
    for (let i = 1; i < lines.length; i++) {
      const values = parseCSVLine(lines[i]);
      if (values.length === 0 || values.every(v => !v.trim())) continue;
      
      const contact: Contact = {
        firstName: "",
        lastName: "",
        email: "",
        phone: "",
        company: "",
        address: "",
        city: "",
        state: "",
        zip: "",
        tags: [],
        customField1: "",
        customField2: "",
      };
      
      headers.forEach((header, index) => {
        const value = values[index]?.replace(/^["']|["']$/g, '') || '';
        
        switch (header) {
          case 'firstname':
          case 'first_name':
          case 'first name':
            contact.firstName = value;
            break;
          case 'lastname':
          case 'last_name': 
          case 'last name':
            contact.lastName = value;
            break;
          case 'email':
          case 'email_address':
          case 'email address':
            contact.email = value;
            break;
          case 'phone':
          case 'phone_number':
          case 'phone number':
          case 'mobile':
            contact.phone = value;
            break;
          case 'company':
          case 'business':
          case 'organization':
            contact.company = value;
            break;
          case 'address':
          case 'street_address':
          case 'street address':
            contact.address = value;
            break;
          case 'city':
            contact.city = value;
            break;
          case 'state':
          case 'province':
          case 'region':
            contact.state = value;
            break;
          case 'zip':
          case 'zipcode':
          case 'postal_code':
          case 'postal code':
            contact.zip = value;
            break;
          case 'tags':
          case 'labels':
            if (value) {
              // Parse comma-separated tags
              contact.tags = value.split(',').map(tag => tag.trim()).filter(tag => tag);
            }
            break;
          case 'custom field 1':
          case 'customfield1':
          case 'custom_field_1':
            contact.customField1 = value;
            break;
          case 'custom field 2':
          case 'customfield2':
          case 'custom_field_2':
            contact.customField2 = value;
            break;
        }
      });
      
      // Enhanced validation - require firstName and email at minimum
      if (contact.firstName.trim() && contact.email.trim()) {
        contacts.push(contact);
      }
    }
    
    return contacts;
  };

  const validateContact = (contact: Contact): boolean => {
    const errors: Partial<Record<keyof Contact, string>> = {};
    
    if (!contact.firstName.trim()) {
      errors.firstName = "First name is required";
    }
    
    if (!contact.email.trim()) {
      errors.email = "Email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact.email)) {
      errors.email = "Please enter a valid email address";
    }
    
    setContactErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleManualSubmit = () => {
    if (validateContact(contact)) {
      // Use the enhanced validation system
      const validation = ContactValidator.validateContact(contact);
      
      if (validation.isValid && validation.cleanedContact) {
        onContactsUpload([validation.cleanedContact]);
        setContact({ 
          firstName: "", 
          lastName: "", 
          email: "", 
          phone: "",
          company: "",
          address: "",
          city: "",
          state: "",
          zip: "",
          tags: [],
          customField1: "",
          customField2: "",
        });
        setContactErrors({});
        toast.success("Contact added successfully!");
      } else {
        validation.errors.forEach(error => {
          toast.error(`${error.field}: ${error.message}`);
        });
      }
    }
  };

  const handleContactChange = (field: keyof Contact) => (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    setContact(prev => ({ ...prev, [field]: e.target.value }));
    if (contactErrors[field]) {
      setContactErrors(prev => ({ ...prev, [field]: undefined }));
    }
  };

  const handleUploadValidContacts = (contacts: Contact[]) => {
    onContactsUpload(contacts);
    setShowValidationResults(false);
    setSelectedFile(null);
    setValidationData(null);
    toast.success(`Uploaded ${contacts.length} valid contacts to GHL!`);
  };

  const handleRemoveDuplicates = (contacts: Contact[]) => {
    if (!validationData) return;
    
    // Remove duplicates by keeping only the first contact from each duplicate group
    const uniqueContacts = [...contacts];
    validationData.duplicateInfo.duplicateGroups.forEach((group: Contact[]) => {
      // Remove all but the first contact from each group
      group.slice(1).forEach(duplicate => {
        const index = uniqueContacts.findIndex(c => 
          c.email === duplicate.email || (c.phone && c.phone === duplicate.phone)
        );
        if (index > -1) {
          uniqueContacts.splice(index, 1);
        }
      });
    });
    
    // Update validation data with deduplicated contacts
    const newValidation = ContactValidator.validateContacts(uniqueContacts);
    const newQualityScore = DataQualityAnalyzer.analyzeDataQuality(uniqueContacts);
    
    setValidationData({
      validContacts: newValidation.validContacts,
      invalidContacts: newValidation.invalidContacts,
      validationResults: newValidation.validationResults,
      duplicateInfo: newValidation.duplicateInfo,
      qualityScore: newQualityScore
    });
    
    toast.success("Duplicates removed successfully!");
  };

  // Show validation results if available
  if (showValidationResults && validationData) {
    return (
      <div className={cn("space-y-6", className)}>
        <Card className="p-6 shadow-card bg-gradient-card">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Icon icon={CheckCircle2} size="sm" variant="success" />
              <div>
                <h3 className="text-lg font-semibold text-foreground">
                  CSV Processed Successfully
                </h3>
                <p className="text-sm text-muted-foreground">
                  File: {selectedFile?.name}
                </p>
              </div>
            </div>
            <Button 
              variant="outline" 
              onClick={() => {
                setShowValidationResults(false);
                setSelectedFile(null);
                setValidationData(null);
              }}
            >
              Upload Different File
            </Button>
          </div>
        </Card>

        <DataValidationResults
          validContacts={validationData.validContacts}
          invalidContacts={validationData.invalidContacts}
          validationResults={validationData.validationResults}
          duplicateInfo={validationData.duplicateInfo}
          qualityScore={validationData.qualityScore}
          onUploadValidContacts={handleUploadValidContacts}
          onRemoveDuplicates={handleRemoveDuplicates}
          isLoading={isLoading}
        />
      </div>
    );
  }

  return (
    <Card className={cn("p-6 shadow-card bg-gradient-card", className)}>
      <div className="space-y-6">
        <div className="flex items-center space-x-3">
          <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
            <Icon icon={Users} size="sm" variant="primary" />
          </div>
          <div>
            <h2 className="text-xl font-semibold text-foreground">Upload Contacts</h2>
            <p className="text-sm text-muted-foreground">
              Add contacts via CSV upload or manual entry
            </p>
          </div>
        </div>

        <Tabs defaultValue="csv" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="csv" className="flex items-center space-x-2">
              <Icon icon={Upload} size="sm" />
              <span>CSV Upload</span>
            </TabsTrigger>
            <TabsTrigger value="manual" className="flex items-center space-x-2">
              <Icon icon={UserPlus} size="sm" />
              <span>Manual Entry</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="csv" className="space-y-4">
            <FileUpload
              onFileSelect={handleFileSelect}
              onFileRemove={() => setSelectedFile(null)}
              selectedFile={selectedFile}
              error={uploadError}
              disabled={isLoading}
              accept=".csv"
              maxSize={10}
            />
            
            <div className="text-sm text-muted-foreground bg-muted/30 p-3 rounded-lg">
              <p className="font-medium mb-2">CSV Format Requirements:</p>
              <ul className="space-y-1 text-xs">
                <li>• <strong>Required:</strong> First Name, Last Name, Email</li>
                <li>• <strong>Optional:</strong> Phone, Company, Address, City, State, ZIP</li>
                <li>• <strong>Custom Fields:</strong> Custom Field 1, Custom Field 2</li>
                <li>• <strong>Tags:</strong> Comma-separated values in quotes</li>
                <li>• First row must contain column headers</li>
                <li>• Maximum file size: 10MB</li>
                <li>• Automatic data validation and duplicate detection</li>
              </ul>
            </div>
          </TabsContent>

          <TabsContent value="manual" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                label="First Name"
                id="firstName"
                value={contact.firstName}
                onChange={handleContactChange("firstName")}
                error={contactErrors.firstName}
                required
                disabled={isLoading}
                placeholder="Enter first name"
              />
              
              <FormField
                label="Last Name"
                id="lastName"
                value={contact.lastName}
                onChange={handleContactChange("lastName")}
                error={contactErrors.lastName}
                disabled={isLoading}
                placeholder="Enter last name"
              />
              
              <FormField
                label="Email Address"
                id="email"
                type="email"
                value={contact.email}
                onChange={handleContactChange("email")}
                error={contactErrors.email}
                required
                disabled={isLoading}
                placeholder="Enter email address"
              />
              
              <FormField
                label="Phone Number"
                id="phone"
                type="tel"
                value={contact.phone}
                onChange={handleContactChange("phone")}
                error={contactErrors.phone}
                disabled={isLoading}
                placeholder="Enter phone number"
              />
            </div>
            
            <Button
              onClick={handleManualSubmit}
              disabled={isLoading || !contact.firstName || !contact.email}
              className="w-full"
            >
              {isLoading ? "Adding Contact..." : "Add Contact"}
            </Button>
          </TabsContent>
        </Tabs>
      </div>
    </Card>
  );
};
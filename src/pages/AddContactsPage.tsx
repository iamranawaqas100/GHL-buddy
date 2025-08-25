import { useState } from "react";
import { DashboardLayout } from "@/components/templates/DashboardLayout";
import { ContactUploadForm } from "@/components/organisms/ContactUploadForm";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/atoms/Icon";
import { Plus, Upload, Users } from "lucide-react";
import apiClient from "@/lib/api";
import { toast } from "sonner";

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

const AddContactsPage = () => {
  const [isLoading, setIsLoading] = useState(false);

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

      toast.loading("Uploading contacts...", { id: "contact-upload" });

      const response = await apiClient.uploadContacts(formattedContacts);

      if (response.success && response.data) {
        toast.success(`Successfully uploaded ${response.data.uploaded} contacts!`, { 
          id: "contact-upload" 
        });
        
        // Show errors if any
        if (response.errors && response.errors.length > 0) {
          toast.warning(`${response.data.failed} contacts failed to upload. Check the console for details.`);
          console.warn("Contact upload errors:", response.errors);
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

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Add Contacts</h1>
            <p className="text-muted-foreground mt-1">
              Upload contacts from CSV or add them manually
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Upload Form */}
          <div className="lg:col-span-2">
            <ContactUploadForm
              onContactsUpload={handleContactsUpload}
              isLoading={isLoading}
            />
          </div>

          {/* Quick Actions Sidebar */}
          <div className="space-y-6">
            <Card className="p-4">
              <h3 className="font-semibold text-foreground mb-4">Quick Actions</h3>
              <div className="space-y-3">
                <Button variant="outline" className="w-full justify-start">
                  <Icon icon={Plus} size="sm" className="mr-2" />
                  Add Single Contact
                </Button>
                <Button variant="outline" className="w-full justify-start">
                  <Icon icon={Upload} size="sm" className="mr-2" />
                  Import from GHL
                </Button>
                <Button variant="outline" className="w-full justify-start">
                  <Icon icon={Users} size="sm" className="mr-2" />
                  View All Contacts
                </Button>
              </div>
            </Card>

            <Card className="p-4">
              <h3 className="font-semibold text-foreground mb-4">Upload Tips</h3>
              <div className="space-y-2 text-sm text-muted-foreground">
                <p>• CSV files should include firstName, lastName, and email columns</p>
                <p>• Phone numbers should be in E.164 format (+1234567890)</p>
                <p>• Up to 1,000 contacts per upload</p>
                <p>• Duplicate emails will be automatically skipped</p>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default AddContactsPage;

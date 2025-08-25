import { useState, useEffect } from "react";
import { DashboardLayout } from "@/components/templates/DashboardLayout";
import { ContactsList } from "@/components/organisms/ContactsList";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Icon } from "@/components/atoms/Icon";
import { Search, Plus, Upload } from "lucide-react";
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

const ContactsPage = () => {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    const loadContacts = async () => {
      try {
        const response = await apiClient.getContacts({ limit: 100 });
        if (response.success && response.data) {
          const formattedContacts = response.data.map((contact: any) => ({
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
        }
      } catch (error) {
        console.error("Error loading contacts:", error);
        toast.error("Failed to load contacts");
      } finally {
        setIsLoading(false);
      }
    };

    loadContacts();
  }, []);

  const filteredContacts = contacts.filter(contact =>
    contact.firstName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    contact.lastName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    contact.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (contact.company && contact.company.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const handleContactSelect = (contact: Contact) => {
    toast.info(`Selected: ${contact.firstName} ${contact.lastName}`);
  };

  const handleBulkAction = (action: string, contactIds: string[]) => {
    toast.info(`Bulk action: ${action} on ${contactIds.length} contacts`);
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Contacts</h1>
            <p className="text-muted-foreground mt-1">
              Manage your customer contacts and review requests
            </p>
          </div>
          <div className="flex items-center space-x-3">
            <Button variant="outline" size="sm">
              <Icon icon={Upload} size="sm" className="mr-2" />
              Import
            </Button>
            <Button size="sm">
              <Icon icon={Plus} size="sm" className="mr-2" />
              Add Contact
            </Button>
          </div>
        </div>

        {/* Search and Filters */}
        <Card className="p-4">
          <div className="flex items-center space-x-4">
            <div className="relative flex-1">
              <Icon icon={Search} size="sm" className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search contacts..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <div className="text-sm text-muted-foreground">
              {filteredContacts.length} of {contacts.length} contacts
            </div>
          </div>
        </Card>

        {/* Contacts List */}
        {isLoading ? (
          <Card className="p-8">
            <div className="text-center text-muted-foreground">
              Loading contacts...
            </div>
          </Card>
        ) : (
          <ContactsList
            contacts={filteredContacts}
            onContactSelect={handleContactSelect}
            onBulkAction={handleBulkAction}
          />
        )}
      </div>
    </DashboardLayout>
  );
};

export default ContactsPage;

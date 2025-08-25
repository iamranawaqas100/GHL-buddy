import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ContactCard } from "@/components/molecules/ContactCard";
import { StatusBadge } from "@/components/atoms/StatusBadge";
import { Icon } from "@/components/atoms/Icon";
import { Search, Filter, Users, Download } from "lucide-react";
import { cn } from "@/lib/utils";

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

interface ContactsListProps {
  contacts: Contact[];
  onContactSelect?: (contact: Contact) => void;
  onBulkAction?: (action: string, contactIds: string[]) => void;
  className?: string;
}

export const ContactsList = ({
  contacts,
  onContactSelect,
  onBulkAction,
  className,
}: ContactsListProps) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedStatus, setSelectedStatus] = useState<string>("all");
  const [selectedContacts, setSelectedContacts] = useState<string[]>([]);

  const filteredContacts = contacts.filter(contact => {
    const matchesSearch = searchTerm === "" || 
      contact.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      contact.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      contact.email.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = selectedStatus === "all" || contact.status === selectedStatus;
    
    return matchesSearch && matchesStatus;
  });

  const statusCounts = contacts.reduce((acc, contact) => {
    acc[contact.status] = (acc[contact.status] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const handleSelectAll = () => {
    if (selectedContacts.length === filteredContacts.length) {
      setSelectedContacts([]);
    } else {
      setSelectedContacts(filteredContacts.map(c => c.id));
    }
  };

  const handleContactSelect = (contactId: string) => {
    setSelectedContacts(prev => 
      prev.includes(contactId) 
        ? prev.filter(id => id !== contactId)
        : [...prev, contactId]
    );
  };

  if (contacts.length === 0) {
    return (
      <Card className={cn("p-12 text-center shadow-card bg-gradient-card", className)}>
        <div className="space-y-4">
          <div className="mx-auto h-16 w-16 rounded-full bg-muted/30 flex items-center justify-center">
            <Icon icon={Users} size="lg" variant="muted" />
          </div>
          <div>
            <h3 className="text-lg font-medium text-foreground">No Contacts Yet</h3>
            <p className="text-sm text-muted-foreground mt-1">
              Upload your first contacts to get started with review campaigns
            </p>
          </div>
        </div>
      </Card>
    );
  }

  return (
    <Card className={cn("p-6 shadow-card bg-gradient-card", className)}>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
              <Icon icon={Users} size="sm" variant="primary" />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-foreground">
                Contacts ({contacts.length})
              </h2>
              <p className="text-sm text-muted-foreground">
                Manage your uploaded contacts and their status
              </p>
            </div>
          </div>
          
          {selectedContacts.length > 0 && (
            <div className="flex items-center space-x-2">
              <span className="text-sm text-muted-foreground">
                {selectedContacts.length} selected
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => onBulkAction?.("export", selectedContacts)}
              >
                <Icon icon={Download} size="sm" className="mr-2" />
                Export
              </Button>
            </div>
          )}
        </div>

        {/* Status Summary */}
        <div className="flex flex-wrap gap-3">
          <button
            onClick={() => setSelectedStatus("all")}
            className={cn(
              "flex items-center space-x-2 px-3 py-2 rounded-lg text-sm transition-smooth",
              selectedStatus === "all" 
                ? "bg-primary text-primary-foreground" 
                : "bg-secondary text-secondary-foreground hover:bg-secondary/80"
            )}
          >
            <span>All ({contacts.length})</span>
          </button>
          
          {Object.entries(statusCounts).map(([status, count]) => (
            <button
              key={status}
              onClick={() => setSelectedStatus(status)}
              className={cn(
                "flex items-center space-x-2 px-3 py-2 rounded-lg text-sm transition-smooth",
                selectedStatus === status 
                  ? "bg-primary text-primary-foreground" 
                  : "bg-secondary text-secondary-foreground hover:bg-secondary/80"
              )}
            >
              <StatusBadge 
                status={status as any} 
                className="scale-75"
              />
              <span>({count})</span>
            </button>
          ))}
        </div>

        {/* Search and Filters */}
        <div className="flex items-center space-x-4">
          <div className="relative flex-1">
            <Icon 
              icon={Search} 
              size="sm" 
              className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" 
            />
            <Input
              placeholder="Search contacts by name or email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          
          <Button variant="outline" size="sm">
            <Icon icon={Filter} size="sm" className="mr-2" />
            Filters
          </Button>
          
          <Button 
            variant="outline" 
            size="sm"
            onClick={handleSelectAll}
          >
            {selectedContacts.length === filteredContacts.length ? "Deselect All" : "Select All"}
          </Button>
        </div>

        {/* Contacts Grid */}
        {filteredContacts.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-muted-foreground">
              No contacts match your current filters
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredContacts.map((contact) => (
              <div key={contact.id} className="relative">
                <input
                  type="checkbox"
                  checked={selectedContacts.includes(contact.id)}
                  onChange={() => handleContactSelect(contact.id)}
                  className="absolute top-2 left-2 z-10 rounded"
                />
                <ContactCard
                  contact={contact}
                  className={cn(
                    "cursor-pointer transition-smooth hover:scale-[1.02]",
                    selectedContacts.includes(contact.id) && "ring-2 ring-primary"
                  )}
                />
              </div>
            ))}
          </div>
        )}
      </div>
    </Card>
  );
};
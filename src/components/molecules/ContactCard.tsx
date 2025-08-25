import { Card } from "@/components/ui/card";
import { StatusBadge } from "@/components/atoms/StatusBadge";
import { Icon } from "@/components/atoms/Icon";
import { Mail, Phone, User } from "lucide-react";
import { cn } from "@/lib/utils";

interface Contact {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  status: "pending" | "uploaded" | "synced" | "failed" | "processing";
  tags?: string[];
}

interface ContactCardProps {
  contact: Contact;
  className?: string;
}

export const ContactCard = ({ contact, className }: ContactCardProps) => {
  const fullName = `${contact.firstName} ${contact.lastName}`.trim();
  
  return (
    <Card className={cn(
      "p-4 shadow-card hover:shadow-elegant transition-smooth border-border bg-gradient-card",
      className
    )}>
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center space-x-3">
          <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
            <Icon icon={User} size="sm" variant="primary" />
          </div>
          <div>
            <h3 className="font-medium text-foreground">{fullName}</h3>
            <p className="text-sm text-muted-foreground">Contact</p>
          </div>
        </div>
        <StatusBadge status={contact.status} />
      </div>
      
      <div className="space-y-2">
        <div className="flex items-center space-x-2 text-sm text-muted-foreground">
          <Icon icon={Mail} size="xs" />
          <span>{contact.email}</span>
        </div>
        
        {contact.phone && (
          <div className="flex items-center space-x-2 text-sm text-muted-foreground">
            <Icon icon={Phone} size="xs" />
            <span>{contact.phone}</span>
          </div>
        )}
        
        {contact.tags && contact.tags.length > 0 && (
          <div className="flex flex-wrap gap-1 mt-2">
            {contact.tags.map((tag, index) => (
              <span
                key={index}
                className="inline-flex items-center px-2 py-1 rounded-md text-xs bg-secondary text-secondary-foreground"
              >
                {tag}
              </span>
            ))}
          </div>
        )}
      </div>
    </Card>
  );
};
import { useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { Icon } from "@/components/atoms/Icon";
import { Button } from "@/components/ui/button";
import { 
  Users, 
  UserPlus, 
  MessageSquare, 
  Clock, 
  Star, 
  Zap, 
  User,
  ChevronDown,
  ChevronRight
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/contexts/AuthContext";

interface NavigationItem {
  id: string;
  label: string;
  icon: any;
  path: string;
  badge?: string;
}

interface NavigationSection {
  items: NavigationItem[];
}

const navigationSections: NavigationSection[] = [
  {
    items: [
      { id: "contacts", label: "Contacts", icon: Users, path: "/dashboard/contacts" },
      { id: "add-contacts", label: "Add Contacts", icon: UserPlus, path: "/dashboard/add-contacts" },
      { id: "messaging", label: "Messaging", icon: MessageSquare, path: "/dashboard/messaging" },
      { id: "scheduling", label: "Request Scheduling", icon: Clock, path: "/dashboard/scheduling" },
      { id: "reviews", label: "Reviews", icon: Star, path: "/dashboard/reviews" },
    ]
  }
];

const bottomNavigationItems: NavigationItem[] = [
  { id: "integrations", label: "Integrations", icon: Zap, path: "/dashboard/integrations" },
  { id: "account", label: "Account", icon: User, path: "/dashboard/account" },
];

export const Sidebar = () => {
  const { workspace } = useAuth();
  const location = useLocation();
  const [isCompanyDropdownOpen, setIsCompanyDropdownOpen] = useState(false);

  const isActivePath = (path: string) => {
    return location.pathname === path || location.pathname.startsWith(path + "/");
  };

  const companyName = workspace?.settings?.branding?.companyName || "Review Harvest";

  return (
    <aside className="fixed inset-y-0 left-0 z-40 w-64 bg-card border-r border-border flex flex-col h-screen">
      {/* Company Header with Dropdown */}
      <div className="p-4 border-b border-border">
        <Button
          variant="ghost"
          className="w-full justify-between h-auto p-3 text-left"
          onClick={() => setIsCompanyDropdownOpen(!isCompanyDropdownOpen)}
        >
          <div className="flex items-center space-x-3">
            <div className="h-8 w-8 bg-primary rounded-lg flex items-center justify-center">
              <span className="text-primary-foreground font-bold text-sm">
                {companyName.charAt(0)}
              </span>
            </div>
            <span className="font-semibold text-foreground">
              {companyName}
            </span>
          </div>
          <Icon 
            icon={isCompanyDropdownOpen ? ChevronDown : ChevronRight} 
            size="sm" 
            className="text-muted-foreground"
          />
        </Button>
      </div>

      {/* Navigation Items */}
      <div className="flex-1 overflow-y-auto">
        <nav className="p-2">
          {navigationSections.map((section, sectionIndex) => (
            <div key={sectionIndex} className="mb-2">
              {section.items.map((item) => (
                <NavLink
                  key={item.id}
                  to={item.path}
                  className={({ isActive }) =>
                    cn(
                      "flex items-center space-x-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors mb-1",
                      isActive || isActivePath(item.path)
                        ? "bg-primary text-primary-foreground"
                        : "text-muted-foreground hover:text-foreground hover:bg-accent"
                    )
                  }
                >
                  <Icon icon={item.icon} size="sm" />
                  <span>{item.label}</span>
                  {item.badge && (
                    <span className="ml-auto bg-primary/20 text-primary text-xs px-2 py-1 rounded-full">
                      {item.badge}
                    </span>
                  )}
                </NavLink>
              ))}
            </div>
          ))}
        </nav>
      </div>

      {/* Bottom Navigation */}
      <div className="p-2 border-t border-border">
        {bottomNavigationItems.map((item) => (
          <NavLink
            key={item.id}
            to={item.path}
            className={({ isActive }) =>
              cn(
                "flex items-center space-x-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors mb-1",
                isActive || isActivePath(item.path)
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground hover:bg-accent"
              )
            }
          >
            <Icon icon={item.icon} size="sm" />
            <span>{item.label}</span>
            {item.badge && (
              <span className="ml-auto bg-primary/20 text-primary text-xs px-2 py-1 rounded-full">
                {item.badge}
              </span>
            )}
          </NavLink>
        ))}
      </div>
    </aside>
  );
};

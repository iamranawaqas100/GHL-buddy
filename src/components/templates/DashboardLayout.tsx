import { ReactNode } from "react";
import { Logo } from "@/components/atoms/Logo";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/atoms/Icon";
import { Sidebar } from "@/components/templates/Sidebar";
import { Settings, User, LogOut, Moon, Sun } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";

interface DashboardLayoutProps {
  children: ReactNode;
  onThemeToggle?: () => void;
  isDarkMode?: boolean;
  className?: string;
}

export const DashboardLayout = ({
  children,
  onThemeToggle,
  isDarkMode = true,
  className,
}: DashboardLayoutProps) => {
  const { user, workspace, logout } = useAuth();

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error: any) {
      toast.error(error.message || 'Logout failed');
    }
  };

  const handleSettingsClick = () => {
    toast.info("Settings panel coming soon!");
  };

  const handleProfileClick = () => {
    toast.info("Profile settings coming soon!");
  };

  const getInitials = (firstName: string, lastName: string) => {
    return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
  };
  return (
    <div className={cn("min-h-screen bg-background flex pl-64 overflow-x-hidden", className)}>
      {/* Sidebar */}
      <Sidebar />
      
      {/* Main Content Area */}
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <header className="sticky top-0 z-50 border-b border-border backdrop-blur-sm">
          <div className="px-6 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <h1 className="text-xl font-semibold text-foreground">Dashboard</h1>
              </div>
              
              <div className="flex items-center space-x-4">
                {/* Theme Toggle */}
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={onThemeToggle}
                  className="h-8 w-8 p-0"
                >
                  <Icon 
                    icon={isDarkMode ? Sun : Moon} 
                    size="sm" 
                  />
                </Button>
                
                {/* Settings */}
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleSettingsClick}
                  className="h-8 w-8 p-0"
                >
                  <Icon icon={Settings} size="sm" />
                </Button>
                
                {/* User Menu */}
                {user && (
                  <div className="flex items-center space-x-3">
                    <div className="hidden md:block text-right">
                      <p className="text-sm font-medium text-foreground">
                        {user.firstName} {user.lastName}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {user.email}
                      </p>
                    </div>
                    
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={handleProfileClick}
                      className="h-8 w-8 p-0 rounded-full bg-primary text-primary-foreground"
                    >
                      {getInitials(user.firstName, user.lastName)}
                    </Button>
                    
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={handleLogout}
                      className="h-8 w-8 p-0 text-muted-foreground hover:text-destructive"
                    >
                      <Icon icon={LogOut} size="sm" />
                    </Button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 px-6 py-8 overflow-y-auto">
          {children}
        </main>

        {/* Footer */}
        <footer className="border-t border-border bg-card/50">
          <div className="px-6 py-6">
            <div className="flex items-center justify-between text-sm text-muted-foreground">
              <div className="flex items-center space-x-4">
                <p>© 2024 Review Engine. All rights reserved.</p>
              </div>
              <div className="flex items-center space-x-4">
                <button className="hover:text-foreground transition-smooth">
                  Privacy Policy
                </button>
                <button className="hover:text-foreground transition-smooth">
                  Terms of Service
                </button>
                <button className="hover:text-foreground transition-smooth">
                  Support
                </button>
              </div>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
};
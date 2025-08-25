import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { toast } from 'sonner';

// Types
export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: string;
  workspaceId?: string;
}

export interface Workspace {
  id: string;
  name: string;
  subdomain: string;
  settings: {
    timezone: string;
    branding: {
      companyName: string;
      logoUrl?: string;
      primaryColor?: string;
    };
    defaultBusinessHours: {
      start: string;
      end: string;
      days: string[];
    };
  };
  subscription: {
    plan: 'free' | 'basic' | 'pro' | 'enterprise';
    status: 'active' | 'cancelled' | 'expired';
    expiresAt?: string;
  };
}

export interface LoginData {
  email: string;
  password: string;
}

export interface SignupData {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  companyName: string;
}

interface AuthContextType {
  user: User | null;
  workspace: Workspace | null;
  token: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (data: LoginData) => Promise<void>;
  signup: (data: SignupData) => Promise<void>;
  logout: () => void;
  refreshToken: () => Promise<boolean>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// API Base URL
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api/v1';

// Auth API functions
const authAPI = {
  async request(endpoint: string, options: RequestInit = {}) {
    const url = `${API_BASE_URL}${endpoint}`;
    const config: RequestInit = {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      credentials: 'include', // Include cookies for refresh token
    };

    const response = await fetch(url, config);
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'An error occurred');
    }

    return data;
  },

  async login(credentials: LoginData) {
    return this.request('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });
  },

  async signup(userData: SignupData) {
    return this.request('/auth/signup', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
  },

  async logout() {
    return this.request('/auth/logout', {
      method: 'POST',
    });
  },

  async refreshToken() {
    return this.request('/auth/refresh-token', {
      method: 'POST',
    });
  },

  async getCurrentUser() {
    return this.request('/auth/me');
  },

  async verifyToken(token: string) {
    return this.request('/auth/verify-token', {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
  },
};

// Auth Provider Component
interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [workspace, setWorkspace] = useState<Workspace | null>(null);
  const [token, setToken] = useState<string | null>(
    localStorage.getItem('auth_token')
  );
  const [isLoading, setIsLoading] = useState(true);

  const isAuthenticated = !!user && !!token;

  // Initialize auth state
  useEffect(() => {
    const initializeAuth = async () => {
      const storedToken = localStorage.getItem('auth_token');
      
      if (storedToken) {
        try {
          // Verify token is still valid
          await authAPI.verifyToken(storedToken);
          
          // Get current user data
          const response = await authAPI.getCurrentUser();
          if (response.success) {
            setUser(response.data.user);
            setWorkspace(response.data.workspace);
            setToken(storedToken);
          } else {
            // Token is invalid, clear it
            localStorage.removeItem('auth_token');
            setToken(null);
          }
        } catch (error) {
          // Token is expired or invalid, try to refresh
          try {
            const refreshResponse = await authAPI.refreshToken();
            if (refreshResponse.success && refreshResponse.data.token) {
              const newToken = refreshResponse.data.token;
              localStorage.setItem('auth_token', newToken);
              setToken(newToken);
              
              // Get current user data with new token
              const userResponse = await authAPI.getCurrentUser();
              if (userResponse.success) {
                setUser(userResponse.data.user);
                setWorkspace(userResponse.data.workspace);
              }
            } else {
              throw new Error('Refresh failed');
            }
          } catch (refreshError) {
            // Refresh failed, clear everything
            localStorage.removeItem('auth_token');
            setToken(null);
            setUser(null);
            setWorkspace(null);
          }
        }
      }
      
      setIsLoading(false);
    };

    initializeAuth();
  }, []);

  const login = async (credentials: LoginData) => {
    try {
      setIsLoading(true);
      const response = await authAPI.login(credentials);
      
      if (response.success) {
        const { user: userData, workspace: workspaceData, token: authToken } = response.data;
        
        setUser(userData);
        setWorkspace(workspaceData);
        setToken(authToken);
        localStorage.setItem('auth_token', authToken);
        
        toast.success('Login successful!');
      } else {
        throw new Error(response.message || 'Login failed');
      }
    } catch (error: any) {
      toast.error(error.message || 'Login failed');
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const signup = async (userData: SignupData) => {
    try {
      setIsLoading(true);
      const response = await authAPI.signup(userData);
      
      if (response.success) {
        const { user: newUser, workspace: newWorkspace, token: authToken } = response.data;
        
        setUser(newUser);
        setWorkspace(newWorkspace);
        setToken(authToken);
        localStorage.setItem('auth_token', authToken);
        
        toast.success('Account created successfully!');
      } else {
        throw new Error(response.message || 'Signup failed');
      }
    } catch (error: any) {
      toast.error(error.message || 'Signup failed');
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    try {
      await authAPI.logout();
    } catch (error) {
      // Continue with logout even if API call fails
      console.warn('Logout API call failed:', error);
    } finally {
      // Clear local state regardless of API call success
      setUser(null);
      setWorkspace(null);
      setToken(null);
      localStorage.removeItem('auth_token');
      toast.success('Logged out successfully');
    }
  };

  const refreshToken = async (): Promise<boolean> => {
    try {
      const response = await authAPI.refreshToken();
      if (response.success && response.data.token) {
        const newToken = response.data.token;
        setToken(newToken);
        localStorage.setItem('auth_token', newToken);
        return true;
      }
      return false;
    } catch (error) {
      // Refresh failed, clear auth state
      setUser(null);
      setWorkspace(null);
      setToken(null);
      localStorage.removeItem('auth_token');
      return false;
    }
  };

  const value: AuthContextType = {
    user,
    workspace,
    token,
    isLoading,
    isAuthenticated,
    login,
    signup,
    logout,
    refreshToken,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

// Hook to use auth context
export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export default AuthContext;

// API utility functions for Review Engine
import { toast } from 'sonner';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api/v1';

interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message: string;
  errors?: string[];
}

interface PaginatedResponse<T> extends ApiResponse<T[]> {
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

class ApiClient {
  private getToken(): string | null {
    return localStorage.getItem('auth_token');
  }

  private async request<T = any>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${API_BASE_URL}${endpoint}`;
    const token = this.getToken();

    const config: RequestInit = {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(token && { Authorization: `Bearer ${token}` }),
        ...options.headers,
      },
      credentials: 'include',
    };

    try {
      const response = await fetch(url, config);
      const data = await response.json();

      if (!response.ok) {
        // Handle 401 errors by redirecting to login
        if (response.status === 401) {
          localStorage.removeItem('auth_token');
          window.location.href = '/login';
          return Promise.reject(new Error('Authentication required'));
        }

        throw new Error(data.message || `HTTP error! status: ${response.status}`);
      }

      return data;
    } catch (error: any) {
      console.error('API request failed:', error);
      
      // Show error toast for non-auth errors
      if (error.message !== 'Authentication required') {
        toast.error(error.message || 'An error occurred');
      }
      
      throw error;
    }
  }

  // Contact APIs
  async uploadContacts(contacts: any[]): Promise<ApiResponse<{ uploaded: number; failed: number; contacts: any[] }>> {
    return this.request('/contacts/upload', {
      method: 'POST',
      body: JSON.stringify({ contacts }),
    });
  }

  async getContacts(params?: {
    page?: number;
    limit?: number;
    search?: string;
    status?: string;
  }): Promise<PaginatedResponse<any>> {
    const searchParams = new URLSearchParams();
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined) {
          searchParams.set(key, value.toString());
        }
      });
    }
    
    const queryString = searchParams.toString();
    return this.request(`/contacts${queryString ? `?${queryString}` : ''}`);
  }

  async getContactById(contactId: string): Promise<ApiResponse<any>> {
    return this.request(`/contacts/${contactId}`);
  }

  async updateContact(contactId: string, updateData: any): Promise<ApiResponse<any>> {
    return this.request(`/contacts/${contactId}`, {
      method: 'PUT',
      body: JSON.stringify(updateData),
    });
  }

  async deleteContact(contactId: string): Promise<ApiResponse> {
    return this.request(`/contacts/${contactId}`, {
      method: 'DELETE',
    });
  }

  async bulkUpdateContacts(contactIds: string[], updateData: any): Promise<ApiResponse<{ updated: number }>> {
    return this.request('/contacts/bulk/update', {
      method: 'PUT',
      body: JSON.stringify({ contactIds, updateData }),
    });
  }

  async bulkDeleteContacts(contactIds: string[]): Promise<ApiResponse<{ deleted: number }>> {
    return this.request('/contacts/bulk/delete', {
      method: 'DELETE',
      body: JSON.stringify({ contactIds }),
    });
  }

  async getContactStats(): Promise<ApiResponse<any>> {
    return this.request('/contacts/stats');
  }

  // Configuration APIs
  async getAllConfigurations(): Promise<ApiResponse<any>> {
    return this.request('/config/all');
  }

  // Messaging Configuration
  async saveMessagingConfig(config: any): Promise<ApiResponse<any>> {
    return this.request('/config/messaging', {
      method: 'POST',
      body: JSON.stringify(config),
    });
  }

  async getMessagingConfig(): Promise<ApiResponse<any>> {
    return this.request('/config/messaging');
  }

  async deleteMessagingConfig(): Promise<ApiResponse> {
    return this.request('/config/messaging', {
      method: 'DELETE',
    });
  }

  // Scheduling Configuration
  async saveSchedulingConfig(config: any): Promise<ApiResponse<any>> {
    return this.request('/config/scheduling', {
      method: 'POST',
      body: JSON.stringify(config),
    });
  }

  async getSchedulingConfig(): Promise<ApiResponse<any>> {
    return this.request('/config/scheduling');
  }

  async deleteSchedulingConfig(): Promise<ApiResponse> {
    return this.request('/config/scheduling', {
      method: 'DELETE',
    });
  }

  // AI Settings
  async saveAISettings(settings: any): Promise<ApiResponse<any>> {
    return this.request('/config/ai', {
      method: 'POST',
      body: JSON.stringify(settings),
    });
  }

  async getAISettings(): Promise<ApiResponse<any>> {
    return this.request('/config/ai');
  }

  async deleteAISettings(): Promise<ApiResponse> {
    return this.request('/config/ai', {
      method: 'DELETE',
    });
  }

  // GHL Integration APIs
  async setupGHLIntegration(config: any): Promise<ApiResponse<any>> {
    return this.request('/ghl/setup', {
      method: 'POST',
      body: JSON.stringify(config),
    });
  }

  async getGHLIntegration(): Promise<ApiResponse<any>> {
    return this.request('/ghl/integration');
  }

  async testGHLConnection(credentials: { apiKey: string, accountId: string }): Promise<ApiResponse> {
    return this.request('/ghl/test-connection', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });
  }

  async syncContact(contactId: string): Promise<ApiResponse<any>> {
    return this.request(`/ghl/sync/contact/${contactId}`, {
      method: 'POST',
    });
  }

  async bulkSyncContacts(contactIds?: string[]): Promise<ApiResponse<any>> {
    return this.request('/ghl/sync/contacts/bulk', {
      method: 'POST',
      body: JSON.stringify({ contactIds }),
    });
  }

  async getSyncStatus(): Promise<ApiResponse<any>> {
    return this.request('/ghl/sync/status');
  }

  async disconnectGHLIntegration(): Promise<ApiResponse> {
    return this.request('/ghl/integration', {
      method: 'DELETE',
    });
  }
}

// Export a singleton instance
export const apiClient = new ApiClient();

// Export types for use in components
export type { ApiResponse, PaginatedResponse };

export default apiClient;

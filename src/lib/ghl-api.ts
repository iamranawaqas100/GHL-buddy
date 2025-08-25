/**
 * Go High Level (GHL) API Integration Service
 * Handles contact management and sub-account operations for Review Engine
 */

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

interface GHLContact {
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  companyName?: string;
  address1?: string;
  city?: string;
  state?: string;
  postalCode?: string;
  tags?: string[];
  customFields?: { [key: string]: string };
}

interface GHLSubAccount {
  id: string;
  name: string;
  domain: string;
  timezone: string;
  country: string;
  snapshot?: {
    id: string;
    name: string;
  };
}

interface GHLApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  statusCode?: number;
}

interface GHLBulkContactResponse {
  successful: GHLContact[];
  failed: Array<{
    contact: GHLContact;
    error: string;
  }>;
  duplicates: Array<{
    contact: GHLContact;
    existingId: string;
  }>;
}

export class GHLApiService {
  private baseUrl: string;
  private apiKey: string;
  private version: string;

  constructor(apiKey: string, version: string = 'v1') {
    this.baseUrl = 'https://rest.gohighlevel.com';
    this.apiKey = apiKey;
    this.version = version;
  }

  /**
   * Test API connection and authentication
   */
  async testConnection(): Promise<GHLApiResponse<boolean>> {
    try {
      const response = await this.makeRequest('GET', '/locations');
      return {
        success: response.ok,
        data: response.ok
      };
    } catch (error) {
      return {
        success: false,
        error: 'Failed to connect to GHL API: ' + (error as Error).message
      };
    }
  }

  /**
   * Create a new sub-account for a client
   */
  async createSubAccount(accountData: {
    name: string;
    domain: string;
    timezone: string;
    country: string;
    snapshotId?: string;
  }): Promise<GHLApiResponse<GHLSubAccount>> {
    try {
      const response = await this.makeRequest('POST', '/agencies/subaccounts', {
        name: accountData.name,
        domain: accountData.domain,
        timezone: accountData.timezone,
        country: accountData.country,
        ...(accountData.snapshotId && { snapshotId: accountData.snapshotId })
      });

      if (!response.ok) {
        const errorData = await response.json();
        return {
          success: false,
          error: errorData.message || 'Failed to create sub-account',
          statusCode: response.status
        };
      }

      const subAccount = await response.json();
      return {
        success: true,
        data: subAccount
      };
    } catch (error) {
      return {
        success: false,
        error: 'Error creating sub-account: ' + (error as Error).message
      };
    }
  }

  /**
   * Get sub-account details
   */
  async getSubAccount(subAccountId: string): Promise<GHLApiResponse<GHLSubAccount>> {
    try {
      const response = await this.makeRequest('GET', `/locations/${subAccountId}`);
      
      if (!response.ok) {
        return {
          success: false,
          error: 'Sub-account not found',
          statusCode: response.status
        };
      }

      const subAccount = await response.json();
      return {
        success: true,
        data: subAccount
      };
    } catch (error) {
      return {
        success: false,
        error: 'Error fetching sub-account: ' + (error as Error).message
      };
    }
  }

  /**
   * Upload contacts to GHL sub-account
   */
  async uploadContacts(
    subAccountId: string,
    contacts: Contact[]
  ): Promise<GHLApiResponse<GHLBulkContactResponse>> {
    try {
      // Convert contacts to GHL format
      const ghlContacts = contacts.map(contact => this.convertToGHLContact(contact));

      const response = await this.makeRequest('POST', `/locations/${subAccountId}/contacts/bulk`, {
        contacts: ghlContacts
      });

      if (!response.ok) {
        const errorData = await response.json();
        return {
          success: false,
          error: errorData.message || 'Failed to upload contacts',
          statusCode: response.status
        };
      }

      const result = await response.json();
      return {
        success: true,
        data: result
      };
    } catch (error) {
      return {
        success: false,
        error: 'Error uploading contacts: ' + (error as Error).message
      };
    }
  }

  /**
   * Upload a single contact to GHL
   */
  async uploadSingleContact(
    subAccountId: string,
    contact: Contact
  ): Promise<GHLApiResponse<GHLContact>> {
    try {
      const ghlContact = this.convertToGHLContact(contact);

      const response = await this.makeRequest('POST', `/locations/${subAccountId}/contacts`, ghlContact);

      if (!response.ok) {
        const errorData = await response.json();
        return {
          success: false,
          error: errorData.message || 'Failed to upload contact',
          statusCode: response.status
        };
      }

      const result = await response.json();
      return {
        success: true,
        data: result
      };
    } catch (error) {
      return {
        success: false,
        error: 'Error uploading contact: ' + (error as Error).message
      };
    }
  }

  /**
   * Get existing contacts from GHL sub-account
   */
  async getContacts(
    subAccountId: string,
    options?: {
      limit?: number;
      offset?: number;
      query?: string;
    }
  ): Promise<GHLApiResponse<GHLContact[]>> {
    try {
      const queryParams = new URLSearchParams();
      if (options?.limit) queryParams.set('limit', options.limit.toString());
      if (options?.offset) queryParams.set('offset', options.offset.toString());
      if (options?.query) queryParams.set('query', options.query);

      const url = `/locations/${subAccountId}/contacts${queryParams.toString() ? '?' + queryParams.toString() : ''}`;
      const response = await this.makeRequest('GET', url);

      if (!response.ok) {
        return {
          success: false,
          error: 'Failed to fetch contacts',
          statusCode: response.status
        };
      }

      const result = await response.json();
      return {
        success: true,
        data: result.contacts || result
      };
    } catch (error) {
      return {
        success: false,
        error: 'Error fetching contacts: ' + (error as Error).message
      };
    }
  }

  /**
   * Update contact custom fields
   */
  async updateContactCustomFields(
    subAccountId: string,
    contactId: string,
    customFields: { [key: string]: string }
  ): Promise<GHLApiResponse<boolean>> {
    try {
      const response = await this.makeRequest('PUT', `/locations/${subAccountId}/contacts/${contactId}`, {
        customFields
      });

      return {
        success: response.ok,
        data: response.ok
      };
    } catch (error) {
      return {
        success: false,
        error: 'Error updating custom fields: ' + (error as Error).message
      };
    }
  }

  /**
   * Set up messaging configuration for sub-account
   */
  async setupMessagingConfig(
    subAccountId: string,
    config: {
      ownerName: string;
      businessName: string;
      reviewTemplate: string;
      followUpTemplate: string;
      logoUrl?: string;
    }
  ): Promise<GHLApiResponse<boolean>> {
    try {
      // Update custom values in GHL
      const customValues = {
        'review_engine_owner_name': config.ownerName,
        'review_engine_business_name': config.businessName,
        'review_engine_template': config.reviewTemplate,
        'review_engine_followup_template': config.followUpTemplate,
        ...(config.logoUrl && { 'review_engine_logo_url': config.logoUrl })
      };

      const response = await this.makeRequest('POST', `/locations/${subAccountId}/customValues`, {
        customValues
      });

      return {
        success: response.ok,
        data: response.ok
      };
    } catch (error) {
      return {
        success: false,
        error: 'Error setting up messaging config: ' + (error as Error).message
      };
    }
  }

  /**
   * Configure scheduling preferences
   */
  async setupSchedulingConfig(
    subAccountId: string,
    config: {
      sendImmediately: boolean;
      initialDelay: number;
      enableFollowUps: boolean;
      followUpDelay: number;
      maxFollowUps: number;
      followUpFrequency: string;
      businessHoursOnly: boolean;
      preferredSendTime: string;
    }
  ): Promise<GHLApiResponse<boolean>> {
    try {
      const customValues = {
        'review_engine_send_immediately': config.sendImmediately.toString(),
        'review_engine_initial_delay': config.initialDelay.toString(),
        'review_engine_enable_followups': config.enableFollowUps.toString(),
        'review_engine_followup_delay': config.followUpDelay.toString(),
        'review_engine_max_followups': config.maxFollowUps.toString(),
        'review_engine_followup_frequency': config.followUpFrequency,
        'review_engine_business_hours_only': config.businessHoursOnly.toString(),
        'review_engine_preferred_send_time': config.preferredSendTime
      };

      const response = await this.makeRequest('POST', `/locations/${subAccountId}/customValues`, {
        customValues
      });

      return {
        success: response.ok,
        data: response.ok
      };
    } catch (error) {
      return {
        success: false,
        error: 'Error setting up scheduling config: ' + (error as Error).message
      };
    }
  }

  /**
   * Configure AI settings
   */
  async setupAISettings(
    subAccountId: string,
    settings: {
      enabled: boolean;
      responseStyle: string;
      autoRespond: boolean;
      sentimentAnalysis: boolean;
      responseDelay: number;
    }
  ): Promise<GHLApiResponse<boolean>> {
    try {
      const customValues = {
        'review_engine_ai_enabled': settings.enabled.toString(),
        'review_engine_ai_response_style': settings.responseStyle,
        'review_engine_ai_auto_respond': settings.autoRespond.toString(),
        'review_engine_ai_sentiment_analysis': settings.sentimentAnalysis.toString(),
        'review_engine_ai_response_delay': settings.responseDelay.toString()
      };

      const response = await this.makeRequest('POST', `/locations/${subAccountId}/customValues`, {
        customValues
      });

      return {
        success: response.ok,
        data: response.ok
      };
    } catch (error) {
      return {
        success: false,
        error: 'Error setting up AI settings: ' + (error as Error).message
      };
    }
  }

  /**
   * Check for existing duplicate contacts in GHL
   */
  async checkForDuplicates(
    subAccountId: string,
    contacts: Contact[]
  ): Promise<GHLApiResponse<Array<{ contact: Contact; existingContact?: GHLContact }>>> {
    try {
      const duplicateChecks = await Promise.all(
        contacts.map(async (contact) => {
          // Search by email first
          const emailSearch = await this.getContacts(subAccountId, { query: contact.email });
          
          if (emailSearch.success && emailSearch.data && emailSearch.data.length > 0) {
            return {
              contact,
              existingContact: emailSearch.data[0]
            };
          }

          // Search by phone if available
          if (contact.phone) {
            const phoneSearch = await this.getContacts(subAccountId, { query: contact.phone });
            if (phoneSearch.success && phoneSearch.data && phoneSearch.data.length > 0) {
              return {
                contact,
                existingContact: phoneSearch.data[0]
              };
            }
          }

          return { contact };
        })
      );

      return {
        success: true,
        data: duplicateChecks
      };
    } catch (error) {
      return {
        success: false,
        error: 'Error checking for duplicates: ' + (error as Error).message
      };
    }
  }

  /**
   * Convert internal Contact format to GHL format
   */
  private convertToGHLContact(contact: Contact): GHLContact {
    const ghlContact: GHLContact = {
      firstName: contact.firstName,
      lastName: contact.lastName,
      email: contact.email
    };

    if (contact.phone) ghlContact.phone = contact.phone;
    if (contact.company) ghlContact.companyName = contact.company;
    if (contact.address) ghlContact.address1 = contact.address;
    if (contact.city) ghlContact.city = contact.city;
    if (contact.state) ghlContact.state = contact.state;
    if (contact.zip) ghlContact.postalCode = contact.zip;
    if (contact.tags && contact.tags.length > 0) ghlContact.tags = contact.tags;

    // Handle custom fields
    const customFields: { [key: string]: string } = {};
    if (contact.customField1) customFields['Custom Field 1'] = contact.customField1;
    if (contact.customField2) customFields['Custom Field 2'] = contact.customField2;
    
    if (Object.keys(customFields).length > 0) {
      ghlContact.customFields = customFields;
    }

    return ghlContact;
  }

  /**
   * Make authenticated HTTP request to GHL API
   */
  private async makeRequest(
    method: string,
    endpoint: string,
    data?: any
  ): Promise<Response> {
    const url = `${this.baseUrl}/${this.version}${endpoint}`;
    
    const headers: HeadersInit = {
      'Authorization': `Bearer ${this.apiKey}`,
      'Content-Type': 'application/json',
      'Accept': 'application/json'
    };

    const options: RequestInit = {
      method,
      headers
    };

    if (data && (method === 'POST' || method === 'PUT' || method === 'PATCH')) {
      options.body = JSON.stringify(data);
    }

    return fetch(url, options);
  }
}

/**
 * GHL Configuration Manager
 * Handles GHL credentials and account management
 */
export class GHLConfigManager {
  private static instance: GHLConfigManager;
  private apiService: GHLApiService | null = null;

  private constructor() {}

  static getInstance(): GHLConfigManager {
    if (!GHLConfigManager.instance) {
      GHLConfigManager.instance = new GHLConfigManager();
    }
    return GHLConfigManager.instance;
  }

  /**
   * Initialize GHL API service with credentials
   */
  initialize(apiKey: string): void {
    this.apiService = new GHLApiService(apiKey);
  }

  /**
   * Get initialized API service
   */
  getApiService(): GHLApiService {
    if (!this.apiService) {
      throw new Error('GHL API service not initialized. Call initialize() first.');
    }
    return this.apiService;
  }

  /**
   * Test current API configuration
   */
  async testConfiguration(): Promise<boolean> {
    if (!this.apiService) return false;
    
    const result = await this.apiService.testConnection();
    return result.success;
  }
}

/**
 * Simplified interface for Review Engine integration
 */
export class ReviewEngineGHLService {
  private ghlService: GHLApiService;
  private subAccountId: string;

  constructor(apiKey: string, subAccountId: string) {
    this.ghlService = new GHLApiService(apiKey);
    this.subAccountId = subAccountId;
  }

  /**
   * Complete onboarding process for a client
   */
  async completeOnboarding(data: {
    contacts: Contact[];
    messagingConfig: any;
    schedulingConfig: any;
    aiSettings: any;
  }): Promise<{
    success: boolean;
    contactsUploaded: number;
    duplicatesFound: number;
    errors: string[];
  }> {
    const errors: string[] = [];
    let contactsUploaded = 0;
    let duplicatesFound = 0;

    try {
      // 1. Setup messaging configuration
      const messagingResult = await this.ghlService.setupMessagingConfig(
        this.subAccountId,
        data.messagingConfig
      );
      
      if (!messagingResult.success) {
        errors.push('Failed to setup messaging: ' + messagingResult.error);
      }

      // 2. Setup scheduling configuration
      const schedulingResult = await this.ghlService.setupSchedulingConfig(
        this.subAccountId,
        data.schedulingConfig
      );
      
      if (!schedulingResult.success) {
        errors.push('Failed to setup scheduling: ' + schedulingResult.error);
      }

      // 3. Setup AI settings
      const aiResult = await this.ghlService.setupAISettings(
        this.subAccountId,
        data.aiSettings
      );
      
      if (!aiResult.success) {
        errors.push('Failed to setup AI settings: ' + aiResult.error);
      }

      // 4. Check for duplicates
      const duplicateCheck = await this.ghlService.checkForDuplicates(
        this.subAccountId,
        data.contacts
      );

      if (duplicateCheck.success && duplicateCheck.data) {
        duplicatesFound = duplicateCheck.data.filter(check => check.existingContact).length;
        
        // Filter out duplicates for upload
        const contactsToUpload = duplicateCheck.data
          .filter(check => !check.existingContact)
          .map(check => check.contact);

        // 5. Upload non-duplicate contacts
        if (contactsToUpload.length > 0) {
          const uploadResult = await this.ghlService.uploadContacts(
            this.subAccountId,
            contactsToUpload
          );

          if (uploadResult.success && uploadResult.data) {
            contactsUploaded = uploadResult.data.successful.length;
            
            if (uploadResult.data.failed.length > 0) {
              uploadResult.data.failed.forEach(failure => {
                errors.push(`Failed to upload ${failure.contact.email}: ${failure.error}`);
              });
            }
          } else {
            errors.push('Failed to upload contacts: ' + uploadResult.error);
          }
        }
      }

      return {
        success: errors.length === 0,
        contactsUploaded,
        duplicatesFound,
        errors
      };
    } catch (error) {
      return {
        success: false,
        contactsUploaded: 0,
        duplicatesFound: 0,
        errors: ['Unexpected error during onboarding: ' + (error as Error).message]
      };
    }
  }
}

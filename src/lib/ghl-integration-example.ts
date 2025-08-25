/**
 * Example Integration Guide for GHL Buddy Dashboard
 * 
 * This file shows how to integrate the GHL API service with your Review Engine dashboard
 * Follow these patterns to implement the complete GHL integration
 */

import { GHLApiService, ReviewEngineGHLService, GHLConfigManager } from './ghl-api';
import { ContactValidator, DataQualityAnalyzer } from './contact-validation';

// Example: Setting up GHL integration for a new client
export class GHLIntegrationExample {
  
  /**
   * Step 1: Initialize GHL service for a client
   * This should be called when a user signs up or logs in
   */
  static async initializeForClient(apiKey: string, clientDomain: string): Promise<{
    success: boolean;
    subAccountId?: string;
    error?: string;
  }> {
    try {
      // Initialize the GHL config manager
      const ghlManager = GHLConfigManager.getInstance();
      ghlManager.initialize(apiKey);
      
      // Test the connection
      const isConnected = await ghlManager.testConfiguration();
      if (!isConnected) {
        return { success: false, error: 'Failed to connect to GHL API' };
      }

      // Create or get sub-account for this client
      const ghlService = ghlManager.getApiService();
      
      // Check if sub-account exists
      const existingAccount = await ghlService.getSubAccount(clientDomain);
      if (existingAccount.success) {
        return { 
          success: true, 
          subAccountId: existingAccount.data!.id 
        };
      }

      // Create new sub-account
      const newAccount = await ghlService.createSubAccount({
        name: `Review Engine - ${clientDomain}`,
        domain: clientDomain,
        timezone: 'America/New_York', // Default, should be configurable
        country: 'US' // Default, should be configurable
      });

      if (newAccount.success) {
        return { 
          success: true, 
          subAccountId: newAccount.data!.id 
        };
      }

      return { success: false, error: newAccount.error };
    } catch (error) {
      return { 
        success: false, 
        error: 'Integration error: ' + (error as Error).message 
      };
    }
  }

  /**
   * Step 2: Complete onboarding process
   * This integrates all the validation and upload steps
   */
  static async completeClientOnboarding(data: {
    apiKey: string;
    subAccountId: string;
    contacts: any[];
    messagingConfig: {
      ownerName: string;
      businessName: string;
      reviewTemplate: string;
      followUpTemplate: string;
      logoUrl?: string;
    };
    schedulingConfig: {
      sendImmediately: boolean;
      initialDelay: number;
      enableFollowUps: boolean;
      followUpDelay: number;
      maxFollowUps: number;
      followUpFrequency: 'daily' | 'weekly' | 'biweekly';
      businessHoursOnly: boolean;
      preferredSendTime: string;
    };
    aiSettings: {
      enabled: boolean;
      responseStyle: 'professional' | 'friendly' | 'casual';
      autoRespond: boolean;
      sentimentAnalysis: boolean;
      responseDelay: number;
    };
  }): Promise<{
    success: boolean;
    results: {
      contactsUploaded: number;
      duplicatesFound: number;
      validationScore: number;
      errors: string[];
    };
  }> {
    try {
      // Step 1: Validate and clean the contact data
      const validation = ContactValidator.validateContacts(data.contacts);
      const qualityScore = DataQualityAnalyzer.analyzeDataQuality(data.contacts);

      if (validation.validContacts.length === 0) {
        return {
          success: false,
          results: {
            contactsUploaded: 0,
            duplicatesFound: validation.duplicateInfo.duplicateGroups.length,
            validationScore: qualityScore.overallScore,
            errors: ['No valid contacts found after validation']
          }
        };
      }

      // Step 2: Initialize Review Engine GHL service
      const reviewEngineService = new ReviewEngineGHLService(data.apiKey, data.subAccountId);

      // Step 3: Complete the onboarding
      const result = await reviewEngineService.completeOnboarding({
        contacts: validation.validContacts,
        messagingConfig: data.messagingConfig,
        schedulingConfig: data.schedulingConfig,
        aiSettings: data.aiSettings
      });

      return {
        success: result.success,
        results: {
          contactsUploaded: result.contactsUploaded,
          duplicatesFound: result.duplicatesFound,
          validationScore: qualityScore.overallScore,
          errors: result.errors
        }
      };

    } catch (error) {
      return {
        success: false,
        results: {
          contactsUploaded: 0,
          duplicatesFound: 0,
          validationScore: 0,
          errors: ['Unexpected error: ' + (error as Error).message]
        }
      };
    }
  }

  /**
   * Step 3: Real-time contact upload with validation
   * Use this for single contact uploads or smaller batches
   */
  static async uploadContactsWithValidation(
    apiKey: string,
    subAccountId: string,
    contacts: any[]
  ): Promise<{
    success: boolean;
    uploadedContacts: any[];
    failedContacts: any[];
    duplicates: any[];
    validationReport: any;
  }> {
    try {
      // Validate contacts first
      const validation = ContactValidator.validateContacts(contacts);
      const qualityScore = DataQualityAnalyzer.analyzeDataQuality(contacts);

      const ghlService = new GHLApiService(apiKey);

      // Check for existing duplicates in GHL
      const duplicateCheck = await ghlService.checkForDuplicates(subAccountId, validation.validContacts);
      
      const contactsToUpload = validation.validContacts.filter(contact => {
        if (duplicateCheck.success && duplicateCheck.data) {
          const duplicate = duplicateCheck.data.find(check => 
            check.contact.email === contact.email
          );
          return !duplicate?.existingContact;
        }
        return true;
      });

      // Upload the clean, non-duplicate contacts
      const uploadResult = await ghlService.uploadContacts(subAccountId, contactsToUpload);

      return {
        success: uploadResult.success,
        uploadedContacts: uploadResult.data?.successful || [],
        failedContacts: uploadResult.data?.failed || [],
        duplicates: duplicateCheck.data?.filter(check => check.existingContact) || [],
        validationReport: {
          totalProcessed: contacts.length,
          validContacts: validation.validContacts.length,
          invalidContacts: validation.invalidContacts.length,
          qualityScore: qualityScore.overallScore,
          recommendations: qualityScore.recommendations
        }
      };

    } catch (error) {
      return {
        success: false,
        uploadedContacts: [],
        failedContacts: contacts,
        duplicates: [],
        validationReport: {
          totalProcessed: contacts.length,
          validContacts: 0,
          invalidContacts: contacts.length,
          qualityScore: 0,
          recommendations: ['Failed to process contacts: ' + (error as Error).message]
        }
      };
    }
  }

  /**
   * Step 4: Environment configuration helpers
   */
  static getEnvironmentConfig(): {
    ghlApiKey: string;
    environment: 'development' | 'production';
    defaultTimezone: string;
    defaultCountry: string;
  } {
    return {
      // In production, these should come from environment variables
      ghlApiKey: process.env.GHL_API_KEY || 'your-ghl-api-key-here',
      environment: (process.env.NODE_ENV as any) || 'development',
      defaultTimezone: process.env.DEFAULT_TIMEZONE || 'America/New_York',
      defaultCountry: process.env.DEFAULT_COUNTRY || 'US'
    };
  }
}

/**
 * Usage Examples:
 * 
 * // 1. Initialize GHL for new client
 * const initResult = await GHLIntegrationExample.initializeForClient(
 *   'your-api-key',
 *   'client-domain.com'
 * );
 * 
 * // 2. Complete full onboarding
 * const onboardingResult = await GHLIntegrationExample.completeClientOnboarding({
 *   apiKey: 'your-api-key',
 *   subAccountId: 'sub-account-id',
 *   contacts: csvContacts,
 *   messagingConfig: { ... },
 *   schedulingConfig: { ... },
 *   aiSettings: { ... }
 * });
 * 
 * // 3. Upload contacts with validation
 * const uploadResult = await GHLIntegrationExample.uploadContactsWithValidation(
 *   'your-api-key',
 *   'sub-account-id',
 *   contacts
 * );
 */

export default GHLIntegrationExample;

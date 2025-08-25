/**
 * Contact Validation and Deduplication Utilities for GHL Buddy
 * Ensures high-quality data before pushing to Go High Level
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

interface ValidationResult {
  isValid: boolean;
  errors: ValidationError[];
  warnings: ValidationWarning[];
  cleanedContact?: Contact;
}

interface ValidationError {
  field: string;
  message: string;
  severity: "error" | "warning";
}

interface ValidationWarning {
  field: string;
  message: string;
  suggestion?: string;
}

interface DuplicationResult {
  hasDuplicates: boolean;
  duplicateGroups: Contact[][];
  duplicateFields: string[];
}

export class ContactValidator {
  
  /**
   * Validates and cleans a single contact
   */
  static validateContact(contact: Contact): ValidationResult {
    const errors: ValidationError[] = [];
    const warnings: ValidationWarning[] = [];
    const cleanedContact: Contact = { ...contact };

    // Required field validations
    if (!contact.firstName?.trim()) {
      errors.push({
        field: 'firstName',
        message: 'First name is required',
        severity: 'error'
      });
    } else {
      cleanedContact.firstName = this.cleanName(contact.firstName);
    }

    if (!contact.email?.trim()) {
      errors.push({
        field: 'email',
        message: 'Email address is required',
        severity: 'error'
      });
    } else {
      const emailValidation = this.validateEmail(contact.email);
      if (!emailValidation.isValid) {
        errors.push({
          field: 'email',
          message: emailValidation.message,
          severity: 'error'
        });
      } else {
        cleanedContact.email = emailValidation.cleanedEmail!;
      }
    }

    // Optional field validations and cleaning
    if (contact.lastName) {
      cleanedContact.lastName = this.cleanName(contact.lastName);
    }

    if (contact.phone) {
      const phoneValidation = this.validatePhone(contact.phone);
      if (phoneValidation.isValid) {
        cleanedContact.phone = phoneValidation.cleanedPhone;
      } else {
        warnings.push({
          field: 'phone',
          message: phoneValidation.message,
          suggestion: 'Consider using format: +1234567890'
        });
      }
    }

    if (contact.company) {
      cleanedContact.company = this.cleanCompanyName(contact.company);
    }

    if (contact.address) {
      cleanedContact.address = this.cleanAddress(contact.address);
    }

    if (contact.city) {
      cleanedContact.city = this.cleanCityName(contact.city);
    }

    if (contact.state) {
      cleanedContact.state = this.cleanStateName(contact.state);
    }

    if (contact.zip) {
      const zipValidation = this.validateZipCode(contact.zip);
      if (zipValidation.isValid) {
        cleanedContact.zip = zipValidation.cleanedZip;
      } else {
        warnings.push({
          field: 'zip',
          message: zipValidation.message,
          suggestion: 'Use format: 12345 or 12345-6789'
        });
      }
    }

    // Clean tags
    if (contact.tags?.length) {
      cleanedContact.tags = this.cleanTags(contact.tags);
    }

    // Clean custom fields
    if (contact.customField1) {
      cleanedContact.customField1 = this.cleanCustomField(contact.customField1);
    }

    if (contact.customField2) {
      cleanedContact.customField2 = this.cleanCustomField(contact.customField2);
    }

    return {
      isValid: errors.length === 0,
      errors,
      warnings,
      cleanedContact: errors.length === 0 ? cleanedContact : undefined
    };
  }

  /**
   * Validates batch of contacts
   */
  static validateContacts(contacts: Contact[]): {
    validContacts: Contact[];
    invalidContacts: Contact[];
    validationResults: ValidationResult[];
    duplicateInfo: DuplicationResult;
  } {
    const validationResults = contacts.map(contact => this.validateContact(contact));
    const validContacts = validationResults
      .filter(result => result.isValid && result.cleanedContact)
      .map(result => result.cleanedContact!);
    
    const invalidContacts = contacts.filter((_, index) => !validationResults[index].isValid);
    
    const duplicateInfo = this.detectDuplicates(validContacts);

    return {
      validContacts,
      invalidContacts,
      validationResults,
      duplicateInfo
    };
  }

  /**
   * Detects duplicate contacts based on multiple criteria
   */
  static detectDuplicates(contacts: Contact[]): DuplicationResult {
    const duplicateGroups: Contact[][] = [];
    const processed = new Set<number>();

    for (let i = 0; i < contacts.length; i++) {
      if (processed.has(i)) continue;

      const currentContact = contacts[i];
      const duplicateGroup: Contact[] = [currentContact];

      for (let j = i + 1; j < contacts.length; j++) {
        if (processed.has(j)) continue;

        const compareContact = contacts[j];
        const duplicateScore = this.calculateDuplicateScore(currentContact, compareContact);

        if (duplicateScore >= 0.8) { // 80% similarity threshold
          duplicateGroup.push(compareContact);
          processed.add(j);
        }
      }

      if (duplicateGroup.length > 1) {
        duplicateGroups.push(duplicateGroup);
      }
      processed.add(i);
    }

    return {
      hasDuplicates: duplicateGroups.length > 0,
      duplicateGroups,
      duplicateFields: this.identifyDuplicateFields(duplicateGroups)
    };
  }

  /**
   * Calculates duplicate score between two contacts
   */
  private static calculateDuplicateScore(contact1: Contact, contact2: Contact): number {
    let score = 0;
    let factors = 0;

    // Email match (highest weight)
    if (contact1.email?.toLowerCase() === contact2.email?.toLowerCase()) {
      score += 0.6;
    }
    factors += 0.6;

    // Phone match
    if (contact1.phone && contact2.phone) {
      const phone1 = this.normalizePhone(contact1.phone);
      const phone2 = this.normalizePhone(contact2.phone);
      if (phone1 === phone2) {
        score += 0.3;
      }
    }
    factors += 0.3;

    // Name similarity
    const nameScore = this.calculateNameSimilarity(
      contact1.firstName + ' ' + contact1.lastName,
      contact2.firstName + ' ' + contact2.lastName
    );
    score += nameScore * 0.1;
    factors += 0.1;

    return factors > 0 ? score / factors : 0;
  }

  /**
   * Email validation with comprehensive checks
   */
  private static validateEmail(email: string): { isValid: boolean; message: string; cleanedEmail?: string } {
    const cleanedEmail = email.trim().toLowerCase();
    
    // Basic format check
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(cleanedEmail)) {
      return { isValid: false, message: 'Invalid email format' };
    }

    // Common typo checks
    const commonTypos = {
      'gamil.com': 'gmail.com',
      'gmai.com': 'gmail.com',
      'gmail.co': 'gmail.com',
      'yahooo.com': 'yahoo.com',
      'yahoo.co': 'yahoo.com'
    };

    let finalEmail = cleanedEmail;
    const domain = cleanedEmail.split('@')[1];
    if (commonTypos[domain]) {
      finalEmail = cleanedEmail.replace(domain, commonTypos[domain]);
    }

    return { isValid: true, message: 'Valid', cleanedEmail: finalEmail };
  }

  /**
   * Phone validation and formatting
   */
  private static validatePhone(phone: string): { isValid: boolean; message: string; cleanedPhone?: string } {
    const cleaned = phone.replace(/\D/g, ''); // Remove all non-digits
    
    // US phone number validation
    if (cleaned.length === 10) {
      return {
        isValid: true,
        message: 'Valid',
        cleanedPhone: `+1${cleaned}`
      };
    } else if (cleaned.length === 11 && cleaned.startsWith('1')) {
      return {
        isValid: true,
        message: 'Valid',
        cleanedPhone: `+${cleaned}`
      };
    } else if (cleaned.length > 7) {
      // International format - accept as-is but add + if missing
      const formatted = phone.startsWith('+') ? phone : `+${cleaned}`;
      return {
        isValid: true,
        message: 'Valid',
        cleanedPhone: formatted
      };
    }

    return { isValid: false, message: 'Invalid phone number format' };
  }

  /**
   * ZIP code validation
   */
  private static validateZipCode(zip: string): { isValid: boolean; message: string; cleanedZip?: string } {
    const cleaned = zip.trim();
    
    // US ZIP codes
    if (/^\d{5}$/.test(cleaned) || /^\d{5}-\d{4}$/.test(cleaned)) {
      return { isValid: true, message: 'Valid', cleanedZip: cleaned };
    }

    // International postal codes - more lenient
    if (/^[A-Za-z0-9\s-]{3,10}$/.test(cleaned)) {
      return { isValid: true, message: 'Valid', cleanedZip: cleaned.toUpperCase() };
    }

    return { isValid: false, message: 'Invalid ZIP/postal code format' };
  }

  // Cleaning utility methods
  private static cleanName(name: string): string {
    return name.trim()
      .replace(/\s+/g, ' ')
      .replace(/[^\w\s'-]/g, '')
      .split(' ')
      .map(part => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase())
      .join(' ');
  }

  private static cleanCompanyName(company: string): string {
    return company.trim()
      .replace(/\s+/g, ' ')
      .replace(/[^\w\s&.,'-]/g, '');
  }

  private static cleanAddress(address: string): string {
    return address.trim()
      .replace(/\s+/g, ' ')
      .replace(/[^\w\s#.,'-]/g, '');
  }

  private static cleanCityName(city: string): string {
    return city.trim()
      .replace(/\s+/g, ' ')
      .split(' ')
      .map(part => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase())
      .join(' ');
  }

  private static cleanStateName(state: string): string {
    const stateAbbreviations: { [key: string]: string } = {
      'alabama': 'AL', 'alaska': 'AK', 'arizona': 'AZ', 'arkansas': 'AR',
      'california': 'CA', 'colorado': 'CO', 'connecticut': 'CT', 'delaware': 'DE',
      'florida': 'FL', 'georgia': 'GA', 'hawaii': 'HI', 'idaho': 'ID',
      'illinois': 'IL', 'indiana': 'IN', 'iowa': 'IA', 'kansas': 'KS',
      'kentucky': 'KY', 'louisiana': 'LA', 'maine': 'ME', 'maryland': 'MD',
      'massachusetts': 'MA', 'michigan': 'MI', 'minnesota': 'MN', 'mississippi': 'MS',
      'missouri': 'MO', 'montana': 'MT', 'nebraska': 'NE', 'nevada': 'NV',
      'new hampshire': 'NH', 'new jersey': 'NJ', 'new mexico': 'NM', 'new york': 'NY',
      'north carolina': 'NC', 'north dakota': 'ND', 'ohio': 'OH', 'oklahoma': 'OK',
      'oregon': 'OR', 'pennsylvania': 'PA', 'rhode island': 'RI', 'south carolina': 'SC',
      'south dakota': 'SD', 'tennessee': 'TN', 'texas': 'TX', 'utah': 'UT',
      'vermont': 'VT', 'virginia': 'VA', 'washington': 'WA', 'west virginia': 'WV',
      'wisconsin': 'WI', 'wyoming': 'WY'
    };

    const cleaned = state.trim().toLowerCase();
    return stateAbbreviations[cleaned] || state.trim().toUpperCase();
  }

  private static cleanTags(tags: string[]): string[] {
    return tags
      .map(tag => tag.trim())
      .filter(tag => tag.length > 0)
      .map(tag => tag.toLowerCase())
      .filter((tag, index, arr) => arr.indexOf(tag) === index); // Remove duplicates
  }

  private static cleanCustomField(field: string): string {
    return field.trim().replace(/\s+/g, ' ');
  }

  private static normalizePhone(phone: string): string {
    return phone.replace(/\D/g, '');
  }

  private static calculateNameSimilarity(name1: string, name2: string): number {
    const normalize = (str: string) => str.toLowerCase().replace(/\s+/g, '');
    const n1 = normalize(name1);
    const n2 = normalize(name2);

    if (n1 === n2) return 1;

    // Levenshtein distance for name similarity
    const matrix: number[][] = [];
    for (let i = 0; i <= n2.length; i++) {
      matrix[i] = [i];
    }
    for (let j = 0; j <= n1.length; j++) {
      matrix[0][j] = j;
    }

    for (let i = 1; i <= n2.length; i++) {
      for (let j = 1; j <= n1.length; j++) {
        if (n2.charAt(i - 1) === n1.charAt(j - 1)) {
          matrix[i][j] = matrix[i - 1][j - 1];
        } else {
          matrix[i][j] = Math.min(
            matrix[i - 1][j - 1] + 1,
            matrix[i][j - 1] + 1,
            matrix[i - 1][j] + 1
          );
        }
      }
    }

    const distance = matrix[n2.length][n1.length];
    const maxLength = Math.max(n1.length, n2.length);
    return 1 - (distance / maxLength);
  }

  private static identifyDuplicateFields(duplicateGroups: Contact[][]): string[] {
    const fieldOccurrences: { [field: string]: number } = {};
    
    duplicateGroups.forEach(group => {
      group.forEach(contact => {
        if (contact.email) fieldOccurrences['email'] = (fieldOccurrences['email'] || 0) + 1;
        if (contact.phone) fieldOccurrences['phone'] = (fieldOccurrences['phone'] || 0) + 1;
      });
    });

    return Object.keys(fieldOccurrences).sort((a, b) => fieldOccurrences[b] - fieldOccurrences[a]);
  }
}

/**
 * Data Quality Score Calculator
 */
export class DataQualityAnalyzer {
  
  static analyzeDataQuality(contacts: Contact[]): {
    overallScore: number;
    completenessScore: number;
    validityScore: number;
    duplicateScore: number;
    recommendations: string[];
  } {
    const recommendations: string[] = [];
    
    // Completeness Analysis
    const completenessScore = this.calculateCompleteness(contacts, recommendations);
    
    // Validity Analysis
    const validityScore = this.calculateValidity(contacts, recommendations);
    
    // Duplicate Analysis
    const duplicateScore = this.calculateDuplicateScore(contacts, recommendations);
    
    const overallScore = (completenessScore + validityScore + duplicateScore) / 3;
    
    return {
      overallScore: Math.round(overallScore),
      completenessScore: Math.round(completenessScore),
      validityScore: Math.round(validityScore),
      duplicateScore: Math.round(duplicateScore),
      recommendations
    };
  }

  private static calculateCompleteness(contacts: Contact[], recommendations: string[]): number {
    if (contacts.length === 0) return 0;

    const fields = ['firstName', 'lastName', 'email', 'phone', 'company', 'address', 'city', 'state', 'zip'];
    let totalFields = 0;
    let completedFields = 0;

    contacts.forEach(contact => {
      fields.forEach(field => {
        totalFields++;
        if (contact[field as keyof Contact]) {
          completedFields++;
        }
      });
    });

    const score = (completedFields / totalFields) * 100;
    
    if (score < 60) {
      recommendations.push("Consider collecting more contact information to improve data richness");
    }

    return score;
  }

  private static calculateValidity(contacts: Contact[], recommendations: string[]): number {
    if (contacts.length === 0) return 0;

    let validContacts = 0;
    contacts.forEach(contact => {
      const validation = ContactValidator.validateContact(contact);
      if (validation.isValid) {
        validContacts++;
      }
    });

    const score = (validContacts / contacts.length) * 100;
    
    if (score < 90) {
      recommendations.push("Review and fix validation errors to improve data quality");
    }

    return score;
  }

  private static calculateDuplicateScore(contacts: Contact[], recommendations: string[]): number {
    const duplicateInfo = ContactValidator.detectDuplicates(contacts);
    const duplicateCount = duplicateInfo.duplicateGroups.reduce((sum, group) => sum + group.length - 1, 0);
    const score = ((contacts.length - duplicateCount) / contacts.length) * 100;
    
    if (score < 95) {
      recommendations.push("Remove duplicate contacts to ensure clean data");
    }

    return score;
  }
}

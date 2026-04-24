/**
 * ✅ VALIDATION MODULE
 * ====================================================
 * Validates user input with Indian-specific requirements
 * Features:
 * - Name validation (2-50 chars, allows Hindi/English)
 * - Blood group validation (enum: A+, A-, B+, B-, O+, O-, AB+, AB-)
 * - Indian phone validation (10 digits, starting with 6-9)
 * - Allergy tracking (comma-separated)
 * ====================================================
 */

class Validator {
  constructor(config = {}) {
    this.config = {
      minNameLength: config.minNameLength || 2,
      maxNameLength: config.maxNameLength || 50,
      maxAllergies: config.maxAllergies || 10,
      ...config
    };

    this.validBloodGroups = ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'];
    this.indianPhoneRegex = /^[6-9]\d{9}$/; // 10 digits, starts with 6-9
  }

  /**
   * Validate full name
   * Allows: A-Z, a-z, 0-9, spaces, and common Indian characters
   */
  validateName(name) {
    const errors = [];

    if (!name || typeof name !== 'string') {
      errors.push('Name is required');
      return { isValid: false, errors };
    }

    const trimmed = name.trim();

    if (trimmed.length < this.config.minNameLength) {
      errors.push(`Name must be at least ${this.config.minNameLength} characters`);
    }

    if (trimmed.length > this.config.maxNameLength) {
      errors.push(`Name cannot exceed ${this.config.maxNameLength} characters`);
    }

    // Allow English, Hindi, spaces, and common punctuation
    const nameRegex = /^[a-zA-Z0-9\u0900-\u097F\s\-'.,]+$/;
    if (!nameRegex.test(trimmed)) {
      errors.push('Name contains invalid characters');
    }

    return {
      isValid: errors.length === 0,
      errors,
      sanitized: trimmed
    };
  }

  /**
   * Validate blood group
   */
  validateBloodGroup(blood) {
    const errors = [];

    if (!blood || typeof blood !== 'string') {
      return { isValid: true, errors }; // Optional field
    }

    const upper = blood.toUpperCase().trim();

    if (upper && !this.validBloodGroups.includes(upper)) {
      errors.push(`Invalid blood group. Must be one of: ${this.validBloodGroups.join(', ')}`);
    }

    return {
      isValid: errors.length === 0,
      errors,
      sanitized: upper || ''
    };
  }

  /**
   * Validate Indian phone number
   * Format: 10 digits, starting with 6-9
   */
  validatePhone(phone) {
    const errors = [];

    if (!phone || typeof phone !== 'string') {
      return { isValid: true, errors }; // Optional field
    }

    // Extract only digits
    const digits = phone.replace(/\D/g, '');

    if (digits.length === 0) {
      return { isValid: true, errors }; // Empty is okay
    }

    if (digits.length !== 10) {
      errors.push('Phone number must be 10 digits');
    }

    if (!this.indianPhoneRegex.test(digits)) {
      errors.push('Phone number must start with 6-9');
    }

    return {
      isValid: errors.length === 0,
      errors,
      sanitized: digits,
      formatted: this.formatIndianPhone(digits)
    };
  }

  /**
   * Format Indian phone number as: +91 XXXXX XXXXX
   */
  formatIndianPhone(digits) {
    if (!digits || digits.length !== 10) return '';
    return `+91 ${digits.slice(0, 5)} ${digits.slice(5)}`;
  }

  /**
   * Validate allergies (comma-separated list)
   */
  validateAllergies(allergies) {
    const errors = [];

    if (!allergies || typeof allergies !== 'string') {
      return { isValid: true, errors, items: [] }; // Optional
    }

    const items = allergies
      .split(',')
      .map(a => a.trim())
      .filter(a => a.length > 0);

    if (items.length > this.config.maxAllergies) {
      errors.push(`Cannot add more than ${this.config.maxAllergies} allergies`);
    }

    // Validate each allergy
    items.forEach((item, idx) => {
      if (item.length > 50) {
        errors.push(`Allergy ${idx + 1} is too long (max 50 chars)`);
      }
      if (!/^[a-zA-Z0-9\u0900-\u097F\s\-,()]+$/.test(item)) {
        errors.push(`Allergy ${idx + 1} contains invalid characters`);
      }
    });

    return {
      isValid: errors.length === 0,
      errors,
      items,
      sanitized: items.join(', ')
    };
  }

  /**
   * Validate entire user profile
   */
  validateProfile(profile) {
    const validation = {
      name: this.validateName(profile.name || ''),
      blood: this.validateBloodGroup(profile.blood || ''),
      phone: this.validatePhone(profile.phone || ''),
      allergies: this.validateAllergies(profile.allergies || '')
    };

    const isValid = Object.values(validation).every(v => v.isValid);

    return {
      isValid,
      validation,
      profile: isValid ? {
        name: validation.name.sanitized,
        blood: validation.blood.sanitized,
        phone: validation.phone.sanitized,
        phoneFormatted: validation.phone.formatted,
        allergies: validation.allergies.sanitized
      } : null,
      errors: Object.entries(validation)
        .flatMap(([field, v]) => v.errors.map(e => `${field}: ${e}`))
    };
  }

  /**
   * Validate multiple family members
   */
  validateMembers(members) {
    if (!Array.isArray(members)) {
      return {
        isValid: false,
        errors: ['Members must be an array'],
        validMembers: []
      };
    }

    if (members.length > 15) {
      return {
        isValid: false,
        errors: ['Cannot have more than 15 family members'],
        validMembers: []
      };
    }

    const validMembers = [];
    const errors = [];

    members.forEach((member, idx) => {
      const validation = this.validateProfile(member);
      if (validation.isValid) {
        validMembers.push({ ...validation.profile, id: member.id || idx });
      } else {
        errors.push(`Member ${idx + 1}: ${validation.errors.join('; ')}`);
      }
    });

    return {
      isValid: errors.length === 0,
      errors,
      validMembers
    };
  }

  /**
   * Sanitize string input
   */
  sanitizeInput(input) {
    if (typeof input !== 'string') return '';
    return input
      .trim()
      .replace(/[<>]/g, '') // Remove HTML brackets
      .slice(0, 500); // Max 500 chars
  }

  /**
   * Check if field has changed (for tracking modifications)
   */
  hasChanged(original, updated, field) {
    const orig = original && original[field] ? String(original[field]).trim() : '';
    const upd = updated && updated[field] ? String(updated[field]).trim() : '';
    return orig !== upd;
  }

  /**
   * Get validation errors as human-readable string
   */
  formatErrors(validationResult) {
    if (!validationResult.errors) return '';
    return validationResult.errors.join('\n');
  }
}

// Export for use in browser
window.Validator = Validator;
/**
 * 👥 USER PROFILE MANAGER
 * ====================================================
 * Manages user profiles for individual + up to 15 family members
 * Features:
 * - Multi-member profile storage
 * - Individual member CRUD operations
 * - Save confirmations and change tracking
 * - Integration with Validator for data integrity
 * ====================================================
 */

class ProfileManager {
  constructor(validator = null, config = {}) {
    this.validator = validator || new window.Validator();
    this.config = {
      storageKey: config.storageKey || 'hcMembers',
      maxMembers: config.maxMembers || 15,
      enableChangeTracking: config.enableChangeTracking || true,
      ...config
    };

    this.members = [];
    this.changeHistory = [];
    this.listeners = [];

    this.loadMembers();
  }

  /**
   * Load members from localStorage
   */
  loadMembers() {
    try {
      const data = localStorage.getItem(this.config.storageKey);
      this.members = data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Error loading members:', error);
      this.members = [];
    }
  }

  /**
   * Save members to localStorage
   */
  saveMembers() {
    try {
      localStorage.setItem(this.config.storageKey, JSON.stringify(this.members));
      return true;
    } catch (error) {
      console.error('Error saving members:', error);
      return false;
    }
  }

  /**
   * Add new member or update existing
   */
  saveMember(memberData) {
    // Validate
    const validation = this.validator.validateProfile(memberData);
    if (!validation.isValid) {
      return {
        success: false,
        errors: validation.errors,
        member: null
      };
    }

    // Check member count
    const existingIndex = this.members.findIndex(m => m.id === (memberData.id || 'primary'));
    const isNew = existingIndex === -1;
    if (isNew && this.members.length >= this.config.maxMembers) {
      return {
        success: false,
        errors: [`Cannot add more than ${this.config.maxMembers} members`],
        member: null
      };
    }

    // Prepare member object
    const member = {
      id: memberData.id || `member-${Date.now()}`,
      name: validation.profile.name,
      blood: validation.profile.blood,
      phone: validation.profile.phone,
      phoneFormatted: validation.profile.phoneFormatted,
      allergies: validation.profile.allergies,
      createdAt: memberData.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      isPrimary: memberData.isPrimary || false
    };

    // Track changes
    if (this.config.enableChangeTracking && !isNew) {
      const original = this.members[existingIndex];
      const changes = this.getChanges(original, member);
      if (changes.length > 0) {
        this.changeHistory.push({
          timestamp: new Date().toISOString(),
          memberId: member.id,
          memberName: member.name,
          changes
        });
      }
    }

    // Update or add
    if (isNew) {
      this.members.push(member);
    } else {
      this.members[existingIndex] = member;
    }

    this.saveMembers();
    this.notifyListeners({
      type: isNew ? 'member-added' : 'member-updated',
      member
    });

    return {
      success: true,
      errors: [],
      member,
      isNew,
      message: isNew ? `✅ ${member.name} added successfully!` : `✅ ${member.name} updated successfully!`
    };
  }

  /**
   * Get changes between two versions
   */
  getChanges(original, updated) {
    const changes = [];
    const fields = ['name', 'blood', 'phone', 'allergies'];

    fields.forEach(field => {
      const origVal = original[field] || '';
      const updVal = updated[field] || '';
      if (origVal !== updVal) {
        changes.push({
          field,
          from: origVal,
          to: updVal
        });
      }
    });

    return changes;
  }

  /**
   * Get single member by ID
   */
  getMember(memberId) {
    return this.members.find(m => m.id === memberId) || null;
  }

  /**
   * Get all members
   */
  getAllMembers() {
    return [...this.members];
  }

  /**
   * Get primary member
   */
  getPrimaryMember() {
    return this.members.find(m => m.isPrimary) || this.members[0] || null;
  }

  /**
   * Delete member
   */
  deleteMember(memberId) {
    const index = this.members.findIndex(m => m.id === memberId);
    if (index === -1) {
      return {
        success: false,
        message: 'Member not found'
      };
    }

    if (this.members[index].isPrimary) {
      return {
        success: false,
        message: 'Cannot delete primary member'
      };
    }

    const deleted = this.members.splice(index, 1)[0];
    this.saveMembers();

    this.notifyListeners({
      type: 'member-deleted',
      member: deleted
    });

    return {
      success: true,
      message: `✅ ${deleted.name} has been removed`,
      member: deleted
    };
  }

  /**
   * Set primary member
   */
  setPrimary(memberId) {
    const member = this.getMember(memberId);
    if (!member) {
      return {
        success: false,
        message: 'Member not found'
      };
    }

    // Clear other primaries
    this.members.forEach(m => m.isPrimary = false);
    member.isPrimary = true;

    this.saveMembers();
    this.notifyListeners({
      type: 'primary-changed',
      member
    });

    return {
      success: true,
      message: `✅ ${member.name} is now primary`,
      member
    };
  }

  /**
   * Get member count
   */
  getCount() {
    return this.members.length;
  }

  /**
   * Check if can add more members
   */
  canAddMore() {
    return this.members.length < this.config.maxMembers;
  }

  /**
   * Export all members as JSON
   */
  exportAsJSON() {
    return JSON.stringify(this.members, null, 2);
  }

  /**
   * Import members from JSON
   */
  importFromJSON(jsonString) {
    try {
      const imported = JSON.parse(jsonString);
      if (!Array.isArray(imported)) {
        return { success: false, errors: ['Import data must be an array'] };
      }

      // Validate all members
      const validation = this.validator.validateMembers(imported);
      if (!validation.isValid) {
        return { success: false, errors: validation.errors };
      }

      this.members = validation.validMembers;
      this.saveMembers();

      this.notifyListeners({
        type: 'members-imported',
        count: this.members.length
      });

      return { success: true, count: this.members.length };
    } catch (error) {
      return { success: false, errors: [error.message] };
    }
  }

  /**
   * Clear all members (with confirmation)
   */
  clearAll(confirm = false) {
    if (!confirm) {
      return { success: false, message: 'Confirmation required' };
    }

    const count = this.members.length;
    this.members = [];
    this.changeHistory = [];
    this.saveMembers();

    this.notifyListeners({
      type: 'members-cleared',
      count
    });

    return { success: true, message: `✅ Cleared ${count} members` };
  }

  /**
   * Get change history
   */
  getChangeHistory(memberId = null) {
    if (!memberId) return this.changeHistory;
    return this.changeHistory.filter(h => h.memberId === memberId);
  }

  /**
   * Subscribe to changes
   */
  subscribe(callback) {
    this.listeners.push(callback);
    return () => {
      this.listeners = this.listeners.filter(l => l !== callback);
    };
  }

  /**
   * Notify listeners
   */
  notifyListeners(event) {
    this.listeners.forEach(listener => {
      try {
        listener(event);
      } catch (error) {
        console.error('Listener error:', error);
      }
    });
  }

  /**
   * Get state for debugging
   */
  getState() {
    return {
      memberCount: this.members.length,
      members: this.members.map(m => ({
        id: m.id,
        name: m.name,
        isPrimary: m.isPrimary,
        updatedAt: m.updatedAt
      })),
      changeHistoryCount: this.changeHistory.length,
      canAddMore: this.canAddMore(),
      config: this.config
    };
  }
}

// Export for use in browser
window.ProfileManager = ProfileManager;
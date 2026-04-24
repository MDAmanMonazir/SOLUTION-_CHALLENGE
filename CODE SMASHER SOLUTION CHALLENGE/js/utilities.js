/**
 * 🛠️ UTILITIES MODULE
 * ====================================================
 * Shared utility functions and helpers
 * Features:
 * - Toast notifications (success, error, info)
 * - Formatting utilities (time, distance, phone)
 * - Debounce and throttle functions
 * - Storage helpers
 * - UUID generation
 * ====================================================
 */

class Utils {
  /**
   * Show toast notification
   */
  static toast(message, type = 'success', duration = 4000) {
    const id = `toast-${Date.now()}`;
    const container = document.getElementById('toast-container') || this.createToastContainer();

    const toast = document.createElement('div');
    toast.id = id;
    toast.className = `toast toast-${type}`;
    toast.innerHTML = `
      <div class="toast-content">${message}</div>
      <button class="toast-close" onclick="this.parentElement.remove()">×</button>
    `;

    container.appendChild(toast);

    if (duration > 0) {
      setTimeout(() => toast.remove(), duration);
    }

    return toast;
  }

  /**
   * Create toast container if not exists
   */
  static createToastContainer() {
    const container = document.createElement('div');
    container.id = 'toast-container';
    container.style.cssText = `
      position: fixed;
      bottom: 20px;
      right: 20px;
      z-index: 9999;
      display: flex;
      flex-direction: column;
      gap: 8px;
      max-width: 400px;
    `;
    document.body.appendChild(container);
    return container;
  }

  /**
   * Add toast styles to document
   */
  static injectToastStyles() {
    if (document.getElementById('toast-styles')) return;

    const style = document.createElement('style');
    style.id = 'toast-styles';
    style.textContent = `
      .toast {
        padding: 12px 16px;
        border-radius: 8px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        font-size: 13px;
        font-weight: 600;
        animation: slideUp 0.3s ease;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
      }
      .toast-success {
        background: #dcfce7;
        color: #166534;
        border: 1px solid #bbf7d0;
      }
      .toast-error {
        background: #fee2e2;
        color: #991b1b;
        border: 1px solid #fecaca;
      }
      .toast-info {
        background: #dbeafe;
        color: #1e40af;
        border: 1px solid #bfdbfe;
      }
      .toast-content {
        flex: 1;
      }
      .toast-close {
        background: none;
        border: none;
        font-size: 20px;
        cursor: pointer;
        opacity: 0.7;
        transition: opacity 0.2s;
      }
      .toast-close:hover {
        opacity: 1;
      }
      @keyframes slideUp {
        from { opacity: 0; transform: translateY(20px); }
        to { opacity: 1; transform: translateY(0); }
      }
    `;
    document.head.appendChild(style);
  }

  /**
   * Format distance in human-readable form
   */
  static formatDistance(km) {
    if (!km || km < 0) return 'Unknown distance';
    if (km < 1) return `${Math.round(km * 1000)}m`;
    return `${km.toFixed(1)} km`;
  }

  /**
   * Format time as 12-hour format
   */
  static formatTime12(time24) {
    if (!time24) return '';
    const [h, m] = time24.split(':');
    const hr = parseInt(h);
    return `${hr % 12 || 12}:${m} ${hr >= 12 ? 'PM' : 'AM'}`;
  }

  /**
   * Format date as readable string
   */
  static formatDate(date) {
    if (typeof date === 'string') {
      date = new Date(date);
    }
    return date.toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  }

  /**
   * Format timestamp as relative time
   */
  static formatRelativeTime(timestamp) {
    const date = new Date(timestamp);
    const now = new Date();
    const seconds = Math.floor((now - date) / 1000);

    const intervals = {
      year: 31536000,
      month: 2592000,
      week: 604800,
      day: 86400,
      hour: 3600,
      minute: 60
    };

    for (const [name, value] of Object.entries(intervals)) {
      const interval = Math.floor(seconds / value);
      if (interval >= 1) {
        return `${interval} ${name}${interval > 1 ? 's' : ''} ago`;
      }
    }

    return 'Just now';
  }

  /**
   * Format Indian phone number
   */
  static formatPhoneIndian(digits) {
    if (!digits || digits.length !== 10) return '';
    return `+91 ${digits.slice(0, 5)} ${digits.slice(5)}`;
  }

  /**
   * Debounce function (delays execution)
   */
  static debounce(func, wait = 300) {
    let timeout;
    return function executedFunction(...args) {
      const later = () => {
        clearTimeout(timeout);
        func(...args);
      };
      clearTimeout(timeout);
      timeout = setTimeout(later, wait);
    };
  }

  /**
   * Throttle function (rate limits execution)
   */
  static throttle(func, limit = 1000) {
    let lastFunc;
    let lastRan;
    return function executedFunction(...args) {
      if (!lastRan) {
        func(...args);
        lastRan = Date.now();
      } else {
        clearTimeout(lastFunc);
        lastFunc = setTimeout(() => {
          if (Date.now() - lastRan >= limit) {
            func(...args);
            lastRan = Date.now();
          }
        }, limit - (Date.now() - lastRan));
      }
    };
  }

  /**
   * Generate unique ID
   */
  static generateId(prefix = 'id') {
    return `${prefix}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Copy text to clipboard
   */
  static async copyToClipboard(text) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
        return true;
      } else {
        // Fallback for older browsers
        const textarea = document.createElement('textarea');
        textarea.value = text;
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
        return true;
      }
    } catch (error) {
      console.error('Copy failed:', error);
      return false;
    }
  }

  /**
   * Deep clone object
   */
  static deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  /**
   * Check if string is valid JSON
   */
  static isValidJSON(str) {
    try {
      JSON.parse(str);
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Get browser local storage space info
   */
  static getStorageInfo() {
    if (navigator.storage && navigator.storage.estimate) {
      return navigator.storage.estimate();
    }
    return { usage: 0, quota: 0 };
  }

  /**
   * Safe localStorage get
   */
  static storageGet(key, defaultValue = null) {
    try {
      const value = localStorage.getItem(key);
      return value ? JSON.parse(value) : defaultValue;
    } catch (error) {
      return defaultValue;
    }
  }

  /**
   * Safe localStorage set
   */
  static storageSet(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (error) {
      console.error('Storage error:', error);
      return false;
    }
  }

  /**
   * Safe localStorage remove
   */
  static storageRemove(key) {
    try {
      localStorage.removeItem(key);
      return true;
    } catch (error) {
      return false;
    }
  }

  /**
   * Check if online
   */
  static isOnline() {
    return navigator.onLine;
  }

  /**
   * Wait for network to come online
   */
  static async waitForOnline() {
    if (navigator.onLine) return;
    return new Promise(resolve => {
      window.addEventListener('online', resolve, { once: true });
    });
  }

  /**
   * Request notification permission
   */
  static async requestNotificationPermission() {
    if (!('Notification' in window)) return false;
    if (Notification.permission === 'granted') return true;
    if (Notification.permission === 'denied') return false;

    try {
      const permission = await Notification.requestPermission();
      return permission === 'granted';
    } catch (error) {
      return false;
    }
  }

  /**
   * Send notification
   */
  static sendNotification(title, options = {}) {
    if ('Notification' in window && Notification.permission === 'granted') {
      return new Notification(title, {
        icon: 'assets/icon-192.png',
        ...options
      });
    }
  }

  /**
   * Sanitize HTML (basic)
   */
  static sanitizeHTML(html) {
    const div = document.createElement('div');
    div.textContent = html;
    return div.innerHTML;
  }

  /**
   * Parse query string
   */
  static parseQueryString() {
    const params = {};
    const queryString = window.location.search.substring(1);
    const pairs = queryString.split('&');
    pairs.forEach(pair => {
      const [key, value] = pair.split('=');
      if (key) {
        params[decodeURIComponent(key)] = decodeURIComponent(value || '');
      }
    });
    return params;
  }

  /**
   * Check if browser supports feature
   */
  static supportsFeature(feature) {
    const features = {
      geolocation: 'geolocation' in navigator,
      notification: 'Notification' in window,
      serviceworker: 'serviceWorker' in navigator,
      vibration: 'vibrate' in navigator,
      devicemotion: 'DeviceMotionEvent' in window,
      broadcastchannel: 'BroadcastChannel' in window,
      clipboard: navigator.clipboard !== undefined
    };
    return features[feature.toLowerCase()] || false;
  }

  /**
   * Log browser capabilities
   */
  static logCapabilities() {
    console.log('🌐 Browser Capabilities:', {
      geolocation: this.supportsFeature('geolocation'),
      notification: this.supportsFeature('notification'),
      serviceWorker: this.supportsFeature('serviceworker'),
      vibration: this.supportsFeature('vibration'),
      deviceMotion: this.supportsFeature('devicemotion'),
      broadcastChannel: this.supportsFeature('broadcastchannel'),
      clipboard: this.supportsFeature('clipboard'),
      online: this.isOnline()
    });
  }
}

// Initialize toast styles on page load
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => Utils.injectToastStyles());
} else {
  Utils.injectToastStyles();
}

// Export for use in browser
window.Utils = Utils;
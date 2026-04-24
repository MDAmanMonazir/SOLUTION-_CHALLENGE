/**
 * 📊 DASHBOARD REAL-TIME MODULE
 * ====================================================
 * Manages real-time updates on staff dashboard
 * Features:
 * - BroadcastChannel for cross-tab communication
 * - Storage events for real-time data sync
 * - No polling needed (event-driven architecture)
 * - Automatic location and member data updates
 * ====================================================
 */

class DashboardRealtime {
  constructor(config = {}) {
    this.config = {
      channelName: config.channelName || 'hc-dashboard',
      storagePrefix: config.storagePrefix || 'hc-',
      enableLogging: config.enableLogging || false,
      ...config
    };

    this.channel = null;
    this.isInitialized = false;
    this.listeners = {};
    this.lastUpdate = {};

    this.initialize();
  }

  /**
   * Initialize BroadcastChannel and storage listeners
   */
  initialize() {
    try {
      // Try BroadcastChannel API (modern browsers)
      if (typeof BroadcastChannel !== 'undefined') {
        this.channel = new BroadcastChannel(this.config.channelName);
        this.channel.onmessage = (event) => this.handleBroadcast(event);
        this.log('✅ BroadcastChannel initialized');
      } else {
        this.log('⚠️ BroadcastChannel not supported, using storage events');
      }

      // Listen to storage events (fallback + additional sync)
      window.addEventListener('storage', (event) => this.handleStorageEvent(event));

      this.isInitialized = true;
      this.log('✅ Dashboard Realtime initialized');
    } catch (error) {
      this.log('❌ Initialization error:', error.message);
    }
  }

  /**
   * Broadcast SOS event to dashboard
   */
  broadcastSOS(sosData) {
    const message = {
      type: 'sos-triggered',
      timestamp: new Date().toISOString(),
      data: {
        id: sosData.id || Date.now(),
        userId: sosData.userId || 'unknown',
        userName: sosData.userName || 'Unknown User',
        blood: sosData.blood || 'Unknown',
        location: sosData.location,
        mapsUrl: sosData.mapsUrl,
        phone: sosData.phone,
        displayTime: sosData.displayTime,
        source: sosData.source || 'manual',
        severity: sosData.severity || 'high'
      }
    };

    this.broadcast(message);
    this.storeSOSEvent(message.data);
    return message;
  }

  /**
   * Broadcast member location update
   */
  broadcastLocationUpdate(locationData) {
    const message = {
      type: 'location-updated',
      timestamp: new Date().toISOString(),
      data: {
        memberId: locationData.memberId,
        memberName: locationData.memberName,
        lat: locationData.lat,
        lng: locationData.lng,
        accuracy: locationData.accuracy,
        mapsUrl: locationData.mapsUrl,
        isFallback: locationData.isFallback || false
      }
    };

    this.broadcast(message);
    this.storeLocationData(message.data);
    return message;
  }

  /**
   * Broadcast panic detection event
   */
  broadcastPanic(panicData) {
    const message = {
      type: 'panic-detected',
      timestamp: new Date().toISOString(),
      data: {
        id: panicData.id || Date.now(),
        userId: panicData.userId || 'unknown',
        userName: panicData.userName || 'Unknown User',
        panicSamples: panicData.samples,
        maxAccel: panicData.maxAccel,
        avgAccel: panicData.avgAccel
      }
    };

    this.broadcast(message);
    return message;
  }

  /**
   * Broadcast profile update
   */
  broadcastProfileUpdate(profileData) {
    const message = {
      type: 'profile-updated',
      timestamp: new Date().toISOString(),
      data: {
        memberId: profileData.id,
        memberName: profileData.name,
        changes: profileData.changes || []
      }
    };

    this.broadcast(message);
    return message;
  }

  /**
   * Send broadcast message through channel
   */
  broadcast(message) {
    if (this.channel) {
      try {
        this.channel.postMessage(message);
        this.log('📤 Broadcast sent:', message.type);
      } catch (error) {
        this.log('❌ Broadcast error:', error.message);
      }
    }

    // Also use storage as fallback
    try {
      localStorage.setItem(
        `${this.config.storagePrefix}broadcast`,
        JSON.stringify(message)
      );
    } catch (error) {
      this.log('❌ Storage write error:', error.message);
    }
  }

  /**
   * Handle incoming broadcast
   */
  handleBroadcast(event) {
    const message = event.data;
    this.log('📥 Broadcast received:', message.type);

    // Update last known state
    this.lastUpdate[message.type] = {
      data: message.data,
      timestamp: message.timestamp
    };

    // Trigger listeners
    this.triggerListeners(message.type, message.data);
  }

  /**
   * Handle storage event (fallback sync mechanism)
   */
  handleStorageEvent(event) {
    if (!event.key.startsWith(this.config.storagePrefix)) return;

    try {
      const data = JSON.parse(event.newValue || '{}');

      // Skip if from same tab
      if (data.tabId === this.getTabId()) return;

      this.log('🔄 Storage event:', event.key);
      this.triggerListeners(event.key.replace(this.config.storagePrefix, ''), data);
    } catch (error) {
      this.log('⚠️ Storage parse error:', error.message);
    }
  }

  /**
   * Store SOS event for dashboard display
   */
  storeSOSEvent(sosData) {
    try {
      const key = `${this.config.storagePrefix}lastSOS`;
      localStorage.setItem(key, JSON.stringify(sosData));
      localStorage.setItem(`${this.config.storagePrefix}lastSOSTime`, new Date().toISOString());
    } catch (error) {
      this.log('❌ Failed to store SOS:', error.message);
    }
  }

  /**
   * Store location data
   */
  storeLocationData(locationData) {
    try {
      const key = `${this.config.storagePrefix}location-${locationData.memberId}`;
      localStorage.setItem(key, JSON.stringify(locationData));
    } catch (error) {
      this.log('❌ Failed to store location:', error.message);
    }
  }

  /**
   * Get last SOS event
   */
  getLastSOS() {
    try {
      const key = `${this.config.storagePrefix}lastSOS`;
      const data = localStorage.getItem(key);
      return data ? JSON.parse(data) : null;
    } catch (error) {
      return null;
    }
  }

  /**
   * Get location for specific member
   */
  getLocationForMember(memberId) {
    try {
      const key = `${this.config.storagePrefix}location-${memberId}`;
      const data = localStorage.getItem(key);
      return data ? JSON.parse(data) : null;
    } catch (error) {
      return null;
    }
  }

  /**
   * Subscribe to event type
   */
  on(eventType, callback) {
    if (!this.listeners[eventType]) {
      this.listeners[eventType] = [];
    }
    this.listeners[eventType].push(callback);

    // Return unsubscribe function
    return () => {
      this.listeners[eventType] = this.listeners[eventType].filter(cb => cb !== callback);
    };
  }

  /**
   * Trigger all listeners for event type
   */
  triggerListeners(eventType, data) {
    if (!this.listeners[eventType]) return;

    this.listeners[eventType].forEach(callback => {
      try {
        callback(data);
      } catch (error) {
        this.log('❌ Listener error:', error.message);
      }
    });
  }

  /**
   * Get unique tab ID (for distinguishing same-origin tabs)
   */
  getTabId() {
    let tabId = sessionStorage.getItem('hc-tab-id');
    if (!tabId) {
      tabId = `tab-${Math.random().toString(36).substr(2, 9)}`;
      sessionStorage.setItem('hc-tab-id', tabId);
    }
    return tabId;
  }

  /**
   * Clear all stored dashboard data
   */
  clearStoredData() {
    const keys = Object.keys(localStorage).filter(k =>
      k.startsWith(this.config.storagePrefix)
    );
    keys.forEach(key => localStorage.removeItem(key));
    this.log('✅ Cleared stored data');
  }

  /**
   * Get dashboard state for debugging
   */
  getState() {
    return {
      isInitialized: this.isInitialized,
      channelSupported: typeof BroadcastChannel !== 'undefined',
      lastUpdates: this.lastUpdate,
      listenerCount: Object.keys(this.listeners).length,
      tabId: this.getTabId(),
      config: this.config
    };
  }

  /**
   * Utility: Log with prefix
   */
  log(message, data = '') {
    if (this.config.enableLogging) {
      console.log(`[DashboardRealtime] ${message}`, data);
    }
  }

  /**
   * Cleanup on page unload
   */
  destroy() {
    if (this.channel) {
      this.channel.close();
    }
    window.removeEventListener('storage', (event) => this.handleStorageEvent(event));
    this.listeners = {};
  }
}

// Export for use in browser
window.DashboardRealtime = DashboardRealtime;
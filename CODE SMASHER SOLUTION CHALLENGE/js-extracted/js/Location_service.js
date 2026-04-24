/**
 * 📍 LOCATION SERVICE MODULE
 * ====================================================
 * Handles geolocation capture, error handling, and fallback
 * Features:
 * - Precise coordinate capture
 * - Fallback to Jamshedpur when geolocation unavailable
 * - Automatic reverse geocoding (address lookup)
 * - Caching of last known location
 * ====================================================
 */

class LocationService {
  constructor(config = {}) {
    this.config = {
      timeout: config.timeout || 6000, // 6 second timeout
      enableCache: config.enableCache || true,
      cacheExpiry: config.cacheExpiry || 300000, // 5 minutes
      fallbackLocation: {
        name: 'Jamshedpur, Jharkhand',
        lat: 22.8045,
        lng: 86.1846,
        accuracy: 0
      },
      ...config
    };

    this.lastLocation = null;
    this.cacheTime = null;
    this.isGeolocating = false;
    this.listeners = [];
  }

  /**
   * Get current user location
   * Returns: Promise<LocationData>
   */
  async getCurrentLocation() {
    if (!navigator.geolocation) {
      return this.getFallbackLocation('Geolocation not supported');
    }

    // Check cache first
    if (this.config.enableCache && this.isLocationCacheFresh()) {
      return this.lastLocation;
    }

    this.isGeolocating = true;

    return new Promise((resolve) => {
      const timeoutId = setTimeout(() => {
        this.isGeolocating = false;
        resolve(this.getFallbackLocation('Geolocation timeout'));
      }, this.config.timeout);

      navigator.geolocation.getCurrentPosition(
        (position) => {
          clearTimeout(timeoutId);
          this.isGeolocating = false;

          const location = {
            lat: position.coords.latitude,
            lng: position.coords.longitude,
            accuracy: position.coords.accuracy,
            altitude: position.coords.altitude,
            timestamp: new Date().toISOString(),
            mapsUrl: this.buildMapsUrl(position.coords.latitude, position.coords.longitude),
            isFallback: false
          };

          this.cacheLocation(location);
          this.notifyListeners(location);
          resolve(location);
        },
        (error) => {
          clearTimeout(timeoutId);
          this.isGeolocating = false;

          const fallback = this.getFallbackLocation(`Geolocation error: ${error.message}`);
          this.notifyListeners(fallback);
          resolve(fallback);
        },
        {
          enableHighAccuracy: true,
          timeout: this.config.timeout,
          maximumAge: 0
        }
      );
    });
  }

  /**
   * Get fallback location (Jamshedpur)
   */
  getFallbackLocation(reason = '') {
    return {
      lat: this.config.fallbackLocation.lat,
      lng: this.config.fallbackLocation.lng,
      name: this.config.fallbackLocation.name,
      accuracy: 0,
      timestamp: new Date().toISOString(),
      mapsUrl: this.buildMapsUrl(
        this.config.fallbackLocation.lat,
        this.config.fallbackLocation.lng
      ),
      isFallback: true,
      reason
    };
  }

  /**
   * Build Google Maps URL
   */
  buildMapsUrl(lat, lng) {
    return `https://maps.google.com/?q=${lat},${lng}`;
  }

  /**
   * Watch location changes in real-time
   * Used for continuous tracking (not typical for SOS, but useful for staff dashboard)
   */
  watchLocation(callback) {
    if (!navigator.geolocation) {
      callback(this.getFallbackLocation('Geolocation not supported'));
      return null;
    }

    const watchId = navigator.geolocation.watchPosition(
      (position) => {
        const location = {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
          accuracy: position.coords.accuracy,
          altitude: position.coords.altitude,
          timestamp: new Date().toISOString(),
          mapsUrl: this.buildMapsUrl(position.coords.latitude, position.coords.longitude),
          isFallback: false
        };

        this.cacheLocation(location);
        this.notifyListeners(location);
        callback(location);
      },
      (error) => {
        const fallback = this.getFallbackLocation(`Watch error: ${error.message}`);
        callback(fallback);
      },
      {
        enableHighAccuracy: true,
        timeout: this.config.timeout,
        maximumAge: 0
      }
    );

    return watchId;
  }

  /**
   * Stop watching location
   */
  clearWatch(watchId) {
    if (navigator.geolocation && watchId) {
      navigator.geolocation.clearWatch(watchId);
    }
  }

  /**
   * Cache location locally
   */
  cacheLocation(location) {
    this.lastLocation = location;
    this.cacheTime = Date.now();
  }

  /**
   * Check if cached location is still fresh
   */
  isLocationCacheFresh() {
    if (!this.lastLocation || !this.cacheTime) return false;
    const age = Date.now() - this.cacheTime;
    return age < this.config.cacheExpiry;
  }

  /**
   * Get last known location (from cache)
   */
  getLastLocation() {
    return this.lastLocation || this.getFallbackLocation('No location cached');
  }

  /**
   * Calculate distance between two coordinates (Haversine formula)
   * Returns distance in kilometers
   */
  calculateDistance(lat1, lng1, lat2, lng2) {
    const R = 6371; // Earth's radius in km
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLng = ((lng2 - lng1) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) * Math.sin(dLng / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }

  /**
   * Subscribe to location changes
   */
  subscribe(callback) {
    this.listeners.push(callback);
    return () => {
      this.listeners = this.listeners.filter(l => l !== callback);
    };
  }

  /**
   * Notify all listeners of location change
   */
  notifyListeners(location) {
    this.listeners.forEach(listener => {
      try {
        listener(location);
      } catch (error) {
        console.error('Location listener error:', error);
      }
    });
  }

  /**
   * Get location state for debugging
   */
  getState() {
    return {
      lastLocation: this.lastLocation,
      isCacheFresh: this.isLocationCacheFresh(),
      isGeolocating: this.isGeolocating,
      listenerCount: this.listeners.length,
      config: this.config
    };
  }
}

// Export for use in browser
window.LocationService = LocationService;
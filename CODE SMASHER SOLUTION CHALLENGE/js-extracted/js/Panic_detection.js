/**
 * 🚨 PANIC DETECTION MODULE
 * ====================================================
 * Detects rapid phone movements (shaking/panic) using accelerometer
 * Features:
 * - 5-sample sliding window (more reliable than single-sample)
 * - Majority-vote algorithm to prevent false positives
 * - Configurable thresholds for different scenarios
 * - Automatic location capture and staff dashboard update
 * ====================================================
 */

class PanicDetector {
  constructor(config = {}) {
    // Configuration
    this.config = {
      panicThreshold: config.panicThreshold || 50, // m/s² (acceleration magnitude)
      sampleWindow: config.sampleWindow || 5, // Number of samples to evaluate
      requiredPositives: config.requiredPositives || 4, // Votes needed out of 5 to trigger
      cooldownPeriod: config.cooldownPeriod || 5000, // 5 second cooldown after detection (ms)
      enableLogging: config.enableLogging || false,
      ...config
    };

    // State
    this.samples = [];
    this.isListening = false;
    this.lastPanicTime = 0;
    this.enabled = true;
    this.device = {
      hasAccelerometer: false,
      hasMotionPermission: false
    };

    // Callbacks
    this.onPanic = null;
    this.onPanicRelease = null;

    // Initialize
    this.initialize();
  }

  /**
   * Initialize accelerometer listener
   */
  initialize() {
    if (typeof DeviceMotionEvent === 'undefined') {
      this.log('❌ DeviceMotionEvent not supported');
      return false;
    }

    // Check iOS 13+ permission requirements
    if (typeof DeviceMotionEvent !== 'undefined' && typeof DeviceMotionEvent.requestPermission === 'function') {
      this.device.hasMotionPermission = false; // Requires explicit permission
    } else {
      this.device.hasAccelerometer = true;
    }

    this.log('✅ PanicDetector initialized');
    return true;
  }

  /**
   * Request iOS 13+ motion permission and start listening
   */
  async requestPermissionAndStart() {
    if (typeof DeviceMotionEvent !== 'undefined' && typeof DeviceMotionEvent.requestPermission === 'function') {
      try {
        const permission = await DeviceMotionEvent.requestPermission();
        if (permission === 'granted') {
          this.device.hasMotionPermission = true;
          this.start();
          return true;
        }
      } catch (error) {
        this.log('⚠️ Permission denied:', error.message);
        return false;
      }
    } else {
      // Non-iOS devices
      this.start();
      return true;
    }
  }

  /**
   * Start listening for panic movements
   */
  start() {
    if (this.isListening) return;

    window.addEventListener('devicemotion', (event) => this.handleMotionEvent(event), true);
    this.isListening = true;
    this.log('🎤 Panic detection listening...');
  }

  /**
   * Stop listening for panic movements
   */
  stop() {
    this.isListening = false;
    window.removeEventListener('devicemotion', (event) => this.handleMotionEvent(event), true);
    this.log('🔇 Panic detection paused');
  }

  /**
   * Process acceleration data from device motion API
   */
  handleMotionEvent(event) {
    if (!this.isListening || !this.enabled) return;

    const accel = event.acceleration;
    if (!accel) return;

    // Calculate acceleration magnitude (m/s²)
    const magnitude = Math.sqrt(
      accel.x * accel.x +
      accel.y * accel.y +
      accel.z * accel.z
    );

    // Add to sliding window
    this.samples.push(magnitude);

    // Keep only the last N samples
    if (this.samples.length > this.config.sampleWindow) {
      this.samples.shift();
    }

    // Check for panic pattern (majority vote)
    if (this.samples.length === this.config.sampleWindow) {
      this.evaluatePanicPattern();
    }
  }

  /**
   * Evaluate if current samples indicate panic (majority vote)
   * Returns true if N out of 5 samples exceed threshold
   */
  evaluatePanicPattern() {
    const positives = this.samples.filter(s => s > this.config.panicThreshold).length;

    // Majority vote: need at least 4 out of 5
    const isPanic = positives >= this.config.requiredPositives;

    if (isPanic) {
      this.triggerPanic();
    }

    this.log(`Accel: ${this.samples.map(s => s.toFixed(1)).join(', ')} | Panic: ${isPanic}`);
  }

  /**
   * Handle panic trigger with cooldown
   */
  triggerPanic() {
    const now = Date.now();

    // Prevent duplicate triggers within cooldown period
    if (now - this.lastPanicTime < this.config.cooldownPeriod) {
      return;
    }

    this.lastPanicTime = now;
    this.log('🚨 PANIC DETECTED!');

    if (this.onPanic) {
      this.onPanic({
        timestamp: new Date().toISOString(),
        samples: [...this.samples],
        maxAccel: Math.max(...this.samples),
        avgAccel: this.samples.reduce((a, b) => a + b, 0) / this.samples.length
      });
    }
  }

  /**
   * Manually trigger panic (for testing or UI button)
   */
  manualTrigger() {
    this.triggerPanic();
  }

  /**
   * Update configuration
   */
  updateConfig(newConfig) {
    this.config = { ...this.config, ...newConfig };
    this.log('⚙️ Config updated:', this.config);
  }

  /**
   * Enable/disable panic detection
   */
  setEnabled(enabled) {
    this.enabled = enabled;
    this.log(enabled ? '🟢 Panic detection enabled' : '🔴 Panic detection disabled');
  }

  /**
   * Utility: Log with prefix
   */
  log(message, data = '') {
    if (this.config.enableLogging) {
      console.log(`[PanicDetector] ${message}`, data);
    }
  }

  /**
   * Get current state for debugging
   */
  getState() {
    return {
      isListening: this.isListening,
      enabled: this.enabled,
      device: this.device,
      sampleCount: this.samples.length,
      lastSamples: this.samples.slice(-5),
      timeSinceLastPanic: Date.now() - this.lastPanicTime,
      config: this.config
    };
  }
}

// Export for use in browser
window.PanicDetector = PanicDetector;
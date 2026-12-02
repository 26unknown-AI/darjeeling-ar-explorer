export interface MotionState {
  yaw: number;
  pitch: number;
  posX: number;
  posZ: number;
  gpsLat: number | null;
  gpsLng: number | null;
  gpsAccuracy: number | null;
  simulatedLocationId: string | null;
}

const EARTH_RADIUS_M = 6371000;

/**
 * Unified mobile + desktop motion controller:
 * - Mobile: DeviceOrientation + GPS delta + Step Forward (+2m)
 * - Desktop: Mouse drag look + WASD/Arrow movement + Step Forward (+2m) + GPS Simulator
 */
export class MotionController {
  private watchId: number | null = null;
  private originLat: number | null = null;
  private originLng: number | null = null;
  private lastGpsX = 0;
  private lastGpsZ = 0;

  private state: MotionState = {
    yaw: 0,
    pitch: 0,
    posX: 0,
    posZ: 0,
    gpsLat: null,
    gpsLng: null,
    gpsAccuracy: null,
    simulatedLocationId: null,
  };

  private onUpdate?: (state: MotionState) => void;

  getState(): MotionState {
    return this.state;
  }

  start(onUpdate?: (state: MotionState) => void): void {
    this.onUpdate = onUpdate;
    window.addEventListener('deviceorientation', this.handleOrientation);
    this.startGPS();
  }

  stop(): void {
    window.removeEventListener('deviceorientation', this.handleOrientation);
    this.stopGPS();
  }

  /** Allows desktop & touch players to look around by dragging */
  applyLookDelta(deltaX: number, deltaY: number): void {
    this.state.yaw -= deltaX * 0.005;
    this.state.pitch = Math.max(
      -Math.PI / 3,
      Math.min(Math.PI / 3, this.state.pitch - deltaY * 0.004)
    );
    this.onUpdate?.(this.state);
  }

  /**
   * Moves the player relative to their current facing yaw (meters).
   */
  moveRelative(forwardMeters: number, strafeMeters = 0): void {
    const sinY = Math.sin(this.state.yaw);
    const cosY = Math.cos(this.state.yaw);
    this.state.posX += -sinY * forwardMeters + cosY * strafeMeters;
    this.state.posZ += -cosY * forwardMeters - sinY * strafeMeters;
    this.onUpdate?.(this.state);
  }

  /** Steps forward along the current camera heading. */
  stepForward(distanceMeters = 2): void {
    this.moveRelative(distanceMeters, 0);
  }

  recenterCurrentLocation(): Promise<{ x: number; z: number }> {
    if (!('geolocation' in navigator)) {
      return Promise.reject(new Error('Geolocation is not available on this device.'));
    }

    return new Promise((resolve, reject) => {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const offset = { x: this.state.posX, z: this.state.posZ };
          this.originLat = position.coords.latitude;
          this.originLng = position.coords.longitude;
          this.lastGpsX = 0;
          this.lastGpsZ = 0;
          this.state.posX = 0;
          this.state.posZ = 0;
          this.state.gpsLat = position.coords.latitude;
          this.state.gpsLng = position.coords.longitude;
          this.state.gpsAccuracy = position.coords.accuracy;
          this.state.simulatedLocationId = null;
          this.onUpdate?.(this.state);
          resolve(offset);
        },
        (error) => {
          reject(new Error(`Could not get your current location: ${error.message}`));
        },
        { enableHighAccuracy: true, maximumAge: 0, timeout: 10000 }
      );
    });
  }

  /** Desktop GPS simulator override so testers can verify Sukna & Darjeeling radii. */
  setSimulatedLocation(
    locationId: string | null,
    lat: number | null,
    lng: number | null
  ): void {
    this.state.simulatedLocationId = locationId;
    if (locationId && lat !== null && lng !== null) {
      this.state.gpsLat = lat;
      this.state.gpsLng = lng;
      this.state.gpsAccuracy = 5;
    } else {
      this.state.gpsLat = null;
      this.state.gpsLng = null;
      this.state.gpsAccuracy = null;
    }
    this.onUpdate?.(this.state);
  }

  private handleOrientation = (e: DeviceOrientationEvent): void => {
    if (e.alpha === null || e.beta === null) return;
    const alphaRad = (e.alpha * Math.PI) / 180;
    const betaRad = ((e.beta - 45) * Math.PI) / 180;
    this.state.yaw = alphaRad;
    this.state.pitch = Math.max(
      -Math.PI / 3,
      Math.min(Math.PI / 3, betaRad * 0.5)
    );
    this.onUpdate?.(this.state);
  };

  private startGPS(): void {
    if (!('geolocation' in navigator) || this.watchId !== null) return;
    this.watchId = navigator.geolocation.watchPosition(
      (pos) => {
        if (this.state.simulatedLocationId) return; // Respect desktop override
        const { latitude, longitude, accuracy } = pos.coords;

        if (this.originLat === null || this.originLng === null) {
          this.originLat = latitude;
          this.originLng = longitude;
        } else if (typeof accuracy === 'number' && accuracy <= 30) {
          const latRad = (this.originLat * Math.PI) / 180;
          const gpsX =
            (((longitude - this.originLng) * Math.PI) / 180) *
            EARTH_RADIUS_M *
            Math.cos(latRad);
          const gpsZ =
            -(((latitude - this.originLat) * Math.PI) / 180) * EARTH_RADIUS_M;
          const dx = gpsX - this.lastGpsX;
          const dz = gpsZ - this.lastGpsZ;
          const stepDist = Math.hypot(dx, dz);
          if (stepDist >= 0.3 && stepDist < 50) {
            this.state.posX += dx;
            this.state.posZ += dz;
          }
          this.lastGpsX = gpsX;
          this.lastGpsZ = gpsZ;
        }

        this.state.gpsLat = latitude;
        this.state.gpsLng = longitude;
        this.state.gpsAccuracy = accuracy;
        this.onUpdate?.(this.state);
      },
      () => {
        // GPS unavailable; desktop/fallback controls remain active
      },
      { enableHighAccuracy: true, maximumAge: 5000, timeout: 10000 }
    );
  }

  private stopGPS(): void {
    if (this.watchId !== null && 'geolocation' in navigator) {
      navigator.geolocation.clearWatch(this.watchId);
      this.watchId = null;
    }
  }
}

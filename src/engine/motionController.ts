import { TravelMode } from '../types/game';

export interface MotionState {
  yaw: number;
  pitch: number;
  posX: number;
  posZ: number;
  gpsLat: number | null;
  gpsLng: number | null;
  gpsAccuracy: number | null;
  speedMps: number;
}

const EARTH_RADIUS_M = 6371000;

/**
 * Coordinates Walking (GPS + DeviceOrientation + WASD/Arrow simulation) vs.
 * Moving Train / Seated mode (virtual gentle drift + touch/drag look-around).
 */
export class MotionController {
  private mode: TravelMode = 'walking';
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
    speedMps: 0,
  };
  private onUpdate?: (state: MotionState) => void;

  setMode(mode: TravelMode): void {
    this.mode = mode;
    if (mode === 'walking') {
      this.startGPS();
    } else {
      this.stopGPS();
    }
  }

  getMode(): TravelMode {
    return this.mode;
  }

  getState(): MotionState {
    return this.state;
  }

  start(onUpdate?: (state: MotionState) => void): void {
    this.onUpdate = onUpdate;
    window.addEventListener('deviceorientation', this.handleOrientation);
    if (this.mode === 'walking') {
      this.startGPS();
    }
  }

  stop(): void {
    window.removeEventListener('deviceorientation', this.handleOrientation);
    this.stopGPS();
  }

  /** Allows desktop/seated players to look around by dragging */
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
   * forward > 0 moves in the camera look direction; strafe > 0 moves right.
   */
  moveRelative(forwardMeters: number, strafeMeters = 0): void {
    const sinY = Math.sin(this.state.yaw);
    const cosY = Math.cos(this.state.yaw);
    this.state.posX += -sinY * forwardMeters + cosY * strafeMeters;
    this.state.posZ += -cosY * forwardMeters - sinY * strafeMeters;
    this.onUpdate?.(this.state);
  }

  /** Steps forward along the current camera heading (used by desktop test button). */
  stepForward(distanceMeters = 2): void {
    this.moveRelative(distanceMeters, 0);
  }

  resetPosition(): void {
    this.state.posX = 0;
    this.state.posZ = 0;
    this.originLat = null;
    this.originLng = null;
    this.lastGpsX = 0;
    this.lastGpsZ = 0;
    this.onUpdate?.(this.state);
  }

  private handleOrientation = (e: DeviceOrientationEvent): void => {
    if (e.alpha === null || e.beta === null) return;
    const alphaRad = (e.alpha * Math.PI) / 180;
    const betaRad = ((e.beta - 45) * Math.PI) / 180;
    this.state.yaw = alphaRad;
    this.state.pitch = Math.max(-Math.PI / 3, Math.min(Math.PI / 3, betaRad * 0.5));
    this.onUpdate?.(this.state);
  };

  private startGPS(): void {
    if (!('geolocation' in navigator) || this.watchId !== null) return;
    this.watchId = navigator.geolocation.watchPosition(
      (pos) => {
        const { latitude, longitude, accuracy, speed } = pos.coords;
        if (this.originLat === null || this.originLng === null) {
          this.originLat = latitude;
          this.originLng = longitude;
        } else {
          const latRad = (this.originLat * Math.PI) / 180;
          const gpsX =
            ((longitude - this.originLng) * Math.PI) /
            180 *
            EARTH_RADIUS_M *
            Math.cos(latRad);
          const gpsZ =
            -(((latitude - this.originLat) * Math.PI) / 180) * EARTH_RADIUS_M;
          const dx = gpsX - this.lastGpsX;
          const dz = gpsZ - this.lastGpsZ;
          // Ignore tiny jitter (<0.3m) and huge initial jumps (>50m)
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
        this.state.speedMps = speed ?? 0;
        this.onUpdate?.(this.state);
      },
      () => {
        // GPS denied or unavailable; gracefully continue with orientation/drag/WASD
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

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
  steps: number;
  stepDistanceM: number;
  isIndoorOrLowGps: boolean;
}

const EARTH_RADIUS_M = 6371000;
const STEP_LENGTH_M = 0.72;
const STEP_PEAK_THRESHOLD = 11.8;
const STEP_DEBOUNCE_MS = 350;

/**
 * Coordinates Walking (GPS + Pedometer DeviceMotion + DeviceOrientation + WASD)
 * vs. Moving Train / Seated mode (virtual scenic wave drift + drag look-around).
 */
export class MotionController {
  private mode: TravelMode = 'walking';
  private watchId: number | null = null;
  private originLat: number | null = null;
  private originLng: number | null = null;
  private lastGpsX = 0;
  private lastGpsZ = 0;
  private lastStepAt = 0;
  private indoorHint = false;
  private gpsHealthy = false;

  private state: MotionState = {
    yaw: 0,
    pitch: 0,
    posX: 0,
    posZ: 0,
    gpsLat: null,
    gpsLng: null,
    gpsAccuracy: null,
    speedMps: 0,
    steps: 0,
    stepDistanceM: 0,
    isIndoorOrLowGps: true,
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

  setIndoorHint(isIndoor: boolean): void {
    this.indoorHint = isIndoor;
    this.state.isIndoorOrLowGps = this.indoorHint || !this.gpsHealthy;
  }

  start(onUpdate?: (state: MotionState) => void): void {
    this.onUpdate = onUpdate;
    window.addEventListener('deviceorientation', this.handleOrientation);
    window.addEventListener('devicemotion', this.handleDeviceMotion);
    if (this.mode === 'walking') {
      this.startGPS();
    }
  }

  stop(): void {
    window.removeEventListener('deviceorientation', this.handleOrientation);
    window.removeEventListener('devicemotion', this.handleDeviceMotion);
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

  /** Manual pedometer step fallback (advances 1 stride and increments step count). */
  triggerManualStep(): void {
    this.recordStep();
  }

  /** Gentle Toy Train / Seated wave drift along the camera heading. */
  updateTrainWave(dt: number, elapsed: number): void {
    if (this.mode !== 'train') return;
    const waveSpeed = 0.65 + Math.sin(elapsed * 0.8) * 0.25;
    const lateralSway = Math.cos(elapsed * 0.6) * 0.12;
    this.moveRelative(waveSpeed * dt, lateralSway * dt);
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

  private recordStep(): void {
    this.state.steps += 1;
    this.state.stepDistanceM += STEP_LENGTH_M;
    // In indoor/low-GPS mode (or walking without strong GPS), pedometer drives position
    if (this.mode === 'walking' && this.state.isIndoorOrLowGps) {
      this.moveRelative(STEP_LENGTH_M, 0);
    } else {
      this.onUpdate?.(this.state);
    }
  }

  private handleDeviceMotion = (e: DeviceMotionEvent): void => {
    if (this.mode !== 'walking') return;
    const acc = e.accelerationIncludingGravity ?? e.acceleration;
    if (!acc || acc.x === null || acc.y === null || acc.z === null) return;

    const mag = Math.hypot(acc.x, acc.y, acc.z);
    const now = Date.now();
    if (mag > STEP_PEAK_THRESHOLD && now - this.lastStepAt > STEP_DEBOUNCE_MS) {
      this.lastStepAt = now;
      this.recordStep();
    }
  };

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
        const { latitude, longitude, accuracy, speed } = pos.coords;
        this.gpsHealthy = typeof accuracy === 'number' && accuracy <= 25;
        this.state.isIndoorOrLowGps = this.indoorHint || !this.gpsHealthy;

        if (this.originLat === null || this.originLng === null) {
          this.originLat = latitude;
          this.originLng = longitude;
        } else if (this.gpsHealthy) {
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
        this.state.speedMps = speed ?? 0;
        this.onUpdate?.(this.state);
      },
      () => {
        this.gpsHealthy = false;
        this.state.isIndoorOrLowGps = true;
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

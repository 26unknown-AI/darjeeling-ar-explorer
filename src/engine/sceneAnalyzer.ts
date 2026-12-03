import { SceneAnalysis } from '../types/game';
import type { ObjectDetector } from '@mediapipe/tasks-vision';

const MEDIAPIPE_WASM_URL =
  'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.2.3/wasm';
const EFFICIENTDET_LITE0_URL =
  'https://storage.googleapis.com/mediapipe-models/object_detector/efficientdet_lite0/float16/1/efficientdet_lite0.tflite';

/**
 * Analyzes a video frame (or fallback) for camera obstruction, sky/ground ratios,
 * indoor lighting, repeated horizontal edge bands (stairs), and vertical frame
 * contrast boundaries (doors/thresholds) for organic AR placement.
 */
export class SceneAnalyzer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D | null;
  private deeplabReady = false;
  private objectDetector: ObjectDetector | null = null;
  private detectorInitializing = false;
  private detectorUnavailable = false;
  private disposed = false;
  private lastDetectionAt = 0;
  private stableVisionSignature: string | null = null;
  private candidateVisionSignature: string | null = null;
  private candidateVisionHits = 0;

  constructor() {
    this.canvas = document.createElement('canvas');
    this.canvas.width = 64;
    this.canvas.height = 48;
    this.ctx = this.canvas.getContext('2d', { willReadFrequently: true });
  }

  /**
   * Optionally warm up TensorFlow.js DeepLab in the background without blocking AR startup.
   */
  async initSemanticModel(): Promise<void> {
    if (this.deeplabReady) return;
    try {
      const tf = await import('@tensorflow/tfjs');
      await tf.ready();
      this.deeplabReady = true;
    } catch {
      // Fast canvas heuristic remains active
      this.deeplabReady = false;
    }
  }

  async initObjectDetector(): Promise<void> {
    if (
      this.objectDetector ||
      this.detectorInitializing ||
      this.detectorUnavailable ||
      this.disposed
    ) {
      return;
    }

    this.detectorInitializing = true;
    try {
      const { FilesetResolver, ObjectDetector } = await import(
        '@mediapipe/tasks-vision'
      );
      const vision = await FilesetResolver.forVisionTasks(MEDIAPIPE_WASM_URL);
      const options = {
        baseOptions: {
          modelAssetPath: EFFICIENTDET_LITE0_URL,
          delegate: 'GPU' as const,
        },
        runningMode: 'VIDEO' as const,
        maxResults: 8,
        scoreThreshold: 0.45,
      };

      let detector: ObjectDetector;
      try {
        detector = await ObjectDetector.createFromOptions(vision, options);
      } catch {
        detector = await ObjectDetector.createFromOptions(vision, {
          ...options,
          baseOptions: {
            ...options.baseOptions,
            delegate: 'CPU',
          },
        });
      }
      if (this.disposed) {
        detector.close();
      } else {
        this.objectDetector = detector;
      }
    } catch (error) {
      if (!this.disposed) {
        this.detectorUnavailable = true;
        console.warn(
          'MediaPipe object detection is unavailable; using camera scene heuristics.',
          error
        );
      }
    } finally {
      this.detectorInitializing = false;
    }
  }

  dispose(): void {
    this.disposed = true;
    this.objectDetector?.close();
    this.objectDetector = null;
  }

  analyzeVideoFrame(video: HTMLVideoElement | null): SceneAnalysis {
    const now = Date.now();
    if (!video || video.readyState < 2 || !this.ctx) {
      return {
        isObstructed: false,
        obstructionReason: null,
        meanLuminance: 120,
        variance: 45,
        skyRatio: 0.35,
        groundRatio: 0.35,
        hasStairs: false,
        hasDoorway: false,
        placementZone: 'road',
        hasFloorPlane: true,
        doorSide: null,
        isIndoor: false,
        timestamp: now,
        visionSignature: this.stableVisionSignature,
      };
    }

    const w = this.canvas.width;
    const h = this.canvas.height;
    this.ctx.drawImage(video, 0, 0, w, h);
    const { data } = this.ctx.getImageData(0, 0, w, h);

    let sum = 0;
    let sumSq = 0;
    let skyBrightPixels = 0;
    let groundPixels = 0;
    const totalPixels = w * h;
    const lumGrid = new Float32Array(totalPixels);
    const topThirdEnd = Math.floor(h / 3) * w;
    const bottomThirdStart = Math.floor((2 * h) / 3) * w;

    for (let p = 0; p < totalPixels; p++) {
      const idx = p * 4;
      const lum =
        0.299 * data[idx] + 0.587 * data[idx + 1] + 0.114 * data[idx + 2];
      lumGrid[p] = lum;
      sum += lum;
      sumSq += lum * lum;

      if (p < topThirdEnd && lum > 115) {
        skyBrightPixels++;
      } else if (p >= bottomThirdStart && lum < 140) {
        groundPixels++;
      }
    }

    const meanLuminance = sum / totalPixels;
    const variance = Math.max(
      0,
      sumSq / totalPixels - meanLuminance * meanLuminance
    );

    // Detect repeated horizontal edge bands (stairs) in mid/lower frame
    let stairBands = 0;
    let lastBandRow = -10;
    for (let y = 16; y < h - 2; y++) {
      let rowDiff = 0;
      for (let x = 12; x < w - 12; x++) {
        rowDiff += Math.abs(lumGrid[y * w + x] - lumGrid[(y - 1) * w + x]);
      }
      const avgRowEdge = rowDiff / (w - 24);
      if (avgRowEdge > 16 && y - lastBandRow >= 3) {
        stairBands++;
        lastBandRow = y;
      }
    }
    const hasStairs = stairBands >= 3;

    // Detect vertical frame edges / contrast boundaries (doors/thresholds)
    let leftPeak = 0;
    let rightPeak = 0;
    for (let x = 6; x < w - 6; x++) {
      let colDiff = 0;
      for (let y = 6; y < h - 6; y++) {
        colDiff += Math.abs(lumGrid[y * w + x] - lumGrid[y * w + (x - 1)]);
      }
      const avgColEdge = colDiff / (h - 12);
      if (x < 24 && avgColEdge > leftPeak) leftPeak = avgColEdge;
      if (x >= 40 && avgColEdge > rightPeak) rightPeak = avgColEdge;
    }

    const hasDoorway = leftPeak > 20 || rightPeak > 20;
    const doorSide: 'left' | 'right' | null = hasDoorway
      ? leftPeak >= rightPeak
        ? 'left'
        : 'right'
      : null;

    const skyRatio = skyBrightPixels / Math.max(1, topThirdEnd);
    const groundRatio = groundPixels / Math.max(1, totalPixels - bottomThirdStart);
    const hasFloorPlane = groundRatio > 0.05;
    const isIndoor = skyRatio < 0.18 && meanLuminance < 145;
    const placementZone = hasStairs ? 'stair' : isIndoor ? 'table' : 'road';
    const visionSignature = this.detectSceneObjects(video, now);

    let isObstructed = false;
    let obstructionReason: string | null = null;

    if (meanLuminance < 16) {
      isObstructed = true;
      obstructionReason =
        'Camera lens appears covered or too dark. Move to a lit area.';
    } else if (variance < 18) {
      isObstructed = true;
      obstructionReason =
        'Flat or obstructed view detected. Point camera at your surroundings.';
    }

    return {
      isObstructed,
      obstructionReason,
      meanLuminance,
      variance,
      skyRatio,
      groundRatio,
      hasStairs,
      hasDoorway,
      placementZone,
      hasFloorPlane,
      doorSide,
      isIndoor,
      timestamp: now,
      visionSignature,
    };
  }

  private detectSceneObjects(
    video: HTMLVideoElement,
    now: number
  ): string | null {
    if (
      !this.objectDetector ||
      now - this.lastDetectionAt < 1500 ||
      video.videoWidth === 0 ||
      video.videoHeight === 0
    ) {
      return this.stableVisionSignature;
    }
    this.lastDetectionAt = now;

    try {
      const result = this.objectDetector.detectForVideo(video, performance.now());
      const counts = new Map<string, number>();
      result.detections.forEach((detection) => {
        const category = detection.categories.find(
          (candidate) =>
            candidate.categoryName && candidate.score >= 0.45
        );
        if (!category) return;
        const name = category.categoryName.toLowerCase();
        counts.set(name, (counts.get(name) ?? 0) + 1);
      });
      const signature = Array.from(counts.entries())
        .sort(([left], [right]) => left.localeCompare(right))
        .map(([name, count]) => `${name}:${count}`)
        .join('|');

      if (signature === this.stableVisionSignature) {
        this.candidateVisionSignature = null;
        this.candidateVisionHits = 0;
      } else if (signature === this.candidateVisionSignature) {
        this.candidateVisionHits++;
        if (this.candidateVisionHits >= 2) {
          this.stableVisionSignature = signature;
          this.candidateVisionSignature = null;
          this.candidateVisionHits = 0;
        }
      } else {
        this.candidateVisionSignature = signature;
        this.candidateVisionHits = 1;
      }
    } catch (error) {
      this.objectDetector.close();
      this.objectDetector = null;
      this.detectorUnavailable = true;
      console.warn(
        'MediaPipe object detection failed; using camera scene heuristics.',
        error
      );
    }

    return this.stableVisionSignature;
  }
}

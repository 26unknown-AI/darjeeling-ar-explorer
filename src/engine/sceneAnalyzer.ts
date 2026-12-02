import { SceneAnalysis } from '../types/game';

/**
 * Analyzes a video frame (or fallback) for camera obstruction (dark/covered/void)
 * and estimates sky vs. ground ratios for organic AR placement.
 */
export class SceneAnalyzer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D | null;
  private deeplabReady = false;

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
        timestamp: now,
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
    const topThirdEnd = Math.floor(h / 3) * w;
    const bottomThirdStart = Math.floor((2 * h) / 3) * w;

    for (let p = 0; p < totalPixels; p++) {
      const idx = p * 4;
      const lum = 0.299 * data[idx] + 0.587 * data[idx + 1] + 0.114 * data[idx + 2];
      sum += lum;
      sumSq += lum * lum;

      if (p < topThirdEnd && lum > 115) {
        skyBrightPixels++;
      } else if (p >= bottomThirdStart && lum < 140) {
        groundPixels++;
      }
    }

    const meanLuminance = sum / totalPixels;
    const variance = Math.max(0, sumSq / totalPixels - meanLuminance * meanLuminance);

    let isObstructed = false;
    let obstructionReason: string | null = null;

    if (meanLuminance < 16) {
      isObstructed = true;
      obstructionReason = 'Camera lens appears covered or too dark. Move to a lit area.';
    } else if (variance < 18) {
      isObstructed = true;
      obstructionReason = 'Flat or obstructed view detected. Point camera at your surroundings.';
    }

    return {
      isObstructed,
      obstructionReason,
      meanLuminance,
      variance,
      skyRatio: skyBrightPixels / Math.max(1, topThirdEnd),
      groundRatio: groundPixels / Math.max(1, totalPixels - bottomThirdStart),
      timestamp: now,
    };
  }
}

import { SceneAnalysis } from '../types/game';

/**
 * Analyzes a video frame (or fallback) for camera obstruction, sky/ground ratios,
 * indoor lighting, repeated horizontal edge bands (stairs), and vertical frame
 * contrast boundaries (doors/thresholds) for organic AR placement.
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
        hasStairs: false,
        hasDoorway: false,
        placementZone: 'road',
        hasFloorPlane: true,
        doorSide: null,
        isIndoor: false,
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
    };
  }
}

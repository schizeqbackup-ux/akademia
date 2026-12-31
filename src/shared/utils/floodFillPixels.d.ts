export interface FloodSource {
  width: number;
  height: number;
  data: Uint8ClampedArray;
}
export interface FloodPatch {
  x: number;
  y: number;
  width: number;
  height: number;
  data: Uint8ClampedArray;
  pixelCount: number;
  edgePixelCount: number;
}
export function floodFillPixels(
  source: FloodSource,
  x: number,
  y: number,
  color: ArrayLike<number>,
  options?: { ignoreBlack?: boolean; tolerance?: number; edgeTolerance?: number; gapClose?: number }
): FloodPatch | null;

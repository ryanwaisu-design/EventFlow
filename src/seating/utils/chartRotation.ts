/** 平面圖順時針旋轉角度（度） */
export type ChartRotation = 0 | 90 | 180 | 270;

export const CHART_ROTATIONS: ChartRotation[] = [0, 90, 180, 270];

export function normalizeChartRotation(value: unknown): ChartRotation {
  const n = Number(value);
  if (n === 90 || n === 180 || n === 270) return n;
  return 0;
}

/** 相容舊版 chartRotated90 / chartRotated180 */
export function getChartRotation(plan: {
  chartRotation?: number | null;
  chartRotated90?: boolean;
  chartRotated180?: boolean;
}): ChartRotation {
  if (plan.chartRotation !== undefined && plan.chartRotation !== null) {
    return normalizeChartRotation(plan.chartRotation);
  }
  if (plan.chartRotated90) return 90;
  if (plan.chartRotated180) return 180;
  return 0;
}

export function nextChartRotation(current: ChartRotation): ChartRotation {
  return normalizeChartRotation((current + 90) % 360);
}

export function chartRotationLabel(rotation: ChartRotation): string {
  return rotation === 0 ? '轉 90°' : `${rotation}°`;
}

/** 90°／270°：座位列改直向 */
export function isChartSideways(rotation: ChartRotation): boolean {
  return rotation === 90 || rotation === 270;
}

export type StagePlacement = 'top' | 'right' | 'bottom' | 'left';

export function stagePlacement(rotation: ChartRotation): StagePlacement {
  switch (rotation) {
    case 90:
      return 'right';
    case 180:
      return 'bottom';
    case 270:
      return 'left';
    default:
      return 'top';
  }
}

/** 台下排序是否反轉（後排先出現） */
export function shouldReverseFloorRows(rotation: ChartRotation): boolean {
  return rotation === 90 || rotation === 180;
}

/** 座位左右是否反轉（180°／270°） */
export function shouldMirrorSeats(rotation: ChartRotation): boolean {
  return rotation === 180 || rotation === 270;
}

/** 舞台區是否先於觀眾區渲染 */
export function stageRendersFirst(rotation: ChartRotation): boolean {
  return rotation === 0 || rotation === 270;
}

export function reverseSegmentsHorizontally<T>(segments: T[][]): T[][] {
  return [...segments].reverse().map((seg) => [...seg].reverse());
}

export function rotateGrid90CW(grid: string[][]): string[][] {
  const h = grid.length;
  const w = grid[0]?.length ?? 0;
  if (h === 0 || w === 0) return grid;
  const out: string[][] = Array.from({ length: w }, () => Array(h).fill(''));
  for (let r = 0; r < h; r++) {
    for (let c = 0; c < w; c++) {
      out[c][h - 1 - r] = grid[r]?.[c] ?? '';
    }
  }
  return out;
}

export function rotateGridBy(grid: string[][], rotation: ChartRotation): string[][] {
  let out = grid;
  const steps = rotation / 90;
  for (let i = 0; i < steps; i++) out = rotateGrid90CW(out);
  return out;
}

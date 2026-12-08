/**
 * @file Clipboard helpers: plain text, and a chart SVG rendered to a PNG image.
 */

import { CHART_THEME } from '../data/chart.constants';

/** Copies plain text. */
export const copyText = (text: string): Promise<void> => navigator.clipboard.writeText(text);

/** Loads an SVG element as an <img> so it can be drawn on a canvas. */
const loadSvgImage = (svg: SVGSVGElement): Promise<HTMLImageElement> => {
  const markup = new XMLSerializer().serializeToString(svg);
  const url = URL.createObjectURL(new Blob([markup], { type: 'image/svg+xml;charset=utf-8' }));
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => {
      URL.revokeObjectURL(url);
      resolve(image);
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Could not render chart image'));
    };
    image.src = url;
  });
};

/** Renders an SVG to a PNG blob at 2x scale on a white background. */
export const svgToPngBlob = async (svg: SVGSVGElement): Promise<Blob> => {
  const { width, height } = svg.getBoundingClientRect();
  const image = await loadSvgImage(svg);
  const canvas = document.createElement('canvas');
  canvas.width = Math.ceil(width * CHART_THEME.imageScale);
  canvas.height = Math.ceil(height * CHART_THEME.imageScale);
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Canvas is not supported');
  context.scale(CHART_THEME.imageScale, CHART_THEME.imageScale);
  context.fillStyle = CHART_THEME.imageBackground;
  context.fillRect(0, 0, width, height);
  context.drawImage(image, 0, 0, width, height);
  return new Promise((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('Could not encode chart'))), 'image/png'),
  );
};

/** Copies the first chart inside the container as a PNG (falls back to SVG markup as text). */
export const copyChartImage = async (container: HTMLElement | null): Promise<void> => {
  const svg = container?.querySelector<SVGSVGElement>('svg.recharts-surface');
  if (!svg) throw new Error('No chart to copy');
  if (typeof ClipboardItem === 'undefined') return copyText(new XMLSerializer().serializeToString(svg));
  await navigator.clipboard.write([new ClipboardItem({ 'image/png': svgToPngBlob(svg) })]);
};

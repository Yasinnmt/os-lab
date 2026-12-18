import { buildExportFilename } from './csv';

/**
 * Serializes an SVG element into a standalone SVG string with explicit dimensions and dark background.
 */
export function serializeGanttSvg(svgElement: SVGSVGElement): {
  svgString: string;
  width: number;
  height: number;
} {
  const clone = svgElement.cloneNode(true) as SVGSVGElement;
  const widthAttr = Number(svgElement.getAttribute('width')) || 800;
  const heightAttr = Number(svgElement.getAttribute('height')) || 140;

  clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  clone.setAttribute('width', String(widthAttr));
  clone.setAttribute('height', String(heightAttr));

  // Inject solid dark background rect as first child so PNG export is crisp and readable
  const bg = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
  bg.setAttribute('x', '0');
  bg.setAttribute('y', '0');
  bg.setAttribute('width', String(widthAttr));
  bg.setAttribute('height', String(heightAttr));
  bg.setAttribute('fill', '#0B0F14');
  clone.insertBefore(bg, clone.firstChild);

  const serializer = new XMLSerializer();
  const svgString = serializer.serializeToString(clone);

  return { svgString, width: widthAttr, height: heightAttr };
}

/**
 * Renders the Gantt Chart SVG onto an offscreen HTMLCanvasElement and triggers a PNG download (T-30).
 */
export async function exportGanttChartPng(
  svgElement: SVGSVGElement,
  algorithm: string
): Promise<string> {
  const { svgString, width, height } = serializeGanttSvg(svgElement);
  const scale = 2; // Retina-sharp output

  const svgBlob = new Blob([svgString], {
    type: 'image/svg+xml;charset=utf-8',
  });
  const svgUrl = URL.createObjectURL(svgBlob);

  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error('Failed to render Gantt SVG to image.'));
      image.src = svgUrl;
    });

    const canvas = document.createElement('canvas');
    canvas.width = width * scale;
    canvas.height = height * scale;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Canvas 2D context is not available.');
    }

    ctx.scale(scale, scale);
    ctx.fillStyle = '#0B0F14';
    ctx.fillRect(0, 0, width, height);
    ctx.drawImage(img, 0, 0, width, height);

    const pngUrl = canvas.toDataURL('image/png');
    const filename = buildExportFilename(algorithm, 'png');
    const link = document.createElement('a');
    link.href = pngUrl;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    return filename;
  } finally {
    URL.revokeObjectURL(svgUrl);
  }
}

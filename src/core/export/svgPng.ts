function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

export function buildModuleExportFilename(
  moduleSlug: string,
  extension: 'csv' | 'png',
  date = new Date()
): string {
  const safeSlug = moduleSlug.toLowerCase().replace(/[^a-z0-9-_]+/g, '-');
  const stamp = `${date.getFullYear()}${pad2(date.getMonth() + 1)}${pad2(date.getDate())}-${pad2(
    date.getHours()
  )}${pad2(date.getMinutes())}${pad2(date.getSeconds())}`;
  return `os-lab-${safeSlug}-${stamp}.${extension}`;
}

export function triggerCsvDownload(csvContent: string, filename: string): string {
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  try {
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    return filename;
  } finally {
    URL.revokeObjectURL(url);
  }
}

export function serializeSvgElement(
  svgElement: SVGSVGElement,
  fallbackWidth = 840,
  fallbackHeight = 200
): { svgString: string; width: number; height: number } {
  const clone = svgElement.cloneNode(true) as SVGSVGElement;
  const viewBox = svgElement.getAttribute('viewBox')?.split(/\s+/).map(Number);
  const width =
    Number(svgElement.getAttribute('width')) ||
    (viewBox && viewBox.length === 4 && Number.isFinite(viewBox[2]) ? viewBox[2]! : fallbackWidth);
  const height =
    Number(svgElement.getAttribute('height')) ||
    (viewBox && viewBox.length === 4 && Number.isFinite(viewBox[3]) ? viewBox[3]! : fallbackHeight);

  clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  clone.setAttribute('width', String(width));
  clone.setAttribute('height', String(height));

  const bg = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
  bg.setAttribute('x', '0');
  bg.setAttribute('y', '0');
  bg.setAttribute('width', String(width));
  bg.setAttribute('height', String(height));
  bg.setAttribute('fill', '#09090B');
  clone.insertBefore(bg, clone.firstChild);

  const serializer = new XMLSerializer();
  return { svgString: serializer.serializeToString(clone), width, height };
}

export async function exportSvgElementToPng(
  svgElement: SVGSVGElement,
  moduleSlug: string
): Promise<string> {
  const { svgString, width, height } = serializeSvgElement(svgElement);
  const scale = 2;

  const svgBlob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
  const svgUrl = URL.createObjectURL(svgBlob);

  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error('Failed to render SVG to PNG.'));
      image.src = svgUrl;
    });

    const canvas = document.createElement('canvas');
    canvas.width = width * scale;
    canvas.height = height * scale;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas 2D context is not available.');

    ctx.scale(scale, scale);
    ctx.fillStyle = '#09090B';
    ctx.fillRect(0, 0, width, height);
    ctx.drawImage(img, 0, 0, width, height);

    const pngUrl = canvas.toDataURL('image/png');
    const filename = buildModuleExportFilename(moduleSlug, 'png');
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

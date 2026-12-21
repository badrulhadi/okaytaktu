// Draws the shareable result image on a canvas, in the browser. Nothing is
// uploaded: the image only leaves the device if the user shares or saves it.

export interface ShareRow {
  /** Large figure, e.g. "Top 40%" or "Above target". */
  big: string;
  /** Line under it, e.g. "of Malaysian employees". */
  label: string;
  /** Pill style for the EPF row: orange when below target, navy when above. */
  pill?: 'above' | 'below';
}

export interface ShareCard {
  tagline: string;
  verdict: string;
  rows: ShareRow[];
  footer: string;
  url: string;
}

export const IMAGE_WIDTH = 1080;
export const IMAGE_HEIGHT = 1350;

const FONT = '"Plus Jakarta Sans Variable", system-ui, sans-serif';
const C = {
  navy: '#1b1f3b',
  navySoft: '#c9cce6',
  navyLine: '#4b4f73',
  cream: '#fff8ec',
  yellow: '#ffc93c',
  orange: '#e4572e',
  ink2: '#3b3f5c',
};

/** Waits for the page font in the weights the image uses, so the canvas doesn't fall back. */
export async function loadImageFonts(): Promise<void> {
  try {
    await Promise.all([
      document.fonts.load(`800 100px ${FONT}`),
      document.fonts.load(`600 36px ${FONT}`),
    ]);
  } catch {
    // Font loading API missing: the canvas uses the system font instead.
  }
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
}

/** Shrinks the font until the text fits the width. */
function fitFont(ctx: CanvasRenderingContext2D, text: string, weight: number, size: number, maxWidth: number) {
  let s = size;
  do {
    ctx.font = `${weight} ${s}px ${FONT}`;
    if (ctx.measureText(text).width <= maxWidth) break;
    s -= 2;
  } while (s > 16);
}

export function drawShareCard(canvas: HTMLCanvasElement, card: ShareCard): void {
  canvas.width = IMAGE_WIDTH;
  canvas.height = IMAGE_HEIGHT;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const pad = 80;
  const inner = IMAGE_WIDTH - pad * 2;
  ctx.textBaseline = 'alphabetic';

  // Background
  ctx.fillStyle = C.navy;
  ctx.fillRect(0, 0, IMAGE_WIDTH, IMAGE_HEIGHT);

  // Logo and tagline
  ctx.font = `800 60px ${FONT}`;
  ctx.fillStyle = C.cream;
  ctx.fillText('OKAYTAK', pad, 140);
  const logoW = ctx.measureText('OKAYTAK').width;
  ctx.fillStyle = C.yellow;
  ctx.fillText('?', pad + logoW + 2, 140);
  ctx.font = `600 32px ${FONT}`;
  ctx.fillStyle = C.navySoft;
  ctx.fillText(card.tagline, pad, 192);

  // Verdict band
  let y = 240;
  ctx.fillStyle = C.yellow;
  roundRect(ctx, pad, y, inner, 180, 36);
  ctx.fillStyle = C.navy;
  fitFont(ctx, card.verdict, 800, 112, inner - 96);
  ctx.fillText(card.verdict, pad + 48, y + 128);
  y += 180 + 28;

  // Result rows
  // Rows share the space between the verdict and the footer.
  const rowH = card.rows.length > 2 ? 212 : 240;
  const bigBase = Math.round(rowH * 0.52);
  for (const row of card.rows) {
    ctx.fillStyle = C.cream;
    roundRect(ctx, pad, y, inner, rowH, 32);
    if (row.pill) {
      // EPF: a coloured pill with the status, then the label.
      fitFont(ctx, row.big, 800, 54, inner - 140);
      const w = ctx.measureText(row.big).width + 68;
      ctx.fillStyle = row.pill === 'above' ? C.navy : C.orange;
      roundRect(ctx, pad + 40, y + 30, w, 84, 42);
      ctx.fillStyle = row.pill === 'above' ? C.yellow : '#fff';
      ctx.fillText(row.big, pad + 74, y + 91);
    } else {
      ctx.fillStyle = C.navy;
      fitFont(ctx, row.big, 800, 92, inner - 80);
      ctx.fillText(row.big, pad + 44, y + bigBase);
    }
    ctx.fillStyle = C.ink2;
    fitFont(ctx, row.label, 600, 34, inner - 88);
    ctx.fillText(row.label, pad + 44, y + rowH - 42);
    y += rowH + 24;
  }

  // Footer: source note and the site address
  ctx.fillStyle = C.navySoft;
  fitFont(ctx, card.footer, 600, 30, inner);
  ctx.fillText(card.footer, pad, IMAGE_HEIGHT - 128);
  ctx.fillStyle = C.yellow;
  fitFont(ctx, card.url, 800, 40, inner);
  ctx.fillText(card.url, pad, IMAGE_HEIGHT - 76);
}

/** The canvas as a PNG file, ready for the share sheet or a download. */
export function canvasToFile(canvas: HTMLCanvasElement, name: string): Promise<File | null> {
  return new Promise((resolve) =>
    canvas.toBlob((blob) => resolve(blob ? new File([blob], name, { type: 'image/png' }) : null), 'image/png'),
  );
}

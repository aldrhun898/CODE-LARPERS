/** AC-05: draw the result card on a canvas and download it as a PNG. */
import { CARD_HEIGHT, CARD_WIDTH, type ResultCardModel } from "../logic/resultCard";

/** Minimal subset of CanvasRenderingContext2D we use (keeps it mockable). */
export type CardContext = Pick<
  CanvasRenderingContext2D,
  | "fillRect"
  | "fillText"
  | "drawImage"
  | "save"
  | "restore"
  | "beginPath"
  | "arc"
  | "clip"
  | "createLinearGradient"
  | "measureText"
> &
  Pick<CanvasRenderingContext2D, "fillStyle" | "font" | "textAlign" | "textBaseline" | "strokeStyle" | "lineWidth" | "stroke">;

function wrapText(ctx: CardContext, text: string, maxWidth: number): string[] {
  const words = text.split(" ");
  const lines: string[] = [];
  let line = "";
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = w;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

export function drawResultCard(ctx: CardContext, model: ResultCardModel, photo: CanvasImageSource, photoW: number, photoH: number): void {
  const W = CARD_WIDTH;
  const bg = ctx.createLinearGradient(0, 0, W, CARD_HEIGHT);
  bg.addColorStop(0, "#1b0b3a");
  bg.addColorStop(1, "#0b2a4a");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, CARD_HEIGHT);

  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = "#ffd447";
  ctx.font = "bold 64px system-ui, sans-serif";
  ctx.fillText(model.brand.toUpperCase(), W / 2, 110);
  ctx.fillStyle = "#cdbdff";
  ctx.font = "34px system-ui, sans-serif";
  ctx.fillText(model.headline, W / 2, 165);

  // Circular photo, cover-fit.
  const r = 260;
  const cx = W / 2;
  const cy = 210 + r + 20;
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.clip();
  const side = Math.min(photoW, photoH);
  const sx = (photoW - side) / 2;
  const sy = (photoH - side) / 2;
  (ctx as unknown as CanvasDrawImage).drawImage(photo, sx, sy, side, side, cx - r, cy - r, r * 2, r * 2);
  ctx.restore();
  ctx.strokeStyle = "#ffd447";
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.stroke();

  // Scores.
  const scoreY = cy + r + 120;
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 76px system-ui, sans-serif";
  ctx.fillText(model.jeoText, W * 0.28, scoreY);
  ctx.fillText(model.gehleeText, W * 0.72, scoreY);

  // Classification.
  ctx.fillStyle = "#ffd447";
  ctx.font = "bold 80px system-ui, sans-serif";
  ctx.fillText(model.classification, W / 2, scoreY + 140);

  if (model.easterEgg) {
    ctx.fillStyle = "#ff6ad5";
    ctx.font = "bold 46px system-ui, sans-serif";
    ctx.fillText(model.easterEggText, W / 2, scoreY + 215);
  }

  ctx.fillStyle = "#9fb4cc";
  ctx.font = "26px system-ui, sans-serif";
  const lines = wrapText(ctx, model.disclaimer, W - 160);
  lines.forEach((l, i) => ctx.fillText(l, W / 2, CARD_HEIGHT - 80 + i * 34));
}

/** Render the card to a new canvas. Browser only. */
export function renderResultCard(model: ResultCardModel, photo: HTMLCanvasElement | HTMLImageElement): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = CARD_WIDTH;
  canvas.height = CARD_HEIGHT;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas 2D is not available");
  const w = photo instanceof HTMLImageElement ? photo.naturalWidth : photo.width;
  const h = photo instanceof HTMLImageElement ? photo.naturalHeight : photo.height;
  drawResultCard(ctx, model, photo, w, h);
  return canvas;
}

/** Turn a canvas into a PNG file download. */
export function downloadCanvas(canvas: Pick<HTMLCanvasElement, "toBlob">, fileName: string): Promise<void> {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (!blob) {
        reject(new Error("Could not create the image"));
        return;
      }
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 0);
      resolve();
    }, "image/png");
  });
}

export async function downloadResultCard(model: ResultCardModel, photo: HTMLCanvasElement | HTMLImageElement): Promise<void> {
  await downloadCanvas(renderResultCard(model, photo), model.fileName);
}

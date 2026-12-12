import { describe, expect, it, vi } from "vitest";
import { buildCardModel, CARD_HEIGHT, CARD_WIDTH } from "../src/logic/resultCard";
import { downloadCanvas, drawResultCard, type CardContext } from "../src/services/cardRenderer";

function fakeCtx() {
  const texts: string[] = [];
  const drawImage = vi.fn();
  const ctx = {
    fillStyle: "",
    font: "",
    textAlign: "center",
    textBaseline: "alphabetic",
    strokeStyle: "",
    lineWidth: 0,
    fillRect: vi.fn(),
    fillText: vi.fn((t: string) => texts.push(t)),
    drawImage,
    save: vi.fn(),
    restore: vi.fn(),
    beginPath: vi.fn(),
    arc: vi.fn(),
    clip: vi.fn(),
    stroke: vi.fn(),
    createLinearGradient: vi.fn(() => ({ addColorStop: vi.fn() })),
    measureText: (t: string) => ({ width: t.length * 10 }),
  };
  return { ctx: ctx as unknown as CardContext, texts, drawImage };
}

describe("AC-05 result card generation", () => {
  it("builds the card data from the scores", () => {
    const m = buildCardModel(82, 40);
    expect(m.jeoText).toBe("Jeo: 82%");
    expect(m.gehleeText).toBe("Gehlee: 40%");
    expect(m.classification).toBe("JeoLee Doppelganger");
    expect(m.easterEgg).toBe(true);
    expect(m.fileName).toBe("jeolee-result-jeolee-doppelganger.png");
    expect(buildCardModel(10, 20).easterEgg).toBe(false);
  });

  it("draws photo, both scores, classification and branding", () => {
    const { ctx, texts, drawImage } = fakeCtx();
    const model = buildCardModel(75, 31);
    const photo = {} as CanvasImageSource;
    drawResultCard(ctx, model, photo, 640, 480);
    expect(drawImage).toHaveBeenCalledTimes(1);
    expect(drawImage.mock.calls[0][0]).toBe(photo);
    expect(texts).toContain("Jeo: 75%");
    expect(texts).toContain("Gehlee: 31%");
    expect(texts).toContain("JeoLee Doppelganger");
    expect(texts).toContain("JEOLEE FACE SCANNER");
    expect(texts).toContain("JEOLEE GENES DETECTED!");
  });

  it("omits the easter egg banner below the threshold", () => {
    const { ctx, texts } = fakeCtx();
    drawResultCard(ctx, buildCardModel(10, 5), {} as CanvasImageSource, 100, 100);
    expect(texts).not.toContain("JEOLEE GENES DETECTED!");
    expect(texts).toContain("Random NPC");
  });

  it("uses a fixed card size", () => {
    expect(CARD_WIDTH).toBeGreaterThan(0);
    expect(CARD_HEIGHT).toBeGreaterThan(CARD_WIDTH);
  });

  it("downloads the canvas as a named PNG", async () => {
    const blob = new Blob(["x"], { type: "image/png" });
    const toBlob = vi.fn((cb: BlobCallback) => cb(blob));
    URL.createObjectURL = vi.fn(() => "blob:test");
    URL.revokeObjectURL = vi.fn();
    const click = vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => {});
    let downloaded = "";
    const origCreate = document.createElement.bind(document);
    vi.spyOn(document, "createElement").mockImplementation((tag: string) => {
      const el = origCreate(tag);
      if (tag === "a") Object.defineProperty(el, "download", { set: (v: string) => (downloaded = v), get: () => downloaded });
      return el;
    });
    await downloadCanvas({ toBlob } as unknown as HTMLCanvasElement, "card.png");
    expect(toBlob).toHaveBeenCalledWith(expect.any(Function), "image/png");
    expect(click).toHaveBeenCalledTimes(1);
    expect(downloaded).toBe("card.png");
    vi.restoreAllMocks();
  });

  it("rejects when the canvas cannot produce an image", async () => {
    const toBlob = (cb: BlobCallback) => cb(null);
    await expect(downloadCanvas({ toBlob } as unknown as HTMLCanvasElement, "x.png")).rejects.toThrow();
  });
});

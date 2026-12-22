import { describe, expect, it } from "vitest";
import { getPdfFontFaceCss } from "@/services/pdf-fonts";

describe("PDF font coverage", () => {
  it("embeds the rupee sign for receipt body text and serif totals", async () => {
    const css = await getPdfFontFaceCss();
    const rupeeFaces = css
      .split("@font-face")
      .filter((rule) => rule.includes("unicode-range: U+20B9"));

    expect(rupeeFaces).toHaveLength(2);
    expect(rupeeFaces.join("\n")).toContain("font-family: 'Inter'");
    expect(rupeeFaces.join("\n")).toContain("font-family: 'Cormorant Garamond'");
  });
});

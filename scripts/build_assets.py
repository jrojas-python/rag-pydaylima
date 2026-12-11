"""Genera los recursos estáticos del sitio:
- assets/img/qr-rag-pydaylima.png  (QR hacia GitHub Pages)
- assets/diagrams/slide-NN.png      (capturas de las 16 láminas en su estado final)
- downloads/presentacion-rag-pydaylima.pdf
- downloads/guia-rag-pydaylima.pdf
- downloads/presentacion-rag-pydaylima-offline.zip

Uso:  python scripts/build_assets.py   (requiere: pip install playwright qrcode[pil])
"""
from __future__ import annotations

import asyncio
import shutil
import zipfile
from pathlib import Path

from PIL import Image
from playwright.async_api import async_playwright

ROOT = Path(__file__).resolve().parents[1]
DECK = ROOT / "presentacion" / "index.html"
GUIDE = ROOT / "index.html"
DIAGRAMS = ROOT / "assets" / "diagrams"
DOWNLOADS = ROOT / "downloads"
PAGES_URL = "https://jrojas-python.github.io/rag-pydaylima/"

HIDE_HUD = ".hud-controls,.hud-counter,.progress-track,.deck-toast{display:none!important}"


async def build_qr(browser) -> None:
    dst = ROOT / "assets" / "img" / "qr-rag-pydaylima.png"
    if dst.exists():
        print("QR existente conservado ->", dst.name)
        return
    qr_js = (ROOT / "presentacion" / "js" / "qr.js").read_text(encoding="utf-8")
    page = await browser.new_page(viewport={"width": 600, "height": 600}, device_scale_factor=2)
    await page.set_content(f"""<!DOCTYPE html><html><body style="margin:0;background:#fff;display:grid;place-items:center;width:600px;height:600px;">
      <div id="q" style="width:520px;height:520px;"></div>
      <script>{qr_js}</script>
      <script>document.getElementById('q').innerHTML = window.PyDayQR.renderQrSvg({PAGES_URL!r}, 'QR {PAGES_URL}');</script>
    </body></html>""")
    await page.wait_for_timeout(200)
    await page.screenshot(path=str(ROOT / "assets" / "img" / "qr-rag-pydaylima.png"))
    await page.close()
    print("QR ->", PAGES_URL)


def build_zip() -> None:
    target = DOWNLOADS / "presentacion-rag-pydaylima-offline.zip"
    with zipfile.ZipFile(target, "w", zipfile.ZIP_DEFLATED) as zf:
        for f in (ROOT / "presentacion").rglob("*"):
            if f.is_file():
                zf.write(f, Path("presentacion-rag-pydaylima") / f.relative_to(ROOT / "presentacion"))
    print("ZIP ->", target.name, f"{target.stat().st_size / 1e6:.1f} MB")


async def capture_slides(browser) -> list[Path]:
    page = await browser.new_page(viewport={"width": 1920, "height": 1080})
    await page.goto(DECK.as_uri())
    steps = await page.evaluate("window.SLIDES.map(s => s.steps)")
    shots: list[Path] = []
    for idx, n_steps in enumerate(steps, start=1):
        await page.goto(f"{DECK.as_uri()}#slide-{idx:02d}")
        await page.reload()
        await page.add_style_tag(content=HIDE_HUD)
        await page.wait_for_timeout(900)
        for _ in range(n_steps - 1):
            await page.keyboard.press("ArrowRight")
            await page.wait_for_timeout(1300)
        await page.wait_for_timeout(11000 if idx == 14 else 4500)
        png = DIAGRAMS / f"slide-{idx:02d}.png"
        await page.screenshot(path=str(png))
        shots.append(png)
        print("slide", idx, "ok")
    await page.close()
    return shots


def build_slides_pdf(shots: list[Path]) -> None:
    pages = [Image.open(p).convert("RGB") for p in shots]
    out = DOWNLOADS / "presentacion-rag-pydaylima.pdf"
    pages[0].save(out, "PDF", resolution=150.0, save_all=True, append_images=pages[1:])
    print("PDF presentación ok ->", f"{out.stat().st_size / 1e6:.2f} MB")


async def build_guide_pdf(browser) -> None:
    page = await browser.new_page(viewport={"width": 1280, "height": 900})
    await page.goto(GUIDE.as_uri() + "?theme=dark")
    await page.wait_for_load_state("networkidle")
    await page.wait_for_timeout(1500)
    await page.pdf(path=str(DOWNLOADS / "guia-rag-pydaylima.pdf"), format="A4", print_background=True,
                   display_header_footer=True,
                   header_template="<span></span>",
                   footer_template="<div style='width:100%;font-size:8px;color:#64748B;text-align:center;font-family:sans-serif'>"
                                   "Guía RAG en Producción · PyDay Lima 2026 · Jesus Rojas · <span class='pageNumber'></span>/<span class='totalPages'></span></div>",
                   margin={"top": "12mm", "bottom": "14mm", "left": "10mm", "right": "10mm"})
    await page.close()
    print("PDF guía ok")


async def main(only: str | None = None) -> None:
    DIAGRAMS.mkdir(parents=True, exist_ok=True)
    DOWNLOADS.mkdir(parents=True, exist_ok=True)
    async with async_playwright() as pw:
        browser = await pw.chromium.launch(channel="msedge")
        await build_qr(browser)
        if only != "guide":
            shots = await capture_slides(browser)
            build_slides_pdf(shots)
        await build_guide_pdf(browser)
        await browser.close()
    build_zip()


if __name__ == "__main__":
    import sys
    asyncio.run(main(sys.argv[1] if len(sys.argv) > 1 else None))

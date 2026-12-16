"""Con Vite en el puerto 5173, ejecutar desde proyecto/produccion."""
from pathlib import Path
import base64
from playwright.sync_api import sync_playwright
folder=Path('frames')
folder.mkdir(exist_ok=True)
with sync_playwright() as pw:
    browser=pw.chromium.launch()
    page=browser.new_page(viewport={'width':768,'height':960})
    page.goto('http://127.0.0.1:5173/cine.html')
    page.wait_for_function('typeof window.shoot === "function"')
    for index in range(240):
        url=page.evaluate('n => window.shoot(n)',index)
        (folder/f'{index:03d}.jpg').write_bytes(base64.b64decode(url))
    browser.close()

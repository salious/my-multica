"""Generate desktop and web application icons from the supplied mobile artwork (Pillow)."""
from pathlib import Path
from shutil import copyfile

from PIL import Image

root = Path(__file__).resolve().parents[2]
source = root / "apps/mobile/assets/agent-home.png"
art = Image.open(source).convert("RGBA")
adaptive = Image.open(source.with_name("agent-home-adaptive.png")).convert("RGB")
desktop = root / "apps/desktop/build/agent-home"
web = root / "apps/web/public/icons"
desktop.mkdir(exist_ok=True)
(desktop / "icons").mkdir(exist_ok=True)

def resize(image, size):
    return image.resize((size, size), Image.Resampling.LANCZOS)

for size in (16, 24, 32, 48, 64, 128, 256, 512):
    resize(art, size).save(desktop / "icons" / f"{size}x{size}.png")
resize(art, 256).save(desktop / "icon.ico")
resize(art, 1024).save(desktop / "icon.icns")
for size in (180, 192, 512):
    resize(art, size).save(web / f"agent-home-{size}.png")
resize(adaptive, 512).save(web / "agent-home-maskable-512.png")
copyfile(source, root / "packages/ui/components/common/agent-home.png")
copyfile(source, root / "apps/desktop/resources/agent-home.png")

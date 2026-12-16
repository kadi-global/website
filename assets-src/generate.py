"""Generate the site's imagery and looping videos on Higgsfield.

Images: GPT Image 2.5, 16:9, 2k, high.  Videos: Seedance 2.5 image-to-video,
6 s, 1080p, no audio, start frame == end frame so the clip loops seamlessly.
Every output is saved next to a .json sidecar holding the exact prompt.
"""
import json
import re
import shutil
import subprocess
import sys
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

ROOT = Path(__file__).resolve().parent
OUT = ROOT / "out"
OUT.mkdir(exist_ok=True)

IMAGES = ["hero-hub", "cat-vehicles", "cat-industrial", "cat-construction",
          "cat-food", "istanbul", "company", "process"]

LOOP = (" Smooth continuous camera, no cuts, no text appearing. The last frame"
        " returns exactly to the opening composition so the clip loops seamlessly.")
VIDEOS = {
    "hero-hub": "A slow, steady forward dolly through the sunlit terminal; travellers walk calmly past; warm light shifts softly across the stone floor and the Bosphorus glimmers beyond the glass." + LOOP,
    "cat-vehicles": "A slow lateral camera glide along the rows of new cars, warm light sliding over the paintwork and glass." + LOOP,
    "cat-industrial": "A slow, gentle orbit around the machinery, dust motes drifting in the shafts of golden light." + LOOP,
    "cat-construction": "A slow descending crane move over the stacked steel, stone and materials, haze drifting over the water beyond." + LOOP,
    "cat-food": "A slow push-in across the sacks of hazelnuts and crates of dried fruit, warm light and soft depth of field." + LOOP,
    "istanbul": "A slow aerial drift along the Bosphorus, cargo ships and ferries moving on the water, the light warm and steady." + LOOP,
}


HF = shutil.which("higgsfield") or "higgsfield"


def run(cmd, stdin=None):
    if cmd[0] == "higgsfield":
        cmd = [HF, *cmd[1:]]
    p = subprocess.run(cmd, input=stdin, capture_output=True, text=True, encoding="utf-8")
    if p.returncode != 0:
        raise RuntimeError(f"{' '.join(cmd[:4])}... failed: {p.stderr[-800:]}")
    return p.stdout


def save_sidecar(path: Path, **meta):
    path.with_suffix(path.suffix + ".json").write_text(
        json.dumps(meta, ensure_ascii=False, indent=2), encoding="utf-8")


def gen_image(name):
    dest = OUT / f"{name}.png"
    if dest.exists():
        return f"{name}: exists"
    prompt = (ROOT / "prompts" / f"{name}.txt").read_text(encoding="utf-8").strip()
    raw = run(["higgsfield", "generate", "create", "gpt_image_2_5",
               "--aspect_ratio", "16:9", "--resolution", "2k", "--quality", "high",
               "--wait", "--wait-timeout", "15m", "--json"], stdin=prompt)
    urls = [u for u in re.findall(r"https?://[^\"\s]+\.png", raw) if "_min" not in u]
    urllib.request.urlretrieve(urls[0], dest)
    save_sidecar(dest, prompt=prompt, model="higgsfield gpt_image_2_5",
                 params="16:9 2k high", source_url=urls[0])
    return f"{name}: image ok"


def gen_video(name):
    dest = OUT / f"{name}.mp4"
    if dest.exists():
        return f"{name}: exists"
    still = OUT / f"{name}.png"
    prompt = VIDEOS[name]
    raw = run(["higgsfield", "generate", "create", "seedance_2_5",
               "--mode", "omni_reference", "--start-image", str(still), "--end-image", str(still),
               "--duration", "6", "--resolution", "1080p", "--generate_audio", "false",
               "--wait", "--wait-timeout", "30m", "--json"], stdin=prompt)
    urls = re.findall(r"https?://[^\"\s]+\.mp4", raw)
    urllib.request.urlretrieve(urls[0], dest)
    save_sidecar(dest, prompt=prompt, model="higgsfield seedance_2_5",
                 params="omni_reference start=end 6s 1080p no-audio",
                 source_still=still.name, source_url=urls[0])
    return f"{name}: video ok"


def main():
    stage = sys.argv[1] if len(sys.argv) > 1 else "images"
    if stage == "images":
        with ThreadPoolExecutor(max_workers=8) as ex:
            for r in ex.map(lambda n: _safe(gen_image, n), IMAGES):
                print(r, flush=True)
    elif stage == "videos":
        with ThreadPoolExecutor(max_workers=6) as ex:
            for r in ex.map(lambda n: _safe(gen_video, n), VIDEOS):
                print(r, flush=True)
    print(run(["higgsfield", "account", "status"]).strip())


def _safe(fn, name):
    try:
        return fn(name)
    except Exception as e:  # report and keep the rest going
        return f"{name}: FAILED {e}"


if __name__ == "__main__":
    sys.exit(main())

"""
Generates public/images/venue/campus-lines.svg (viewBox="0 0 1773 1167")
by extracting simplified edge contours from campus-sample.webp so GSAP DrawSVGPlugin
draws the exact silhouette of our sample architectural venue before the photo wipes in.
"""
import sys
from pathlib import Path
from PIL import Image, ImageFilter, ImageOps

def main():
    root = Path(__file__).resolve().parent.parent
    img_path = root / "public" / "images" / "venue" / "campus-sample.webp"
    out_path = root / "public" / "images" / "venue" / "campus-lines.svg"
    if not img_path.exists():
        print(f"Missing {img_path}", file=sys.stderr)
        sys.exit(1)

    W, H = 1773, 1167
    # Downscale to 354x233 grid for clean, fast contour path tracing (under 120 paths, ~80KB)
    tw, th = 354, 233
    sx, sy = W / tw, H / th

    im = Image.open(img_path).convert("L")
    im = ImageOps.autocontrast(im, cutoff=1)
    im = im.resize((tw, th), Image.Resampling.BILINEAR)
    blurred = im.filter(ImageFilter.GaussianBlur(radius=1.0))
    edges = blurred.filter(ImageFilter.FIND_EDGES)
    px = edges.load()

    # Build binary edge map using threshold
    THRESH = 34
    grid = [[1 if (2 <= x < tw - 2 and 2 <= y < th - 2 and px[x, y] > THRESH) else 0 for x in range(tw)] for y in range(th)]

    # Extract continuous 8-connected chains to produce smooth SVG polylines/paths
    visited = [[False] * tw for _ in range(th)]
    dirs = [(1, 0), (1, 1), (0, 1), (-1, 1), (-1, 0), (-1, -1), (0, -1), (1, -1)]
    chains = []

    for y in range(th):
        for x in range(tw):
            if grid[y][x] == 1 and not visited[y][x]:
                pts = []
                cx, cy = x, y
                while True:
                    visited[cy][cx] = True
                    pts.append((cx, cy))
                    nxt = None
                    for dx, dy in dirs:
                        nx, ny = cx + dx, cy + dy
                        if 0 <= nx < tw and 0 <= ny < th and grid[ny][nx] == 1 and not visited[ny][nx]:
                            nxt = (nx, ny)
                            break
                    if nxt is None:
                        break
                    cx, cy = nxt
                if len(pts) >= 5:
                    chains.append(pts)

    # Sort longest chains first and keep top 70 so DrawSVG animates fast & clean
    chains.sort(key=len, reverse=True)
    chains = chains[:70]

    paths_d = []
    for pts in chains:
        # Subsample every 2nd point except endpoints to keep curves lightweight
        sampled = [pts[0]] + pts[1:-1:2] + [pts[-1]]
        segs = [f"M{round(sampled[0][0] * sx)},{round(sampled[0][1] * sy)}"]
        for p in sampled[1:]:
            segs.append(f"L{round(p[0] * sx)},{round(p[1] * sy)}")
        paths_d.append("".join(segs))

    # Group into 10 multi-segment stroke paths (ideal for DrawSVG staggered sweep)
    group_size = max(1, len(paths_d) // 10 + 1)
    path_tags = []
    for i in range(0, len(paths_d), group_size):
        chunk = "".join(paths_d[i : i + group_size])
        path_tags.append(
            f'<path stroke="#121417" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" fill="none" d="{chunk}"/>'
        )

    svg = (
        f'<svg id="venueSvg" xmlns="http://www.w3.org/2000/svg" '
        f'viewBox="0 0 {W} {H}" preserveAspectRatio="xMidYMid meet">\n'
        + "\n".join(path_tags)
        + "\n</svg>\n"
    )
    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_text(svg, encoding="utf-8")
    print(f"Generated {out_path} ({len(svg)} bytes, {len(chains)} contours, {len(path_tags)} paths)")

if __name__ == "__main__":
    main()

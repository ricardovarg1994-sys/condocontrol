import sys
from PIL import Image, ImageDraw
col, glyph = sys.argv[1], sys.argv[2]
bg = tuple(int(col[i:i + 2], 16) for i in (1, 3, 5)) + (255,)
WH = (255, 255, 255, 255)
def draw(d, k, fg, win):
    cx, cy = 512, 512
    R = lambda x0, y0, x1, y1, c, r=0: d.rounded_rectangle([cx + x0 * k, cy + y0 * k, cx + x1 * k, cy + y1 * k], radius=r * k, fill=c)
    if glyph == 'home':
        d.polygon([(cx - 270 * k, cy - 10 * k), (cx, cy - 260 * k), (cx + 270 * k, cy - 10 * k)], fill=fg)
        R(-200, -20, 200, 240, fg, 14); R(-45, 90, 45, 240, win, 10); R(-150, 20, -80, 90, win, 8); R(80, 20, 150, 90, win, 8)
    elif glyph == 'city':
        R(-290, -80, -100, 260, fg, 14); R(-80, -250, 120, 260, fg, 14); R(140, -140, 290, 260, fg, 14)
        for i in range(4): R(-40, -205 + i * 90, 0, -170 + i * 90, win, 6); R(50, -205 + i * 90, 90, -170 + i * 90, win, 6)
        for i in range(3): R(-240, -30 + i * 90, -150, 10 + i * 90, win, 6)
        R(165, -90, 265, -50, win, 6); R(165, 0, 265, 40, win, 6)
    else:
        R(-150, -260, 90, 260, fg, 18); R(90, -60, 230, 260, fg, 14)
        for i in range(4):
            for j in range(2): R(-110 + j * 100, -215 + i * 95, -50 + j * 100, -165 + i * 95, win, 8)
        for i in range(2): R(125, -15 + i * 95, 195, 35 + i * 95, win, 8)
        R(-40, 150, 20, 260, win, 10)
    R(-320, 260, 320, 282, fg, 10)
for name, base, k in [('icon-only.png', bg, 1.0), ('icon-foreground.png', (0, 0, 0, 0), 0.85), ('icon-background.png', bg, 0)]:
    im = Image.new('RGBA', (1024, 1024), base); d = ImageDraw.Draw(im)
    if k: draw(d, k, WH, bg)
    im.save('assets/' + name)

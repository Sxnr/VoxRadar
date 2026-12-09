"""
Arma las figuras de comparación (Versión 1 a la izquierda, Versión 2 a la derecha)
a partir de las capturas de evaluacion/capturas/. Uso: python3 evaluacion/armar_figuras.py
"""
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

CAPTURAS = Path(__file__).resolve().parent / 'capturas'
FONT_DIR = Path('/usr/share/fonts/truetype/dejavu')

FIGURAS = {
    'figura10_M1.png': {
        'v1': [('m1_v1_radar.png', 'Radar: sin botón Inicio')],
        'v2': [('m1_v2_radar.png', 'Radar: botón Inicio y logo enlazado'), ('m1_v2_ajustes.png', 'Ajustes: "Volver" regresa al radar')],
    },
    'figura11_M2.png': {
        'v1': [('m2_v1_radar.png', 'Radar: sin indicador de escucha')],
        'v2': [('m2_v2_escuchando.png', 'Demo corriendo: "Escuchando"'), ('m2_v2_en_pausa.png', 'Tras "Pausar demo": "En pausa"')],
    },
    'figura12_M3.png': {
        'v1': [('m3_v1_radar.png', 'Radar: sin ayuda')],
        'v2': [('m3_v2_boton.png', 'Botón "?" (Cómo funciona)'), ('m3_v2_panel_abierto.png', 'Panel de ayuda abierto')],
    },
    'figura13_M4.png': {
        'v1': [('m4_v1_boton.png', '"Avisarme en la pausa"')],
        'v2': [('m4_v2_normal.png', '"Quiero hablar"'), ('m4_v2_activado.png', 'Activado: "Te aviso en la pausa"')],
    },
}

INK = (23, 25, 29)
SOFT = (74, 79, 87)
PAPER = (255, 255, 255)
LINE = (216, 208, 191)
MARGIN = 60
GAP = 40           # entre capturas de la misma versión
DIVIDER = 120      # entre la versión 1 y la versión 2
TITLE_H = 130
CAPTION_H = 90


def font(size, bold=False):
    return ImageFont.truetype(str(FONT_DIR / ('DejaVuSans-Bold.ttf' if bold else 'DejaVuSans.ttf')), size)


def centered(draw, text, fnt, cx, y, fill):
    w = draw.textlength(text, font=fnt)
    draw.text((cx - w / 2, y), text, font=fnt, fill=fill)


def framed(path):
    im = Image.open(CAPTURAS / path).convert('RGB')
    frame = Image.new('RGB', (im.width + 4, im.height + 4), LINE)
    frame.paste(im, (2, 2))
    return frame


def armar(nombre, spec):
    v1 = [(framed(f), c) for f, c in spec['v1']]
    v2 = [(framed(f), c) for f, c in spec['v2']]
    w, h = v1[0][0].size
    v1_w = len(v1) * w + (len(v1) - 1) * GAP
    v2_w = len(v2) * w + (len(v2) - 1) * GAP
    width = MARGIN * 2 + v1_w + DIVIDER + v2_w
    height = MARGIN + TITLE_H + h + CAPTION_H + MARGIN
    out = Image.new('RGB', (width, height), PAPER)
    draw = ImageDraw.Draw(out)
    title, caption = font(64, bold=True), font(34)

    top = MARGIN + TITLE_H
    groups = [('Versión 1', v1, MARGIN, v1_w), ('Versión 2', v2, MARGIN + v1_w + DIVIDER, v2_w)]
    for label, items, x0, group_w in groups:
        centered(draw, label, title, x0 + group_w / 2, MARGIN, INK)
        draw.line([(x0, MARGIN + 92), (x0 + group_w, MARGIN + 92)], fill=INK, width=4)
        for i, (im, text) in enumerate(items):
            x = x0 + i * (w + GAP)
            out.paste(im, (x, top))
            centered(draw, text, caption, x + w / 2, top + h + 28, SOFT)

    divider_x = MARGIN + v1_w + DIVIDER / 2
    draw.line([(divider_x, MARGIN), (divider_x, height - MARGIN)], fill=LINE, width=3)
    out.save(CAPTURAS / nombre, optimize=True)
    print('  ', nombre, out.size)


if __name__ == '__main__':
    for nombre, spec in FIGURAS.items():
        armar(nombre, spec)

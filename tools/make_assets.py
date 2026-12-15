#!/usr/bin/env python3
"""Gera assets/print.png e assets/demo.gif (820x460) do ARA 629.

Cena: sala de controle de usina — parede de painel sinóptico de aço
com as 29 lâmpadas-piloto dos agentes 600-628 (quadro da simulação
local da demo: 22 online, 3 degradado, 4 offline), medidores
analógicos, plaqueta de latão e a mesa do operador. O GIF anima as
lâmpadas acendendo em sequência e a agulha do medidor subindo.
Só PIL, sem rede.
"""
import math
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

RAIZ = Path(__file__).resolve().parent.parent
ASSETS = RAIZ / "assets"
W, H = 820, 460

FUNDO = (12, 17, 22)
ACO = (29, 38, 47)
ACO2 = (35, 47, 58)
BORDA = (61, 76, 90)
TINTA = (232, 238, 244)
FRACO = (147, 165, 181)
VERDE = (57, 211, 83)
AMBAR = (232, 161, 58)
CINZA = (90, 102, 114)
LATAO = (201, 164, 92)
VERMELHO = (190, 60, 55)

# Quadro fixo da demo (simulação local): degradados e offline.
DEGRADADOS = {608, 617, 624}
OFFLINE = {604, 611, 619, 626}
AGENTES = list(range(600, 629))


def fonte(tamanho, negrito=False, mono=False):
    candidatos = []
    if mono:
        candidatos = ["/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf" if negrito
                      else "/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf"]
    else:
        candidatos = ["/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf" if negrito
                      else "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"]
    for caminho in candidatos:
        try:
            return ImageFont.truetype(caminho, tamanho)
        except OSError:
            continue
    return ImageFont.load_default()


def cor_status(numero):
    if numero in OFFLINE:
        return CINZA
    if numero in DEGRADADOS:
        return AMBAR
    return VERDE


def medidor(d, cx, cy, raio, fracao, cor, rotulo):
    d.arc([cx - raio, cy - raio, cx + raio, cy + raio], 180, 360, fill=BORDA, width=5)
    for i in range(7):
        ang = math.pi * (1 - i / 6)
        x1, y1 = cx + (raio - 7) * math.cos(ang), cy - (raio - 7) * math.sin(ang)
        x2, y2 = cx + raio * math.cos(ang), cy - raio * math.sin(ang)
        d.line([x1, y1, x2, y2], fill=FRACO, width=2)
    ang = math.pi * (1 - max(0.0, min(1.0, fracao)))
    d.line([cx, cy, cx + (raio - 9) * math.cos(ang), cy - (raio - 9) * math.sin(ang)],
           fill=cor, width=4)
    d.ellipse([cx - 5, cy - 5, cx + 5, cy + 5], fill=LATAO)
    d.text((cx, cy + 12), rotulo, font=fonte(11, mono=True), fill=FRACO, anchor="ma")


def cena(acesas=29, pulso=0):
    """acesas: quantas lâmpadas já acenderam na animação (0-29)."""
    img = Image.new("RGB", (W, H), FUNDO)
    d = ImageDraw.Draw(img, "RGBA")
    # Parede do painel.
    d.rounded_rectangle([18, 16, W - 18, 392], 16, fill=ACO, outline=BORDA, width=3)
    for x, y in [(34, 32), (W - 34, 32), (34, 376), (W - 34, 376)]:
        d.ellipse([x - 5, y - 5, x + 5, y + 5], fill=BORDA)
        d.line([x - 3, y, x + 3, y], fill=FUNDO, width=2)
    d.text((44, 34), "ARA 629 · CENTRAL DE AUTOMAÇÕES", font=fonte(21, True, True), fill=TINTA)
    d.text((44, 62), "sala de controle da família 6xx — painel sinóptico 600-628",
           font=fonte(12, mono=True), fill=FRACO)
    fracao = acesas / 29
    medidor(d, 672, 66, 34, fracao * 22 / 29, VERDE, "ONLINE 22")
    medidor(d, 756, 66, 34, fracao * 4 / 29, VERMELHO, "OFFLINE 4")

    # Grade sinóptica: 10 colunas, linhas de 10/10/9.
    for i, numero in enumerate(AGENTES):
        col, lin = i % 10, i // 10
        x = 78 + col * 74
        y = 128 + lin * 78
        d.rounded_rectangle([x - 32, y - 32, x + 32, y + 36], 8, fill=ACO2, outline=BORDA, width=2)
        ligada = i < acesas
        cor = cor_status(numero) if ligada else (52, 62, 72)
        if ligada and numero not in OFFLINE:
            brilho = 70 + (30 if (i + pulso) % 5 == 0 else 0)
            d.ellipse([x - 20, y - 28, x + 20, y + 12], fill=cor + (brilho,))
        d.ellipse([x - 12, y - 20, x + 12, y + 4], fill=cor, outline=FUNDO, width=2)
        d.ellipse([x - 7, y - 16, x - 1, y - 10], fill=(255, 255, 255, 130 if ligada else 40))
        d.text((x, y + 10), str(numero), font=fonte(14, True, True), fill=TINTA, anchor="ma")

    d.text((44, 356), "22 online - 3 degradado - 4 offline   (simulação local da demo)",
           font=fonte(13, mono=True), fill=AMBAR)
    d.text((W - 44, 356), "sonda só 127.0.0.1:NNN0", font=fonte(13, mono=True),
           fill=FRACO, anchor="ra")

    # Mesa do operador com plaqueta de latão e chave de sonda.
    d.rectangle([0, 392, W, H], fill=(22, 18, 12))
    d.rectangle([0, 392, W, 398], fill=(46, 36, 22))
    d.rounded_rectangle([44, 408, 470, 446], 8, fill=(43, 36, 23), outline=LATAO, width=2)
    d.text((60, 416), "PLAQUETA DO OPERADOR - clique numa lâmpada", font=fonte(13, True, True),
           fill=(240, 226, 196))
    d.text((60, 433), "busca, filtro por linguagem/status, detalhe do agente",
           font=fonte(11, mono=True), fill=(216, 198, 154))
    d.rounded_rectangle([560, 406, 776, 448], 10, fill=VERMELHO, outline=(76, 23, 20), width=3)
    d.text((668, 417), "SONDAR LOCALHOST", font=fonte(15, True), fill=(255, 255, 255), anchor="ma")
    return img


def main():
    ASSETS.mkdir(exist_ok=True)
    cena(29).save(ASSETS / "print.png")
    quadros = []
    passos = [0, 4, 8, 12, 16, 20, 24, 27, 29, 29, 29, 29]
    for i, acesas in enumerate(passos):
        quadros.append(cena(acesas, pulso=i))
    quadros[0].save(ASSETS / "demo.gif", save_all=True, append_images=quadros[1:],
                    duration=260, loop=0)
    print(f"print.png e demo.gif ({len(quadros)} quadros) gerados em {ASSETS}")


if __name__ == "__main__":
    main()

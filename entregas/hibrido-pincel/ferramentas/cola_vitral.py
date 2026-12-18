# cola_vitral.py <fachada_2x> <vitral_1024x1536> <saida> : cola a área das janelas (crop 100,1600..500,2200)
import sys, numpy as np
from PIL import Image, ImageFilter
fa = Image.open(sys.argv[1]).convert('RGBA'); v = Image.open(sys.argv[2]).convert('RGB').resize((400, 600), Image.LANCZOS)
m = Image.new('L', (400, 600), 0); from PIL import ImageDraw
ImageDraw.Draw(m).rectangle((82, 100, 308, 585), fill=255); m = m.filter(ImageFilter.GaussianBlur(4))
reg = fa.crop((100, 1600, 500, 2200)); al = reg.getchannel('A')
reg = Image.composite(v.convert('RGBA'), reg, m); reg.putalpha(al)
fa.paste(reg, (100, 1600)); fa.save(sys.argv[3], optimize=True); print('ok')

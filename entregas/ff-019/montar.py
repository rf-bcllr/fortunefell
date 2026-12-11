import json, os, shutil
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

source=Path(os.getenv('FF161_QA','/dev/shm/ff161'))
target=Path(os.getenv('FF161_ENTREGA','/dev/shm/ff154/portal/entregas/ff-019'))
dest=target/'capturas'
dest.mkdir(parents=True,exist_ok=True)
curated=[
 ('espera','Espera'),('varrida-aviso','Varrida · aviso'),
 ('varrida-onda','Varrida · primeira onda'),('varrida-retorno','Varrida · segunda onda'),
 ('queda-aviso','Queda · aviso'),('queda-impacto','Queda · impacto'),('queda-fim','Queda · dissipação'),
 ('furia-aviso','Fúria · aviso'),('furia-primeiro','Fúria · primeiro impacto'),('furia-terceiro','Fúria · terceiro impacto'),
 ('fenda','Fenda'),('fenda-tempo','Fenda sob Tempo'),('placa-aberta','Peito vazio'),('nucleo-revelado','Núcleo revelado'),
 ('portais-aviso','Portais · aviso'),('portais-ataque','Portais · ataque'),('maos-aviso','Mãos · aviso'),('maos-ataque','Mãos · ataque'),
 ('puxao-aviso','Puxão · aviso'),('puxao-impacto','Puxão · primeiro impacto'),('puxao-segundo','Puxão · segundo impacto'),
 ('derrota','Derrota'),
]
rows=['# Nwyasách, sprite 2D, 3D da v161 e prévia',
      '', 'Capturas a 1600×900 com a arena e o HUD da luta. Cada linha usa o mesmo estado e quadro da lógica.',
      '',
      '![Amostra das três versões](capturas/comparativo.jpg)',
      '',
      '| Estado | Sprite 2D | 3D v161 | Prévia v2 | Pose v2 a 3× |','|---|---|---|---|---|']
for state,title in curated:
    paths=[f'{key}-{state}.jpg' for key in ('sprite','old','preview')]+[f'preview-pose-{state}.png']
    for file in paths:
        raw=source/'evidencias'/file
        assert raw.is_file(),raw
        shutil.copy2(raw,dest/file)
    rows.append(f'| {title} | '+ ' | '.join(f'[Abrir](capturas/{p})' for p in paths)+' |')
(target/'comparativos.md').write_text('\n'.join(rows)+'\n')
for file in ('icones-hud.jpg','none.jpg','no-depth.jpg','no-half.jpg','no-webgl.jpg','preview-diagnostico.json','old-diagnostico.json','sprite-diagnostico.json'):
    shutil.copy2(source/'evidencias'/file,dest/file)

examples=('varrida-onda','queda-impacto','furia-terceiro','fenda-tempo','maos-ataque','puxao-impacto')
size=512
tile=int(size*900/1600)
board=Image.new('RGB',(size*3,len(examples)*(tile+48)+57),'#241c2d')
draw=ImageDraw.Draw(board)
font='/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
regular=ImageFont.truetype(font,19)
heading=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',22)
for i,title in enumerate(('Sprite 2D','3D da v161','Prévia v2')):
    draw.text((i*size+16,15),title,font=heading,fill='#f6e0c0')
descs=dict(curated)
for row,state in enumerate(examples):
    y=row*(tile+48)+56
    draw.text((16,y),descs[state],font=regular,fill='#eecf9f')
    for i,kind in enumerate(('sprite','old','preview')):
        img=Image.open(dest/f'{kind}-{state}.jpg').convert('RGB')
        assert img.size==(1600,900)
        board.paste(img.resize((size,tile),Image.Resampling.LANCZOS),(i*size,y+35))
board.save(dest/'comparativo.jpg',quality=89,optimize=True)

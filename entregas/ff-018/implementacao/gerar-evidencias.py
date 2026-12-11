import csv, json, os, shutil
from collections import defaultdict
from html import escape
from pathlib import Path

root = Path(os.getenv('FF_ROOT', '/dev/shm/ff158'))
source = root / 'qa'
out = root / 'entrega'
out.mkdir(exist_ok=True)
before, after = (list(csv.DictReader((source / name / 'quadros.csv').open())) for name in ('before','after'))
assert len(before)==len(after)==220
keys = ['actor','hair','state','frame']
fields = ['personagem','cabelo','estado','quadro','altura_v158_px','altura_v159_px','pes_v158_px','pes_v159_px']
grouped = defaultdict(list)
with (out/'medidas-sprites.csv').open('w') as file:
    writer=csv.writer(file,lineterminator="\n")
    writer.writerow(fields)
    for old,new in zip(before,after,strict=True):
        assert all(old[key]==new[key] for key in keys)
        values = [int(row[field])/2 for field in ('height','feet') for row in (old,new)]
        writer.writerow([old[key] for key in keys]+values)
        grouped[(old['actor'],old['state'])].append(values)

def range_of(rows,col):
    values=[r[col] for r in rows]
    lo,hi=min(values),max(values)
    pt=lambda n:f'{n:g}'.replace('.',',')
    return pt(lo) if lo==hi else f'{pt(lo)}–{pt(hi)}'

md=['# Altura e linha dos pés','',
    'Medições de todos os quadros testados no Chromium em pixels lógicos. A altura vai do primeiro ao último pixel opaco. A posição dos pés é relativa à âncora da arte, com valores positivos acima dela. A água desloca a âncora na composição. Na subida, a mão tem uma âncora própria na borda.',
    '', '[Tabela por quadro e cabelo](medidas-sprites.csv) · [Antes](before/sprites.jpg) · [Depois](after/sprites.jpg)', '',
    '| Personagem | Estado | Altura v158 | Altura v159 | Pés v158 | Pés v159 |','|---|---|---:|---:|---:|---:|']
for (actor,state),rows in grouped.items():
    md.append('| '+' | '.join([actor,state.replace('_',' '),*(range_of(rows,i) for i in range(4))])+' |')
(out/'medidas-sprites.md').write_text('\n'.join(md)+'\n')
names={
    'harpa':'Rei Oco e a harpa','epilogo':'Vinheta no epílogo',
    'epilogo-botoes-1280':'Botões do epílogo','oficina-1280':'Oficina · Habilidades',
    'aposentos-1280':'Oficina · Aposentos','escolhas-1280':'Escolhas finais','estatisticas-1280':'Ícones das estatísticas',
    'gansa-pt':'Resgate da gansa · PT','gansa-en':'Resgate da gansa · EN','plantar':'Ícone ao plantar os feijões',
    'sprites':'Altura e linha dos pés','chefe-g':'Caryaxis','chefe-i':'Jörmadhra','chefe-e':'Nwyasách',
    'llewlas-ferido-stormspawn':'Llewlás ferido e Stormspawn','llewlas-caido':'Llewlás caído e aviso de ajuda',
    'armazem-quebrado':'Goteira e Molhado','armazem-reformado':'Armazém reformado','pisada-oficina':'Pisada'
}
for key in ['oficina','aposentos','escolhas','estatisticas','epilogo-botoes']:
    for width in (1600,1920):
        names[f'{key}-{width}']=f'{names[key+"-1280"]} · {width} px'

parts=['# Comparativos v158 e v159','',
       '[Folha de ícones](icones.html) · [Medidas de sprites](medidas-sprites.md) · [Balanceamento](balanceamento.md) · [Estudo de Írlyn](estudo-irlyn.md)','',
       '| Cena | v158 | v159 |','|---|---|---|']
for key,label in names.items():
    row=[label]
    for edition,link in [('before','Antes'),('after','Depois')]:
        p=source/edition/(key+'.jpg')
        if not p.is_file() and key=='pisada-oficina' and edition=='before':
            p=source/edition/'oficina-1280.jpg'
        assert p.is_file(),p
        (out/edition).mkdir(exist_ok=True)
        shutil.copy2(p,out/edition/p.name)
        row.append(f'[{link}]({edition}/{p.name})')
    parts.append('| '+' | '.join(row)+' |')
(out/'comparativos.md').write_text('\n'.join(parts)+'\n')

a,b=(json.loads((source / name / 'ui.json').read_text()) for name in ('before','after'))
change=[('Iron Grip','u_ironGrip','u_draw'),('Dash','u_dash','u_draw'),('Pisada','u_stomp',None),
        ('Oficina','f_anvil','f_forge'),('Gansa','s_goose','x_star'),('Pedidos','c_scroll','quest_hunt'),
        ('Receitas e Cozinha','cooking_pot','quest_news'),('Plantar','c_sprout','m_dialogue'),('Notícia de NPC','m_dialogue','quest_news')]
def icon(key,registry):
    if not key or not (path := registry.get(key)): return '—'
    return f'<svg viewBox="0 0 512 512" aria-hidden="true"><path d="{escape(path)}"/></svg>'
registry=b['icons']
page=['<!doctype html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Ícones de Fortune Fell</title><style>body{background:#211928;color:#f2e3cc;font:16px Georgia;margin:2rem auto;width:min(92%,1080px)}table{border-collapse:collapse;width:100%;text-align:left}th,td{border-bottom:1px solid #806747;padding:.5rem}.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:.5rem}svg{width:2rem;height:2rem;color:#e8c481;fill:currentColor;vertical-align:middle}.chip{text-align:center;background:#2c2234;padding:.8rem;border:1px solid #806747;border-radius:4px}.chip span{display:block;font-size:.78em;margin-top:.5em}</style><h1>Ícones de Fortune Fell</h1><h2>Alterações de v158 para v159</h2><table><tr><th>Uso</th><th>Antes</th><th>Depois</th></tr>']
for label,new,old in change: page.append(f'<tr><th>{label}</th><td>{icon(old,a["icons"])}</td><td>{icon(new,registry)}</td></tr>')
page.append('</table><h2>Ícones vetoriais da interface</h2><div class="grid">')
for key in sorted(registry): page.append(f'<div class="chip">{icon(key,registry)}<span>{escape(key)}</span></div>')
page.append('</div><p>Grab, Sprout, Sprint e Tread por Lorc. Goose por Delapouite. Game-icons.net · CC BY 3.0.</p></html>')
(out/'icones.html').write_text('\n'.join(page)+'\n')

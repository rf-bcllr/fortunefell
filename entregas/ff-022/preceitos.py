"""Gera uma cópia jogável a partir da v167. Passe um diretório novo."""
import json, shutil, sys
from pathlib import Path
root=Path(__file__).resolve().parents[2]
base=root/'public/demos/v167'
dest=Path(sys.argv[1]).resolve()
if dest.is_relative_to(root/'public'):
    raise SystemExit('Preserve os lançamentos publicados.')
shutil.copytree(base,dest)
docs=(base/'CANON-PRECEITOS.md').read_text().splitlines()
def blessing(n):
    row=next(l for l in docs if l.startswith('| '+n+' |'))
    pt,en=row.split('|')[4].strip().split(' · ')
    return 'TR('+json.dumps(pt,ensure_ascii=False)+', '+json.dumps(en,ensure_ascii=False)+')'
f=dest/'myriadd/jogo-d6ca5ca280fb.js'
s=f.read_text()
i=s.index('function paintResonance(')
s=s[:i]+f"""function resonancePrecept(time) {{
  return time ? {blessing('VII')} : {blessing('II')};
}}

"""+s[i:]
i=s.index("  x.fillText(time?TR('Ressonância")
j=s.index('  x.restore();',i)
s=s[:i]+"""  x.fillText(time?TR('Ressonância do Tempo','Resonance of Time'):TR('Ressonância da Percepção','Resonance of Perception'),W/2,191);
  x.font='italic 10px Alegreya, serif';x.fillStyle=light;
  const text=resonancePrecept(time);
  let split=0, width=Infinity;
  for(let i=text.indexOf(' ');i>=0;i=text.indexOf(' ',i+1)){
    const w=Math.max(x.measureText(text.slice(0,i)).width,x.measureText(text.slice(i+1)).width);
    if(w<width){width=w;split=i;}
  }
  x.fillText(text.slice(0,split),W/2,205);
  x.fillText(text.slice(split+1),W/2,217);
"""+s[j:]
i=s.index("    cap.querySelector('i').textContent = time ? TR('A queda")
j=s.index('\n',i)
s=s[:i]+"""    cap.querySelector('i').textContent = resonancePrecept(time);"""+s[j:]
# Dê tempo de ler a bênção após a entrada do título.
s=s.replace('yield fadeTo(0, 8);\n  yield 212;\n  yield fadeTo(1, 22);','yield fadeTo(0, 8);\n  yield 418;\n  yield fadeTo(1, 22);')
assert s.count('resonancePrecept(')==3 and 'Sob a pedra, um caminho ganha forma.' not in s
f.write_text(s)
html=dest/'myriadd/jogo.html'
html.write_text(html.read_text().replace(f.name+'?v=166-ff020-r2',f.name+'?v=preceitos-022'))

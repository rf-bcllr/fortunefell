from pathlib import Path
import re,unicodedata as u,collections
folder=Path(__file__).resolve().parents[3]/'public/demos/v167/myriadd'
def norm(s):
    return ''.join(c for c in u.normalize('NFD',s) if not u.combining(c)).casefold()
names="Mhóira Mhoirín Idhrí Myrdhórin Éhrein Gileád Iomadh Airgeád Fiódhor Nemet Morgwang Írlyn Érculla Pódhraic A'Maídhe Brygdel Myriadd Midhra Llewlás Nwyasách Lúgham Niobhán Llúpin Caryaxis Jörmadhra".split()
canon={norm(s):s for s in names}
pat=re.compile(r"""(['"`])((?:\\.|(?!\1).){1,600})\1\s*,\s*(['"`])((?:\\.|(?!\3).){1,600})\3""")
counts=collections.Counter()
for file in [folder/'jogo-d6ca5ca280fb.js',folder/'ff160/oficina.js',folder/'guardians/guardians-caryaxis.js']:
    for i,s in enumerate(file.open(),1):
        if len(s)>15000 or s.lstrip().startswith(('//','/*','*')):continue
        for pos in re.finditer(r"""(?:^|[,(\[])\s*(?=['"`])""",s):
            m=pat.match(s,pos.end())
            if not m:continue
            a,b=m[2],m[4]
            if not re.search("[a-zÀ-ÿ]",a) or not re.search("[a-zÀ-ÿ]",b) or not (" " in a or a[:1].isupper()):continue
            counts['pares']+=1
            def flag(k):
                counts[k]+=1
                print(file.name,i,k,a[:70],b[:70])
            if a==b and len(a.split())>=3:flag('igual')
            if any('${' in m[j] and m[j-1]!='`' for j in (2,4)):flag('literal')
            if a.count('${')!=b.count('${'):flag('variaveis')
            if re.search(r'\b(vós|vosso|ide|inda|vossa)\b',a,re.I):flag('registro')
            if re.search(r'\b(Tecelã do Tempo|Ave Celeste|Seyrín|undefined|null|NaN)\b',a+' '+b):flag('conferir')
            if re.search(r'\b(de|para|que|the|and|for|with)\Z',b) and len(b)>32:flag('final')
            for w in re.findall(r"[A-ZÀ-Þ][a-zà-ÿA-Z'’]+",a+' '+b):
                if canon.get(norm(w),w)!=w:flag('grafia')
print(counts)

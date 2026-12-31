"""Genera letras.ts: las letras y los íconos de alta resolución de la FX 3.0.
Uso: python3 hacer_letras.py   (necesita python3-fonttools, node y fonts-dejavu)
Las letras son contornos de DejaVu (LICENCIA_DEJAVU.txt) llevados al casillero de la Casio; los íconos están dibujados acá.
Todo queda en puntos de la pantalla de 1024 × 512. Lo que no está en letras.ts, color.js lo sigue sacando del dibujo de puntos."""
import json, math, pathlib, re, subprocess
A=pathlib.Path(__file__).resolve().parent
from fontTools.ttLib import TTFont
from fontTools.pens.recordingPen import DecomposingRecordingPen
from fontTools.pens.boundsPen import BoundsPen
D='/usr/share/fonts/truetype/dejavu/'
R=TTFont(D+'DejaVuSansMono.ttf'); B=TTFont(D+'DejaVuSansMono-Bold.ttf'); C=TTFont(D+'DejaVuSansCondensed-Bold.ttf')
def glifo(f,c):
    n=f.getBestCmap().get(ord(c))
    if not n: return None
    gs=f.getGlyphSet(); p=DecomposingRecordingPen(gs); gs[n].draw(p); b=BoundsPen(gs); gs[n].draw(b); return p.value,b.bounds,gs[n].width
def camino(ops,T):
    o=[]; n=lambda v:('%.1f'%v).rstrip('0').rstrip('.').replace('-0','0') if abs(v)<.05 else ('%.1f'%v).rstrip('0').rstrip('.')
    P=lambda p:' '.join(map(n,T(*p)))
    for op,a in ops:
        if op=='moveTo': o.append('M'+P(a[0])); u=a[0]
        elif op=='lineTo': o.append('L'+P(a[0]))
        elif op=='qCurveTo':
            a=list(a)
            if a[-1] is None: # contorno sin puntos sobre la curva
                a=a[:-1]; s=((a[-1][0]+a[0][0])/2,(a[-1][1]+a[0][1])/2); o.append('M'+P(s)); a.append(s)
            for i in range(len(a)-1):
                e=a[-1] if i==len(a)-2 else ((a[i][0]+a[i+1][0])/2,(a[i][1]+a[i+1][1])/2); o.append('Q'+P(a[i])+' '+P(e))
        elif op=='curveTo': o.append('C'+' '.join(map(P,a)))
        else: o.append('Z')
    return ''.join(o)
SACA=r"""
const s=require('fs').readFileSync(process.argv[1],'utf8').split('\n'),M=s.slice(54,57).filter(l=>l.includes('ROT[')).join('\n');
const t=s.filter(l=>/^(const F57|\('00 00|Object\.assign\(F57|'₀|F57\[|const F35|F35\[|const ROT)/.test(l)||/^'[0-9A-F]{2} [0-9A-F]{2} /.test(l)).join('\n');
process.stdout.write(JSON.stringify(new Function(t+'\n'+M+';return [F57,F35,F35m,ROT]')()));"""
F57,F35,F35m,ROT=json.loads(subprocess.check_output(['node','-e',SACA,str(A/'app.js')]))
F57.update({'ʏ':[7,15,120,120,7],'ₙ':[0,56,8,48,0],'₊':[0,16,56,16,0]})
F35.update({'\uE000':[2,0,2,2,2],'\uE001':[3,4,2,1,6],'\uE002':[2,7,2,2,1],'ₙ':[0,6,5,5,5],'ᵃ':[0,3,5,5,3],'ᵇ':[4,4,6,5,6],'ᶜ':[0,3,4,4,3],'\uE020':[0,5,6,4,4],'\uE021':[2,5,7,4,3],'←':[2,4,7,4,2],'→':[2,1,7,1,2]})
H={}
def cap(f): return glifo(f,'H')[1][3]
DEJA=set('▷◢▶◀⌟\uE038\uE010^') # quedan como están
EQ={'Ү':('Y',B),'Х':('X',B),'ґ':('r',B),'ⅈ':('i',B),'\n':('↵',R),'÷':('/',R),'ᴇ':('E',B),'·':('·',B),'ʏ':('Y',B),'~':('~',B),'-':('−',R)}
def ajusta(ops,b,bx,holg=1.0):  # entra en la caja que ocupa el dibujo de puntos
    x0,y0,x1,y1=bx; w,h=b[2]-b[0],b[3]-b[1]; W=x1-x0; A=y1-y0
    s=min(W*holg/w,A/h) if W>16 or A<=16 else A/h
    cx,cy=(x0+x1)/2,(y0+y1)/2; mx,my=(b[0]+b[2])/2,(b[1]+b[3])/2
    return camino(ops,lambda x,y:(cx+(x-mx)*s,cy-(y-my)*s))
def caja(P):
    if not P: P=[(1,2)]
    xs=[p[0] for p in P]; ys=[p[1] for p in P]; return min(xs)*8+1,min(ys)*8+1,max(xs)*8+7,max(ys)*8+7
s0=50/cap(R)
for c,g in F57.items():
    if c==' ' or c in DEJA: continue
    d,f=EQ.get(c,(c,R)); G=glifo(f,d)
    if not G: print('sin',repr(c)); continue
    ops,b,adv=G; P=[(i,j) for i in range(5) for j in range(8) if g[i]>>j&1]
    if re.match(r'[A-Za-z0-9θπσµ?!&%$#@áΣΔΠ÷/,;:.]$',c):
        k=min(1,11/max(.01,-b[1]*s0)) if b[1]<0 else 1
        H['5'+c]=camino(ops,lambda x,y:(20+(x-adv/2)*s0,52-(y if y>0 else y*k)*s0))
    else: H['5'+c]=ajusta(ops,b,caja(P),1.05)
s1=38/cap(B)
PR=dict(zip('\uE030\uE031\uE032\uE033\uE034\uE035\uE036\uE037','d∫xabcdi')); PR.update({'\uE000':'i','\uE001':'s','\uE002':'t','ₙ':'n','ᵃ':'a','ᵇ':'b','ᶜ':'c','\uE020':'r','\uE021':'e'})
for t,T in (('3',F35),('m',F35m)):
  for c,g in T.items():
    if c==' ' or c in '▷◢▶\uE010' : continue
    G=glifo(B,PR.get(c,c))or glifo(C,PR.get(c,c))
    if not G: print('sin chica',repr(c)); continue
    ops,b,adv=G; P=[(i,j) for j in range(5) for i in range(3) if g[j]>>(2-i)&1]
    if t=='3' and re.match(r'[A-Z0-9ΘΣΠΔπ?\uE000-\uE002]$',c):
        w=(b[2]-b[0])*s1; q=min(.93,28/w); y1=b[1] if b[1]<-60 else 0
        H['3'+c]=camino(ops,lambda x,y:(12+(x-(b[0]+b[2])/2)*s1*q,39-(y if y>0 else y*.4)*s1))
    else: H[t+c]=ajusta(ops,b,caja(P),1.1)
# rótulos enteros de la barra
s2=36/cap(C)
for k in ROT:
    if k=='▷': continue
    x=0; L=[]; tx=k.replace("'''",'′″').replace('~','→')
    for c in tx:
        G=glifo(C,c) or glifo(B,c); L.append((G,x)); x+=G[2]
    a=L[0][0][1][0]; e=L[-1][1]+L[-1][0][1][2]; q=min(1,154/((e-a)*s2)); m=(a+e)/2
    H['R'+k]=''.join(camino(G[0],lambda X,Y,o=o:(80+(X+o-m)*s2*q,38-(Y if Y>0 else Y*.55)*s2)) for G,o in L)

# ---------- íconos del menú: 232 × 144 puntos; el número va abajo a la derecha, desde (173, 85) ----------
def texto(t,x,y,alto,f=C,tope=None):  # apoyado en y, con mayúsculas de ese alto
    k=alto/cap(f); L=[]; a=0
    for c in t:
        G=glifo(f,c) or glifo(R,c); L.append((G,a)); a+=G[2]
    q=min(1,tope/(a*k)) if tope else 1
    return ''.join(camino(G[0],lambda X,Y,o=o:(x+(X+o)*k*q,y-Y*k)) for G,o in L)
def circ(x,y,r): return f'M{x-r} {y}A{r} {r} 0 1 0 {x+r} {y}A{r} {r} 0 1 0 {x-r} {y}Z'
def rec(x,y,w,h,r=0): return f'M{x+r} {y}H{x+w-r}Q{x+w} {y} {x+w} {y+r}V{y+h-r}Q{x+w} {y+h} {x+w-r} {y+h}H{x+r}Q{x} {y+h} {x} {y+h-r}V{y+r}Q{x} {y} {x+r} {y}Z'
def curva(g,a,b,n=40): return 'M'+'L'.join('%.1f %.1f'%(a+(b-a)*i/n,g(a+(b-a)*i/n)) for i in range(n+1))
g=lambda x:134-80*max(0,(x-14)/146)**.3          # RECUR: la curva y su escalera contra la diagonal
dg=lambda y:14+(134-y)*146/80
esc='M15 134'; u=15
for _ in range(4): v=g(u); u=dg(v); esc+='V%.1fH%.1f'%(v,u)
M=lambda t,x,y,h: texto(t,x,y,h,B)
I=[  # nombre, trazos finos, relleno
 ('RUN·MAT','M102 54H92V134H102M202 54H212V76',M('×',12,82,34)+M('÷',50,82,34)+M('+',12,128,34)+M('−',50,128,34)+M('a',108,82,34)+M('b',160,82,34)+M('c',108,130,34)),
 ('STAT','M16 52V134H162M22 128L92 58M108 54H222V78M108 54V120H164M108 76H222M108 98H164M136 54V120M164 54V120M193 54V78',''.join(circ(x,y,4) for x,y in((36,92),(56,72),(48,118),(74,98),(76,58),(92,82)))),
 ('GRPH·TBL','M6 94H84M46 52V136M104 52V136M104 82H222M136 52V136M168 52V82M200 52V82'+curva(lambda x:94-30*math.sin((x-46)/13),8,84)+'M22 54Q46 160 70 54',M('X',108,75,20)+M('Y',108,122,20)),
 ('DYNA','M12 134H164'+''.join(curva(lambda x,k=k:130-76*((x-88)/k)**2,88-k,88+k) for k in(70,46,22)),''),
 ('RECUR','M14 52V134H164M14 134L160 54'+curva(g,14,160)+esc,''),
 ('CONICS','M14 94H164M89 50V138M27 94A62 34 0 1 0 151 94A62 34 0 1 0 27 94Z',''),
 ('EQUA','',M('aX',10,84,34)+M('n',74,66,22)+M('+',98,84,34)+M('⋯=0',30,134,34)),
 ('PRGM',rec(34,50,112,56,8)+'M30 114H150L164 136H16ZM50 66L62 76L50 86M72 88H94',''.join(rec(40+16*i,121,9,5,1) for i in range(7))),
 ('CAS','',texto('∫',10,124,66,R)+M('xdx',50,122,46)),
 ('ALGEBRA','M84 66C64 52 40 52 20 58V124C40 118 64 120 84 134C104 120 128 118 148 124V104M84 66V134M84 66C100 54 118 52 134 54M34 76Q52 72 70 80M34 94Q52 90 70 98M98 80Q106 75 116 74','M118 104L126 84L196 44L208 62L138 102Z'),
 ('TUTOR','M50 104L74 98L104 58M116 104H160M116 120H150M116 136H160',circ(32,66,14)+'M10 138V106Q10 86 32 86Q54 86 56 104L54 138Z'+M('x+y',112,84,30)),
 ('LINK',rec(12,50,46,86,6)+rec(112,50,46,86,6)+'M58 96C72 70 78 70 85 93S98 116 112 90',''.join(rec(x+8,58,30,18,2)+''.join(rec(x+8+11*i,86+14*j,8,8,1) for i in range(3) for j in range(3)) for x in(12,112))),
 ('MEMORY',rec(34,58,108,68,6)+''.join(f'M{x} 58V46M{x} 126V138' for x in(52,76,100,124)),rec(52,74,72,36,3)),
 ('SYSTEM','M72 64H138M66 114H122M44 100A16 16 0 1 0 44 128M144 100A16 16 0 1 1 144 128'.replace('M66 114H122',''),rec(14,52,60,24,8)+'M136 58L160 60V68L136 70Z'+rec(50,106,88,16,2)),
 ('DIFF EQ','M10 128H164M84 94V138'+curva(lambda x:126-26*math.exp(-((x-54)/15)**2)+ (0 if x<84 else -26*math.exp(-((x-114)/15)**2)),14,160),M('dY/dX=',8,86,30)),
]
N=[[t,f+texto(n,6,36,30,C,218)] for n,t,f in I]
J=lambda v: json.dumps(v,ensure_ascii=False,separators=(',',':'))
s='// Lo genera hacer_letras.py. Letras: contornos de DejaVu, ver LICENCIA_DEJAVU.txt\nexport const CONTORNOS = '+J(H)+';\nexport const ICONOS3 = '+J(N)+'; // trazo y relleno de cada ícono\n'
(A/'letras.ts').write_text(s,encoding='utf-8'); print(len(H),'letras y rótulos,',len(N),'íconos,',len(s.encode())//1024,'KB')

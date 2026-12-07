# Konversi SVG Phosphor (viewBox 256, path relatif) -> path absolut huruf besar, koordinat 24-unit, siap dipakai scalePath di lib.mjs.
import re, json, sys
SRC = 'C:/Users/Lenovo/AppData/Local/Temp/claude/s/855209928693/scratchpad/phosphor-dl/package/assets/'
NUM = re.compile(r'-?(?:\d+\.?\d*|\.\d+)(?:e-?\d+)?')
N = {'M':2,'L':2,'H':1,'V':1,'C':6,'S':4,'Q':4,'T':2,'A':7,'Z':0}
def conv(d, k):
    toks = re.findall(r'[MmLlHhVvCcSsQqTtAaZz]|' + NUM.pattern, d)
    out=[]; i=0; cx=cy=sx=sy=0.0; lcx=lcy=None; last=''
    f = lambda v: ('%.3f' % (v*k)).rstrip('0').rstrip('.')
    while i < len(toks):
        c = toks[i]; i+=1
        if not c.isalpha(): raise ValueError('angka tanpa perintah')
        u=c.upper(); rel=c.islower(); n=N[u]
        if u=='Z':
            out.append('Z'); cx,cy=sx,sy; lcx=None; last='Z'; continue
        first=True
        while True:
            a=[float(x) for x in toks[i:i+n]]; i+=n
            if u=='M':
                x,y=a; 
                if rel: x+=cx; y+=cy
                out.append('M%s %s'%(f(x),f(y))); cx,cy=x,y; sx,sy=x,y; lcx=None; u2='L'
            elif u=='L':
                x,y=a
                if rel: x+=cx; y+=cy
                out.append('L%s %s'%(f(x),f(y))); cx,cy=x,y; lcx=None
            elif u=='H':
                x=a[0]+(cx if rel else 0); out.append('L%s %s'%(f(x),f(cy))); cx=x; lcx=None
            elif u=='V':
                y=a[0]+(cy if rel else 0); out.append('L%s %s'%(f(cx),f(y))); cy=y; lcx=None
            elif u in 'CS':
                if u=='S':
                    x1,y1=(2*cx-lcx,2*cy-lcy) if (lcx is not None and last in 'CS') else (cx,cy)
                    x2,y2,x,y=a
                    if rel: x2+=cx;y2+=cy;x+=cx;y+=cy
                else:
                    x1,y1,x2,y2,x,y=a
                    if rel: x1+=cx;y1+=cy;x2+=cx;y2+=cy;x+=cx;y+=cy
                out.append('C%s %s %s %s %s %s'%tuple(f(v) for v in (x1,y1,x2,y2,x,y))); lcx,lcy=x2,y2; cx,cy=x,y
            elif u in 'QT':
                if u=='T':
                    x1,y1=(2*cx-lcx,2*cy-lcy) if (lcx is not None and last in 'QT') else (cx,cy)
                    x,y=a
                    if rel: x+=cx;y+=cy
                else:
                    x1,y1,x,y=a
                    if rel: x1+=cx;y1+=cy;x+=cx;y+=cy
                out.append('Q%s %s %s %s'%tuple(f(v) for v in (x1,y1,x,y))); lcx,lcy=x1,y1; cx,cy=x,y
            elif u=='A':
                rx,ry,rot,la,sw,x,y=a
                if rel: x+=cx; y+=cy
                out.append('A%s %s %s %d %d %s %s'%(f(rx),f(ry),('%g'%rot),int(la),int(sw),f(x),f(y))); cx,cy=x,y; lcx=None
            last=u
            if i>=len(toks) or toks[i].isalpha(): break
            if u=='M': u='L'
    return ' '.join(out)
def load(folder, name):
    s=open(SRC+folder+'/'+name+'.svg',encoding='utf-8').read()
    ds=re.findall(r'<path[^>]* d="([^"]+)"',s)
    assert len(ds)==1 and 'viewBox="0 0 256 256"' in s, name
    return conv(ds[0], 24/256)
MAP = dict(home='house', ticket='ticket', star='star', user='user', bag='handbag', receipt='receipt', headset='headset', cart='shopping-cart', search='magnifying-glass', sliders='sliders-horizontal', qr='qr-code', copy='copy', phone='device-mobile', mail='envelope-simple', lock='lock-simple', eye='eye', eyeOff='eye-slash', cal='calendar-blank', check='check', left='caret-left', right='caret-right', cake='cake', up='arrow-up-right', down='arrow-down-left', clock='clock', logout='sign-out', gift='gift', wallet='wallet', msg='chat-circle-text', pin='map-pin', download='download-simple', plus='plus',
           idcard='identification-card', shield='shield-check', key='key', trash='trash', pencil='pencil-simple', info='info', globe='globe')
FILL = dict(home='house', ticket='ticket', bag='handbag', star='star', user='user')
extra = sys.argv[1:]
out = '// Dibuat oleh _phos.py dari Phosphor Icons 2.1.1 (MIT). Path absolut, koordinat 24-unit, diisi (fill).\n'
out += 'export const PI = ' + json.dumps({k: load('regular', v) for k, v in MAP.items()}, indent=1) + ';\n'
out += 'export const PF = ' + json.dumps({k: load('fill', v + '-fill') for k, v in FILL.items()}, indent=1) + ';\n'
open('phosphor.mjs','w',encoding='utf-8').write(out)
print('ok', len(MAP), len(FILL))

"""App icon ideas, drawn in SVG. `python3 tools/icons.py` makes a sheet; `python3 tools/icons.py NAME` installs one."""
import sys,os,math,subprocess; HERE=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,HERE)
from make_backs import P,L,O,Rr,at,star,ring0,lion,vittoria,leaf
import make_backs as B
C=math.cos;S=math.sin
def rays(cx,cy,n,f,w,off=0,op=1): return ''.join(f'<path d="M{cx} {cy}L{cx+800*S(a-w):.0f} {cy-800*C(a-w):.0f}L{cx+800*S(a+w):.0f} {cy-800*C(a+w):.0f}Z" fill="{f}" opacity="{op}"/>' for a in [math.radians(off)+i*2*math.pi/n for i in range(n)])
def grad(i,a,b,cx=.5,cy=.45): return f'<radialGradient id="{i}" cx="{cx}" cy="{cy}" r=".75"><stop offset="0" stop-color="{a}"/><stop offset="1" stop-color="{b}"/></radialGradient>'
GOLD='<linearGradient id="go" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe9a8"/><stop offset=".5" stop-color="#eebc4e"/><stop offset="1" stop-color="#c98a2b"/></linearGradient>'
def sword(col,dark,lite):
    """a curved sword bulging to the right, hilt at the lower left, point at the upper left"""
    R,cx,cy=182,196,256; pt=lambda t,r:(cx+r*C(math.radians(t)),cy+r*S(math.radians(t)))
    w=lambda t:20 if t>-62 else 20*max(0,(t+110)/48)**.75
    ts=[94-i*4 for i in range(52)]; out=[pt(t,R+w(t)) for t in ts]; inn=[pt(t,R-w(t)) for t in ts]; pl=lambda a:'L'.join(f'{x:.1f} {y:.1f}' for x,y in a)
    k='#2a1220'; o=f'<path d="M{pl(out)}L{pl(inn[::-1])}Z" fill="{col}" stroke="{k}" stroke-width="7" stroke-linejoin="round"/>'
    mid=[pt(t,R-w(t)*.15) for t in ts]; o+=f'<path d="M{pl(mid)}L{pl(inn[::-1])}Z" fill="{dark}"/>'
    zz=[pt(t,R+(7 if i%2 else -7)) for i,t in enumerate(range(-30,34,5))]; o+=f'<path d="M{pl(zz)}" fill="none" stroke="{lite}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/>'
    for t in (-36,37): a,b=pt(t,R-17),pt(t,R+17); o+=L(f'M{a[0]:.1f} {a[1]:.1f}L{b[0]:.1f} {b[1]:.1f}',lite,5)
    x,y=pt(95,R); h=f'<g transform="translate({x:.1f} {y:.1f}) rotate(185)">'+Rr(6,-13,44,26,k,8)+''.join(Rr(11+i*12,-10,8,20,col,3) for i in range(3))+O(60,0,17,k)+O(60,0,11.500,'url(#go)')+P('M-9-46Q0-34 0-14V14Q0 34-9 46H15Q8 34 8 14V-14Q8-34 15-46Z','url(#go)',k,7)+'</g>'
    return o,h
TONES=dict(teal=('#2fa39f','#0a3a4c','#7fd6cd'),ice=('#e4f6f7','#8cc6d8','#ffffff'),night=('#4a5fb8','#1a1747','#8fa4ee'),lagoon=('#5cc6d2','#0d5a76','#c4f0ee'))
def spade(tone='lagoon'):
    a,b_,ray=TONES[tone]; (rb,rh),(bb,bh)=sword('#e03c30','#ad2523','#ffe3a0'),sword('#2f74dc','#1f4fa0','#ffe3a0'); turn=lambda x:f'<g transform="rotate(180 256 256)">{x}</g>'; bb,bh=turn(bb),turn(bh)
    all_=bb+rb+f'<g clip-path="url(#lo)">{bb}</g>'+rh+bh
    s='<rect width="512" height="512" fill="url(#bg)"/>'+rays(256,256,20,ray,.075,0,.34)+''.join(star(x,y,4,q,q*.27,'#fff6de') for x,y,q in ((68,112,17),(444,400,17),(52,300,10),(460,212,10)))
    s+=f'<circle cx="256" cy="256" r="215" fill="url(#gl)"/><g filter="url(#ds)">'+P('M256 84C334 126 374 190 374 256C374 322 334 386 256 428C178 386 138 322 138 256C138 190 178 126 256 84Z','url(#pa)')+all_+'</g>'
    s+=at(lion('#c9b78e','#c9b78e','#c9b78e'),268,268,1.400)+at(lion('#1f55b5','#d8342a'),264,263,1.400)
    return s,grad('bg',a,b_)+GOLD+'<clipPath id="lo"><rect x="0" y="330" width="512" height="182"/></clipPath><radialGradient id="gl"><stop offset=".45" stop-color="#fff3c4" stop-opacity=".75"/><stop offset="1" stop-color="#fff3c4" stop-opacity="0"/></radialGradient><radialGradient id="pa"><stop offset=".3" stop-color="#fffaf0"/><stop offset="1" stop-color="#f6dfa8"/></radialGradient><filter id="ds" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="9" stdDeviation="7" flood-color="#04141f" flood-opacity=".45"/></filter>'
def leone():
    s='<rect width="512" height="512" fill="url(#bg)"/>'+rays(256,256,18,'#e25a45',.087,0,.6)+O(256,256,196,'none','url(#go)',12)
    s+=''.join(star(256+196*S(a),256-196*C(a),8,17,8,'#ffe9a8') for a in [i*math.pi/4 for i in range(8)])
    s+=at(lion('#6e1420','#6e1420','#6e1420'),268,274,2.660)+at(lion('url(#lg)','#fff3cf','#6e1420'),262,266,2.660)
    return s,grad('bg','#c9352f','#7d1521')+GOLD+'<linearGradient id="lg" gradientUnits="userSpaceOnUse" x1="0" y1="-70" x2="0" y2="65"><stop offset="0" stop-color="#ffe9a8"/><stop offset=".5" stop-color="#f0bd4d"/><stop offset="1" stop-color="#d0902e"/></linearGradient>'
def cagni():
    w='#fffaf0';sh='#e2d6c4';br='#a4552e';dk='#2a1a22';rd='#d23b30'
    s='<rect width="512" height="512" fill="url(#bg)"/>'+rays(300,230,18,'#3f9a80',.087,6,.5)+P('M0 446Q256 420 512 446V512H0Z','#e8b445')+P('M0 446Q256 420 512 446V458Q256 432 0 458Z','#f8d98a')
    # the cup, eight-sided like the one on the card
    s+=P('M338 238H476L462 306Q446 338 424 346V390L460 440H354L390 390V346Q368 338 352 306Z','url(#go)')+P('M420 238H476L462 306Q446 338 424 346V390L460 440H420L408 390V346Z','#c98a2b')+f'<ellipse cx="407" cy="238" rx="69" ry="15" fill="#7a4a1c"/>'+L('M338 238A69 15 0 0 0 476 238','#ffe9a8',9)+Rr(384,356,46,13,rd,5)+Rr(346,432,122,18,'#ffe9a8',7)+P('M407 276l11 15l-11 15l-11-15z',rd)
    # the little dog, up on his hind legs
    s+=L('M150 420C96 424 74 384 92 344',w,24)+P('M138 446C116 398 134 340 164 306C182 282 200 262 246 262C286 266 292 300 280 340C272 376 268 410 276 446Z',w)+P('M206 446C214 400 240 360 284 318C286 350 270 390 276 446Z',sh)
    s+=O(186,398,52,w)+L('M150 366C176 340 222 352 234 392',sh,7)+Rr(168,424,116,30,w,15)+L('M262 428v12M274 430v10',sh,5)
    s+=L('M250 330L336 296',sh,31)+L('M240 300L338 256',w,33)+L('M340 246v12M350 248v10',sh,5)
    s+=O(236,176,72,w)+f'<ellipse cx="302" cy="192" rx="52" ry="36" transform="rotate(8 302 192)" fill="{w}"/>'+P('M268 224Q312 236 350 204Q342 244 296 246Q276 242 268 224Z',sh)
    s+=P('M226 108C262 98 296 118 300 150C286 168 256 172 238 156C224 144 218 124 226 108Z',br)+f'<ellipse cx="346" cy="178" rx="18" ry="15" fill="{dk}"/>'+f'<ellipse cx="341" cy="173" rx="5" ry="3.500" fill="#fff"/>'
    s+=O(268,150,15,dk)+O(273,145,5,'#fff')+L('M344 194C340 214 316 220 296 212',dk,7)+P('M308 217C326 220 332 208 334 204C342 226 330 244 318 240C308 236 306 226 308 217Z',rd)
    s+=P('M204 118C166 116 142 154 144 206C146 238 172 252 190 232C206 212 214 180 222 156C226 136 220 122 204 118Z',br)+L('M196 136C176 144 166 172 166 200','#c4754a',8)
    s+=L('M176 246Q228 286 282 254',rd,24)+O(238,284,17,'url(#go)')+O(238,290,4.500,dk)
    return s,grad('bg','#2f8c74','#0f4a40',.58,.42)+GOLD
def alata():
    bg,b,d=vittoria(); i=b.index('<path d="M116 108C112'); j=b.index('<path d="M110 190C104 220'); 
    fig=b[i:]; e=fig.index('<rect x="86" y="299"'); fig=fig[:e]
    s='<rect width="512" height="512" fill="url(#bg)"/>'+rays(290,190,20,'#f08a5a',.075,4,.5)+O(292,210,176,'url(#go)')+O(292,210,160,'#f6cf72')+f'<g transform="translate(-98 -122) scale(3.050)">{fig}</g>'
    return s,grad('bg','#dd5440','#8e2430',.55,.4)+GOLD
ICONS=dict(spade=spade,leone=leone,cagni=cagni,alata=alata)
def render(n,*a):
    from PIL import Image
    b,d=ICONS[n](*a); open('/tmp/ic.html','w').write(f'<meta charset="utf-8"><style>body{{margin:0}}svg{{display:block}}</style><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="1024" height="1024"><defs>{d}</defs>{b}</svg>')
    subprocess.run('google-chrome --headless --no-sandbox --window-size=1024,1200 --screenshot=/tmp/ic.png file:///tmp/ic.html',shell=True,capture_output=True)
    return Image.open('/tmp/ic.png').convert('RGB').crop((0,0,1024,1024))
if __name__=='__main__':
    from PIL import Image,ImageDraw,ImageFont
    if len(sys.argv)>1:
        im=render(sys.argv[1])
        for n in (180,192,512): im.resize((n,n),Image.LANCZOS).save(f'{HERE}/../public/icons/cicera-{n}.png')
    else:
        def rnd(im,n):
            im=im.resize((n,n),Image.LANCZOS); m=Image.new('L',(n*4,n*4),0); ImageDraw.Draw(m).rounded_rectangle((0,0,n*4-1,n*4-1),n*4*.225,fill=255); return im,m.resize((n,n),Image.LANCZOS)
        W=1240; sh=Image.new('RGB',(W,1560),'#e9e4da'); dr=ImageDraw.Draw(sh); f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',30); f2=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',22)
        names=['1  Lion and swords','2  Golden lion','3  Fànt Cagnì\'s dog','4  Winged Victory']; ims=[render(n) for n in ICONS]
        for i,im in enumerate(ims): a,m=rnd(im,540); x,y=60+i%2*580,50+i//2*630; sh.paste(a,(x,y),m); dr.text((x+270,y+572),names[i],font=f,fill='#2a1a22',anchor='mm')
        dr.rounded_rectangle((60,1330,1180,1520),40,fill='#3c5a68'); cir=Image.open('/home/claude/mpenja/cirulla/public/icons/lanterna-512.png').convert('RGB')
        for i,im in enumerate([cir]+ims): a,m=rnd(im,120); x=120+i*215; sh.paste(a,(x,1348),m); dr.text((x+60,1492),'Cirulla' if not i else f'Cicera {i}',font=f2,fill='#fff',anchor='mm')
        sh.save('/home/claude/cicera-icon-ideas.png')

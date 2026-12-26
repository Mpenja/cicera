"""The 12 Brescia card backs. Drawing helpers come from Cirulla (tools/art). Drawn in SVG, painted by Chrome."""
import sys,os,math,subprocess; HERE=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,HERE+'/art')
sys.modules.setdefault('cairosvg',type(sys)('cairosvg'))
import more,regions
from more import *
from backs import poly,half,frame
from more import ring0
OUT=HERE+'/../public/backs/'; os.makedirs(OUT,exist_ok=True)
old={i:f for i,n,t,f in D['bresciane']}
fit=lambda b,k:f'<g transform="translate(120 185) scale({k}) translate(-120 -185)">{b}</g>'
def orologio():
    """a giant dial rising into the night, with the two bell strikers above it"""
    nt='#141d3f';n2='#1d2a57';go='#e3ac45';hi='#f8dd96';dg='#a8702a';rd='#b23a2c';cr='#fbf1d8';bl='#24559b';sk='#d99a6c';dk='#3a2016'
    s=Rr(0,0,240,370,nt)+O(120,92,96,n2)+O(120,92,70,'#26376d')
    s+=''.join(star(x,y,4,a,a*.3,hi) for x,y,a in ((42,20,5),(70,38,3),(98,14,3.500),(148,20,3),(176,34,5),(198,14,3.500),(38,66,3),(203,62,3),(60,12,2.500),(186,84,2.500),(54,92,2.500)))
    # bell
    s+=L('M120 20V44',dg,5)+Rr(0,20,240,8,dk)+Rr(0,20,240,2.500,dg)+O(120,46,6,'none',go,4)
    s+=P('M99 128C104 116 101 98 104 76C106 58 113 52 120 52C127 52 134 58 136 76C139 98 136 116 141 128Z',go)+P('M120 52C127 52 134 58 136 76C139 98 136 116 141 128H124C130 104 128 70 120 52Z',dg)+P('M95 128H145L141 137H99Z',hi)+L('M104 82H136M102.500 110H137.500',hi,2)+star(120,96,8,8,3.500,hi)+O(120,143,6,dg)
    # one striker, facing the bell; the other is his mirror image
    m=P('M-15 178L-12 128H12L16 178H5L1 146L-5 178Z',bl)+P('M-12 128H0L-5 178H-15Z','#1b4079')+Rr(-18,172,14,7,dk,2)+Rr(5,172,14,7,dk,2)
    m+=P('M-15 134C-17 112-15 96-9 88H9C15 98 16 114 15 134Q0 141-15 134Z',rd)+P('M-15 134C-17 112-15 96-9 88H-2C-6 104-6 120-4 138Q-10 137-15 134Z','#8a2a21')+Rr(-15.500,119,31,5,go)+Rr(-3,118,6,7,hi)
    m+=L('M6 100L23 92L23 70',rd if 0 else '#8a2a21',8)+P('M-7 80C-9 66 9 64 9 74L12 79L9 81C9 87 5 90 0 90C-4 90-6 86-7 80Z',sk)+P('M9 82C10 94 4 101-1 100C-7 98-8 88-7 80C-3 86 3 84 9 82Z',cr)+P('M-9 76C-11 60 6 55 10 70C4 69-3 70-9 76Z',bl)+O(-6,62,2.600,go)+O(5.500,75.500,1.200,dk)
    m+=L('M11 88L29 50',dg,3.600)+O(23.500,65,4,sk)+L('M-3 104L13 108L16 86',rd,8.500)+O(15.500,80.500,4.200,sk)+f'<g transform="translate(30 47) rotate(-64)">'+Rr(-6,-11,12,22,'#8b95a8',2)+Rr(-6,-11,4,22,'#c3cad6',2)+'</g>'
    s+=f'<g transform="translate(58 0)">{m}</g><g transform="translate(182 0) scale(-1 1)">{m}</g>'+Rr(0,177,240,8,go)+Rr(0,177,240,2.500,hi)+Rr(0,185,240,3,dg)
    # dial
    c=lambda r,f,x='none',w=0:O(120,298,r,f,x,w); rot=lambda a,b:f'<g transform="rotate({a} 120 298)">{b}</g>'
    s+=f'<g clip-path="url(#oro)">'+Rr(0,188,240,182,rd)+''.join(star(x,y,4,7,2.500,go) for x,y in ((44,202),(196,202)))
    s+=c(110,go)+c(106,cr)+c(82,go)+c(79.500,bl)+c(54,go)+c(51.500,nt)
    num='I II III IIII V VI VII VIII IX X XI XII'.split()*2
    s+=''.join(rot((k+1)*15,f'<text x="120" y="212" font-family="Georgia,serif" font-weight="700" font-size="13" text-anchor="middle" fill="{rd if k%12==11 else nt}">{n}</text>'+L('M120 192.500V197',rd,2)) for k,n in enumerate(num))+''.join(rot(k*15+7.500,O(120,205.500,1.700,rd)) for k in range(24))
    s+=''.join(rot(k*30+15,f'<text x="120" y="238.500" font-family="DejaVu Sans" font-size="19" text-anchor="middle" fill="{hi}">&#{9800+k};&#xFE0E;</text>') for k in range(12))+''.join(rot(k*30,L('M120 218.500V244',go,1.400)) for k in range(12))
    s+=''.join(rot(k*24+6,star(120,254,5,3.400,1.400,hi)) for k in range(15))
    s+=''.join(rot(k*22.5,P('M114 276Q120 258 126 276Z' if k%2==0 else 'M115 276C113 266 124 266 119 258C129 264 122 270 125 276Z',(go,'#d9803a')[k%2])) for k in range(16))+c(25,go)+c(22,hi)
    s+=L('M108 294q4-4.500 8 0M124 294q4-4.500 8 0',dk,2.200)+L('M120 295L118 302H121M111 306Q120 313 129 306',dk,2)+O(106.500,302,3.200,'#eeb068')+O(133.500,302,3.200,'#eeb068')
    s+=rot(33,P('M117 274L118.500 208H121.500L123 274Z',cr,dk,1)+P('M120 189L127.500 210H112.500Z',rd,cr,1.500)+O(120,232,5.500,go,dk,1))+rot(213,P('M118 274L119 240H121L122 274Z',cr,dk,1)+P('M120 232a7 7 0 1 0 6 10a6 6 0 0 1-6-10Z',cr,dk,1))
    return full(nt,s+'</g>','<clipPath id="oro"><rect y="188" width="240" height="182"/></clipPath>')
def garda():
    """Sirmione: the castle standing in the lake, under a branch of lemons"""
    st='#f0c98e';lt='#fbe3b5';sh='#c98f5c';ds='#8a5638';w1='#1f9aa8';w2='#137c90';w3='#0c5f77';cr='#fdf6e2';le='#f7ce3e';lg='#2f7a4d';ld='#1d5a3c';dk='#16465a'
    s=stripes((0,'#ffe9b8'),(70,'#ffd9a0'),(112,'#ffc48b'))+O(172,112,24,'#fff6d6')
    s+=P('M0 150L34 96L58 118L92 74L124 112L150 92L196 134L240 104V200H0Z','#8fb0c4')+P('M92 74L104 88L96 94L88 86L80 92Z',cr)+P('M34 96L42 104L34 109L28 105Z',cr)+P('M0 172Q40 132 78 154Q124 126 160 156Q204 136 240 158V206H0Z','#5a89a3')+P('M0 186Q30 166 60 178Q100 170 128 184Q180 164 240 184V206H0Z','#3f7a72')
    s+=Rr(0,194,240,176,w1)
    s+=''.join(P(f'M{x} {y}V{y-h}L{x+h*.46:.1f} {y-2}Z',c)+P(f'M{x-1.5} {y-2}V{y-h*.8:.1f}L{x-h*.32:.1f} {y-2}Z',c)+P(f'M{x-h*.34:.1f} {y}H{x+h*.5:.1f}L{x+h*.34:.1f} {y+3}H{x-h*.2:.1f}Z',dk) for x,y,h,c in ())
    # swallow-tail battlements
    def mer(x,w,y,n,f=st,h=9):
        u=w/(2*n-1); return ''.join(P(f'M{x+2*i*u:.2f} {y}V{y-h}Q{x+2*i*u+u*.5:.2f} {y-h+1:.2f} {x+2*i*u+u/2:.2f} {y-h*.45:.2f}Q{x+2*i*u+u*.5:.2f} {y-h+1:.2f} {x+2*i*u+u:.2f} {y-h}V{y}Z',f) for i in range(n))
    def tower(x,w,y,b,n):
        o=Rr(x,y,w,b-y,st)+Rr(x+w*.66,y,w*.34,b-y,sh)+Rr(x,y,w*.12,b-y,lt)+Rr(x-3,y-9,w+6,10,lt)+Rr(x-3+(w+6)*.68,y-9,(w+6)*.32,10,st)+Rr(x-3,y+1,w+6,2.500,ds)+''.join(P(f'M{x-1+i*(w+2)/6:.1f} {y+3.500}h{(w+2)/9:.1f}v4q-{(w+2)/18:.1f} 3-{(w+2)/9:.1f} 0z',ds) for i in range(6))
        return o+mer(x-3,w+6,y-9,n)
    s+=P('M52 236L64 158L74 236Z','#2f5f4a')+P('M68 240L77 172L86 240Z','#3f7a5a')+P('M170 238L179 168L188 238Z','#2f5f4a')
    s+=tower(100,40,128,262,4)+''.join(P(f'M{x} {y+11}V{y+4}a3.500 3.500 0 0 1 7 0V{y+11}Z',ds) for x,y in ((108,146),(108,172),(123,158)))+L('M120 110V84',ds,2)+P('M121 85H144L138 91L144 97H121Z','#c23a2e')+L('M121 91H141',cr,2.500)
    s+=Rr(60,214,124,56,st)+Rr(60,214,124,4,lt)+mer(60,124,214,9,st)+''.join(Rr(x,y,8,3,sh) for x,y in ((72,228),(90,238),(146,226),(160,240),(74,250),(150,252)))
    s+=tower(38,30,196,274,3)+tower(172,30,188,274,3)+''.join(P(f'M{x} {y+10}V{y+4}a3 3 0 0 1 6 0V{y+10}Z',ds) for x,y in ((46,214),(181,206),(46,238),(181,232)))
    s+=P('M104 274V244a16 16 0 0 1 32 0V274Z',ds)+P('M109 274V246a11 11 0 0 1 22 0V274Z',dk)+L('M104 274V244a16 16 0 0 1 32 0V274',lt,2.500)
    # the lake
    s+=P('M0 272Q60 266 120 272T240 270V370H0Z',w2)+Rr(34,270,172,5,dk)
    s+=''.join(Rr(x,y,w_,3.600,c,1.800) for x,y,w_,c in ((40,279,26,st),(98,280,44,st),(174,279,26,st),(46,287,16,st),(106,288,30,lt),(178,287,16,st),(92,296,22,st),(124,297,18,lt),(108,305,24,st),(116,313,12,lt),(70,284,18,w1),(148,285,20,w1)))
    s+=P('M0 316Q60 304 120 316T240 314V370H0Z',w3)+''.join(L(f'M{x} {y}q6-5 12 0t12 0t12 0','#3fb3bd',2) for x,y in ((36,300),(172,302),(158,326),(34,350),(166,352),(92,360)))
    # a boat in front
    s+=P('M96 342H160Q154 354 142 354H112Q101 353 96 342Z','#a8322a')+Rr(96,340,64,4,cr,2)+L('M124 342V288',ds,2.600)+P('M127 338V288Q150 306 154 338Z','#f08a3c')+P('M127 338V288Q138 310 138 338Z','#f7a455')+P('M121 338V296Q106 314 101 338Z',cr)+Rr(100,358,54,3,'#d9643f',1.500)+Rr(112,364,32,2.600,'#f08a3c',1.300)
    # lemons
    lem=lambda x,y,r,k=1:at(P('M0-17C4-14 11-10 11 0C11 9 5 14 2 15L0 19L-2 15C-5 14-11 9-11 0C-11-10-4-14 0-17Z',le)+P('M0-17C4-14 11-10 11 0C11 9 5 14 2 15L0 19C6 8 6-6 0-17Z','#e3a92a')+L('M-6-3Q-6-8-3-11','#fff1ae',2.600),x,y,k,r)
    lf=lambda x,y,r,k=1,a=0:at(P('M0 0C-10-8-10-25 0-36C10-25 10-8 0 0Z',(lg,ld)[a])+P('M0 0C10-8 10-25 0-36Z',('#469463',lg)[a])+L('M0 0V-32',ld if not a else '#143f2a',1.200),x,y,k,r)
    s+=L('M20 4Q60 26 102 18Q150 6 222 26',ds,4)+L('M74 22Q80 32 78 40M146 13Q152 24 152 34M50 17Q46 26 47 32',ds,2.500)
    s+=''.join(lf(*q) for q in ((40,14,200,1,1),(62,20,150,1.050,0),(96,18,215,1.100,1),(100,18,140,1,0),(132,13,190,1,1),(128,14,60,.9,0),(168,14,150,1.100,1),(172,14,205,.95,0),(196,20,170,1.050,0),(204,20,120,1,1),(44,10,60,1,0),(78,18,40,.9,1),(110,14,-50,.9,1),(160,10,40,1,0),(190,14,-40,1,1)))
    s+=lem(78,56,8,1.050)+lem(152,50,-10,1.050)+lem(46,47,14,.9)+lem(190,54,6,.9)+''.join(at(ring0(5,P('M0 0C-5-3-4-9 0-10C4-9 5-3 0 0Z',cr))+O(0,0,2.200,le),x,y,.9) for x,y in ((112,24),(60,14),(180,12)))
    return full(w2,s)
def desiderio():
    n='#3a1838';go='#e3b04a';hi='#f5d98f'
    b=grid(n,34,34,star(17,17,8,5.500,2,'#a87f42')+O(0,0,1.500,'#a87f42')+O(34,0,1.500,'#a87f42')+O(0,34,1.500,'#a87f42')+O(34,34,1.500,'#a87f42'))
    arm=P('M112 176L98 98Q120 90 142 98L128 176Z',go,hi,2)+P('M114.500 172L103.500 102.500Q120 97 136.500 102.500L125.500 172Z','#b97f2a')
    g=lambda x,y,c,a=5.500:f'<ellipse cx="{x}" cy="{y}" rx="{a}" ry="{a*1.250}" fill="{hi}"/><ellipse cx="{x}" cy="{y}" rx="{a-1.500}" ry="{a*1.250-1.500}" fill="{c}"/>'+O(x-1.200,y-2,1,'#fff')
    def A(a,ln,c): return f'<g transform="rotate({a} 120 185) translate(120 185) scale(1 {ln}) translate(-120 -185)">'+arm+g(120,110,c[0],7)+g(111,124,c[1],4)+g(129,124,c[1],4)+g(120,137,c[2],6)+g(120,154,c[0],4.500)+O(108,109,2,C)+O(132,109,2,C)+O(113,144,1.600,C)+O(127,144,1.600,C)+'</g>'
    R,B_,G_,T='#b3262e','#2757a8','#2f8a5c','#58b5b8'
    m=A(180,1.450,(R,T,G_))+A(0,.95,(B_,R,T))+A(90,.95,(G_,B_,R))+A(270,.95,(G_,B_,R))
    m+=O(120,185,25,go,hi,2)+ring(12,O(120,164.500,2.200,C))+O(120,185,16.500,'#1c4a86',hi,1.500)+star(120,185,8,13,5.500,hi)+O(120,185,3,R)
    return med(b,f'<g transform="translate(0 -14)">{m}</g>')
def full(bg,s,d=''): return bg,s,d
def poly_(p,f,s='none',w=0): return f'<polygon points="{" ".join(f"{x:.2f},{y:.2f}" for x,y in p)}" fill="{f}" stroke="{s}" stroke-width="{w}" stroke-linejoin="round"/>'
def mosaico():
    """the eight-lozenge star floor: around every star, small squares and big ones, all of one side length"""
    dk='#4b3327';cr='#f3e6cc';oc='#d99a2b';rd='#b4512f';gn='#7d8a6c';og='#e08a44';sl='#8a97a0'
    n=27.500;a=n*(2+math.sqrt(2)); rot=lambda x,y:(120+(x-y)*math.sqrt(.5),185+(x+y)*math.sqrt(.5))
    e=[(n*math.cos(k*math.pi/4),n*math.sin(k*math.pi/4)) for k in range(8)]; add=lambda *v:(sum(p[0] for p in v),sum(p[1] for p in v)); o=''
    def tile_(pts,r,f):
        c=add(*pts);c=(c[0]/4,c[1]/4); ins=lambda d:[rot(c[0]+(x-c[0])*(r-d)/r,c[1]+(y-c[1])*(r-d)/r) for x,y in pts]
        return poly_(ins(.9),cr)+poly_(ins(4),dk)+poly_(ins(5.100),f)
    def leafy(): return ring0(8,P('M0-3C-6-9-6-18 0-25C6-18 6-9 0-3Z','#5f7a5c')+L('M0-5V-20',cr,1))+O(0,0,5.500,og)+O(0,0,2.300,rd)
    def wheel(): return O(0,0,24,rd,dk,1.300)+ring0(8,P('M0 0C8-5 12-15 6-23.200A24 24 0 0 0-4-23.600C3-15 4-7 0 0Z',oc))+O(0,0,4.500,sl,dk,1.200)
    def check(): return ''.join(Rr(-20+i*8,-20+j*8,8,8,(oc,rd)[(i+j)%2]) for i in range(5) for j in range(5))
    def knot(): return ''.join(f'<g transform="rotate({r})">'+L('M-15 0C-15-13 15-13 15 0C15 13-15 13-15 0Z',c,5)+L('M-15 0C-15-13 15-13 15 0C15 13-15 13-15 0Z',cr,1)+'</g>' for r,c in ((0,rd),(90,gn)))+O(0,0,3.500,oc)
    big=[wheel,leafy,check,leafy,knot]
    for i in range(-4,5):
        for j in range(-4,5):
            z=((i-.5)*a,(j-.5)*a); cx,cy=rot(i*a,j*a) # big square centred on the middle of the card
            for k in range(8): o+=tile_([z,add(z,e[k]),add(z,e[k],e[(k+1)%8]),add(z,e[(k+1)%8])],n*math.sin(math.pi/4)/2,[oc,gn,rd,og,gn,oc,sl,rd][(k+i+2*j)%8])
            for q,g in ((0,0),(2,1)):
                p=[add(z,e[q]),add(z,e[q],e[(q+1)%8]),add(z,e[q],e[(q+1)%8],e[(q-1)%8]),add(z,e[q],e[(q-1)%8])]; o+=tile_(p,n/2,cr); m=add(*p);x,y=rot(m[0]/4,m[1]/4)
                o+=at(ring0(4,P('M0 0C-5-3-5-7 0-8.500C5-7 5-3 0 0Z',gn))+O(0,0,1.800,rd) if (i+j+g)%2 else Rr(-6.500,-6.500,13,13,oc)+Rr(-3.500,-3.500,7,7,rd),x,y)
            p=[(i*a+x*n,j*a+y*n) for x,y in ((-1,-1),(1,-1),(1,1),(-1,1))]; o+=tile_(p,n,cr)
            f=big[(i-j)%5 if i+j==0 else (i*2+j*3)%5]; o+=at(f(),cx,cy,.78 if f is check else .88)
    return full(dk,o)
def organo():
    wi='#5c1d28';go='#dba945';hi='#f3d58d';gn='#6f9079';dg='#3f5a4c';si='#cfd6da';sh='#97a3ab';bk='#1f2422';wd='#b5793b'
    s=grid(wi,24,24,L('M0 6H12V18H24M12 6H24M0 18H6','#74303a',2.200)); b=s[1]
    b+=P('M34 92L120 26L206 92V98H34Z',go)+P('M50 90L120 37L190 90Z','#8e3b2a')+L('M44 92L120 33L196 92',hi,1.600)+''
    b+=O(120,69,15,hi)+O(120,69,12.500,'#33222a')+L('M112 76L127 61M128 76L113 61M120 58V66M116.500 61H123.500',go,2)
    b+=''.join(f'<g transform="translate({120+x*22} 82) scale({x} 1)">'+L('M0 3C14 6 22-4 14-9C8-12 4-4 11-3M20 4C28 5 34 2 37 6',go,2.600)+'</g>' for x in (-1,1))
    b+=Rr(34,97,172,5,hi)+Rr(36,102,168,14,'#2b3a52')+''.join(O(x,109,4,'#b43a2e',hi,1) for x in range(52,200,34))+''.join(Rr(x,106.500,14,5,go,2) for x in range(62,190,34))+Rr(34,116,172,5,go)
    b+=Rr(52,121,136,176,gn)+Rr(52,121,136,7,wd)
    def bay(x,w,y,bot,k,f=.5):
        r=w/2; o=P(f'M{x} {bot}V{y+r}A{r} {r} 0 0 1 {x+w} {y+r}V{bot}Z',bk)+L(f'M{x} {bot}V{y+r}A{r} {r} 0 0 1 {x+w} {y+r}V{bot}',hi,1.600); pw=(w-3)/k
        for i in range(k):
            d=abs(i-(k-1)/2)/(k/2); t=y+r*.55+d*(bot-y)*.300; px=x+1.500+i*pw
            o+=P(f'M{px+.4:.2f} {bot-9}V{t:.2f}Q{px+pw/2:.2f} {t-2.500:.2f} {px+pw-.4:.2f} {t:.2f}V{bot-9}L{px+pw/2:.2f} {bot-.5}Z',si)+Rr(round(px+pw*.62,2),round(t,2),round(pw*.28,2),round(bot-9-t,2),sh)
            o+=P(f'M{px+pw*.25:.2f} {bot-12}q{pw*.25:.2f}-5 {pw*.5:.2f} 0z',bk)
        m=y+(bot-y)*f; return o+P(f'M{x-1} {m-3}Q{x+w*.25} {m-8} {x+r} {m-4}Q{x+w*.75} {m-8} {x+w+1} {m-3}Q{x+w*.8} {m+4} {x+r} {m+6}Q{x+w*.2} {m+4} {x-1} {m-3}Z',go)+O(x+r,m-4,2.600,hi)
    b+=bay(103,34,134,292,5,.46)
    for x in (56,160): b+=Rr(x,133,24,20,dg)+Rr(x+3,136,18,14,'#58786a')+bay(x,24,160,222,4,.45)+bay(x,24,232,292,4,.45)
    for x in (83.500,142.500): b+=Rr(x,133,14,15,dg)+bay(x,14,155,206,3,.45)+Rr(x,213,14,15,dg)+bay(x,14,236,292,3,.45)
    for x in (36,190):
        b+=Rr(x,132,14,158,'#ecd6ab')+''.join(P(f'M{x} {y+11}L{x+14} {y}V{y+7}L{x} {y+18}Z',wd) for y in range(136,276,23))+P(f'M{x-3} 121H{x+17}L{x+14} 134H{x}Z',go)+L(f'M{x} 127q3.500 5 7 0q3.500 5 7 0',hi,1.300)+Rr(x-2,288,18,9,go)
    b+=Rr(33,297,174,6,hi)+Rr(35,303,170,30,'#8e3b2a')+''.join(Rr(x,307,46,22,'#ecd6ab')+Rr(x+3,310,40,16,dg)+star(x+23,318,8,7,3,go)+L(f'M{x+7} 318h7M{x+32} 318h7',go,2) for x in (43,97,151))+Rr(33,333,174,6,go)
    return full(wi,b,s[2])
def duomo():
    """the round Romanesque cathedral, seen from the square with the sun behind it"""
    import random; rnd=random.Random(4)
    st='#efe0c0';lt='#fbf0d8';sh='#cdb48c';dp='#a98a66';br='#a9452f';bd='#7c2f24';rf='#c4603e';dk='#3b2a3a';sk='#e8745a'
    s=stripes((0,'#d95f4c'),)+Rr(0,0,240,370,'#d95f4c')+O(120,140,136,'#e4735a')+O(120,140,112,'#ee8e69')+O(120,140,88,'#f8b27c')+O(120,140,66,'#fdd79a')
    s+=''.join(at(L('M-8-3Q-4-7 0 0Q4-7 8-3',dk,1.800),x,y,k) for x,y,k in ((52,40,1),(70,52,.8),(186,34,1),(170,50,.75),(196,56,.7),(60,28,.6)))
    # up is where the eye goes: every course of the drum bows upward, more so the higher it is
    def Y(x,y,r): return y-(320-y)*.070*math.sqrt(max(0,1-((x-120)/r)**2))
    def band(y0,y1,r,f,x0=-1,x1=1):
        xs=[120+r*math.sin(math.pi/2*(x0+(x1-x0)*k/40)) for k in range(41)]
        return P('M'+'L'.join(f'{x:.1f} {Y(x,y0,r):.1f}' for x in xs)+'L'+'L'.join(f'{x:.1f} {Y(x,y1,r):.1f}' for x in xs[::-1])+'Z',f)
    def stones(y0,y1,r,n,c):
        o=''
        for _ in range(n):
            a=rnd.uniform(-1.250,1.250); y=round(rnd.uniform(y0,y1)/6)*6+1; w=rnd.uniform(6,12)*math.cos(a); x=120+r*math.sin(a); o+=Rr(round(x-w/2,1),round(Y(x,y,r),1),round(w,1),3.600,rnd.choice(c),1)
        return o
    def win(a,y,r,w,h):
        c=math.cos(a); x=120+r*math.sin(a); y=Y(x,y,r); o=''
        for d,f in ((2.200,lt),(0,dk)): W_=(w/2+d)*c; o+=P(f'M{x-W_:.2f} {y+h:.2f}V{y+w/2:.2f}A{W_:.2f} {w/2+d:.2f} 0 0 1 {x+W_:.2f} {y+w/2:.2f}V{y+h:.2f}Z',f)
        return o+L(f'M{x-w*.75*c:.1f} {y+h+1:.1f}H{x+w*.75*c:.1f}',lt,2)
    R=70
    s+=band(92,226,R,st)+band(92,226,R,sh,.38,1)+band(92,226,R,lt,-1,-.72)+stones(140,212,R,64,('#dcc79f','#e3cfa8','#c9b086'))
    s+=''.join(L(f'M{120+R*math.sin(a):.1f} {Y(120+R*math.sin(a),126,R):.1f}V{Y(120+R*math.sin(a),216,R):.1f}',c,2.600*math.cos(a)+.6) for a,c in ((-1.120,sh),(-.75,sh),(-.38,sh),(0,sh),(.38,dp),(.75,dp),(1.120,dp)))
    s+=''.join(win(a,137,R,9.500,17) for a in (-.935,-.565,-.19,.19,.565,.935))+''.join(win(a,182,R,13,24) for a in (-.93,.93))
    # the brick crown
    s+=band(96,124,R+1.500,br)+band(96,124,R+1.500,bd,.4,1)
    for k in range(-13,14):
        a=k*.112; x=120+(R+1.500)*math.sin(a); c=math.cos(a); y=Y(x,113,R); s+=P(f'M{x-3*c:.2f} {y+9:.2f}V{y:.2f}A{3*c:.2f} 3 0 0 1 {x+3*c:.2f} {y:.2f}V{y+9:.2f}Z',lt if a<.6 else sh)
        s+=P(f'M{x-3.400*c:.2f} {y-11:.2f}L{x:.2f} {y-7.500:.2f}L{x+3.400*c:.2f} {y-11:.2f}Z','#d98a5a')
    s+=band(123,126,R+2,lt)+band(90,97,R+4,rf)+''.join(L(f'M{120+(R+4)*math.sin(a):.1f} {Y(120+(R+4)*math.sin(a),90,R+4):.1f}v7',bd,1.200) for a in [k*.13 for k in range(-11,12)])+band(88.500,91,R+4,'#e08a5f')
    # the low ring round it, with its tiled roof
    s+=P('M31 244Q36 226 54 218Q120 206 186 218Q204 226 209 244Q120 234 31 244Z',rf)+''.join(L(f'M{120+k*6.100:.1f} {213.500+abs(k)**2*.055:.1f}L{120+k*8.100:.1f} {239+abs(k)**2*.045:.1f}',bd,1.200) for k in range(-10,11))+L('M31 244Q120 234 209 244','#e08a5f',3)
    s+=P('M34 246Q120 236 206 246V326H34Z',st)+P('M160 241Q186 243 206 246V326H160Z',sh)+P('M34 246Q42 245 48 244V326H34Z',lt)
    s+=''.join(Rr(round(x,1),y,round(rnd.uniform(5,11),1),3.800,rnd.choice(('#dcc79f','#c9b086','#d9a07a','#e6d3ad')),1) for x,y in ((rnd.uniform(38,194),252+6*rnd.randint(0,11)) for _ in range(95)))
    for x in (55,185): s+=''.join(P(f'M{x-w} 292V{270}A{w} {w} 0 0 1 {x+w} 270V292Z',f) for w,f in ((9.500,lt),(6.500,dk)))+L(f'M{x} 264V292M{x-6} 280h12','#7b6276',1.200)
    # the baroque doorway
    s+=Rr(82,232,76,94,lt)+Rr(150,232,8,94,sh)+Rr(78,226,84,7,lt)+Rr(78,233,84,2.500,dp)+P('M86 226Q88 210 104 208Q108 198 120 198Q132 198 136 208Q152 210 154 226Z',lt)+P('M136 208Q152 210 154 226H142Q142 214 132 206Z',sh)+star(120,214,8,7,3,br)
    s+=''.join(O(x,y-9,3.200,lt)+P(f'M{x-3} {y}L{x-1.500} {y-7}H{x+1.500}L{x+3} {y}Z',lt)+Rr(x-4,y-1,8,4,sh) for x,y in ((84,223),(156,223),(120,195)))
    s+=''.join(Rr(x,240,8,82,st)+Rr(x+5.500,240,2.500,82,sh)+Rr(x-2,238,12,5,st)+Rr(x-2,318,12,6,st) for x in (87,145))+P('M100 324V262A20 20 0 0 1 140 262V324Z',sh)+P('M103 324V262A17 17 0 0 1 137 262V324Z',br)+P('M103 262A17 17 0 0 1 137 262Z','#f5c26b')+L('M120 246V262M110 249L115 262M130 249L125 262',dk,1.200)+Rr(103,261,34,3,lt)
    s+=L('M120 264V324',bd,2)+''.join(Rr(x,y,10,h_,bd,1) for x in (107,123) for y,h_ in ((269,20),(294,24)))+O(117,293,1.300,'#f5c26b')+O(123,293,1.300,'#f5c26b')
    # the square, its paving spreading out in rings from the round church
    s+=Rr(90,324,60,4,lt)+Rr(84,328,72,4,sh)+Rr(0,332,240,38,'#5b3a4c')+Rr(0,326,34,6,'#5b3a4c')+Rr(206,326,34,6,'#5b3a4c')+Rr(34,326,50,6,sh)+Rr(156,326,50,6,sh)
    s+=''.join(f'<ellipse cx="120" cy="322" rx="{r}" ry="{r*.30:.1f}" fill="none" stroke="#a8707a" stroke-width="1.500" clip-path="url(#pz)"/>' for r in (62,86,112,140,170))+f'<g clip-path="url(#pz)">'+''.join(L(f'M120 322L{120+200*math.cos(q):.1f} {322+60*math.sin(q):.1f}','#a8707a',1.300) for q in [math.pi*k/12 for k in range(1,12)])+'</g>'+Rr(84,326,72,6,lt)+Rr(84,330,72,2,sh)
    return full('#d95f4c',s,'<clipPath id="pz"><rect y="332" width="240" height="38"/></clipPath>')
def foro():
    st='#f3ead9';sh='#cdbfa9';rf='#b5583f';rd='#8f4030';dk='#5d5563'
    s=stripes((0,'#9fc6cf'),(46,'#c6dcd6'))+P('M0 92Q40 34 92 52Q140 22 178 50Q220 44 250 84V160H0Z','#3f6b4d')+P('M0 118Q50 72 104 88Q160 66 240 108V170H0Z','#2f5540')
    s+=''.join(O(x,y,r,c) for x,y,r,c in ((52,82,9,'#4c7a58'),(72,70,8,'#4c7a58'),(172,64,9,'#4c7a58'),(194,82,8,'#4c7a58'),(38,98,7,'#3f6b4d')))
    # temple
    s+=P('M72 100L120 72L168 100V105H72Z',rf)+P('M80 101L120 78L160 101Z',st)+L('M71 101L120 71L169 101',st,3)+star(120,93,8,5,2,rf)+O(120,66,2.500,st)+L('M120 72V66M114 62L120 67L126 62',st,2)
    s+=Rr(70,103,100,7,st)+Rr(74,110,92,44,dk)+Rr(113,122,14,32,'#3d3745')+''.join(Rr(x,110,6.500,44,st)+Rr(x+4.500,110,2,44,sh) for x in (75,90.200,105.400,128,143.200,158.400))
    for x in (34,176): s+=P(f'M{x-3} 122L{x+15} 110L{x+33} 122Z',rf)+Rr(x-2,122,34,5,st)+Rr(x,127,30,30,dk)+''.join(Rr(x+i*8.400,127,4.600,30,st) for i in range(4))
    # terrace and stairs
    s+=Rr(28,154,184,8,st)+Rr(28,162,184,30,sh)+''.join(P(f'M{x} 190V176a5.500 5.500 0 0 1 11 0V190Z',dk) for x in (36,52,68,84,145,161,177,193))+Rr(28,190,184,5,st)
    s+=P('M104 154H136L142 197H98Z',st)+''.join(L(f'M{104-i*.75:.2f} {158+i*5}H{136+i*.75:.2f}',sh,1.500) for i in range(8))
    # paving in perspective, then the two porticoes
    s+=P('M62 195H178L300 372H-60Z','#ded2bd')+''.join(L(f'M{120+k*9.700:.1f} 195L{120+k*30:.1f} 372','#bfb09a',1) for k in range(-6,7))+''.join(L(f'M-60 {y}H300','#bfb09a',1) for y in (201,209,219,231,246,265,289,320,357))
    pv=lambda t:195+(372-195)*t
    for m in (1,-1):
        f=f'<g transform="translate({0 if m==1 else 240} 0) scale({m} 1)">'
        f+=P('M62 190L-10 372H-40V186H62Z','#6d6370')
        for t in (0,.06,.13,.21,.31,.43,.58,.77):
            y=pv(t); x=64-(y-195)*.420; hh=20+(y-195)*.330; w=3+(y-195)*.036; f+=Rr(round(x-w,1),round(y-hh,1),round(w,1),round(hh,1),st)+Rr(round(x-w*.32,1),round(y-hh,1),round(w*.32,1),round(hh,1),sh)+Rr(round(x-w*1.250,1),round(y-hh-w*.300,1),round(w*1.500,1),round(w*.450,1),st)
        f+=P('M66 170L66 176L-40 316V292Z',st)+P('M66 170L-40 292V196L46 158Z',rf)+''.join(L(f'M{66-i*13} {170+i*15}L{46-i*17} {158+i*8}',rd,1.400) for i in range(0,8))+'</g>'
        s+=f
    return full('#2f5540',s)
def teatro():
    bg='#1f5560';st='#f4ead6';sh='#cbbd9f';md='#e2d5ba';dk='#143a43';rd='#a5402f';go='#d9a441'
    s=stripes((0,bg))+Rr(0,0,240,370,bg)+''.join(star(x,y,4,3.600,1.200,'#4f8791') for x,y in ((44,22),(82,14),(120,24),(158,14),(196,22),(62,40),(178,40),(101,38),(139,38)))
    s+=Rr(34,64,172,136,md)
    def order(y,h,xs,ped):
        o=''
        for x in xs:
            o+=Rr(x,y,26,h,dk)+Rr(x+8,y+h*.30,10,h*.70,rd)+P(f'M{x-3} {y-3}'+(f'L{x+13} {y-13}L{x+29} {y-3}Z' if ped=='t' else f'Q{x+13} {y-16} {x+29} {y-3}Z' if ped=='o' else f'V{y-7}H{x+29}V{y-3}Z'),st,sh,1)
            o+=''.join(Rr(x+q,y-3,4.600,h+3,st)+Rr(x+q+3.200,y-3,1.400,h+3,sh)+Rr(x+q-1.200,y-4,7,3,go) for q in (-2.500,24))
        return o
    xs=(40,74.500,139.500,174)
    s+=order(78,22,xs,'f')+Rr(32,60,176,6,st)+Rr(32,102,176,6,st)+Rr(32,108,176,2.500,sh)+order(122,26,xs,'o')+Rr(32,150,176,6,st)+Rr(32,156,176,2.500,sh)+order(171,29,xs,'t')
    s+=P('M103 200V84A17 17 0 0 1 137 84V200Z',dk)+L('M103 200V84A17 17 0 0 1 137 84V200',st,4)+P('M108 200V176a12 12 0 0 1 24 0V200Z',rd)+Rr(114,142,12,5,go)+O(120,115,4.500,st)+P('M113.500 142Q113 122 120 121Q127 122 126.500 142Z',st)+L('M121 124L128 132M119 124L113 131',st,2.400)
    s+=Rr(28,199,184,7,st)+Rr(28,206,184,12,sh)+''.join(P(f'M{x} 218v-6a4 4 0 0 1 8 0v6z',dk) for x in range(35,206,18))
    # the seats: half rings opening to the stage
    s+='<g clip-path="url(#tea)">'
    for i,r in enumerate(range(150,38,-9)): s+=O(120,218,r,(st,md)[i%2],sh,1)
    s+=O(120,218,38,go)+O(120,218,34,'#e9c987')+''.join(f'<circle cx="120" cy="218" r="{r}" fill="none" stroke="#c98f3c" stroke-width="1.300"/>' for r in (26,17,8))
    s+=O(120,218,96,'none',dk,5)+''.join(L(f'M{120+41*math.cos(q):.1f} {218+41*math.sin(q):.1f}L{120+150*math.cos(q):.1f} {218+150*math.sin(q):.1f}',dk,3) for q in [math.pi*k/6 for k in range(1,6)])
    s+=O(120,218,151.500,'none',go,4)+'</g>'
    return full(bg,s,'<clipPath id="tea"><rect x="0" y="218" width="240" height="152"/></clipPath>')
def vittoria():
    bg='#dda63e';b1='#24594f';b2='#3b7a69';b3='#173e39';hi='#7fb09a';cr='#fbf0d2';rd='#8f2f27';go_='#f6dc92'
    s=grid(bg,26,26,O(13,13,1.500,'#c68d2c')); o=s[1]+O(120,150,84,'#ebc169')+f'<circle cx="120" cy="150" r="79" fill="none" stroke="{cr}" stroke-width="1.600"/>'
    # far wing, near wing (she faces right)
    o+=P('M116 108C112 88 116 74 128 66C134 82 132 100 126 114Z',b3)
    w='M112 120C100 98 92 74 74 72C56 72 50 96 48 124C46 160 42 190 36 214C50 210 60 200 66 190C70 196 76 184 80 172C86 176 90 164 92 156C100 158 108 142 112 120Z'
    o+=P(w,b2)+L('M106 118C96 98 88 82 74 81C62 82 58 100 56 122',hi,2.600)
    o+=''.join(L(d,b3,1.800) for d in ('M58 128C57 156 52 184 46 202','M66 126C66 152 64 174 60 190','M75 124C76 144 74 164 71 180','M84 124C86 140 85 152 82 166','M93 126C95 136 95 146 93 152','M56 122C66 130 84 132 100 126','M60 108C70 116 86 118 100 116'))
    # shield on her knee
    o+=f'<g transform="rotate(24 172 160)"><ellipse cx="172" cy="160" rx="22" ry="42" fill="{rd}"/><ellipse cx="172" cy="160" rx="18" ry="37" fill="{cr}"/>'+''.join(L(f'M{172-u} {y}H{172+u}','#c9973f',2) for y,u in ((140,9),(149,12),(158,8),(167,12),(176,7)))+'</g>'
    # gown
    o+=P('M110 190C104 220 100 252 100 300H148C150 280 158 262 160 240C160 222 150 204 142 190Z',b1)
    o+=''.join(L(d,c,2.200) for d,c in (('M114 204C108 236 108 268 108 296',b3),('M122 206C116 240 116 270 117 297',hi),('M130 206C126 240 126 268 127 297',b3),('M138 204C142 226 138 262 136 297',hi),('M146 206C156 226 150 256 144 294',b3)))
    # raised foot on the helmet
    o+=P('M150 300C150 286 158 280 168 281C178 282 183 290 184 300Z',rd)+P('M160 281C166 270 178 272 186 278C178 279 172 281 168 284Z',cr)+P('M140 262C152 268 160 272 164 282H150C146 276 142 270 140 262Z',b1)
    o+=P('M108 118C104 142 104 168 108 192C120 200 134 200 146 192C146 170 144 146 140 122C132 112 116 110 108 118Z',b2)
    o+=P('M106 116C116 132 132 134 144 150L143 162C128 150 112 142 105 128Z',b1)+L('M108 132C120 140 134 146 143 158M106 146C118 156 132 162 145 172',b3,1.800)
    o+=P('M102 184C116 178 136 190 152 190C152 200 146 208 136 208C122 208 110 204 100 198Z',b3)+L('M104 190C118 188 132 200 148 197',hi,1.800)
    # arms, neck, head
    o+=L('M138 124C150 130 160 128 178 124',b2,8.500)+L('M178 124L186 128',b2,5.500)+L('M112 126C112 142 124 154 154 160',hi,9)+L('M112 126C112 142 124 154 154 160',b2,7)+L('M154 160L161 158',b2,5.500)+L('M160 160L168 152',rd,2.200)
    o+=P('M118 116L120 98H132L134 116Q126 122 118 116Z',b2)+P('M116 82C116 68 126 62 136 66C143 69 145 76 143.500 82L147 89L143 91C143 98 139 102 131 101C121 100 116 92 116 82Z',b2)
    o+=P('M143 77C141 72 133 74 128 82C126 90 121 92 116 91C109 84 110 68 120 62C130 56 143 60 145 70Z',b3)+O(112.500,80,6.500,b3)+L('M113 71C122 64 134 63 144 71',go_,2.400)+L('M137 82h4',b3,1.800)+L('M139 94h4',b3,1.300)
    # plinth
    o+=Rr(86,299,104,9,cr)+Rr(92,308,92,24,rd)+f'<text x="138" y="325" font-family="Cinzel,Georgia,serif" font-weight="700" font-size="14" letter-spacing="2" text-anchor="middle" fill="{cr}">BRIXIA</text>'+Rr(84,332,108,8,cr)+L('M31 340H209',rd,2)+Rr(0,340,240,30,rd)+''.join(P(f'M{x} 355l7-6l7 6l-7 6z',go_) for x in range(36,204,22))
    return full(bg,o,s[2])
def lion(c,claw,eye='#fff'):
    """a lion rampant facing left, about 100 wide and 124 tall, drawn round 0,0"""
    z=lambda d,w:L(d,c,w)
    claws=lambda x,y,a:f'<g transform="translate({x} {y}) rotate({a})">'+O(0,0,6,c)+''.join(P(f'M{-2.300+i*0} -4L{i*4.600} -12L{2.300} -4Z',claw,'none',0,f'transform="rotate({i*30})"') for i in (-1,0,1))+'</g>'
    o=L('M22 30C44 34 52 14 42-2C34-14 46-28 40-42',claw,6)+P('M40-36C30-44 34-58 44-62C42-54 52-50 48-40C46-34 42-34 40-36Z',claw)+P('M42-2C50-4 56-10 55-18C50-14 44-14 40-8Z',claw)
    o+=claws(-46,-26,-70)+claws(-40,8,-100)+claws(-34,46,-100)+claws(8,60,-120)
    o+=z('M-2-14C-18-12-30-26-44-26',11)+z('M-2 0C-16 8-26 0-38 7',11)
    o+=P('M-16-32C-20-10-12 8 0 16C2 30 10 42 24 38C38 32 34 12 26 0C20-10 20-24 14-34Z',c)
    o+=z('M12 28C-2 26-12 34-18 42L-32 46',12)+z('M24 30C34 42 26 48 20 52L10 59',12)
    o+=P('M6-66L12-58L21-60L20-51L29-47L23-40L29-32L20-30L20-21L11-25L4-17L-1-25L-9-22L-9-31L-14-34Z',c)
    o+=P('M-20-54C-18-62-6-68 6-64C16-60 18-44 8-36C0-30-12-32-14-38L-24-39C-28-41-28-46-24-48Z',c)+P('M3-64L10-70L12-60Z',c)
    o+=P('M-14-39C-20-34-28-34-31-28C-26-29-24-26-20-28C-16-30-12-34-10-38Z',claw)+O(-10,-52,3,eye)+O(-10.800,-52,1.300,'#111')+O(-25,-46.500,2.200,claw)
    return o+L('M10-52C14-46 12-40 8-36M-6 0C2 10 8 12 14 12M20 18C26 24 24 32 20 36',eye,1.500)
def stemma():
    bg='#7fb3cf';bl='#1f4fa0';rd='#b5302a';go='#e8bd4c';w='#fdf8ea';gn='#3f7a48';dk='#1c2436'
    s=grid(bg,28,28,at(P('M0-6L6 0L0 6L-6 0Z','#93c2da'),14,14)); o=s[1]
    # crown of the province, with oak and laurel
    oak=''.join(at(P('M0 0C-5-3-8-3-7-8C-11-10-9-14-6-15C-7-20-2-22 0-26C2-22 7-20 6-15C9-14 11-10 7-8C8-3 5-3 0 0Z',(gn,'#569059')[i%2]),x,y,.82,r) for i,(x,y,r) in enumerate(((108,60,-20),(98,54,-34),(88,52,-52),(78,56,-74),(70,64,-98),(63,74,-120),(100,64,-62),(86,64,-92),(76,74,-122))))+''.join(at(O(0,0,3.200,go)+P('M-3.600-1Q0-6 3.600-1Z','#8a5a2a'),x,y) for x,y in ((84,60),(70,78),(96,46)))
    lau=''.join(at(leaf(('#8c9a3a','#a7b04a')[i%2],'#5f6b22',24,6),x,y,.95,r) for i,(x,y,r) in enumerate(((132,60,20),(142,54,34),(152,52,52),(162,56,74),(170,64,98),(177,74,120),(140,64,62),(154,64,92),(164,74,122))))+''.join(O(x,y,2.400,go) for x,y in ((156,60),(170,78),(144,46)))
    o+=oak+lau+P('M78 74Q120 88 162 74L158 96Q120 109 82 96Z',go,'#a8762a',1.500)+L('M80 79Q120 93 160 79M83 92Q120 105 157 92','#fbe6a6',1.800)+f'<ellipse cx="100" cy="90" rx="6" ry="4" fill="{gn}"/><ellipse cx="140" cy="90" rx="6" ry="4" fill="{gn}"/>'+P('M120 86l6 6l-6 6l-6-6z',rd)+''.join(O(x,y,2,w) for x,y in ((88,86),(111,92.500),(129,92.500),(152,86)))
    sh='M46 118H194V262C194 290 172 296 146 297C132 298 124 304 120 318C116 304 108 298 94 297C68 296 46 290 46 262Z'
    d=s[2]+f'<clipPath id="shd"><path d="{sh}"/></clipPath>'
    q=Rr(46,118,74,46,go)+Rr(46,164,74,46,rd)+Rr(120,118,74,92,bl)+Rr(46,210,74,110,bl)+Rr(120,210,74,110,bl)
    eagle=lambda c,k:O(0,-15,4,c)+P('M-3-16L-10-14L-3-12Z',k)+P('M0-13C6-10 6 4 0 12C-6 4-6-10 0-13Z',c)+''.join(f'<g transform="scale({m} 1)">'+P('M3-8C10-20 20-20 23-14C21-13 22-8 20-6C20-2 17 0 15 2C13 6 10 5 8 6L3 4Z',c)+L('M4 7L10 13M7 10L6 15',k,1.800)+'</g>' for m in (1,-1))+P('M0 8L7 21L2 18L0 23L-2 18L-7 21Z',c)
    q+=at(eagle('#1d1d22',rd),82,141,.98)+''.join(star(x,y,6,7.500,4,w) for x,y in ((59,177),(79,177),(69,195)))
    q+=P('M128 212Q172 176 200 200V210H128Z',gn)+at(eagle('#7b4526',go),171,142,.85)+at(P('M-18-4C-10-9 6-8 14-6L20-14L26-13L24-7L18-2L16 12H12L11 3H-8L-10 13H-14L-15 3C-20 3-21-2-18-4Z',w)+L('M21-14C20-20 13-19 14-14','#d9c79a',2),172,181,.8)
    q+=P('M60 258A22 22 0 0 0 104 258A25 25 0 0 1 60 258Z',w)+star(82,254,8,12,5,go)+at(lion(w,'#c9d6e6',bl),166,262,.5)
    o+=f'<path d="{sh}" fill="{go}" stroke="{go}" stroke-width="7" stroke-linejoin="round"/><g clip-path="url(#shd)">{q}<path d="M120 118V320M46 210H194" stroke="{go}" stroke-width="1.600"/></g><path d="{sh}" fill="none" stroke="{dk}" stroke-width="1.500"/>'
    e='M90 170H150V228C150 241 140 243 131 244C125 245 122 248 120 253C118 248 115 245 109 244C100 243 90 241 90 228Z'
    o+=f'<path d="{e}" fill="{w}" stroke="{go}" stroke-width="3.500"/>'+at(lion(bl,rd),120,208,.53)
    o+=at(P('M-5 0Q0-5 5 0Q0 5-5 0Z',go)+L('M-52 0H-10M10 0H52',go,1.800),120,343)+at(L('M-52 0H52',go,1.800),120,24)
    return full(bg,o,d)
def loggia():
    bg='#d8806c';st='#fbf1dd';sh='#d9c7a8';md='#ebdcc0';dm='#6f8ea3';dd='#55748a';wn='#2d5670';dk='#5b3a3c'
    s=Rr(0,0,240,370,bg)+O(178,52,19,'#fbe3b0')+''.join(P(f'M{x} {y}q4-9 13-6q7-9 16-1q10-3 11 7z','#eda694') for x,y in ((40,60),(96,36),(156,88)))
    s+=P('M52 146C54 100 84 78 104 76H136C156 78 186 100 188 146Z',dm)+P('M136 76C156 78 186 100 188 146H160C160 110 150 88 130 76Z',dd)+''.join(L(d,'#93adbd',1.500) for d in ('M112 76C94 90 82 116 80 146','M116 76C108 92 102 118 101 146','M120 76V146','M124 76C132 92 138 118 139 146','M128 76C146 90 158 116 160 146'))+Rr(102,71,36,6,st)
    for x in (45,195): s+=P(f'M{x-3} 146L{x} 104L{x+3} 146Z',st)+O(x,103,2.200,st)
    for x in (62,97,143,178): s+=O(x,133,2.600,st)+P(f'M{x-3} 147Q{x-4} 137 {x} 136Q{x+4} 137 {x+3} 147Z',st)
    s+=Rr(42,146,156,5,st)+Rr(45,151,150,9,md)+Rr(38,160,164,5,st)+Rr(40,165,160,3,sh)+Rr(44,168,152,62,md)
    s+=''.join(Rr(x,168,5.500,62,st)+Rr(x+4,168,1.500,62,sh)+Rr(x-1.500,168,8.500,4,st) for x in (45,92.500,142,189.500))
    for x in (61,109.500,158): # windows
        s+=P(f'M{x-5} 178L{x+10.500} 170.500L{x+26} 178Z',st,sh,1)+Rr(x-2,179,25,47,st)+Rr(x+1.500,183,18,43,wn)+L(f'M{x+10.500} 183V226M{x+1.500} 197H{x+19.500}M{x+1.500} 211H{x+19.500}','#8fb2c2',1.200)+''.join(O(x+u,205,2.400,sh) for u in (-5.500,26.500))
    s+=Rr(36,230,168,6,st)+Rr(38,236,164,12,md)+''.join(O(x,242,1.800,dk) for x in range(47,200,11))+Rr(34,248,172,4,st)+Rr(38,252,164,66,md)
    for x in (47,99,151): s+=P(f'M{x-3} 318V278A24.500 24.500 0 0 1 {x+45} 278V318Z',st)+P(f'M{x+2} 318V278A19 19 0 0 1 {x+40} 278V318Z',dk)+P(f'M{x+8} 318V282A13 13 0 0 1 {x+34} 282V318Z','#7d5250')+Rr(x-3,277,6,3.500,sh)+Rr(x+39,277,6,3.500,sh)
    s+=''.join(O(x,260,3.200,sh)+O(x,260,1.500,dk) for x in (45,95,147,196))+''.join(Rr(x,252,7,66,st)+Rr(x+5.200,252,1.800,66,sh)+Rr(x-1.500,252,10,4,st)+Rr(x-1.500,314,10,5,st) for x in (36,92.500,144.500,197))
    s+=Rr(30,318,180,5,st)+Rr(0,323,240,47,'#a9584d')+''.join(L(f'M{120+k*13} 323L{120+k*24} 370','#c4766a',1.200) for k in range(-8,9))+L('M0 331H240M0 342H240M0 357H240','#c4766a',1.200)
    return full(bg,s)
def symbol():
    sk='#f2b98f';gl='#1f4a5c';g2='#2f6d80';lt='#6fb3bd';fr='#dfe8ea';fs='#a9bcc4';pk='#e3a79a';w='#fdf3e2';dk='#3b4a55'
    s=stripes((0,'#f7d9ae'),(54,'#f6cda0'),(112,sk))+O(66,62,20,'#fff3d6')+P('M0 178Q46 118 96 150Q150 104 250 146V260H0Z','#7f9c86')+P('M0 206Q60 164 120 186T240 180V270H0Z','#5b8068')
    s+=''.join(Rr(x,y,w_,240-y,c)+P(f'M{x-2} {y}h{w_+4}l-4-6h-{w_-4}z','#b5583f') for x,y,w_,c in ((32,214,20,'#efd9b8'),(54,222,16,w),(178,216,16,'#efd9b8'),(196,208,18,w)))+Rr(0,238,240,40,'#6d9468')
    # tower: a wide front and a narrow side
    s+=P('M62 40L96 34V252L62 242Z',g2)+P('M96 34H182V250H96Z',gl)+P('M62 242L96 252L182 250L150 270H104Z',fs)+P('M104 270H150L143 292H112Z',dk)
    s+=P('M96 96H182V120L96 176Z',g2,'none',0,'opacity=".9"')+P('M96 200L182 146V168L96 224Z',lt,'none',0,'opacity=".55"')+P('M62 120L96 112V150L62 162Z',lt,'none',0,'opacity=".5"')
    s+=''.join(L(f'M{x} 34V251','#5c94a3',1) for x in (107,118,129,140,151,162,173))+''.join(L(f'M62 {y+6}L96 {y}H182','#5c94a3',1) for y in range(52,250,12))+L('M73 39V244M84 37V247','#5c94a3',1)
    s+=P('M58 36L94 29H186V38H96L58 45Z',fr)+P('M60 84L96 77H184V88H96L60 95Z',fr)+''.join(Rr(x,41,8,8,'#122f3c') for x in range(99,178,11))+Rr(93,31,6,222,fr)+Rr(179,34,5,218,fr)+Rr(60,40,3.500,204,fs)
    s+=''.join(P(f'M{x} {y}h9l2 6h-9z',w) for x,y in ((130,112),(152,184),(108,232)))
    # the round striped base
    s+=f'<ellipse cx="122" cy="290" rx="84" ry="22" fill="{dk}"/><ellipse cx="122" cy="290" rx="58" ry="13" fill="{fs}"/>'+P('M104 262H150L140 296H114Z',dk)
    for i in range(7): s+=P(f'M38 {290+i*6}A84 22 0 0 0 206 {290+i*6}V{297+i*6}A84 22 0 0 1 38 {297+i*6}Z',(w,pk)[i%2])
    s+=''.join(Rr(x,y,10,11,gl) for x,y in ((48,311),(70,319),(94,323),(140,323),(164,319),(186,311)))+Rr(113,324,18,24,gl)+L('M122 324V348',lt,1.200)+L('M38 290A84 22 0 0 0 206 290',fr,3)
    s+=P('M0 330Q30 322 44 336Q80 360 122 360Q170 360 200 336Q214 322 240 330V370H0Z','#89a87a')+''.join(O(x,y,r,c) for x,y,r,c in ((38,318,9,'#4c7a58'),(48,330,8,'#5f8f62'),(202,318,9,'#4c7a58'),(194,331,8,'#5f8f62')))+L('M70 366L122 352L174 366',w,2.400)
    return full('#89a87a',s)
B=[('stemma','Stemma','Arms of the Province of Brescia',stemma),('mosaico','Mosaico','Roman mosaic floor',mosaico),('duomo','Duomo Vecchio','The round Old Cathedral',duomo),
('foro','Foro','The forum of Roman Brixia',foro),('teatro','Teatro','The Roman theater',teatro),('vittoria','Vittoria','The Winged Victory',vittoria),
('desiderio','Desiderio','The jewelled cross in Santa Giulia',desiderio),('organo','Organo','The organ of San Giuseppe',organo),('orologio','Orologio','The clock of Piazza della Loggia',orologio),
('loggia','Loggia','Palazzo della Loggia, the town hall',loggia),('garda','Garda','Sirmione castle on Lake Garda',garda),('symbol','Symbol','The glass tower of modern Brescia',symbol)]
if __name__=='__main__':
    s=''
    for i,(a,n,t,f) in enumerate(B):
        bg,b,d=f(); s+=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="31.300 0 177.400 369" width="400" height="832"><defs>{d}</defs><rect width="240" height="370" fill="{bg}"/>{b}</svg>'
    open('/tmp/x.html','w').write('<meta charset="utf-8"><style>body{margin:0;display:flex;flex-wrap:wrap;width:2400px}svg{display:block}</style>'+s)
    subprocess.run('google-chrome --headless --no-sandbox --force-device-scale-factor=1 --window-size=2400,1664 --screenshot=/tmp/x.png file:///tmp/x.html',shell=True,capture_output=True)
    from PIL import Image
    im=Image.open('/tmp/x.png').convert('RGB'); im.resize((1800,1248),Image.LANCZOS).save('/tmp/backs.png')
    for i,x in enumerate(B): im.crop((i%6*400,i//6*832,i%6*400+400,i//6*832+832)).resize((300,624),Image.LANCZOS).save(OUT+x[0]+'.webp',quality=82,method=6)
    q=repr
    open(HERE+'/../src/backs.ts','w').write('// Made by tools/make_backs.py. The first is the default.\nexport interface Back { id: string; name: string; note: string }\nexport const BACKS: Back[] = [\n'+''.join(f'  {{ id: {q(a)}, name: {q(n)}, note: {q(t)} }},\n' for a,n,t,_ in B)+'];\nexport const backUrl = (id: string) => new URL(`${import.meta.env.BASE_URL}backs/${id}.webp`, document.baseURI).href;\n')

"""The six Brescian tables: seamless textures, all made here. Everything repeats every S pixels."""
import cv2,numpy as np,os,math,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); OUT=os.path.dirname(os.path.abspath(__file__))+'/../public/tables/'; S=768
def noise(seed,lo,hi,ax=1,ay=1):
    """seamless noise holding only the waves between lo and hi per tile"""
    r=np.random.default_rng(seed); f=np.fft.fft2(r.standard_normal((S,S))); k=np.fft.fftfreq(S)*S; q=np.hypot(k[None]*ax,k[:,None]*ay); f*=(q>=lo)*(q<=hi)/np.maximum(q,1); n=np.fft.ifft2(f).real.astype(np.float32); return n/n.std()
yy,xx=np.mgrid[0:S,0:S].astype(np.float32)
def col(rgb,l): return np.float32(rgb[::-1])[None,None]*l[...,None]
def save(n,im,q=80): cv2.imwrite(f'{OUT}{n}.webp',np.clip(im,0,255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,q])
def mask(draw):
    """anything drawn near an edge comes back on the other side"""
    m=np.zeros((S*3,S*3),np.uint8); draw(m); o=np.zeros((S,S),np.float32)
    for i in range(3):
        for j in range(3): o=np.maximum(o,m[i*S:i*S+S,j*S:j*S+S].astype(np.float32))
    return cv2.GaussianBlur(np.tile(o,(3,3)),(0,0),.9)[S:2*S,S:2*S]/255
def pts(m,p,f=True,w=3,c=255):
    p=np.int32(np.round(np.float32(p)*8)); (cv2.fillPoly(m,[p],c,cv2.LINE_AA,3) if f else cv2.polylines(m,[p],True,c,w,cv2.LINE_AA,3))
def star(m,x,y,n,a,b,rot=0): pts(m,[(x+S+(a if i%2==0 else b)*math.sin(rot+math.pi*i/n),y+S-(a if i%2==0 else b)*math.cos(rot+math.pi*i/n)) for i in range(2*n)])
emboss=lambda h,k=1:(np.roll(h,1,0)-np.roll(h,-1,0)+np.roll(h,1,1)-np.roll(h,-1,1))*k
# Lago: damask cloth in the turquoise of the lake
def d(m):
    for i in range(5):
        for j in range(5):
            for ox,oy in ((0,0),(S/8,S/8)):
                x,y=i*S/4+ox,j*S/4+oy; pts(m,[(x+S+82*a,y+S+82*b) for a,b in ((0,-1),(1,0),(0,1),(-1,0))],False,4); star(m,x,y,8,40,17)
                for q in range(4): a=q*math.pi/2+math.pi/4; star(m,x+58*math.sin(a)*.72,y+58*math.cos(a)*.72,4,9,4)
w=np.sin(xx*2*np.pi*192/S)*.5+np.sin(yy*2*np.pi*192/S)*.5; m=mask(d)
save('lago',col((22,112,130),1+.045*noise(1,1,6)+.05*noise(2,90,300)+.05*w+m*(.125+.04*np.sin((xx+yy)*2*np.pi*128/S))))
# Solario: the painted night of Santa Maria in Solario
def d(m):
    for i in range(6):
        for j in range(6): star(m,i*S/6+(S/12 if j%2 else 0),j*S/6,8,19,6.500)
m=mask(d); wear=np.clip(.80+.20*noise(4,4,60),.25,1); b=col((30,52,112),1+.10*noise(3,1,8)+.055*noise(5,30,250)); cr=np.exp(-np.abs(noise(6,2,14))*38)*np.clip(noise(7,1,4),0,1); b*=(1-.28*cr)[...,None]
save('solario',b*(1-(m*wear*.72)[...,None])+col((214,168,84),1+.08*noise(8,40,250))*(m*wear*.72)[...,None])
# Botticino: the honey marble quarried just outside the city
def cloud(seed,lo,hi,pw):
    g=np.random.default_rng(seed); f=np.fft.fft2(g.standard_normal((S,S))); k=np.fft.fftfreq(S)*S; q=np.hypot(k[None]+.55*k[:,None],k[:,None]*1.5); f*=(q>=lo)*(q<=hi)/np.maximum(q,1)**pw; n=np.fft.ifft2(f).real.astype(np.float32); return n/n.std()
T=S//4; tx,ty=(xx//T).astype(int),(yy//T).astype(int); g=np.random.default_rng(9); l=np.zeros((S,S),np.float32); v=l.copy(); h=l.copy(); A,B_,C_=[cloud(q,1.5,200,1.9) for q in (51,52,53)]; D=cloud(54,1,90,1.7)
for i in range(4):
    for j in range(4): # every slab is its own piece of stone
        a,b=g.integers(0,S,2); q=(slice(i*T,i*T+T),slice(j*T,j*T+T)); R=lambda z:np.roll(z,(a,b),(0,1))[q]; tone=1+g.uniform(-.045,.045)
        l[q]=tone*(1+.055*R(D)); v[q]=np.exp(-np.abs(R(A))*26)*np.clip(.5+.6*R(C_),0,1)+.5*np.exp(-np.abs(R(B_))*40); h[q]=np.exp(-np.abs(R(C_)-.8)*20)
jo=np.minimum(np.minimum(xx%T,T-1-xx%T),np.minimum(yy%T,T-1-yy%T)); l*=np.where(jo<1.5,.66,np.where(jo<4,1.05,1))*(1+.012*noise(13,60,300))
save('botticino',col((166,139,107),l*(1-.36*np.clip(v,0,1)))+col((226,200,164),h*.12))
# Simona: Val Camonica's violet stone, pecked like the rocks at Capo di Ponte
def rosa(m,x,y,r):
    pts(m,[(x+S+(r*.72+r*.26*math.cos(4*t))*math.cos(t),y+S+(r*.72+r*.26*math.cos(4*t))*math.sin(t)) for t in [k*math.pi/60 for k in range(120)]],False,7)
    for a,b in [(0,0)]+[(r*.60*math.cos(k*math.pi/2),r*.60*math.sin(k*math.pi/2)) for k in range(4)]+[(r*.70*math.cos(k*math.pi/2+math.pi/4),r*.70*math.sin(k*math.pi/2+math.pi/4)) for k in range(4)]: cv2.circle(m,(int(x+S+a),int(y+S+b)),int(r*.085),255,-1,cv2.LINE_AA)
def ln(m,x,y,k,l): [cv2.polylines(m,[np.int32([(x+S+a*k,y+S+b*k) for a,b in p])],False,255,7,cv2.LINE_AA) for p in l]
man=[[(0,-8),(0,6)],[(-9,-16),(-9,-6),(9,-6),(9,-16)],[(-7,16),(-7,6),(7,6),(7,16)]]; deer=[[(-13,0),(9,0),(14,-9)],[(-12,0),(-12,11)],[(-7,0),(-7,11)],[(4,0),(4,11)],[(9,0),(9,11)],[(14,-9),(10,-19)],[(14,-9),(20,-18)],[(12,-14),(6,-16)],[(17,-13),(23,-13)]]
def d(m):
    rosa(m,190,200,92); rosa(m,575,585,92)
    for x,y in ((420,90),(700,360),(330,520),(90,680)): ln(m,x,y,3,man); cv2.circle(m,(x+S,y+S-39),9,255,-1,cv2.LINE_AA)
    for x,y in ((590,180),(420,330),(110,430),(350,690),(690,60)): ln(m,x,y,2.600,deer)
m=mask(d); peck=np.clip(m*(.55+.45*(noise(24,60,200)>-.35)),0,1); g=noise(21,2,12,.35,2.2)
save('simona',col((112,70,78),1+.07*g+.06*noise(22,1,5)+.05*noise(23,60,330)+peck*.30+emboss(cv2.GaussianBlur(peck,(0,0),1.5),.22)))
# Ferro: hammered iron from the forges of Val Trompia
r=np.random.default_rng(31); p=[]; n=17
for i in range(n):
    for j in range(n): p.append(((i+.5*(j%2)+r.uniform(-.24,.24))*S/n%S,(j+r.uniform(-.24,.24))*S/n%S))
p=np.float32(p); d1=np.full((S,S),1e9,np.float32); d2=d1.copy(); hx=np.zeros((S,S),np.float32); hy=hx.copy()
for a,b in p:
    dx=(xx-a+S/2)%S-S/2; dy=(yy-b+S/2)%S-S/2; q=dx*dx+dy*dy; c=q<d1; d2=np.where(c,d1,np.minimum(d2,q)); hx=np.where(c,dx,hx); hy=np.where(c,dy,hy); d1=np.where(c,q,d1)
e=np.clip((np.sqrt(d2)-np.sqrt(d1))/7,0,1); sl=(hx+hy)/(S/n)
save('ferro',col((66,76,86),.92+.20*sl*e+.14*(1-e)*0-.16*(1-e)+.05*noise(32,1,6)+.05*noise(33,40,300))+col((190,205,215),np.clip(sl-.28,0,1)*e*.55))
# Mosaico: a dark Roman floor of little stones, with a pale lozenge border running through it
T=16; r=np.random.default_rng(41); N=S//T; gx,gy=(xx//T).astype(int),(yy//T).astype(int); jit=r.uniform(-.09,.09,(N,N)).astype(np.float32); big=N//2
u=np.abs((gx%big)-big//2)+np.abs((gy%big)-big//2); base=np.zeros((S,S,3),np.float32); base[:]=(78,64,52)
pal=np.float32([(80,66,54),(92,76,58),(70,62,58),(86,68,62)]); base=pal[r.integers(0,4,(N,N))][gy,gx]
base[(u==big//2-1)|(u==big//2-3)]=(120,158,176); base[u==big//2-2]=(60,96,148); base[u<=3]=(48,92,140); base[u<=2]=(66,132,186); base[u==0]=(150,190,206)
ex=np.minimum(xx%T,T-1-xx%T); ey=np.minimum(yy%T,T-1-yy%T); gr=np.clip(np.minimum(ex,ey)/1.9,0,1); lit=.055*np.where(ex<ey,np.sign(T/2-xx%T),np.sign(T/2-yy%T))*(np.minimum(ex,ey)<4)
save('mosaico',base*((.86+jit[gy,gx]+lit+.05*noise(42,1,6)+.05*noise(43,60,330))*(.42+.58*gr))[...,None],84)

"""Re-cuts the 52 Dal Negro scans (github.com/mhamilt/Italian-decks): finds the printed frame, squares it up, evens out the paper."""
import cv2,numpy as np,sys,os
SRC,OUT=sys.argv[1],sys.argv[2]; W,H=400,832; M=(26,28) # frame margin in the finished card
rng=np.random.default_rng(1)
def fit(p):
    """x = a*y + b through the most points"""
    best=(0,None); p=np.array(p,float)
    for _ in range(400):
        i,j=rng.choice(len(p),2,replace=False)
        if abs(p[i,0]-p[j,0])<60: continue
        a=(p[j,1]-p[i,1])/(p[j,0]-p[i,0]); b=p[i,1]-a*p[i,0]
        if abs(a)>.04: continue
        k=np.abs(p[:,1]-a*p[:,0]-b)<1.3
        if k.sum()>best[0]: best=(k.sum(),k)
    q=p[best[1]]; return np.polyfit(q[:,0],q[:,1],1),best[0]/len(p)
def side(g,flip):
    """the outermost dark line seen from the left (or right)"""
    h,w=g.shape; pts=[]
    for y in range(40,h-40,2):
        r=g[y,::-1] if flip else g[y]
        for x in range(8,int(w*.2)):
            if r[x]<r[max(0,x-6):x-2].mean()-60 : pts.append((y,(w-1-x) if flip else x)); break
    return fit(pts)
for s in 'dcsb':
    for n in range(1,14):
        im=cv2.imread(f'{SRC}/{s}{n}.png')[:,:,:3]; g=cv2.cvtColor(im,cv2.COLOR_BGR2GRAY)
        (l,q1),(r,q2)=side(g,0),side(g,1); gt=g.T
        def tb(flip):
            h,w=gt.shape; pts=[]
            for y in range(45,h-45):
                rr=gt[y,::-1] if flip else gt[y]
                for x in range(5,int(w*.09)):
                    if rr[x]<rr[max(0,x-6):x-2].mean()-60: pts.append((y,(w-1-x) if flip else x)); break
            return fit(pts)
        (t,q3),(b,q4)=tb(0),tb(1)
        def x_(v,hz): # x=a*y+b , y=c*x+d
            a,b0=v; c,d=hz; x=(a*d+b0)/(1-a*c); return x,c*x+d
        P=np.float32([x_(l,t),x_(r,t),x_(r,b),x_(l,b)]); D=np.float32([(M[0],M[1]),(W-M[0],M[1]),(W-M[0],H-M[1]),(M[0],H-M[1])])
        o=cv2.warpPerspective(im,cv2.getPerspectiveTransform(P,D),(W,H),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
        # even paper: fit a smooth surface to the pale, colourless pixels and divide by it
        f=o.astype(np.float32); mx,mn=f.max(2),f.min(2); yy,xx=np.mgrid[0:H,0:W].astype(np.float32); u,v=xx/W-.5,yy/H-.5
        A=np.stack([np.ones_like(u),u,v,u*u,u*v,v*v,u**3,v**3],-1); k=(mx>165)&(mx-mn<48)&(cv2.erode((mn>140).astype(np.uint8),np.ones((5,5)))>0)
        for _ in range(3):
            c,*_z=np.linalg.lstsq(A[k][::7],f[k][::7],rcond=None); fitd=A@c; k=k&(np.abs(f-fitd).max(2)<16)
        f=f/np.clip(fitd,90,255)*np.float32([232,245,250]); f=np.clip(f,0,255)
        near=np.clip((np.min(f/np.float32([232,245,250]),2)-.86)/.08,0,1)[...,None]*(np.clip((40-(f.max(2)-f.min(2)))/15,0,1)[...,None])
        f=f*(1-near)+np.float32([232,245,250])*near # tidy the last shadows out of bare paper
        yb=np.minimum(np.minimum(xx,W-1-xx)-M[0],np.minimum(yy,H-1-yy)-M[1]); f[yb<-5]=(232,245,250) # clean margin
        bl=cv2.GaussianBlur(f,(0,0),1.6); f=np.clip(f+.7*(f-bl),0,255).astype(np.uint8)
        cv2.imwrite(f'{OUT}/{s}{n}.webp',f,[cv2.IMWRITE_WEBP_QUALITY,84]); 
        if min(q1,q2,q3,q4)<.45: print(s,n,[round(float(q),2) for q in (q1,q2,q3,q4)],P.round().tolist())

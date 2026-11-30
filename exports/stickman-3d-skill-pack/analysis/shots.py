import cv2, numpy as np, sys, json, subprocess, re
v=sys.argv[1]; out=sys.argv[2]
cap=cv2.VideoCapture(v); fps=cap.get(5); n=int(cap.get(7)); fr=[]; 
while True:
    ok,f=cap.read()
    if not ok: break
    fr.append(cv2.resize(f,(144,256)))
g=[cv2.cvtColor(f,cv2.COLOR_BGR2GRAY).astype(np.float32) for f in fr]
h=[cv2.normalize(cv2.calcHist([cv2.cvtColor(f,cv2.COLOR_BGR2HSV)],[0,1],None,[16,8],[0,180,0,256]),None).flatten() for f in fr]
d=[1.0]+[cv2.compareHist(h[i-1],h[i],cv2.HISTCMP_CORREL) for i in range(1,len(fr))]
pix=[0]+[float(np.abs(g[i]-g[i-1]).mean()) for i in range(1,len(fr))]
cuts=[0]+[i for i in range(1,len(fr)) if (d[i]<0.80 or pix[i]>28)]
# merge cuts closer than 6 frames
c2=[cuts[0]]
for c in cuts[1:]:
    if c-c2[-1]>=6: c2.append(c)
c2.append(len(fr))
shots=[]
win=cv2.createHanningWindow((144,256),cv2.CV_32F)
for a,b in zip(c2[:-1],c2[1:]):
    if b-a<4: continue
    # motion: translation and zoom (affine ECC on 3 sample pairs)
    tx=[];ty=[];zs=[]
    for i in range(a+1,b,2):
        (dx,dy),r=cv2.phaseCorrelate(g[i-1],g[i],win); tx.append(dx); ty.append(dy)
        try:
            M=np.eye(2,3,dtype=np.float32); _,M=cv2.findTransformECC(g[i-1],g[i],M,cv2.MOTION_AFFINE,(cv2.TERM_CRITERIA_EPS|cv2.TERM_CRITERIA_COUNT,30,1e-4),None,5)
            zs.append(float(np.sqrt(abs(np.linalg.det(M[:,:2])))-1))
        except Exception: zs.append(0.0)
    tx=np.array(tx);ty=np.array(ty);zs=np.array(zs)
    sx=float(np.abs(tx).mean()/144*fps/2*100) if len(tx) else 0; sy=float(np.abs(ty).mean()/256*fps/2*100) if len(ty) else 0
    zt=float(zs.sum()*100) if len(zs) else 0   # total zoom % over the shot (positive = push in)
    kind=[]
    if abs(zt)>=4: kind.append('push-in' if zt>0 else 'pull-out')
    if sx>=6: kind.append('pan/track x')
    if sy>=6: kind.append('tilt/crane y')
    if not kind: kind=['hold/creep']
    shots.append({'a':a,'b':b,'t0':round(a/fps,2),'len':round((b-a)/fps,2),'zoom_total_pct':round(zt,1),'pan_x_pct_per_s':round(sx,1),'tilt_y_pct_per_s':round(sy,1),'move':'+'.join(kind)})
json.dump({'fps':fps,'frames':len(fr),'dur':round(len(fr)/fps,1),'shots':shots},open(out,'w'),indent=1)
L=[s['len'] for s in shots]
print(v.split('/')[-1][:40],'dur',round(len(fr)/fps,1),'shots',len(shots),'mean len',round(sum(L)/len(L),2),'median',round(float(np.median(L)),2),'min',min(L),'max',max(L))
from collections import Counter
print(Counter(s['move'] for s in shots))

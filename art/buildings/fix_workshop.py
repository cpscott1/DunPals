"""Clean Mr. Cam's workshop: new plaster and windows over four broken panels, and stray paint specks taken off the walls.

The shape is the original (source/ClockWorkshop.json). New parts use a second sheet placed under the first."""
from kit import *
m,P,N,U,F,T=read('ClockWorkshop')
# ---- specks: any small mark with bright plaster all round it
f=T.astype(int);wall=((f[...,0]>205)&(f[...,1]>180)&(f[...,2]>150)).astype('u1');n,lab,st,_=cv2.connectedComponentsWithStats(1-wall,connectivity=8);mask=np.zeros_like(wall);count=0
for i in range(1,n):
    x,y,w,h,a=st[i]
    if a>170 or x<2 or y<2 or x+w>1021 or y+h>1021:continue
    s=(slice(y-2,y+h+2),slice(x-2,x+w+2));c=(lab[s]==i).astype('u1');ring=cv2.dilate(c,np.ones((3,3),'u1'),iterations=2)-c
    if wall[s][ring>0].mean()>.93:mask[s]|=cv2.dilate(c,np.ones((3,3),'u1'));count+=1
T=cv2.inpaint(T,mask,3,cv2.INPAINT_TELEA);print('specks removed',count)
# ---- new panels
k=Kit((1024,704),seed=9,unit=.9);k.woods=3
for v,c in enumerate([(96,58,30),(88,52,27),(104,64,34)]):k.add(f'wood{v}',timber(c,v))
for v,c in enumerate([(40,96,102),(35,87,94),(46,105,109),(32,81,90),(42,93,104),(38,91,93)]):k.add(f'slate{v}',slate(c,v))
for v,c in enumerate([(182,162,140),(170,151,131),(192,172,150)]):k.add(f'stone{v}',stone(c,v+5,64,96))
k.add('below',ramp((36,86,92),(36,86,92)));k.add('lead',ramp((132,142,150),(84,94,104),64,64,8));k.add('mortar',ramp((104,90,78),(104,90,78)));k.add('copper',ramp((226,140,86),(150,80,46),64,128,6));k.add('brass',ramp((222,176,86),(150,108,44),64,64,7));k.add('cap',ramp((60,122,126),(32,78,86),64,128,8));k.add('under',ramp((22,56,62),(22,56,62)))
W=(246,226,208);k.add('wall0',plaster(W,71,True));k.add('wall1',plaster(W,72,True));k.add('pane',pane((255,196,84),(214,116,28),7))
def window(w,cx,base,r,spring,d):
    i,o=round_arch(cx,base,r,spring,8),round_arch(cx,base,r+.014,spring,8);w.fit(Polygon(i),'pane',d+.003);w.band(i,o,d+.014,v=1);q=dict(w=.006,d=.007,lift=d+.003,ends=False);top=spring+r
    w.beam((cx,base),(cx,top),**q)
    for y in (base+(spring-base)*.36,base+(spring-base)*.72,spring+.004):w.beam((cx-r,y),(cx+r,y),**q)
    w.beam((cx-r-.026,base-.007),(cx+r+.026,base-.007),.014,d+.022,v=0)
def panel(w,x0,x1,y0,y1,d,top=0):
    """Plaster set between the old posts, with a thin timber edge to cover the join."""
    if top:
        q=[(x0,y0),(x1,y0)]+[(x0+(x1-x0)*t,y1+top*math.sin(math.pi*t)) for t in np.linspace(1,0,9)];w.fit(Polygon(q),'wall0',d);e=q[2:]
    else:w.cell(x0,x1,y0,y1,'wall1',d);e=[(x1,y1),(x0,y1)]
    for a,c in [((x0,y0),(x0,y1)),((x1,y0),(x1,y1)),((x0,y0),(x1,y0))]+list(zip(e,e[1:])):w.beam(a,c,.013,d+.007,ends=True,v=2)
back=Wall(k,(0,0,-.362),(-1,0,0),(0,0,-1));panel(back,-.140,.182,-.782,-.470,.012,.062)
window(back,.021,-.690,.042,-.585,.012)
for s in (-1,1):back.beam((.021+s*.152,-.776),(.021+s*.060,-.704),.016,.018,v=0);back.beam((.021+s*.152,-.490),(.021+s*.044,-.572),.016,.018,v=0)
right=Wall(k,(.805,0,0),(0,0,-1),(1,0,0));panel(right,-.022,.121,-.788,-.548,.012);window(right,.050,-.715,.030,-.635,.012)
front=Wall(k,(0,0,.206),(1,0,0),(0,0,1));panel(front,.697,.777,-.783,-.548,.012)
for z,y in ((.176,1),(-.196,-1)):
    c=math.sqrt(.5);w=Wall(k,(-.452,0,z),(c,0,-c) if y>0 else (-c,0,-c),(c,0,c*y))
    for y0,y1 in ((-.405,-.118),(-.080,.062),(.098,.212)):panel(w,-.052,.052,y0,y1,.016)
from roof_workshop import slate_roof
F=slate_roof(k,P,N,U,F,T)
join('ClockWorkshop',m,P,N,U,F,T,k)

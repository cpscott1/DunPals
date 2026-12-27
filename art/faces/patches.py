"""The skin that shows around a talking mouth, taken from each finished face."""
from look import *
from face2 import membrane
import json,base64
smooth_=lambda a,b,x:(lambda u:u*u*(3-2*u))(np.clip((x-a)/(b-a),0,1))
# center y, half width, half height, lip line y, half width, corner rise
Q=dict(mentor=(.7715,.0500,.0150),Nia=(.7262,.043,.0175),Seller=(.7655,.046,.0155),Apprentice=(.7218,.049,.0135),Astronomer=(.7500,.047,.0155),Attendant=(.7835,.043,.0150),Noelle=(.7625,.047,.0215),Nick=(.7770,.0440,.0180),Holly=(.7225,.0440,.0185),Otto=(.7440,.0370,.0165))
WH=dict(mentor='dark',Nick='grey',Otto='grey');J={};R=[]
for n,(cy,cw,ch) in Q.items():
    p,N,uv,f,im=final(n);S=900;k=1.35;B=(-cw*k,cw*k,cy-ch*k*1.3,cy+ch*k*1.3);U,V,l,m=raster_uv(p,uv,f,N,B,S);h,w=im.shape[:2];O=cv2.remap(im,(U*w-.5).astype(np.float32),(V*h-.5).astype(np.float32),cv2.INTER_LINEAR).astype(float)/255
    sc=S/(B[1]-B[0]);y,x=np.mgrid[:O.shape[0],:S];X=(x+.5)/sc+B[0];Y=B[3]-(y+.5)/sc;r=((abs(X)/cw)**3.4+(abs(Y-cy)/ch)**3.4)**(1/3.4);v=O.max(2);sat=v-O.min(2)
    hair=np.zeros(r.shape,bool)
    if WH.get(n)=='dark':hair=v<.40
    if WH.get(n)=='grey':
        hair=(sat<.20)&(v>.33)
        teeth=((Y<.7905-.05*abs(X))&(Y>.7625+.18*abs(X))&(abs(X)<.0385)) if n=='Nick' else (Y<.7575-.53*abs(X))&(Y>.737)
        hair&=~teeth
    if hair.any():hair=cv2.morphologyEx(hair.astype(np.uint8),cv2.MORPH_OPEN,np.ones((5,5)));hair=cv2.morphologyEx(hair,cv2.MORPH_CLOSE,np.ones((9,9)))>0
    fat=cv2.dilate(hair.astype(np.uint8),np.ones((15,15)))>0;hole=(r<.98)|fat|~m;small=lambda a,i=cv2.INTER_AREA:cv2.resize(a.astype(np.float32),None,fx=.25,fy=.25,interpolation=i);h4=small(hole)>.001;o4=small(O*(~hole)[...,None])/np.maximum(small((~hole).astype(float)),1e-3)[...,None]
    if n=='Otto':h4|=False
    base=membrane(o4.astype(float),h4);base=cv2.GaussianBlur(base,(0,0),1.5)
    ow,oh=(112,48) if n in WH else (24,12);gx,gy=np.meshgrid((np.arange(ow)+.5)/ow*2-1,(np.arange(oh)+.5)/oh*2-1);mx=((gx*cw-B[0])*sc).astype(np.float32);my=((B[3]-(cy-gy*ch))*sc).astype(np.float32);rgb=cv2.remap(base.astype(np.float32),mx/4,my/4,cv2.INTER_LINEAR);a=cv2.remap(1-cv2.GaussianBlur(hair.astype(np.float32),(0,0),3),mx,my,cv2.INTER_LINEAR)
    px=np.dstack([rgb,a]).clip(0,1);ok,png=cv2.imencode('.png',(px[...,[2,1,0,3]]*255+.5).astype(np.uint8),[16,9])
    # colours change slowly, so whisker faces keep the colour coarse and only the edge sharp
    J[n]=dict(size=[ow,oh],box=[cy,cw,ch],png=base64.b64encode(png.tobytes()).decode(),raw=(px*255+.5).astype(np.uint8).tolist())
    Cc=cv2.remap(rgb,((X/cw*.5+.5)*ow-.5).astype(np.float32),((.5-(Y-cy)/ch*.5)*oh-.5).astype(np.float32),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE);A=cv2.remap(a,((X/cw*.5+.5)*ow-.5).astype(np.float32),((.5-(Y-cy)/ch*.5)*oh-.5).astype(np.float32),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE);k_=((1-smooth_(.86,1.,r))*A)[...,None];o=O*(1-k_)+Cc*k_;R.append(cv2.resize(np.hstack([O,o]),(900,280)));print(n,len(J[n]['png']))
json.dump(J,open('faces/patches.json','w'));cv2.imwrite('pt.jpg',(np.vstack([np.hstack(R[i:i+2]) for i in range(0,10,2)])*255).clip(0,255).astype(np.uint8)[...,::-1])

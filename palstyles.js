// Each Pal's own way of getting hit, flying, landing, getting up and striking.
// Turns are [flip, roll, twist]: head over heels, cartwheel, and spinning upright.
// Timing, damage and knockback stay the same for every Pal. Only the motion differs.
const spinOut=(u,p=1.35)=>1-(1-u)**p;
const wag=(t,speed,fade=0)=>S(t*speed)*Math.exp(-t*fade);
const palStyles={
 // Loose bones rattle and splay, then a wet-dog shake on the way up.
 bonepup:{flinch:[.07,0,0],hit:[.96,1.04],spin:(u,big)=>[(big?2.25:1)*spinOut(u),0,0],rest:[.25,0,0],low:.24,
  limbs:t=>({arm:[.7*S(t*31),.5],leg:[.7*S(t*27+2),.4],head:[.35*S(t*36),.2*S(t*29)]}),
  land:l=>({spin:[0,.05*wag(l,46,3),0]}),rise:l=>({spin:[0,.055*wag(l,52,5),0]}),
  bit:{tint:[1,.98,.9],points:4,inner:.5},
  strike:w=>({spin:[.07*w,0,0],shift:.16*w,hop:.05*w,head:[-.75*w,0]})},
 // Tucks into the shell and spins flat like a top, landing upside down.
 runturtle:{flinch:[0,0,.08],hit:[.9,1.05],spin:(u,big)=>[(big?.5:0)*smooth(u,.1,.9),0,(big?3:1)*spinOut(u,1.2)],rest:[.5,0,0],low:-.03,
  limbs:()=>({tuck:.35}),land:l=>({spin:[.03*wag(l,20,3),0,1.1*spinOut(Math.min(1,l/.42),2)],tuck:.35}),rise:l=>({hop:.12*S(Math.min(1,l/.26)*Math.PI),spin:[0,0,.04*wag(l,40,6)]}),
  bit:{tint:[.45,.95,.9],points:4,inner:.72},
  strike:(w,k)=>({spin:[0,0,smooth(k,0,.8)],tuck:.4*w,shift:.16*w})},
 // Light as fluff: cartwheels fast, then flutters and settles with a soft poof.
 shadowpuff:{flinch:[0,.07,0],hit:[.92,1.07],spin:(u,big)=>[0,(big?2:1)*spinOut(u,2.2),0],rest:[0,.06,0],low:.02,
  limbs:t=>({arm:[.2*S(t*44),.55*S(t*38)]}),land:l=>({tall:1-.22*Math.exp(-l*9)*C(l*17),wide:1+.15*Math.exp(-l*9)*C(l*17),spin:[0,.05*wag(l,17,3),0]}),rise:l=>({hop:.09*S(Math.min(1,l/.3)*Math.PI)}),
  bit:{tint:[.62,.5,.86],points:3,inner:.4},
  strike:w=>({spin:[.10*w,.05*w,0],shift:.24*w,wide:1+.07*w})},
 // Corkscrews like a tossed lantern, then swings to a stop.
 lanternwhisp:{flinch:[.02,-.08,.04],hit:[1.05,.94],spin:(u,big)=>[.12*S(u*Math.PI*3)*(1-u),.10*S(u*tau*1.5)*(1-u*.4),(big?3:1)*spinOut(u,1.6)],rest:[0,.13,0],low:.03,
  limbs:t=>({head:[.4*S(t*30),.4*C(t*27)]}),land:l=>({spin:[0,.10*C(l*15)*Math.exp(-l*3.2)-.05,0]}),rise:l=>({hop:.10*S(Math.min(1,l/.34)*Math.PI),spin:[0,.05*wag(l,18,3),.06*S(Math.min(1,l/.34)*Math.PI)]}),
  bit:{tint:[1,.62,.25],points:4,inner:.3},
  strike:(w,k)=>({spin:[.05*w,-.13*S(k*tau)*(1-k),.10*w],shift:.15*w,hop:.05*w})},
 // A quick flail, then a cat twist. Always lands on her feet and holds a crouch.
 mistkitty:{flinch:[.03,0,-.08],hit:[1.04,.95],spin:(u,big)=>[(big?1:0)*smooth(u,0,.55),.35*S(u*Math.PI)*(1-u),smooth(u,.35,.85)],rest:[0,0,0],low:.0,feet:true,
  limbs:(t,u)=>({arm:[-.9*(1-u)*S(t*25),.6],leg:[.8*(1-u)*C(t*25),.45]}),land:l=>({tall:1-.24*Math.exp(-l*4.5),wide:1+.12*Math.exp(-l*4.5),spin:[-.02*Math.exp(-l*5),0,0]}),rise:l=>({tall:1+.17*S(Math.min(1,l/.32)*Math.PI),wide:1-.08*S(Math.min(1,l/.32)*Math.PI),spin:[-.04*S(Math.min(1,l/.32)*Math.PI),0,0]}),
  bit:{tint:[.86,.78,1],points:5,inner:.45},
  strike:(w,k)=>({spin:[.03*w,-.03*w,-.09*S(k*tau)*(1-k)],shift:.18*w,arm:[-.7*w,.4*w]})},
 // Curls into a boulder and bowls along, then plops onto its seat.
 gemmuncher:{flinch:[.02,.06,-.05],hit:[.88,1.08],spin:(u,big)=>[(big?3:1)*u,0,0],rest:[.13,0,0],low:.07,
  limbs:()=>({arm:[-1.1,-.2],leg:[-.9,0],head:[.35,0]}),body:()=>[.88,1.05],land:l=>({hop:.16*Math.abs(S(l*15))*Math.exp(-l*8),spin:[.02*wag(l,15,4),0,0],leg:[-.9,.15]}),rise:l=>({hop:.05*S(Math.min(1,l/.28)*Math.PI),spin:[-.07*S(Math.min(1,l/.28)*Math.PI),0,0]}),
  bit:{tint:[1,.55,.86],points:4,inner:.6},
  strike:w=>({spin:[.15*w,0,0],shift:.18*w,hop:.10*w,head:[.4*w,0]})},
 // Rigid clockwork. Turns in ticks like a second hand and winds back upright.
 cogcritter:{flinch:[.045,-.05,0],hit:[1,1],spin:(u,big)=>{const n=big?9:4,s=u*n,i=Math.floor(Math.min(s,n-.001));return [(big?2.25:1)*(i+smooth(s-i,0,.45))/n,0,0]},rest:[.25,0,0],low:.27,ticks:5,
  limbs:()=>({arm:[-1.35,.1],leg:[.12,.05],stiff:true}),land:l=>({spin:[.012*wag(l,60,9),0,0],arm:[-1.35,.1]}),rise:l=>({spin:[0,0,l<.32?.05*(Math.floor(l*16)%2?1:-1)*(1-l/.32):0]}),
  bit:{tint:[1,.8,.3],points:8,inner:.68},
  strike:w=>({spin:[.03*w,0,0],shift:.24*w,arm:[-1.5*w,-.1*w]})},
 // Sloshes and wobbles, hits the ground as a puddle, then pours back up.
 puddleimp:{flinch:[.04,.05,.05],hit:[1.12,.9],spin:(u,big)=>[(big?1:.0)*spinOut(u),(big?1:1)*smooth(u,.05,.95),0],rest:[0,0,0],low:0,feet:true,
  limbs:t=>({arm:[.5*S(t*17),.8],leg:[.4*S(t*15),.2]}),body:t=>[1+.13*S(t*22),1-.09*S(t*22)],land:l=>({tall:.36+.09*smooth(l,.1,.42),wide:1.42-.08*smooth(l,.1,.42)}),rise:l=>({tall:1-.55*Math.exp(-l*11)*C(l*13),wide:1+.34*Math.exp(-l*11)*C(l*13)}),
  bit:{tint:[.4,.75,1],points:2,inner:.55},
  strike:(w,k)=>({spin:[.05*w,0,0],shift:.24*w,tall:1-.13*w,wide:1+.05*w,arm:[-.5*w,-.2*w]})},
 // Too heavy to tumble far. One slow flip with windmilling arms and a ground-shaking sit.
 flufflelgolem:{flinch:[.025,0,0],hit:[.98,1.01],spin:(u,big)=>[(big?1.09:.0)*smooth(u,.08,1)+(big?0:.12*S(u*Math.PI)),big?0:.05*S(u*Math.PI*2),0],rest:[.09,0,0],low:.12,heavy:true,
  limbs:t=>({armSpin:t*13,leg:[-.5,.1]}),land:l=>({tall:1-.13*Math.exp(-l*10),wide:1+.09*Math.exp(-l*10),leg:[-1.05,.12],spin:[.018*wag(l,11,2),0,0]}),rise:l=>({tall:1-.10*S(Math.min(1,l/.34)*Math.PI),wide:1+.05*S(Math.min(1,l/.34)*Math.PI),spin:[-.06*S(Math.min(1,l/.34)*Math.PI),0,0]}),
  bit:{tint:[.55,.78,.35],points:2,inner:.7},
  strike:(w,k)=>({spin:[-.05*S(Math.min(1,k*4)*Math.PI)+.09*w,0,0],shift:.08*w,arm:[-1.5*(1-k)*w,.15*w]})},
 // Never loses her poise: a pirouette, a dizzy sway and a curtsy.
 cuddlecrown:{flinch:[.02,0,.14],hit:[1.02,.98],spin:(u,big)=>[.09*S(u*Math.PI),.035*S(u*tau),(big?3:2)*spinOut(u,1.5)],rest:[.03,0,0],low:.0,feet:true,
  limbs:()=>({arm:[-.3,1.05],leg:[.25,.05]}),land:l=>({spin:[.04*C(l*13)*Math.exp(-l*3),.05*S(l*13)*Math.exp(-l*2),0],arm:[-.2,.7]}),rise:l=>({spin:[.05*S(Math.min(1,l/.32)*Math.PI),0,0],tall:1-.08*S(Math.min(1,l/.32)*Math.PI)}),
  bit:{tint:[1,.6,.8],points:5,inner:.5},
  strike:(w,k)=>({spin:[0,0,smooth(k,0,.75)],shift:.14*w,arm:[-.2*w,.8*w]})},
 // Pure rubber: stretches out, slaps flat and springs back up.
 slimebun:{flinch:[-.05,0,0],hit:[.74,1.18],spin:(u,big)=>[(big?2:1)*smooth(u,0,.96),0,0],rest:[0,0,0],low:0,feet:true,
  limbs:t=>({arm:[-.6,.7],head:[.3*S(t*24),0]}),body:(t,u)=>[1+.26*S(Math.PI*u)*Math.abs(C(t*9)),1-.12*S(Math.PI*u)*Math.abs(C(t*9))],
  land:l=>({tall:1-.52*Math.exp(-l*6)*C(l*21),wide:1+.32*Math.exp(-l*6)*C(l*21),hop:.12*Math.max(0,-C(l*21))*Math.exp(-l*5)}),rise:l=>({tall:1+.24*S(Math.min(1,l/.3)*Math.PI),wide:1-.12*S(Math.min(1,l/.3)*Math.PI),hop:.13*S(Math.min(1,l/.3)*Math.PI)}),
  bit:{tint:[.72,.95,.4],points:6,inner:.86},
  strike:(w,k)=>({spin:[.05*w,0,0],shift:.20*w,hop:.10*w,tall:1+.16*w-.2*S(Math.min(1,k*5)*Math.PI),wide:1-.07*w+.1*S(Math.min(1,k*5)*Math.PI)})}
};
// Bind-space joints for the shared six-part rig.
function limbJoint(id,i){
 const [kind,hip,sh,arm,neck]=rigs[id],side=i%2?-1:1,quad=kind==='quad';
 if(i===5)return kind==='flame'?[0,.3,0]:kind==='tail'?[0,.32,-.21]:[0,neck,0];
 if(i<3)return kind==='wing'?wingRoots[i-1]:quad?[side*.13,hip,.18]:[side*arm,sh,0];
 return [side*.1,hip,quad?-.14:0]
}
// Move one part about its own joint, after the shared pose is built.
function bendLimb(id,bones,i,rx,rz,size=1){
 const j=limbJoint(id,i),m=rotation(...j,rx,0,rz),out=[];
 if(size!==1)for(let c=0;c<3;c++)for(let r=0;r<3;r++)m[c*4+r]*=size;
 if(size!==1)for(let r=0;r<3;r++)m[12+r]=j[r]-m[r]*j[0]-m[4+r]*j[1]-m[8+r]*j[2];
 matrixProduct(bones.slice(i*16,i*16+16),m,out);bones.set(out,i*16)
}
function applyLimbs(id,bones,q,amount=1){
 if(amount<.01)return;
 for(const s of [0,1]){
  const side=s?1:-1;
  if(q.arm||q.armSpin!==undefined)bendLimb(id,bones,1+s,((q.arm?.[0]||0)+(q.armSpin===undefined?0:S(q.armSpin+s*Math.PI)*1.5))*amount,side*(q.arm?.[1]??.5)*amount);
  if(q.leg)bendLimb(id,bones,3+s,q.leg[0]*amount*(s?1:.8),side*q.leg[1]*amount)
 }
 if(q.head)bendLimb(id,bones,5,q.head[0]*amount,q.head[1]*amount);
 if(q.tuck)for(let i=1;i<6;i++)bendLimb(id,bones,i,0,0,1-(1-q.tuck)*amount)
}
// One transform for the whole Pal. (lx, lz) is the direction the head travels.
function bodyMotion(bones,lx,lz,turns,{tall=1,wide=1,shift=0,hop=0,shake=0,pivot=.43}={}){
 const [flip,roll,twist]=turns.map(k=>k*tau),m3=(a,b)=>{const o=[];for(let c=0;c<3;c++)for(let r=0;r<3;r++)o[c*3+r]=a[r]*b[c*3]+a[3+r]*b[c*3+1]+a[6+r]*b[c*3+2];return o};
 const about=(x,z,w)=>{const c=C(w),s=S(w),k=1-c;return [c+x*x*k,z*s,x*z*k,-z*s,c,x*s,x*z*k,-x*s,c+z*z*k]};
 const c=C(twist),s=S(twist),m=m3(about(lz,-lx,flip),m3(about(lx,lz,roll),[c,0,-s,0,1,0,s,0,c]));
 const r=[...m.slice(0,3),0,...m.slice(3,6),0,...m.slice(6,9),0,0,0,0,1],at=pivot*tall;
 r[12]=-at*r[4]+lx*(shake+shift);r[13]=at-at*r[5]+hop;r[14]=-at*r[6]+lz*(shake+shift);
 for(let j=0;j<3;j++){r[j]*=wide;r[4+j]*=tall;r[8+j]*=wide}
 const out=new Float32Array(bones.length);
 for(let i=0;i<bones.length;i+=16)matrixProduct(r,bones,out,i,i);
 return out
}
// The J strike. K and U already have their own full poses.
function strikeMotion(p,bones){
 if(!p.attack||p.move!==0||p.cast||still())return bones;
 const k=1-Math.min(1,p.attack/.23),w=ramp(k,0,.25)*(1-ramp(k,.29,1)),q=palStyles[p.id].strike(w,k);
 applyLimbs(p.id,bones,q);
 return bodyMotion(bones,0,1,q.spin||[0,0,0],q)
}

#include <math.h>
void rast(const float*p,const int*f,int nf,int W,int H,int cull,float*z,int*id,float*b){for(int t=0;t<nf;t++){const float*A=p+3*f[3*t],*B=p+3*f[3*t+1],*C=p+3*f[3*t+2];float d=(B[0]-A[0])*(C[1]-A[1])-(C[0]-A[0])*(B[1]-A[1]);if(d==0||(cull&&d>0))continue;
int x0=fmaxf(0,floorf(fminf(A[0],fminf(B[0],C[0])))),x1=fminf(W-1,ceilf(fmaxf(A[0],fmaxf(B[0],C[0])))),y0=fmaxf(0,floorf(fminf(A[1],fminf(B[1],C[1])))),y1=fminf(H-1,ceilf(fmaxf(A[1],fmaxf(B[1],C[1]))));
for(int y=y0;y<=y1;y++)for(int x=x0;x<=x1;x++){float X=x+.5f,Y=y+.5f,u=((X-A[0])*(C[1]-A[1])-(C[0]-A[0])*(Y-A[1]))/d,v=((B[0]-A[0])*(Y-A[1])-(X-A[0])*(B[1]-A[1]))/d,w=1-u-v;if(u<-1e-5f||v<-1e-5f||w<-1e-5f)continue;float q=w*A[2]+u*B[2]+v*C[2];int i=y*W+x;if(q>z[i]){z[i]=q;id[i]=t;b[2*i]=u;b[2*i+1]=v;}}}}

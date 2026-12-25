// Tileable 4K surface maps. Every noise wraps, so the maps repeat without a seam.
#include <stdio.h>
#include <stdlib.h>
#include <math.h>
#include <string.h>
#define N 4096
static unsigned hs(unsigned x){x^=x>>16;x*=0x7feb352dU;x^=x>>15;x*=0x846ca68bU;x^=x>>16;return x;}
static float rn(int x,int y,int p,unsigned s){x=((x%p)+p)%p;y=((y%p)+p)%p;return hs(x*374761393u+y*668265263u+s*974634777u)/4294967295.f;}
static float vn(float u,float v,int p,unsigned s){u*=p;v*=p;int x=floorf(u),y=floorf(v);float a=u-x,b=v-y;a=a*a*a*(a*(a*6-15)+10);b=b*b*b*(b*(b*6-15)+10);float q=rn(x,y,p,s),w=rn(x+1,y,p,s),e=rn(x,y+1,p,s),r=rn(x+1,y+1,p,s);return q+(w-q)*a+(e-q)*b+(q-w-e+r)*a*b;}
static float fb(float u,float v,int p,int o,unsigned s){float a=.5,t=0,m=0;for(int i=0;i<o;i++){t+=a*vn(u,v,p,s+i*17);m+=a;a*=.5;p*=2;}return t/m;}
static float worley(float u,float v,int p,unsigned s,float*d2){u*=p;v*=p;int x=floorf(u),y=floorf(v);float a=9,b=9;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){float px=x+i+rn(x+i,y+j,p,s),py=y+j+rn(x+i,y+j,p,s+7);float d=hypotf(px-u,py-v);if(d<a){b=a;a=d;}else if(d<b)b=d;}*d2=b;return a;}
static float ss(float a,float b,float x){x=(x-a)/(b-a);x=x<0?0:x>1?1:x;return x*x*(3-2*x);}
static float cl(float x){return x<0?0:x>1?1:x;}
static float *H;static unsigned char *A,*B;
static void put(unsigned char*p,float r,float g,float b){p[0]=cl(r)*255+.5f;p[1]=cl(g)*255+.5f;p[2]=cl(b)*255+.5f;}
static void nrm(float k,float*rough){for(int y=0;y<N;y++)for(int x=0;x<N;x++){float dx=H[y*N+(x+1)%N]-H[y*N+(x+N-1)%N],dy=H[((y+1)%N)*N+x]-H[((y+N-1)%N)*N+x];float nx=-dx*k,ny=-dy*k,l=1/sqrtf(nx*nx+ny*ny+1);put(B+3*(y*N+x),nx*l*.5f+.5f,ny*l*.5f+.5f,rough[y*N+x]);}}
static void save(const char*n,unsigned char*d){FILE*f=fopen(n,"wb");fprintf(f,"P6\n%d %d\n255\n",N,N);fwrite(d,1,(size_t)N*N*3,f);fclose(f);}
int main(){H=malloc(4l*N*N);A=malloc(3l*N*N);B=malloc(3l*N*N);float*R=malloc(4l*N*N);
 // concrete floor, 8 m tile: power-floated surface, joints, cracks, oil and tyre marks
 #pragma omp parallel for
 for(int y=0;y<N;y++)for(int x=0;x<N;x++){float u=(x+.5f)/N,v=(y+.5f)/N,wx=u+(fb(u,v,8,4,3)-.5f)*.05f,wy=v+(fb(u,v,8,4,9)-.5f)*.05f;
  float big=fb(wx,wy,4,6,11),mid=fb(u,v,24,5,21),fine=fb(u,v,256,4,31),grain=rn(x,y,N,41);
  float d2,d=worley(wx,wy,5,51,&d2),crack=(1-ss(.0f,.012f,d2-d))*ss(.52f,.66f,fb(u,v,6,3,61));
  float jx=fabsf(fmodf(u*2+.5f,1.f)-.5f)*4,jy=fabsf(fmodf(v*2+.5f,1.f)-.5f)*4,joint=1-ss(.008f,.016f,jx<jy?jx:jy);
  float oil=ss(.60f,.72f,fb(wx,wy,7,5,71)),oil2=ss(.66f,.70f,fb(wx+.3f,wy,18,4,81));float tyre=ss(.55f,.8f,fb(u*1.f,v,3,3,91))*ss(.45f,.7f,vn(u,v,64,95))*.5f;
  float pit=ss(.78f,.84f,fb(u,v,220,2,101));float c=.40f+(big-.5f)*.30f+(mid-.5f)*.17f+(fine-.5f)*.10f+(grain-.5f)*.045f;c*=1-.55f*oil;c*=1-.45f*oil2;c*=1-.35f*tyre;c*=1-.75f*crack;c*=1-.72f*joint;c*=1-.35f*pit;
  long i=(long)y*N+x;put(A+3*i,c*1.03f,c*.99f,c*.93f);H[i]=-(crack*2.4f+joint*5+pit*1.2f)+fine*.9f+grain*.25f+mid*1.5f;R[i]=cl(.66f+(mid-.5f)*.35f+(fine-.5f)*.2f-oil*.38f-oil2*.3f+crack*.2f-ss(.5f,.7f,big)*.14f);}
 save("floor_c.ppm",A);nrm(.8f,R);save("floor_n.ppm",B);
 // metal masks, 3 m tile: R dirt, G wear and rust, B fine tone; plus relief and roughness
 #pragma omp parallel for
 for(int y=0;y<N;y++)for(int x=0;x<N;x++){float u=(x+.5f)/N,v=(y+.5f)/N,wx=u+(fb(u,v,10,4,203)-.5f)*.06f,wy=v+(fb(u,v,10,4,209)-.5f)*.06f;
  float big=fb(wx,wy,4,6,211),mid=fb(wx,wy,20,5,221),fine=fb(u,v,300,3,231),grain=rn(x,y,N,241);
  float run=0;{int k=(int)(u*160);float f=u*160-k,h0=rn(k,0,160,251),top=rn(k,1,160,252),len=.05f+.3f*rn(k,2,160,253),dv=v-top;dv-=floorf(dv);if(h0>.72f&&dv<len)run=(1-dv/len)*(1-fabsf(f*2-1))*.9f;}
  float dirt=cl(ss(.42f,.78f,big)*.75f+run*.55f+(fine-.5f)*.25f);float chip=ss(.63f,.665f,fb(wx,wy,34,5,261))*ss(.45f,.62f,fb(u,v,5,3,271));float spot=ss(.80f,.83f,fb(u,v,130,2,281));chip=chip>spot*.8f?chip:spot*.8f;
  float scr=0;for(int k=0;k<3;k++){float a=.35f+k*.9f,s=u*cosf(a)*0+0;(void)s;}float s1=vn(u*1.f,v,3,301);float l=fabsf(sinf((u*37+v*(11)+s1*2.2f)*6.2831853f));scr=(1-ss(.0f,.006f,l))*ss(.62f,.7f,fb(u,v,12,2,311));
  long i=(long)y*N+x;put(A+3*i,dirt,cl(chip+scr*.7f),cl(.5f+(mid-.5f)*.8f+(grain-.5f)*.12f));H[i]=-chip*2.2f-scr*1.0f+fine*1.1f+mid*1.2f+grain*.12f;R[i]=cl(.5f+(mid-.5f)*.5f+(fine-.5f)*.3f+dirt*.22f+chip*.18f);}
 save("metal_m.ppm",A);nrm(.7f,R);save("metal_n.ppm",B);
 // mill scale on hot steel, 2 m tile: R flakes, G fine cracks between them, B large cool patches
 #pragma omp parallel for
 for(int y=0;y<N;y++)for(int x=0;x<N;x++){float u=(x+.5f)/N,v=(y+.5f)/N,wx=u+(fb(u,v,12,5,403)-.5f)*.09f,wy=v+(fb(u,v,12,5,409)-.5f)*.09f,d2,d=worley(wx,wy,26,411,&d2),e=d2-d,d4,d3=worley(wx+.2f,wy,90,421,&d4);
  float flake=ss(.50f,.60f,fb(wx,wy,22,6,431)),fl2=ss(.56f,.62f,fb(wx,wy,70,4,441));float cr=1-ss(.02f,.09f,e);float cr2=(1-ss(.03f,.12f,d4-d3))*.6f;long i=(long)y*N+x;put(A+3*i,cl(flake*.8f+fl2*.5f),cl(cr>cr2?cr:cr2),fb(u,v,5,5,451));}
 save("scale_m.ppm",A);return 0;}

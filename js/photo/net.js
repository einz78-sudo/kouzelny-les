// Malá síť, která ve fotce najde obrysy (TEED, https://github.com/xavysp/TEED, licence MIT ve vendor/obrysy-LICENSE).
// Váhy jsou v obrysy.bin (float16, v pořadí podle SHAPES). Počítá se obyčejným JavaScriptem, fotka zůstává v iPadu.
const SHAPES = {'block_1.conv1.weight': [16, 3, 3, 3], 'block_1.conv1.bias': [16], 'block_1.conv2.weight': [16, 16, 3, 3], 'block_1.conv2.bias': [16], 'block_2.conv1.weight': [32, 16, 3, 3], 'block_2.conv1.bias': [32], 'block_2.conv2.weight': [32, 32, 3, 3], 'block_2.conv2.bias': [32], 'dblock_3.denselayer1.conv1.weight': [48, 32, 3, 3], 'dblock_3.denselayer1.conv1.bias': [48], 'dblock_3.denselayer1.conv2.weight': [48, 48, 3, 3], 'dblock_3.denselayer1.conv2.bias': [48], 'side_1.conv.weight': [32, 16, 1, 1], 'side_1.conv.bias': [32], 'pre_dense_3.conv.weight': [48, 32, 1, 1], 'pre_dense_3.conv.bias': [48], 'up_block_1.features.0.weight': [1, 16, 1, 1], 'up_block_1.features.0.bias': [1], 'up_block_1.features.2.weight': [1, 1, 2, 2], 'up_block_1.features.2.bias': [1], 'up_block_2.features.0.weight': [1, 32, 1, 1], 'up_block_2.features.0.bias': [1], 'up_block_2.features.2.weight': [1, 1, 2, 2], 'up_block_2.features.2.bias': [1], 'up_block_3.features.0.weight': [16, 48, 1, 1], 'up_block_3.features.0.bias': [16], 'up_block_3.features.2.weight': [16, 16, 4, 4], 'up_block_3.features.2.bias': [16], 'up_block_3.features.3.weight': [1, 16, 1, 1], 'up_block_3.features.3.bias': [1], 'up_block_3.features.5.weight': [1, 1, 4, 4], 'up_block_3.features.5.bias': [1], 'block_cat.DWconv1.weight': [24, 1, 3, 3], 'block_cat.DWconv1.bias': [24], 'block_cat.DWconv2.weight': [24, 1, 3, 3], 'block_cat.DWconv2.bias': [24]};
const half = (v) => { const s = v >> 15 ? -1 : 1; const e = (v >> 10) & 31; const m = v & 1023; return s * (e ? 2 ** (e - 15) * (1 + m / 1024) : (2 ** -14 * m) / 1024); };
export async function loadNet() {
  const r = await fetch(new URL('obrysy.bin', import.meta.url)); if (!r.ok) throw new Error('Chybí obrysy.bin');
  const raw = new Uint16Array(await r.arrayBuffer()); const P = {}; let o = 0;
  for (const [k, s] of Object.entries(SHAPES)) { const n = s.reduce((a, b) => a * b); P[k] = { s, d: Float32Array.from(raw.subarray(o, o + n), half) }; o += n; }
  return makeNet((k) => P[k]);
}
// tenzor: { c, h, w, d: Float32Array } po kanálech
function makeNet(P){ // P(name) -> {d,s}
const T=(c,h,w)=>({c,h,w,d:new Float32Array(c*h*w)});
function conv(x,name,{stride=1,pad=1,groups=1}={}){
  const W=P(name+'.weight'),B=P(name+'.bias').d,[oc,ic,k]=W.s; const {h,w,d}=x; const oh=((h+2*pad-k)/stride|0)+1,ow=((w+2*pad-k)/stride|0)+1; const y=T(oc,oh,ow);
  if(k===1){for(let o=0;o<oc;o++){const O=o*oh*ow;for(let i=0;i<ic;i++){const v=W.d[o*ic+i],I=i*h*w;for(let r=0;r<oh;r++){let q=O+r*ow,p=I+r*stride*w;for(let c=0;c<ow;c++,p+=stride)y.d[q++]+=v*d[p]}}for(let q=O;q<O+oh*ow;q++)y.d[q]+=B[o]}return y}
  const pw=w+2*pad,ph=h+2*pad,pd=new Float32Array(pw*ph); const per=oc/groups;
  for(let i=0;i<x.c;i++){for(let r=0;r<h;r++)pd.set(d.subarray((i*h+r)*w,(i*h+r+1)*w),(r+pad)*pw+pad);
    const g=i/ic|0,li=i%ic;
    for(let o=g*per;o<(g+1)*per;o++){const b=(o*ic+li)*9,w0=W.d[b],w1=W.d[b+1],w2=W.d[b+2],w3=W.d[b+3],w4=W.d[b+4],w5=W.d[b+5],w6=W.d[b+6],w7=W.d[b+7],w8=W.d[b+8],O=o*oh*ow,Y=y.d;
      for(let r=0;r<oh;r++){let q=O+r*ow,p=r*stride*pw;for(let c=0;c<ow;c++,p+=stride,q++)Y[q]+=w0*pd[p]+w1*pd[p+1]+w2*pd[p+2]+w3*pd[p+pw]+w4*pd[p+pw+1]+w5*pd[p+pw+2]+w6*pd[p+2*pw]+w7*pd[p+2*pw+1]+w8*pd[p+2*pw+2]}}}
  for(let o=0;o<oc;o++)for(let q=o*oh*ow;q<(o+1)*oh*ow;q++)y.d[q]+=B[o]; return y}
const sm=v=>{const e=1+1/(1+Math.exp(-v)),e2=e*e;return v*(e2-1)/(e2+1)}; // tanh(ln e)
const act=x=>{const y=T(x.c,x.h,x.w);for(let i=0;i<y.d.length;i++)y.d[i]=sm(x.d[i]);return y};
function pool(x){const h=(x.h+1)>>1,w=(x.w+1)>>1,y=T(x.c,h,w);for(let c=0;c<x.c;c++)for(let r=0;r<h;r++)for(let q=0;q<w;q++){let m=-1e9;for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){const R=2*r+a,Q=2*q+b;if(R>=0&&Q>=0&&R<x.h&&Q<x.w)m=Math.max(m,x.d[(c*x.h+R)*x.w+Q])}y.d[(c*h+r)*w+q]=m}return y}
function up(x,name,k,pad){const W=P(name+'.weight'),B=P(name+'.bias').d,[ic,oc]=W.s,h=x.h*2,w=x.w*2,y=T(oc,h,w);
  for(let i=0;i<ic;i++)for(let o=0;o<oc;o++)for(let a=0;a<k;a++)for(let b=0;b<k;b++){const v=W.d[((i*oc+o)*k+a)*k+b];for(let r=0;r<x.h;r++){const R=r*2+a-pad;if(R<0||R>=h)continue;for(let q=0;q<x.w;q++){const Q=q*2+b-pad;if(Q>=0&&Q<w)y.d[(o*h+R)*w+Q]+=v*x.d[(i*x.h+r)*x.w+q]}}}
  for(let o=0;o<oc;o++)for(let q=o*h*w;q<(o+1)*h*w;q++)y.d[q]+=B[o];return y}
const add=(a,b,k=1)=>{const y=T(a.c,a.h,a.w);for(let i=0;i<y.d.length;i++)y.d[i]=k*(a.d[i]+b.d[i]);return y};
return x=>{
  const dbl=(x,n,s,last)=>{const y=conv(act(conv(x,n+'.conv1',{stride:s})),n+'.conv2');return last?act(y):y};
  const b1=dbl(x,'block_1',2,true),b2=dbl(b1,'block_2',1,false),dn=pool(b2),side=conv(b1,'side_1.conv',{stride:2,pad:0});
  const pre=conv(dn,'pre_dense_3.conv',{pad:0});
  const L='dblock_3.denselayer1'; const b3=add(conv(act(conv(act(add(dn,side)),L+'.conv1',{pad:2})),L+'.conv2',{pad:0}),pre,.5);
  const u=(x,n,k,p,i)=>up(act(conv(x,`${n}.features.${i}`,{pad:0})),`${n}.features.${i+2}`,k,p);
  const o1=u(b1,'up_block_1',2,0,0),o2=u(b2,'up_block_2',2,0,0),o3=u(u(b3,'up_block_3',4,1,0),'up_block_3',4,1,3);
  const cat=T(3,x.h,x.w);[o1,o2,o3].forEach((o,i)=>cat.d.set(o.d,i*x.h*x.w));
  const a=conv(act(cat),'block_cat.DWconv1',{groups:3}),b=conv(act(a),'block_cat.DWconv2',{groups:24}),n=x.h*x.w,f=new Float32Array(n);
  for(let c=0;c<24;c++)for(let i=0;i<n;i++)f[i]+=a.d[c*n+i]+b.d[c*n+i];
  const sig=v=>1/(1+Math.exp(-v)); return {out:f.map(v=>sig(sm(v))),o1:o1.d.map(sig),o2:o2.d.map(sig),o3:o3.d.map(sig)}}}

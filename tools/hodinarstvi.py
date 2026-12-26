# Hodinářství v Jarním lese: domek z podzimní mapy s novou střechou a hodinami, zasazený do jarní krajiny.
# Spuštění z kořene repozitáře: python3 tools/hodinarstvi.py <složka s předlohami mapa-podzim.jpg> <mapa-jaro.webp před úpravou> <výstupní složka>
import numpy as np, math, sys
from PIL import Image, ImageDraw, ImageFilter
G,JARO,OUT=sys.argv[1]+'/',sys.argv[2],sys.argv[3]+'/'; L='img/les/'
def fill(im,mask,tex):
    # hladké dopočítání z okrajů (Laplace na čtvrtině) + zrno papíru a štětce z jiného místa
    a=np.asarray(im).astype(np.float32); m=np.asarray(mask)>127
    ys,xs=np.where(m); y0,y1,x0,x1=max(ys.min()-24,0),min(ys.max()+24,a.shape[0]),max(xs.min()-24,0),min(xs.max()+24,a.shape[1])
    sub=a[y0:y1,x0:x1]; sm=m[y0:y1,x0:x1]; h,w=sm.shape
    q=4; hh,ww=h//q,w//q; keep=(~sm).astype(np.float32)
    cut=lambda z:z[:hh*q,:ww*q]
    kw=cut(keep).reshape(hh,q,ww,q).sum((1,3)); c=(cut(sub*keep[...,None]).reshape(hh,q,ww,q,3).sum((1,3)))/np.maximum(kw,1)[...,None]
    un=kw<1; c[un]=c[~un].mean(0)
    for _ in range(2500):
        p=np.pad(c,((1,1),(1,1),(0,0)),'edge'); n=(p[:-2,1:-1]+p[2:,1:-1]+p[1:-1,:-2]+p[1:-1,2:])/4; c[un]=n[un]
    base=np.asarray(Image.fromarray(np.uint8(np.clip(c,0,255))).resize((w,h),Image.BICUBIC)).astype(np.float32)
    t=tex.convert('RGB').resize((w,h),Image.BICUBIC) if tex.size[0]<w or tex.size[1]<h else tex.convert('RGB').crop((0,0,w,h))
    hi=np.asarray(t).astype(np.float32)-np.asarray(t.filter(ImageFilter.GaussianBlur(26))).astype(np.float32)
    al=np.asarray(Image.fromarray(np.uint8(sm*255)).filter(ImageFilter.GaussianBlur(4))).astype(np.float32)[...,None]/255
    a[y0:y1,x0:x1]=sub*(1-al)+np.clip(base+hi,0,255)*al
    return Image.fromarray(np.uint8(np.clip(a,0,255)))
def poly(size,pts,blur=0):
    m=Image.new('L',size,0); ImageDraw.Draw(m).polygon(pts,fill=255); return m.filter(ImageFilter.GaussianBlur(blur)) if blur else m

# ---- domek (3× zvětšený výřez originálu) ----
src=Image.open(G+'mapa-podzim.jpg').convert('RGB'); K=1560/(520*1.248)
CROP=(674,911,674+649,911+575); d=src.crop(CROP).resize((1560,round(575*K)),Image.LANCZOS)
OBRYS=[(80,778),(98,802),(124,812),(188,790),(192,1000),(196,1180),(250,1205),(300,1235),(520,1262),(600,1262),(738,1330),(800,1322),(812,1280),(1000,1238),(1180,1190),(1262,1150),(1345,1085),(1408,1040),(1404,762),(1478,738),(1482,712),(1416,628),(1360,545),(1305,462),(1255,390),(1226,306),(1212,254),(1186,250),(1186,185),(1095,163),(986,182),(986,240),(1000,252),(1000,298),(900,314),(800,324),(680,328),(560,318),(440,304),(400,320),(376,350),(384,374),(330,452),(285,520),(236,582),(190,658),(124,722)]
a=np.asarray(d).astype(np.float32)/255
mx=a.max(2);mn=a.min(2);df=mx-mn+1e-6;r,g,b=a[...,0],a[...,1],a[...,2]
hue=np.where(mx==r,((g-b)/df)%6,np.where(mx==g,(b-r)/df+2,(r-g)/df+4))*60; sat=df/(mx+1e-6)
yy,xx=np.mgrid[:a.shape[0],:a.shape[1]]; roof=(((hue>318)|(hue<8))&(sat>.22))|(((hue>300)|(hue<24))&(sat>.08)&(yy<395)&(xx>370)&(xx<990)&(yy<300+.085*(990-xx)+70))|(((hue>300)|(hue<24))&(sat>.1)&(yy<400)&(xx>1186)); roofm=np.asarray(Image.fromarray(np.uint8(roof*255)).filter(ImageFilter.GaussianBlur(1.6))).astype(np.float32)[...,None]/255
v=mx[...,None]; s=sat[...,None]*.78  # modrozelená střecha
t=np.array([.18,.80,.74],np.float32); new=np.clip(v*(1-s*(1-t))*.93,0,1)
d=Image.fromarray(np.uint8((a*(1-roofm)+new*roofm)*255))
alpha=poly(d.size,OBRYS,1.2)
# hodiny na štítě
Z=3; R=128; c=Image.new('RGBA',(2*R*Z+60,2*R*Z+60),(0,0,0,0)); q=ImageDraw.Draw(c); o=R*Z+30
ink=(62,38,30,255)
def ring(rad,col,w=0): q.ellipse((o-rad*Z,o-rad*Z,o+rad*Z,o+rad*Z),fill=col)
ring(R,ink);ring(R-5,(150,96,52,255));ring(R-9,(186,126,70,255));ring(R-25,ink);ring(R-29,(255,250,234,255))
for k in range(12):
    an=k*math.pi/6; r1=R-(50 if k%3==0 else 42); r2=R-34
    q.line([(o+math.sin(an)*r1*Z,o-math.cos(an)*r1*Z),(o+math.sin(an)*r2*Z,o-math.cos(an)*r2*Z)],fill=ink,width=(8 if k%3==0 else 5)*Z)
for an,ln,w,col in [(math.radians(300),46,13,(200,70,60,255)),(0,72,9,ink)]:
    e=(o+math.sin(an)*ln*Z,o-math.cos(an)*ln*Z); q.line([(o,o),e],fill=ink,width=(w+5)*Z); q.line([(o,o),e],fill=col,width=w*Z)
    for z,cc in ((w+5,ink),(w,col)): q.ellipse((e[0]-z*Z/2,e[1]-z*Z/2,e[0]+z*Z/2,e[1]+z*Z/2),fill=cc)
ring(10,ink); c=c.resize((c.size[0]//Z,c.size[1]//Z),Image.LANCZOS)
sh=Image.new('RGBA',c.size,(70,40,30,0)); sh.putalpha(c.getchannel('A').point(lambda x:x*.35)); sh=sh.filter(ImageFilter.GaussianBlur(5))
pos=(452-c.size[0]//2,640-c.size[1]//2); d=d.convert('RGBA'); d.alpha_composite(sh,(pos[0]+8,pos[1]+10)); d.alpha_composite(c,pos)
d.putalpha(alpha)

# ---- keře z pošty ----
tv=Image.open(L+'tower-vyska.webp').convert('RGB')
def cut(box,pts): z=tv.crop(box).convert('RGBA'); z.putalpha(poly(z.size,pts,2.5)); return z
bush=cut((205,895,385,1035),[(12,100),(20,75),(45,50),(70,30),(95,18),(130,12),(160,16),(166,60),(170,100),(160,122),(100,128),(40,124)])
def put(base,im,w,x,y,flip=False): # x střed, y spodek
    z=im.transpose(Image.FLIP_LEFT_RIGHT) if flip else im; z=z.resize((round(w),round(z.size[1]*w/z.size[0])),Image.LANCZOS); base.alpha_composite(z,(round(x-w/2),round(y-z.size[1])))
def shade(base,x,y,rx,ry,al=70):
    s=Image.new('RGBA',base.size,(50,80,40,0)); m=Image.new('L',base.size,0); ImageDraw.Draw(m).ellipse((x-rx,y-ry,x+rx,y+ry),fill=al); s.putalpha(m.filter(ImageFilter.GaussianBlur(12))); base.alpha_composite(s)

# ---- krajina k úkolům ----
t=Image.open(L+'tower.webp').convert('RGB')
m=Image.new('L',t.size,0); q=ImageDraw.Draw(m); q.rectangle((36,355,600,556),fill=255); q.rectangle((150,540,400,592),fill=255)
t=fill(t,m,t.crop((620,250,1000,560)))
half=t.crop((0,0,800,1067)); GR=t.crop((500,840,800,1040)).resize((600,400)); m=Image.new('L',t.size,0); ImageDraw.Draw(m).rectangle((118,740,328,972),fill=255); hr=fill(t,m,GR).crop((0,0,800,1067)); w=Image.new('RGB',(1600,1067)); w.paste(half,(0,0)); w.paste(hr.transpose(Image.FLIP_LEFT_RIGHT),(800,0)); w=w.convert('RGBA')
W=520; hx,hy=1310,800; shade(w,hx+10,hy-18,270,34); put(w,d,W,hx,hy+44)
put(w,bush,170,hx-250,hy+26); put(w,bush,190,hx+218,hy+6,True)
bg=w.convert('RGB'); bg.save(OUT+'hodinar.webp',quality=88)
tall=bg.resize((round(1600*1295/1067),1295),Image.LANCZOS); x=round(1310*1295/1067)-470; x=min(x,tall.size[0]-900); tall.crop((x,0,x+900,1295)).save(OUT+'hodinar-vyska.webp',quality=88)

# ---- jarní mapa ----
j=Image.open(JARO).convert('RGB')
m=Image.new('L',j.size,0); q=ImageDraw.Draw(m)
q.polygon([(1440,672),(1474,560),(1535,505),(1690,520),(1735,555),(1890,575),(1935,650),(1945,800),(1930,845),(1770,860),(1690,800),(1440,735)],fill=255)
j=fill(j,m,GR).convert('RGBA')
shade(j,1700,842,250,22,80); put(j,d,500,1690,880)
put(j,bush,120,1462,846); put(j,bush,130,1912,838,True)
j.convert('RGB').save(OUT+'mapa-jaro-hodiny.webp',quality=88)

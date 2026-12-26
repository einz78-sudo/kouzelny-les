# Nahraje věty postavy přes ElevenLabs. python3 nahraj-hlasy.py <složka hry> <seznam.txt s řádky kdo|věta> <mezisklad>
# Co je v mezískladu nebo v audio/manifest.json, znovu neplatí. {jmeno} se namluví jako Bibi, cizí jména podle SAID v js/speech.js.
import sys,json,hashlib,subprocess,os,re,concurrent.futures as cf
G,L,C=sys.argv[1:4]; os.makedirs(C,exist_ok=True)
VOICE={'muchomurka':'3FbNtU0SWoXyAlLXAVK6','claudie':'rzXoRmg4FUzl6HJkxCnF','hranik':'FIZvRDw8uSn8zhHXF8X1','zahradnice':'MpbYQvoTmXjHkaxtLiSh','hvezdar':'y90NC4B8Kxa2k1x5JZNK','namornice':'ddTFUOkzYhNsqPMyUMfA'} # vybral Zdendacz 26. 12. 2026
js=open(f'{G}/js/speech.js').read(); body=re.search(r'const SAID = \{(.*?)\};',js)[1]
SAID=[(a or b,c) for a,b,c in re.findall(r"(?:'([^']+)'|([\w\u00c0-\u017f]+)): '([^']*)'",body)]
TON=dict(re.findall(r"(\w): '([^']+)'",re.search(r'const TON = \{(.*?)\};',js)[1]))
W='nula jedna dva tři čtyři pět šest sedm osm devět deset jedenáct dvanáct třináct čtrnáct patnáct šestnáct sedmnáct osmnáct devatenáct dvacet'.split()
DO='nuly jedné dvou tří čtyř pěti šesti sedmi osmi devíti deseti jedenácti dvanácti třinácti čtrnácti patnácti šestnácti sedmnácti osmnácti devatenácti dvaceti'.split()
fem=lambda n:'dvě' if n==2 else W[n]
# Číslice hlas často přečte polsky nebo komolí, proto dostane vždy slova
def numbers(t):
    t=re.sub(r'zbylo (\d+) Kč',lambda m:('zbyla ' if m[1]=='1' else 'zbyly ' if m[1] in '234' else 'zbylo ')+m[1]+' Kč',t)
    t=re.sub(r'(\d+) Kč',lambda m:f"{fem(int(m[1]))} {'koruna' if m[1]=='1' else 'koruny' if m[1] in '234' else 'korun'}",t)
    t=re.sub(r'\bOd (\d+) do (\d+)',lambda m:f'Od {DO[int(m[1])]} do {DO[int(m[2])]}',t)
    t=re.sub(r'(Mincí je|Mincí jsou|Máš|[Mm]ince) (\d+)',lambda m:f'{m[1]} {fem(int(m[2]))}',t).replace(' + ',' plus ')
    return re.sub(r'\b(\d+)\b',lambda m:W[int(m[1])] if int(m[1])<21 else m[1],t)
def said(t):
    t=numbers(t.replace('{jmeno}','Bibi'))
    for a,b in SAID: t=t.replace(a,b)
    return re.sub(r'([Tt]ón[a-zů]*) ([CDEFGAH])(?!\w)',lambda m:f'{m[1]} {TON[m[2]]}',t)
m=json.load(open(f'{G}/audio/manifest.json'))
todo=[l for l in dict.fromkeys(open(L).read().splitlines()) if l.split('|')[0] in VOICE and l not in m]
def go(key):
    who,t=key.split('|',1); n=hashlib.sha1(key.encode()).hexdigest()[:12]; out=f'{C}/{who}/{n}.mp3'; raw=f'{C}/{n}.raw.mp3'
    os.makedirs(f'{C}/{who}',exist_ok=True)
    if os.path.exists(out): return key,'mám',0
    if not os.path.exists(raw):
        b=json.dumps({'text':said(t),'model_id':'eleven_multilingual_v2','voice_settings':{'stability':.5,'similarity_boost':.75,'style':.3,'speed':.95}})
        for k in range(4):
            r=subprocess.run(['curl','-s','--retry','3','-o',raw+'.t','-D',raw+'.h','-w','%{http_code}','-X','POST',f'https://api.elevenlabs.io/v1/text-to-speech/{VOICE[who]}?output_format=mp3_44100_64','-H','xi-api-key: x','-H','Content-Type: application/json','--data-binary','@-'],input=b,capture_output=True,text=True).stdout
            if r=='200': os.replace(raw+'.t',raw); break
            if r not in('429','500','502','503','000'): break
            import time; time.sleep(3*(k+1))
        else: return key,'chyba '+r,0
        if not os.path.exists(raw): return key,'chyba '+r+' '+open(raw+'.t','rb').read()[:160].decode(errors='replace'),0
    e=subprocess.run(['ffmpeg','-hide_banner','-i',raw,'-af','apad=pad_dur=0.5,ebur128','-f','null','-'],capture_output=True,text=True).stderr
    I=float(re.findall(r'I:\s+(-?[\d.]+) LUFS',e)[-1]); g=max(-20,min(28,-21-I))
    subprocess.run(['ffmpeg','-v','error','-y','-i',raw,'-af',f'volume={g:.1f}dB,alimiter=limit=0.89:level=false','-ac','1','-b:a','48k',out],check=True)
    return key,'nové',len(t)
bad=0;new=0;ch=0
with cf.ThreadPoolExecutor(5) as ex:
    for k,s,n in ex.map(go,todo):
        if s.startswith('chyba'): bad+=1; print(k[:80],s,flush=True)
        elif s=='nové': new+=1; ch+=n
print('hotovo: nových',new,'znaků',ch,'chyb',bad,'z',len(todo))

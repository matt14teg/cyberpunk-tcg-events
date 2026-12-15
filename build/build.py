import json,sys
D='/home/user/ctcg2/'
S=json.load(open('/home/user/build/stores.json'))
T=open(D+'T.txt').read().split('\n'); O=open(D+'O.txt').read().split('\n')
if T[-1]=='':T.pop()
if O[-1]=='':O.pop()
E=[]
for l in open(D+'E.txt').read().splitlines():
    s,i,dt,ti,oi,pr,pl,f=l.split(',')
    mo=int(dt[:2]);yr=2026 if mo>=7 else 2027
    pr=float(pr) if pr else 0
    E.append([int(s,36),int(i,36),[yr,mo,int(dt[2:4]),int(dt[4:6]),int(dt[6:8])],int(ti,36),int(oi,36) if oi else -1,int(pr) if pr==int(pr) else pr,int(pl) if pl else 0,f])
assert max(e[0] for e in E)<len(S) and max(e[3] for e in E)<len(T) and max(e[4] for e in E)<len(O)
j=lambda x:json.dumps(x,ensure_ascii=False,separators=(',',':')).replace('</','<\\/')
h=open('template.html').read()
snap=sys.argv[1] if len(sys.argv)>1 else 'Dec 15, 2026, 5:00 AM CT'
for k,v in [('SNAP','"'+snap+'"'),('STORES',j(S)),('TITLES',j(T)),('ORGS',j(O)),('EVENTS',j(E))]:
    a='/*%s*/'%k; i=h.index(a); end=h.index('\n',i)
    h=h[:i]+'const_placeholder'+h[end:] if False else h.replace(a+('""' if k=='SNAP' else '[]'),v,1)
open('index.html','w').write(h)
print(len(S),len(T),len(O),len(E),len(h))

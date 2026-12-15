import json,re,unicodedata
exec(open('geo.py').read().split("manual=")[0])  # reuse us zip centroids, NAMES, norm
CAP={'01':'AB','02':'BC','03':'MB','04':'NB','05':'NL','07':'NS','08':'ON','09':'PE','10':'QC','11':'SK','12':'YT','13':'NT','14':'NU'}
def n2(s):
    s=unicodedata.normalize('NFKD',s).encode('ascii','ignore').decode().upper()
    s=re.sub(r'\(.*?\)','',s).replace('-',' ')
    s=re.sub(r'\bSAINTE\b','STE',re.sub(r'\bSAINT\b','ST',s)).replace('.','')
    return re.sub(r'[^A-Z ]','',re.sub(r'\s+',' ',s)).strip()
C=json.load(open('/tmp/citydl/package/cities.json'))
gc={}
for x in C:
    co=x['country']
    if co not in('US','CA','GB','AU'):continue
    a=CAP.get(x['admin1'],'') if co=='CA' else (x['admin1'] if co=='US' else '')
    gc.setdefault((n2(x['name']),co,a),(round(float(x['lat']),4),round(float(x['lng']),4)))
manual={'Langley (District)|BC':(49.104,-122.66),'Stanton|Suffolk':(52.322,0.885),'Sherbrooke|':(45.40,-71.89),'Sprighill|FL':(28.48,-82.53),'Top Ryde City|NSW':(-33.81,151.11),'Fort Ritchie|MD':(39.70,-77.50),'Johnstown pa|PA':(40.33,-78.92),'Kemptville|ON':(45.02,-75.64),'Charter Clinton|MI':(42.59,-82.92),'East Lansng|MI':(42.74,-84.48),'Aurora District|CO':(39.73,-104.83),'Fonthill|ON':(43.04,-79.28),'Ocean|NJ':(40.25,-74.03),'Chesterfield|MI':(42.66,-82.84),'LaPlata|MD':(38.53,-76.98)}
out=[];miss=[]
for i,l in enumerate(open('/home/user/ctcg2/S.txt').read().splitlines()):
    lid,name,city,st,co=l.split('|')
    st=NAMES.get(st.strip().upper(),st.strip().upper()); co=co.strip() or 'US'; city=city.strip()
    if city.isupper() or city.islower(): city=city.title()
    a=st if co in('US','CA') else ''
    ll=manual.get(city+'|'+st) or gc.get((n2(city),co,a)) or (cent.get((norm(city),st)) if co=='US' else None)
    if not ll and co!='US': ll=gc.get((n2(city),co,''))
    if not ll: miss.append((i,name,city,st,co))
    out.append([lid,name,city,st,co,list(ll) if ll else None])
json.dump(out,open('stores.json','w'))
for m in miss: print(m)
print(len(miss))
# cities list for picker (US+CA, plus GB/AU)
pl=sorted({(x['name'],(CAP.get(x['admin1'],'') if x['country']=='CA' else x['admin1'] if x['country']=='US' else x['country']),round(float(x['lat']),3),round(float(x['lng']),3)) for x in C if x['country'] in('US','CA')})
open('cities.txt','w').write('\n'.join(f'{a}|{b}|{c}|{d}' for a,b,c,d in pl))
zz=sorted((z['zip'],z['latitude'],z['longitude']) for z in us.values() if z['latitude'] not in(None,''))
open('zips.txt','w').write('\n'.join(f'{a},{round(b,3)},{round(c,3)}' for a,b,c in zz))

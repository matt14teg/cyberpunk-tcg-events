import json,re,sys
def load(p):
    t=open(p).read(); return json.JSONDecoder().raw_decode(t[t.index('{'):])[0]
us=load('/tmp/zipdl/package/lib/codes.js')
NAMES={'ALABAMA':'AL','ALASKA':'AK','ARIZONA':'AZ','ARKANSAS':'AR','CALIFORNIA':'CA','COLORADO':'CO','CONNECTICUT':'CT','DELAWARE':'DE','FLORIDA':'FL','GEORGIA':'GA','HAWAII':'HI','IDAHO':'ID','ILLINOIS':'IL','INDIANA':'IN','IOWA':'IA','KANSAS':'KS','KENTUCKY':'KY','LOUISIANA':'LA','MAINE':'ME','MARYLAND':'MD','MASSACHUSETTS':'MA','MICHIGAN':'MI','MICHGAN':'MI','MINNESOTA':'MN','MISSISSIPPI':'MS','MISSOURI':'MO','MONTANA':'MT','NEBRASKA':'NE','NEVADA':'NV','NEW HAMPSHIRE':'NH','NEW JERSEY':'NJ','NEW MEXICO':'NM','NEW YORK':'NY','NORTH CAROLINA':'NC','NORTH DAKOTA':'ND','OHIO':'OH','OKLAHOMA':'OK','OREGON':'OR','PENNSYLVANIA':'PA','RHODE ISLAND':'RI','SOUTH CAROLINA':'SC','SOUTH DAKOTA':'SD','TENNESSEE':'TN','TEXAS':'TX','UTAH':'UT','VERMONT':'VT','VIRGINIA':'VA','WASHINGTON':'WA','WA.':'WA','WEST VIRGINIA':'WV','WEST VIRGINA':'WV','WISCONSIN':'WI','WYOMING':'WY','ONTARIO':'ON','QUEBEC':'QC','QUÉBEC':'QC','BRITISH COLUMBIA':'BC','ALBERTA':'AB','NORTH YORKSHIRE':'North Yorkshire','SUFFOLK':'Suffolk','NEW SOUTH WALES':'NSW','CANADA':''}
def norm(s): return re.sub(r'[^A-Z ]','',s.upper().replace('SAINT','ST').replace('ST.','ST').replace('FT.','FORT').replace('MT.','MOUNT')).strip()
cent={};stc={}
for z in us.values():
    if z['latitude'] in (None,'') : continue
    k=(norm(z['city']),z['state']); cent.setdefault(k,[]).append((z['latitude'],z['longitude']))
    stc.setdefault(z['state'],[]).append((z['latitude'],z['longitude']))
avg=lambda L:(round(sum(a for a,b in L)/len(L),4),round(sum(b for a,b in L)/len(L),4))
cent={k:avg(v) for k,v in cent.items()}; stc={k:avg(v) for k,v in stc.items()}
manual=json.load(open('manual.json')) if len(sys.argv)>1 else {}
out=[];miss=[]
for i,l in enumerate(open('/home/user/ctcg2/S.txt').read().splitlines()):
    lid,name,city,st,co=l.split('|')
    st=NAMES.get(st.strip().upper(),st.strip().upper())
    co=co.strip() or 'US'
    key=city.strip()+'|'+st
    ll=manual.get(key)
    if not ll and co=='US': ll=cent.get((norm(city),st))
    if not ll: miss.append((i,key,co)); 
    out.append([lid,name,city.strip(),st,co,ll])
json.dump(out,open('stores.json','w'))
for m in miss: print(m)
print(len(miss))

#!/usr/bin/env python3
"""Collect real external forecasts. No interpolation or fabricated heights."""
import datetime as dt, json, re, subprocess, tempfile, unicodedata, urllib.request, urllib.parse, html, pathlib, sys, math
from zoneinfo import ZoneInfo
from html.parser import HTMLParser
ROOT=pathlib.Path(__file__).resolve().parents[1]
DMH='https://www.meteorologia.gov.py/pub_cat/pronostico-hidrologico/'
INA='https://alerta.ina.gob.ar/a5/diario/reporte_diario'
GLO='https://flood-api.open-meteo.com/v1/flood?'+urllib.parse.urlencode(dict(latitude=-25.275981,longitude=-57.640603,daily='river_discharge_mean,river_discharge_p25,river_discharge_p75',forecast_days=9,timezone='GMT',models='forecast_v4'))
RAIN='https://api.open-meteo.com/v1/forecast?'+urllib.parse.urlencode(dict(latitude=-25.3275,longitude=-57.64389,daily='precipitation_sum,precipitation_probability_max',timezone='America/Asuncion',forecast_days=8))
TODAY=dt.datetime.now(ZoneInfo('America/Asuncion')).date(); NOW=dt.datetime.now(dt.timezone.utc).isoformat()
MONTHS=dict(zip('ene feb mar abr may jun jul ago sep oct nov dic'.split(),range(1,13)))
def norm(s):return ''.join(c for c in unicodedata.normalize('NFKD',s.lower()) if not unicodedata.combining(c))
def get(url,limit=25_000_000):
    req=urllib.request.Request(url,headers={'User-Agent':'GEOlab-AEP/1.0 (public hydrological monitoring)','Accept':'*/*'})
    with urllib.request.urlopen(req,timeout=35) as r:
        b=r.read(limit+1)
        if len(b)>limit:raise ValueError('Respuesta demasiado grande')
        return b
class Links(HTMLParser):
    def __init__(self):super().__init__();self.links=[];self.parts=[]
    def handle_starttag(self,t,attrs):
        for k,v in attrs:
            if k in ('href','src','data','data-src','data-url','data-pdf','data-file') and v:self.links.append(html.unescape(v))
    def handle_data(self,d):self.parts.append(d.strip())
def links(s,base):
    p=Links();p.feed(s); return list(dict.fromkeys(urllib.parse.urljoin(base,x) for x in p.links))
def trusted(u):return urllib.parse.urlparse(u).scheme=='https' and urllib.parse.urlparse(u).hostname in ('www.meteorologia.gov.py','meteorologia.gov.py')
def iso(s):return dt.date.fromisoformat(s)
def write(path,obj):
    p=ROOT/path; tmp=p.with_suffix(p.suffix+'.tmp');tmp.write_text(json.dumps(obj,ensure_ascii=False,indent=2)+'\n');tmp.replace(p)
def read(path):
    try:return json.loads((ROOT/path).read_text())
    except (OSError,ValueError):return {}
def parse_bulletin(text,issued,source):
    # Require a weekly table with dates and a unique Asuncion row, in its own table.
    lines=norm(text).splitlines(); candidates=[]
    for i,line in enumerate(lines):
        if not re.match(r'^\s*asuncion\s+[-+]?\d+[,.]\d+',line):continue
        hdr=None
        for h in reversed(lines[max(0,i-12):i]):
            dates=re.findall(r'\b(\d{1,2})\s+(ene|feb|mar|abr|may|jun|jul|ago|sep|oct|nov|dic)\b',h)
            if len(dates)>=2:hdr=dates;break
        if not hdr:continue
        vals=re.findall(r'[-+]?\d+[,.]\d+',line)
        if len(vals)!=len(hdr):continue
        days=[];prev=None
        for d,m in hdr:
            year=issued.year
            if MONTHS[m]<issued.month and issued.month-MONTHS[m]>6:year+=1
            date=dt.date(year,MONTHS[m],int(d))
            if prev and date<=prev:break
            days.append(date);prev=date
        if len(days)!=len(hdr) or days[0]!=issued or any((d-issued).days not in (7,14,21,28) for d in days[1:]):continue
        levels=[float(v.replace(',','.')) for v in vals]
        if not all(-3<=v<=15 for v in levels):continue
        candidates.append((days,levels))
    if len(candidates)!=1:raise ValueError('No se identificó inequívocamente la tabla semanal de Asunción; requiere revisión')
    days,levels=candidates[0];context=' '.join(lines)
    uncertainty=None
    # Only explicit numerical uncertainty in cm; never assume previous issue margin.
    m=re.search(r'(?:incertidumbre|margen|error)[^.\n]{0,100}?(?:±|\+/-|mas/menos)\s*(\d+(?:[.,]\d+)?)\s*cm',context)
    if m:uncertainty=float(m[1].replace(',','.'))/100
    return dict(status='verified',station='2000086218',issued=str(issued),source=source,uncertainty=uncertainty,baseline=dict(fecha=str(days[0]),nivel=levels[0]),points=[dict(fecha=str(d),nivel=v) for d,v in zip(days[1:],levels[1:])],retrievedAt=NOW)
def dmh():
    archive=get(DMH).decode('utf-8','replace'); pubs=[]
    for u in links(archive,DMH):
        m=re.search(r'/pronostico-hidrologico-(\d{1,2})-de-([a-z]+)-de-(\d{4})/?$',u)
        if m and trusted(u) and m[2][:3] in MONTHS:
            d=dt.date(int(m[3]),MONTHS[m[2][:3]],int(m[1]));
            if d<=TODAY:pubs.append((d,u))
    if not pubs:raise ValueError('Sin publicación semanal identificable')
    issued,url=max(pubs)
    if (TODAY-issued).days>7:raise ValueError('Última emisión fuera de vigencia')
    # WordPress pages may store PDF in content, embed or escaped shortcode.
    try:page=get(url).decode('utf-8','replace')
    except Exception:page=''
    raw=html.unescape(page).replace('\\/','/')
    pdfs=[u for u in links(raw,url) if trusted(u) and urllib.parse.urlparse(u).path.lower().endswith('.pdf')]
    pdfs+=re.findall(r'https://(?:www\.)?meteorologia\.gov\.py/[^\s<>"\']+?\.pdf',raw,re.I)
    # If no PDF link, try the public WP REST post content, by exact slug.
    if not pdfs:
        slug=urllib.parse.urlparse(url).path.strip('/').split('/')[-1]
        for kind in ('publish','posts'):
            try:
                rs=json.loads(get('https://www.meteorologia.gov.py/wp-json/wp/v2/'+kind+'?'+urllib.parse.urlencode({'slug':slug})))
                if not isinstance(rs,list):continue
                raw=html.unescape(json.dumps(rs,ensure_ascii=False)).replace('\\/','/')
                pdfs+=re.findall(r'https://(?:www\.)?meteorologia\.gov\.py/[^\s<>"\'\\]+?\.pdf',raw,re.I)
            except Exception:pass
    # El archivo oficial también puede estar publicado sin enlace visible.
    mon=next(k for k,v in MONTHS.items() if v==issued.month)
    pdfs.append(f'https://www.meteorologia.gov.py/wp-content/uploads/{issued.year}/{issued.month:02d}/Boletin_hidrologico_{issued.day:02d}{mon}{issued.year}.pdf')
    results=[]
    for pdf in list(dict.fromkeys(pdfs))[:12]:
        if not trusted(pdf):continue
        try:
            data=get(pdf)
            if not data.startswith(b'%PDF'):continue
            with tempfile.TemporaryDirectory() as tmp:
                f=pathlib.Path(tmp)/'source.pdf';f.write_bytes(data)
                text=subprocess.check_output(['pdftotext','-layout',str(f),'-'],timeout=25).decode('utf-8','replace')
            results.append(parse_bulletin(text,issued,pdf))
        except Exception as exc: print('PDF rechazado',pdf,str(exc),file=sys.stderr)
    if not results:raise ValueError('No se recuperó una tabla verificable de '+str(issued))
    signature=lambda x:(x['baseline'],x['points'],x['uncertainty'])
    if any(signature(x)!=signature(results[0]) for x in results[1:]):raise ValueError('Tablas oficiales contradictorias; requiere revisión')
    return results[0]
def series(url,fields,units,source):
    j=json.loads(get(url));daily=j['daily'];du=j['daily_units']; dates=daily['time'];out=[]
    if not isinstance(dates,list) or len(dates)!=len(set(dates)):raise ValueError('Fechas inválidas')
    for f in fields:
        if du.get(f) not in units[f] or len(daily[f])!=len(dates):raise ValueError('Unidad o longitud inesperada: '+f)
    for i,date in enumerate(dates):
        if not TODAY<iso(date)<=TODAY+dt.timedelta(days=7):continue
        row={'fecha':date}
        for f in fields:
            v=daily[f][i];row[f]=v if isinstance(v,(float,int)) and not isinstance(v,bool) and math.isfinite(v) and v>=0 else None
        if row[fields[0]] is not None:out.append(row)
    if not out:raise ValueError('Sin valores futuros válidos')
    return dict(status='available',source=source,request=url,retrievedAt=NOW,points=out,grid={'lat':j.get('latitude'),'lon':j.get('longitude')},units=du)
def glofas():
    return series(GLO,['river_discharge_mean','river_discharge_p25','river_discharge_p75'],{k:['m³/s','m3/s'] for k in ['river_discharge_mean','river_discharge_p25','river_discharge_p75']},'https://open-meteo.com/en/docs/flood-api')
def rain():
    return series(RAIN,['precipitation_sum','precipitation_probability_max'],{'precipitation_sum':['mm'],'precipitation_probability_max':['%']},'https://open-meteo.com/en/docs')
def ina():
    p=Links();p.feed(get(INA).decode('utf-8','replace'));s=' '.join(x for x in p.parts if x);n=norm(s)
    m=re.search(r'fecha de actualizacion:\s*(\d{2}/\d{2}/\d{4})',n)
    if not m:raise ValueError('Sin fecha de actualización INA')
    issued=dt.datetime.strptime(m[1],'%d/%m/%Y').date()
    if not 0<=(TODAY-issued).days<=2:raise ValueError('Informe INA fuera de vigencia')
    start=n.find('el rio paraguay se observa');end=n.find('en yacyreta',start)
    if start<0: start=n.find('el rio paraguay en puerto pilcomayo');end=n.find('en yacyreta',start)
    if start<0:raise ValueError('No se encontró perspectiva del tramo Paraguay')
    # Store short attributed extract, do not use as numerical Asuncion forecast.
    excerpt=s[start:min(end if end>start else start+400,start+650)].strip()
    return dict(status='available',issued=str(issued),source=INA,retrievedAt=NOW,summary=excerpt,points=[])
def run():
    old=read('data/pronosticos-regionales.json');result={};errors={}
    for key,fun in [('dmh',dmh),('glofas',glofas),('rain',rain),('ina',ina)]:
        try:
            result[key]=fun()
            if key=='glofas':
                result[key].update(status='unvalidated',reason='Celda del cauce principal pendiente de validación; no usar como caudal de Asunción.')
            print(key,'OK')
        except Exception as e:
            errors[key]=str(e)[:350];print(key,'ERROR',e,file=sys.stderr)
            previous=old.get(key,{})
            # Conservar la última previsión oficial todavía vigente si falla una consulta temporal.
            keep=False
            if key=='dmh' and previous.get('status')=='verified' and previous.get('station')=='2000086218':
                try:keep=0<=(TODAY-iso(previous['issued'])).days<=7 and any(iso(x['fecha'])>=TODAY for x in previous['points'])
                except (KeyError,TypeError,ValueError):pass
            result[key]={**previous,'status':'verified' if keep else 'unavailable','lastError':errors[key]} if previous else {'status':'unavailable','lastError':errors[key],'points':[]}
    result['checkedAt']=NOW;result['errors']=errors
    write('data/pronosticos-regionales.json',result)
    f=result['dmh'];write('inundaciones/pronostico-asuncion.json',f if f.get('status')=='verified' else {'status':'pending','station':'2000086218','issued':str(TODAY),'source':DMH,'points':[],'reason':errors.get('dmh','Sin pronóstico vigente')})
    if errors:sys.exit(1)
if __name__=='__main__':run()

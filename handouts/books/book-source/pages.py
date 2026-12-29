import sys,json,re
from pypdf import PdfReader
for s in sys.argv[1:]:
    r=PdfReader(s+'.pdf');d={k.lstrip('/'):r.get_destination_page_number(v)+1 for k,v in r.named_destinations.items()}
    d={k:v for k,v in d.items() if re.match(r'^(c\d+|s\d+-\d+)$',k)}
    try: old=json.load(open('pages-'+s+'.json'))
    except Exception: old=None
    json.dump(d,open('pages-'+s+'.json','w'));print(s,len(r.pages),len(d),'stable' if old==d else 'changed')

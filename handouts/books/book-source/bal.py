import re,glob
from fractions import Fraction as Fr
from collections import Counter
def comp(s):
    s=s.strip();q=0
    s=re.sub(r'\((g|l|s|aq|conc\.|dil\.|conc|dil)\)','',s)
    m=re.search(r'(?:\^\{?)?((?<=\^)\d*[+-]|(?<=\^\{)\d*[+-]|[+-])\}?$',s)
    if s in('e-',): return Counter(),-1
    if m and not s.endswith('.'):
        c=m.group(1);q=(int(c[:-1]) if c[:-1] else 1)*(1 if c[-1]=='+' else -1);s=s[:m.start()].rstrip('^')
    tot=Counter()
    for part in s.split('.'):
        k=re.match(r'^(\d+)',part);mul=int(k.group(1)) if k else 1;part=part[k.end():] if k else part
        st=[Counter()]
        for t in re.finditer(r'([A-Z][a-z]?)(\d*)|([\(\[])|([\)\]])(\d*)|(.)',part):
            if t.group(1): st[-1][t.group(1)]+=int(t.group(2) or 1)
            elif t.group(3): st.append(Counter())
            elif t.group(4):
                x=st.pop()
                for e in x: st[-1][e]+=x[e]*int(t.group(5) or 1)
            elif t.group(6) not in '-=#': raise ValueError(t.group(6)+' in '+part)
        for e in st[0]: tot[e]+=st[0][e]*mul
    return tot,q
def side(s):
    T=Counter();Q=Fr(0);s=s.replace(' - 2e-',' + -2e-')
    for t in re.split(r'\s\+\s',s.strip()):
        t=re.sub(r'\s*[\^v]$','',t.strip());m=re.match(r'^(-?\d+/\d+|-?\d+)?\s*(.*)$',t);k=Fr(m.group(1) or 1);c,q=comp(m.group(2))
        for e in c:T[e]+=k*c[e]
        Q+=k*q
    return {e:v for e,v in T.items() if v},Q
n=bad=0;skip=[]
for f in sorted(glob.glob('content/chemistry/*.txt')):
    for i,l in enumerate(open(f),1):
        X=re.findall(r'\[\[(.+?)\]\](?!\])',l)
        j=0
        while (j:=l.find(r'\ce{',j))>=0:
            d=1;k=j+4
            while d:d+={'{':1,'}':-1}.get(l[k],0);k+=1
            X.append(l[j+4:k-1]);j=k
        for x in X:
            if '->' not in x and '<=>' not in x: continue
            y=re.sub(r'(<=>|->)(\[[^\[\]]*(?:\[[^\]]*\])?[^\[\]]*\])*',r' \1 ',x)
            try:
                P=[side(z) for z in re.split(r'<=>|->',y)];n+=1
                if any(p!=P[0] for p in P): bad+=1;print('UNBAL',f,i,x)
            except Exception as e: skip.append((f[-6:],i,x[:90],str(e)[:60]))
print('checked',n,'unbalanced',bad);print(*skip,sep='\n')

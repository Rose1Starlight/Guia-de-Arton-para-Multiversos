#!/usr/bin/env python3
"""Uso: python3 tools/gerar-ranthur-texto.py arco1.pdf arco2.pdf arco3.pdf  -> js/data/ranthur-texto.js"""
import fitz,json,re,sys,pathlib
out=[]
for n,(arq,arco) in enumerate(zip(sys.argv[1:4],['Arco I · Floresta de Tollon','Arco II · Montanhas Uivantes','Arco III · Doherimm']),1):
    doc=fitz.open(arq)
    # sumário: título....página ; página impressa 1 = a da Introdução
    sm=''.join(doc[i].get_text() for i in range(3,8) if '.....' in doc[i].get_text())
    toc=[(re.sub(r'\s+',' ',t).strip(),int(p)) for t,p in re.findall(r'([^\n.][^\n]*?)\s*\.{4,}\s*(\d+)',sm)]
    ini=next(i for i in range(4,14) if 'Visão Geral' in doc[i].get_text() or 'é uma campanha' in doc[i].get_text())
    secs=[{'id':f'a{n}-{k}','n':t,'pg':p,'b':[]} for k,(t,p) in enumerate(toc)]
    fim=0
    for i in range(ini,len(doc)):
        pg=i-ini+1;pag=doc[i];meio=pag.rect.width/2
        cand=[s for s in secs if s['pg']<=pg]
        if not cand: continue
        S=cand[-1]
        S['b'].append(['pg',pg])
        rows=[]
        for bi,bk in enumerate(pag.get_text('dict')['blocks']):
            for l in bk.get('lines',[]):
                sp=[s for s in l['spans'] if s['text'].strip()]
                if not sp: continue
                tx=re.sub(r'\s+',' ',''.join(s['text'] for s in l['spans'])).strip()
                x,y=l['bbox'][0],l['bbox'][1];f0=sp[0]['font'];c=sp[0]['color'];sz=max(s['size'] for s in sp)
                lum=.3*(c>>16&255)+.59*(c>>8&255)+.11*(c&255)
                if tx.isdigit() and y>pag.rect.height-60: continue
                r=dict(t=tx,x=x,x1=l['bbox'][2],y=y,col=x>meio-8,bl=bi,head='Brookshire' in f0 and sz>=11.5,
                       stat='SourceSans' in f0,bold='Bol' in f0,box=lum>165,
                       lab=re.sub(r'\s+',' ',''.join(s['text'] for s in l['spans'][:next((i for i,s in enumerate(l['spans']) if s['text'].strip() and 'Bol' not in s['font']),len(l['spans']))])).strip())
                if not any(o['t']==tx and abs(o['x']-x)<4 and abs(o['y']-y)<4 for o in rows): rows.append(r)
        rows.sort(key=lambda r:(r['col'],r['y'],r['x']))
        # tabelas: 3+ alturas seguidas com 2 células, a primeira curta
        g=[]
        for r in rows:
            if g and g[-1][0]['col']==r['col'] and abs(g[-1][0]['y']-r['y'])<4: g[-1].append(r)
            else: g.append([r])
        cel=lambda v:len(v)>1 and len(v[0]['t'])<=14 and all(q['x']-p['x1']>18 for p,q in zip(v,v[1:])) and all(len(q['t'])<32 for q in v)
        for v in g: v.sort(key=lambda r:r['x'])
        i2=0
        def add(item,box):
            if box:
                u=S['b'][-1]
                if u[0]!='cx': u=['cx','',[]];S['b'].append(u)
                u[2].append(item)
            else: S['b'].append(item)
        prev=None
        while i2<len(g):
            j=i2
            while j<len(g) and cel(g[j]) and g[j][0]['col']==g[i2][0]['col']: j+=1
            if j-i2>=3:
                S['b'].append(['tb',[[c['t'] for c in sorted(v,key=lambda c:c['x'])] for v in g[i2:j]]]);i2=j;prev=None;continue
            for r in g[i2]:
                tx=r['t'];u=S['b'][-1]
                if len(tx)==1 and r['head']: S['b'].append(['cap',tx]);continue
                if u[0]=='cap': S['b'].pop();tx=u[1]+tx;u=S['b'][-1]
                if re.fullmatch(r'ND ?\d+/?',tx):
                    h=next((z for z in reversed(S['b'][-4:]) if z[0] in('h3','sb')),None)
                    if h:
                        if h[0]=='h3': h[:]=['sb',h[1]+' · '+tx,[]]
                        else: h[1]+=' · '+tx
                        continue
                if r['head']:
                    if r['box']:
                        if u[0]!='cx': S['b'].append(['cx',tx,[]])
                        else: u[2].append(['h4',tx])
                    else: S['b'].append(['h3',tx])
                elif r['stat']:
                    if u[0]!='sb':
                        nome=u[1] if u[0]=='h3' else 'Ficha (continuação)'
                        if u[0]=='h3': S['b'].pop()
                        u=['sb',nome,[]];S['b'].append(u)
                    if r['bold'] or not u[2]: u[2].append([r['lab'],tx[len(r['lab']):].strip()])
                    else:
                        z=u[2][-1];z[1]=z[1][:-1]+tx if z[1].endswith('-') else (z[1]+' '+tx).strip()
                else:
                    cont=u[2][-1] if r['box'] and u[0]=='cx' and u[2] else u
                    if not r['box'] and tx[:1].islower():
                        cont=next((z for z in reversed(S['b']) if z[0] in('p','li')),u)
                    if tx.startswith('•'): add(['li',tx.lstrip('• ')],r['box'])
                    elif cont[0] in('p','li') and (tx[:1].islower() or (prev and prev['bl']==r['bl'] and prev['box']==r['box'])):
                        cont[1]=cont[1][:-1]+tx if cont[1].endswith('-') else cont[1]+' '+tx
                    else: add(['p',tx],r['box'])
                prev=r
            i2+=1
    for s in secs:
        for x in s['b']:
            if x[0]=='sb' and not x[2]: x[:]=['h3',x[1]]
        ult=None
        for x in s['b']:
            if x[0]=='sb':
                if x[1]=='Ficha (continuação)' and ult and any(z[0]=='pg' for z in s['b'][s['b'].index(ult):s['b'].index(x)]): ult[2]+=x[2];x[0]='cap'
                else: ult=x
    for s in secs: s['b']=[x for x in s['b'] if x[0]!='cap']
    out.append({'id':f'a{n}','n':arco,'pg':1,'s':[s for s in secs if len(s['b'])>1]})
    print(arco,'início pdf',ini+1,len(toc),[(s['n'],s['pg']) for s in out[-1]['s']][:40])
pathlib.Path('js/data/ranthur-texto.js').write_text('/* O Segredo de Ranthur (Carlos Barbosa) — gerado por tools/gerar-ranthur-texto.py; não edite à mão. */\nconst SDRTXT='+json.dumps(out,ensure_ascii=False,separators=(',',':'))+';\n')

import json
D={}
for line in open('tools/lang/dict.tsv',encoding='utf-8'):
    line=line.rstrip('\n')
    if not line.strip():continue
    en,ms=line.split('\t')
    en=en.replace('\\n','\n');ms=ms.replace('\\n','\n')
    D[en]=ms
    for a,b in [('&amp;','&'),('&middot;','·'),('&#8250;','›')]:
        if a in en: D[en.replace(a,b)]=ms.replace(a,b)
src=open('tools/lang/lang.src.js').read().replace('__DICT__',json.dumps(D,ensure_ascii=False,separators=(',',':')))
open('lang.js','w',encoding='utf-8').write(src)
print('dict',len(D))

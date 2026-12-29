# troca.py: lê trocas de um arquivo JSON-ish (python) [(arq, velho, novo)], confere que cada uma aparece 1 vez
import sys, os; sys.argv[1] = os.path.abspath(sys.argv[1])
os.chdir(os.path.join(os.path.dirname(os.path.abspath(sys.argv[0])), '../3d/js')); ns={}; exec(open(sys.argv[1]).read(), ns); T=ns['T']; ruim=0; cache={}
for arq,a,b in T:
    s=cache.get(arq) or open(arq).read(); n=s.count(a)
    if n!=1: print('RUIM',arq,n,a[:90]); ruim+=1; continue
    cache[arq]=s.replace(a,b)
if ruim: print('nada gravado'); sys.exit(1)
for f,s in cache.items(): open(f,'w').write(s)
print('ok',len(T))

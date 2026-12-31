from pathlib import Path
import fitz
files=list(Path('public/voyage').glob('*.pdf'))
assert len(files)==15
for f in files:
 d=fitz.open(f);p=d[0];words=p.get_text("words")
 assert len(d)==1 and len(words)>20 and all(x>18 and y>10 and r<p.rect.width-18 and b<p.rect.height-9 for x,y,r,b,*_ in words),f
 assert not any(max(0,min(a[2],b[2])-max(a[0],b[0]))*max(0,min(a[3],b[3])-max(a[1],b[1]))>15 for i,a in enumerate(words) for b in words[:i]),f
 if 'duo' in f.name:assert p.get_text().count('L’ACADÉMIE')==2
print('15 PDF contrôlés')

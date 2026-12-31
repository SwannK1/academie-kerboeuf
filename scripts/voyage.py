"""Recomposer les fiches du voyage depuis les données relues (Mac)."""
import json, fitz
from pathlib import Path
from reportlab.pdfgen.canvas import Canvas
from reportlab.lib.pagesizes import A5,A4,landscape
from reportlab.pdfbase import pdfmetrics as fm
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.utils import simpleSplit
data=[
('marseille','Le port de Marseille','port bateau carte petit avec','Le petit bateau est au port. Gaston a une carte.','Entoure les trois lettres du son [o] dans bateau.','eau dans bateau. Dire petite pour entendre le t.','Le bateau est au port.'),
('atlas','Un chemin dans l’Atlas','montagne chemin grand dans','Le grand chemin est dans la montagne.','Souligne gn dans montagne. Entoure in dans chemin.','gn dans montagne et in dans chemin. Dire grande pour entendre le d.','Le chemin est dans la montagne.'),
('dakar','La bibliothèque de Dakar','ville livre porte bleu ici','Le livre bleu est ici. La porte est dans la ville.','Entoure eu dans bleu. Souligne les deux l de ville.','eu dans bleu et ll dans ville. Lire ville à voix haute.','Le livre est ici.'),
('port-calcul','Les caisses du port','28 + 17|36 + 25|49 + 34','Esteban charge 28 caisses. Gaston en ajoute 17. Combien de caisses ont-ils chargées en tout ?','Pose les additions. Calcule.','28 + 17 = 45.   36 + 25 = 61.   49 + 34 = 83.','Ils ont chargé 45 caisses en tout.')]
root=Path('public/voyage')
for name,s in [('R',''),('B',' Bold')]:fm.registerFont(TTFont(name,'/System/Library/Fonts/Supplemental/Arial'+s+'.ttf'))
units=[]
for i,(slug,title,words,story,task,key,easy) in enumerate(data,1):
 math=i==4
 base=str(root/slug)
 objective='Poser des additions avec retenue et résoudre un problème.' if math else 'Lire et écrire les mots de la dictée d’Esteban et Gaston.'
 blocks=[(task,words.replace('|','      ')),('Résous le problème.',story),('Écris ta réponse.','')] if math else [('Lis les mots.',words.replace(' ','   ·   ')),('Observe les lettres.',task),('Cache les mots. Écris la dictée.',''),('Relis-toi.','Vérifie les majuscules, les espaces et les points.')]
 for corr in (False,True):
  path=base+('-guide' if corr else '')+'.pdf'
  c=Canvas(path,pagesize=A5,invariant=1);c.setTitle(title+(' · Guide' if corr else ' · CE1'))
  def line(s,y,size=14,font='R'):
   assert fm.stringWidth(s,font,size)<364,s
   c.setFont(font,size);c.drawString(28,y,s)
  def para(s,y):
   for t in simpleSplit(s,'R',14,358):line(t,y);y-=21
   return y
  line('ESTEBAN  &  GASTON     /     CE1     /     '+('GUIDE ENSEIGNANT' if corr else 'ÉTAPE  0'+str(i)),548,11,'B')
  line(title,506,23,'B');c.line(28,488,390,488)
  y=455
  groups=blocks if not corr else ([('Calculs',key),('Réponse',easy),('Aide','Alignez les unités. Échangez dix unités contre une dizaine. Montrez la retenue au-dessus des dizaines.')] if math else [('Mots à préparer',words.replace(' ','   ·   ')),('Observation',key),('Dictée',story),('Avec une aide','Dictez seulement cette phrase. '+easy),('Relecture','Lisez le texte entier puis dictez par groupes de mots. Faites comparer la copie au modèle.')])
  for j,(a,b) in enumerate(groups):
   line(str(j+1)+'    '+a,y,15,'B');y=para(b if not (math and not corr and j==0) else '',y-26)-16
   if not corr:
    if math and j==0:
     for n,x in enumerate((28,152,276)):
      c.setStrokeGray(0);c.setFont("B",15);c.drawCentredString(x+48,422,words.split("|")[n])
      for k in range(5):c.setStrokeGray(.65);c.line(x+k*24,299,x+k*24,395);c.line(x,299+k*24,x+96,299+k*24)
     y=268
    if j==2:
     for k in range(4 if not math else 2):c.setStrokeGray(.55);c.line(28,y,390,y);y-=34
  assert y>=0,(slug,y)
  c.setStrokeGray(0);c.line(28,40,390,40);line('L’ACADÉMIE KERBOEUF     /     LE GRAND VOYAGE',21,10,'B');c.save()
  doc=fitz.open(path)
  if not corr:
   doc[0].get_pixmap(dpi=300,colorspace=fitz.csGRAY).save(base+'.png')
   doc[0].get_pixmap(dpi=115,colorspace=fitz.csGRAY).save(base+'.jpg')
   out=fitz.open();w,h=landscape(A4);p=out.new_page(width=w,height=h)
   for x in [0,w/2]:p.show_pdf_page(fitz.Rect(x,0,x+w/2,h),doc,0)
   out.save(base+'-duo.pdf',garbage=4,deflate=True,no_new_id=True)
 units.append(dict(id='voyage-'+slug,level='ce1',cycle='Cycle 2',subject='maths' if math else 'francais',domain='Calcul' if math else 'Orthographe',title=title,objective=objective,files=[dict(type='exercices',href='/voyage/'+slug+'.pdf',pages=1)],preview='/voyage/'+slug+'.jpg',collections=['voyage'],status='publiee',validatedAt='2026-12-31',transcript=blocks,keywords='Esteban Gaston fiche fiches A5 PNG PDF 15 minutes '+('addition retenue' if math else 'lecture dictée '+words)))
Path('content/voyage.json').write_text(json.dumps(units,ensure_ascii=False,indent=2))
slug='millions'
title='Les classes des grands nombres'
base=str(root/slug)
blocks=[('Observe le modèle.','2 450 000 se lit deux millions quatre cent cinquante mille.'),('Sépare les classes par un espace.','Pars de la droite. Forme des groupes de trois chiffres. Puis lis chaque nombre de gauche à droite.'),('Écris en chiffres.','Trois millions huit mille vingt.')]
for corr in [False,True]:
 path=base+('-guide' if corr else '')+'.pdf'
 c=Canvas(path,pagesize=A5,invariant=1);c.setTitle(title)
 line('FÉLIX  &  HECTOR     /     CM2     /     '+('CORRIGÉ' if corr else 'NUMÉRATION'),548,11,'B')
 line(title,511,21,'B');c.line(28,490,390,490)
 for j,(a,b) in enumerate(blocks):
  y=[460,327,145][j];line(str(j+1)+'    '+a,y,15,'B');para(b,y-23)
 for x,n,v in zip([28,150,272],['millions','milliers','unités'],['2','450','000']):
  c.rect(x,357,118,43);c.setFont('B',12);c.drawCentredString(x+59,384,n);c.setFont('R',14);c.drawCentredString(x+59,364,v)
 for y,n,r in [(235,'5704002','5 704 002'),(190,'32006040','32 006 040')]:
  line(n,y);c.line(150,y-5,390,y-5)
  if corr:c.setFont('B',14);c.drawString(155,y,r)
 c.line(28,75,390,75)
 if corr:line('3 008 020',82,14,'B')
 line('L’ACADÉMIE KERBOEUF     /     MATHÉMATIQUES',21,10,'B');c.save()
 if not corr:
  doc=fitz.open(path)
  for dpi,ext in [(300,'.png'),(115,'.jpg')]:doc[0].get_pixmap(dpi=dpi,colorspace=fitz.csGRAY).save(base+ext)
  out=fitz.open();p=out.new_page(width=w,height=h)
  for x in [0,w/2]:p.show_pdf_page(fitz.Rect(x,0,x+w/2,h),doc,0)
  out.save(base+'-duo.pdf',garbage=4,deflate=True,no_new_id=True)
blocks=list(map(list,blocks))
blocks[0][1]+=' Classes des millions, des milliers et des unités, dans cet ordre : 2 | 450 | 000.'
blocks[1][1]+=' Nombres à recopier : 5704002 et 32006040.'
units.append(dict(id='cm2-millions',level='cm2',cycle='Cycle 3',subject='maths',domain='Numération',title=title,objective='Grouper les chiffres par classes et écrire les grands nombres.',files=[dict(type='exercices',href='/voyage/millions.pdf',pages=1)],preview='/voyage/'+slug+'.jpg',collections=[],status='publiee',validatedAt='2026-12-31',transcript=blocks,keywords='Félix Hector millions fiche fiches A5 PNG PDF 15 minutes'))
Path('content/voyage.json').write_text(json.dumps(units,ensure_ascii=False,indent=2))

#!/usr/bin/env python3
"""Reproduce three EE-0038 deterministic technical assets from canonical-derived JSON.
Run from any directory; requires the existing repo media-tools.py and Inkscape.
No external imagery or font binaries are copied. Final raster is PNG1536x1024.
"""
from pathlib import Path
import hashlib,json,subprocess,html,xml.etree.ElementTree as ET
from PIL import Image
HERE=Path(__file__).resolve().parent
REPO=Path('/workspace/Web-Digital2Real')
TOOL=REPO/'scripts/media-tools.py'
C=json.loads((HERE/'connections.json').read_text())
F=json.loads((HERE/'functional-record.json').read_text())
BG='#0d141b';INK='#edf0ef';MUTED='#a8b7c0';LINE='#344853';ACCENT='#f19845';GREEN='#91c6a2'
escape=lambda x:html.escape(str(x),quote=True)
sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()

class Svg:
 def __init__(self,aid):
  self.aid=aid;self.parts=[f'<svg xmlns="http://www.w3.org/2000/svg" width="1536" height="1024" viewBox="0 0 1536 1024"><rect width="1536" height="1024" fill="{BG}"/>']
 def text(self,x,y,value,size=58,color=INK,weight=400,anchor='start',ident=''):
  self.parts.append(f'<text x="{x}" y="{y}" font-family="DejaVu Sans,sans-serif" font-size="{size}" font-weight="{weight}" text-anchor="{anchor}" fill="{color}"'+(f' id="{ident}"' if ident else '')+'>'+escape(value)+'</text>')
 def line(self,x1,y1,x2,y2,color=LINE,width=3,ident='',extra=''):
  self.parts.append(f'<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" stroke="{color}" stroke-width="{width}" stroke-linecap="round"'+(f' id="{ident}"' if ident else '')+' '+extra+'/>')
 def dot(self,x,y,color=INK,r=10):self.parts.append(f'<circle cx="{x}" cy="{y}" r="{r}" fill="{color}"/>')
 def rect(self,x,y,w,h,color=LINE,width=3,dash=''):
  self.parts.append(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="none" stroke="{color}" stroke-width="{width}"'+(f' stroke-dasharray="{dash}"' if dash else '')+'/>')
 def path(self,d,color=ACCENT,width=5,extra=''):
  self.parts.append(f'<path d="{d}" fill="none" stroke="{color}" stroke-width="{width}" stroke-linecap="round" stroke-linejoin="round" {extra}/>')
 def save(self):
  p=HERE/f'EE-0038_{self.aid}.svg';p.write_text(''.join(self.parts)+'</svg>');out=p.with_suffix('.png')
  audit=json.loads(subprocess.check_output(['python',str(TOOL),'render-svg',str(p),str(out),'--width','1536'],text=True))
  assert audit['dimensions']==[1536,1024]
  return p,out,audit

outputs=[]
s=Svg('ART-003');s.text(94,120,'M4',76,weight=600);s.text(1375,120,'DOL',54,color=ACCENT,weight=600,anchor='end')
s.text(94,196,'Plano / Drawing',49,color=MUTED)
s.rect(1010,251,385,523,dash='14 12');
for i,connection in enumerate(C['approved']):
 y=338+i*176
 s.text(188,y+25,connection['from'],78,weight=500,ident=f'phase-{i+1}')
 s.line(400,y,1080,y,color=INK,width=7,ident=f'wire-{i+1}',extra=f'data-from="{connection["from"]}" data-to="{connection["to"]}"')
 s.dot(400,y);s.dot(1080,y,color=ACCENT,r=13)
 s.text(1146,y+25,connection['to'].split(':')[1],78,weight=500,ident=f'terminal-{i+1}')
s.text(94,914,'Arranque directo / Direct-on-line',49,color=MUTED)
outputs.append(s.save())

s=Svg('ART-005');s.text(94,120,'M4',76,weight=600)
s.text(94,230,'Plano / Drawing',49,color=MUTED);s.text(842,230,'Instalado / Installed',49,color=MUTED)
s.line(766,270,766,805,color=LINE,width=2)
for i,(approved,installed) in enumerate(zip(C['approved'],C['installed_isolated'])):
 y=354+i*183
 for col,connection in [('approved',approved),('installed',installed)]:
  x=94 if col=='approved' else 842;changed=col=='installed' and i<2;color=ACCENT if changed else INK
  s.text(x,y+24,connection['from'],76,color=color,weight=500,ident=f'{col}-phase-{i+1}')
  s.line(x+167,y,x+346,y,color=color,width=6,ident=f'{col}-wire-{i+1}',extra=f'data-from="{connection["from"]}" data-to="{connection["to"]}"')
  s.path(f'M {x+328} {y-15} L {x+346} {y} L {x+328} {y+15}',color=color,width=6)
  s.text(x+390,y+24,connection['to'].split(':')[1],76,color=color,weight=500,ident=f'{col}-terminal-{i+1}')
s.text(768,916,'L1 / L2: permuta local / local swap',51,color=ACCENT,anchor='middle')
outputs.append(s.save())

s=Svg('ART-007');s.text(94,116,'M4',76,weight=600)
s.text(94,194,'Verificado / Verified',49,color=MUTED)
for i,check in enumerate(F['checks']):
 y=310+i*139
 s.path(f'M 107 {y-8} L 128 {y+14} L 168 {y-29}',color=GREEN,width=9,extra=f'data-check="{check["id"]}"')
 s.text(220,y+12,check['es']+' / '+check['en'],54,weight=400,ident=f'check-{check["id"]}')
 if i<4:s.line(94,y+58,1405,y+58,color=LINE,width=2)
outputs.append(s.save())

# Model and raster/geometry QA. No current/voltage or motor nameplate may enter this extract.
assert C['approved']==C['restored']
assert [(x['from'],x['to']) for x in C['installed_isolated']]==[('L1','M4:V1'),('L2','M4:U1'),('L3','M4:W1')]
for key in ['approved','installed_isolated','restored']:
 assert sorted(x['from'] for x in C[key])==['L1','L2','L3'];assert sorted(x['to'] for x in C[key])==['M4:U1','M4:V1','M4:W1']
ns={'s':'http://www.w3.org/2000/svg'}
for src,png,audit in outputs:
 with Image.open(png) as im:assert im.size==(1536,1024)
 root=ET.parse(src).getroot();labels={e.attrib.get('id'):e.text for e in root.findall('s:text',ns)}
 if src.stem.endswith('ART-003'):
  lines=[e for e in root.findall('s:line',ns) if e.attrib.get('id','').startswith('wire-')]
  assert len(lines)==3
  for i,e in enumerate(lines,1):
   a=e.attrib;assert a['y1']==a['y2'];assert float(a['x1'])<float(a['x2']);assert labels[f'phase-{i}']==e.attrib['data-from'];assert labels[f'terminal-{i}']==e.attrib['data-to'].split(':')[1]
  assert len({e.attrib['y1'] for e in lines})==3
 elif src.stem.endswith('ART-005'):
  for col,key in [('approved','approved'),('installed','installed_isolated')]:
   for i,connection in enumerate(C[key],1):
    line=root.find(f's:line[@id="{col}-wire-{i}"]',ns);assert line is not None
    assert line.attrib['data-from']==labels[f'{col}-phase-{i}']==connection['from'];assert line.attrib['data-to'].split(':')[1]==labels[f'{col}-terminal-{i}']==connection['to'].split(':')[1]
 elif src.stem.endswith('ART-007'):
  checks=[e.attrib['data-check'] for e in root.findall('s:path',ns) if 'data-check' in e.attrib]
  assert checks==[c['id'] for c in F['checks']];assert all(c['confirmed_by_authored_record'] for c in F['checks'])

metadata={'canonical_id':C['canonical_id'],'status':'DETERMINISTIC_MODEL_AND_RASTER_CHECKED_HUMAN_REVIEW_PENDING','tools':['scripts/media-tools.py render-svg','Inkscape','Python standard library','Pillow for raster inspection only'],'rights':'Original D2R-authored deterministic composition from canonical case facts; no external image copied. User authorized this creation. No manufacturer approval or compliance certification asserted.','font':'DejaVu Sans rendered from installed system font; no font binaries bundled.','connections_source':'connections.json','record_source':'functional-record.json','assets':[]}
config={
 'ART-003':('EVID-01-RECORD','after DEC-01-A',{'es':{'alt':'Extracto de bornes M4: L1 a U1, L2 a V1 y L3 a W1 en el plano aprobado; arranque directo.','caption':'Extracto funcional del plano de bornes, no plano ejecutable. El resto del circuito y la conexión de los devanados quedan fuera de esta representación.'},'en':{'alt':'M4 terminal extract: L1 to U1, L2 to V1 and L3 to W1 in the approved drawing; direct-on-line starting.','caption':'Functional terminal-drawing extract, not an executable installation drawing. The rest of the circuit and winding configuration are outside this representation.'}}),
 'ART-005':('EVID-03-RECORD','after DEC-03-B',{'es':{'alt':'Comparación de M4: plano L1-U1, L2-V1, L3-W1; instalado L1-V1, L2-U1, L3-W1. Permuta local de L1 y L2.','caption':'La comparación del registro aislado con el plano confirma la permuta local de dos conductores en M4; no es una medida de secuencia del suministro aguas arriba.'},'en':{'alt':'M4 comparison: drawing L1-U1, L2-V1, L3-W1; installed L1-V1, L2-U1, L3-W1. Local L1 and L2 transposition.','caption':'Comparing the isolated record with the drawing confirms the local interchange of two conductors at M4; this is not an upstream supply phase-sequence measurement.'}}),
 'ART-007':('EVID-05-RECORD','after DEC-05-B',{'es':{'alt':'Registro didáctico de M4 con sentido, carga, resguardos, enclavamientos y documentación verificados tras la corrección.','caption':'Síntesis del registro funcional autorizado del caso simulado. Los indicadores representan los cinco criterios canónicos; no son mediciones ni resultados de un ensayo físico.'},'en':{'alt':'M4 authored record with direction, load, guards, interlocks and documentation verified after correction.','caption':'Summary of the authorized functional record in the simulated case. Indicators represent its five authored criteria; they are not measurements or results of a physical test.'}})}
for src,png,audit in outputs:
 aid=src.stem[-7:];evidence,moment,localization=config[aid]
 metadata['assets'].append({'id':aid,'source_svg':src.name,'runtime_png':png.name,'sha256_svg':sha(src),'sha256_png':sha(png),'dimensions':[1536,1024],'evidence_id':evidence,'earliest_disclosure':moment,'localization':localization,'method':audit['method'],'automated_qa':'PASS','agent_visual_qa':'PENDING','human_technical_approval':'PENDING','limitations':['Illustrative bounded extract, not a complete executable drawing.','No voltage, frequency, current, motor rating, brand/model or winding bridge configuration is established.','No absolute CW/CCW viewpoint, live-work authorization or authentic field record is asserted.']})
(HERE/'asset-metadata.json').write_text(json.dumps(metadata,ensure_ascii=False,indent=2)+'\n')
(HERE/'connections-qa.json').write_text(json.dumps({'result':'PASS','approved_mapping':C['approved'],'installed_mapping':C['installed_isolated'],'restored_equals_approved':True,'unique_phase_and_terminal_assignments':True,'approved_svg_actual_geometry':'Three disjoint horizontal line-terminal paths with matching visible phase/terminal labels.','comparison_visible_labels_match_json':True,'functional_record_exact_five_authored_criteria':True,'no_PE_as_phase':True,'no_Y_delta_or_ratings_added':True,'all_raster_dimensions':[1536,1024]},ensure_ascii=False,indent=2)+'\n')
print(json.dumps({'outputs':[p.name for s,p,a in outputs],'qa':'PASS'},indent=2))

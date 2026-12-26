"""Writes src/bells.ts: the bell strikers of Piazza della Loggia in separate moving parts, for the end of a game.
Letters become shapes, so that a phone can't turn the zodiac into emoji."""
import sys,os,io,math,re; HERE=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,HERE)
from make_backs import P,L,O,Rr,star
import uharfbuzz as hb
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
def word(path,t,size,x,y):
    """the text centred on x with its baseline at y"""
    f=TTFont(path); f.flavor=None; b=io.BytesIO(); f.save(b); font=hb.Font(hb.Face(b.getvalue())); u=hb.Buffer(); u.add_str(t); u.guess_segment_properties(); hb.shape(font,u)
    gs=f.getGlyphSet(); n=f.getGlyphOrder(); k=size/f['head'].unitsPerEm; x-=sum(p.x_advance for p in u.glyph_positions)*k/2; pen=SVGPathPen(gs,lambda v:f'{v:.1f}'.rstrip('0').rstrip('.'))
    for g,p in zip(u.glyph_infos,u.glyph_positions): gs[n[g.codepoint]].draw(TransformPen(pen,(k,0,0,-k,x+p.x_offset*k,y-p.y_offset*k))); x+=p.x_advance*k
    return pen.getCommands()
DJ='/usr/share/fonts/truetype/dejavu/'
go='#e3ac45';hi='#f8dd96';dg='#a8702a';rd='#b23a2c';cr='#fbf1d8';bl='#24559b';sk='#d99a6c';dk='#3a2016';nt='#141d3f'
o={}
o['BELL']=L('M120 24V44',dg,5)+O(120,46,6,'none',go,4)+f'<g class="clap">{L("M120 100V139",dk,3)}{O(120,143,6,dg)}</g>'+P('M99 128C104 116 101 98 104 76C106 58 113 52 120 52C127 52 134 58 136 76C139 98 136 116 141 128Z',go)+P('M120 52C127 52 134 58 136 76C139 98 136 116 141 128H124C130 104 128 70 120 52Z',dg)+P('M95 128H145L141 137H99Z',hi)+L('M104 82H136M102.500 110H137.500',hi,2)+star(120,96,8,8,3.500,hi)
o['CRACK']=P('M106 137L109 124L105 114L112 103L108 92L114 82L112.500 94L117 104L110 115L114 125L111 137Z',nt)+L('M112 103L119 98M105 114L101.500 109M114 125L121 121',nt,1.600)
o['FAR']=L('M6 100L23 92L23 70','#8a2a21',8)
o['BODY']=P('M-15 178L-12 128H12L16 178H5L1 146L-5 178Z',bl)+P('M-12 128H0L-5 178H-15Z','#1b4079')+Rr(-18,172,14,7,dk,2)+Rr(5,172,14,7,dk,2)+P('M-15 134C-17 112-15 96-9 88H9C15 98 16 114 15 134Q0 141-15 134Z',rd)+P('M-15 134C-17 112-15 96-9 88H-2C-6 104-6 120-4 138Q-10 137-15 134Z','#8a2a21')+Rr(-15.500,119,31,5,go)+Rr(-3,118,6,7,hi)
o['HEAD']=P('M-7 80C-9 66 9 64 9 74L12 79L9 81C9 87 5 90 0 90C-4 90-6 86-7 80Z',sk)+P('M9 82C10 94 4 101-1 100C-7 98-8 88-7 80C-3 86 3 84 9 82Z',cr)+P('M-9 76C-11 60 6 55 10 70C4 69-3 70-9 76Z',bl)+O(-6,62,2.600,go)+O(5.500,75.500,1.200,dk)
o['NEAR']=L('M11 88L29 50',dg,3.600)+O(23.500,65,4,sk)+L('M-3 104L13 108L16 86',rd,8.500)+O(15.500,80.500,4.200,sk)+'<g transform="translate(30 47) rotate(-64)">'+Rr(-6,-11,12,22,'#8b95a8',2)+Rr(-6,-11,4,22,'#c3cad6',2)+'</g>'
# the dial, round 0,0
c=lambda r,f,x='none',w=0:O(0,0,r,f,x,w); rot=lambda a,b:f'<g transform="rotate({a})">{b}</g>'
d=c(110,go)+c(106,cr)+c(82,go)+c(79.500,bl)+c(54,go)+c(51.500,nt)
num='I II III IIII V VI VII VIII IX X XI XII'.split()*2
d+=''.join(rot((k+1)*15,P(word(DJ+'DejaVuSerif-Bold.ttf',n,9.6,0,-87.5),rd if k%12==11 else nt)+L('M0-105.500V-101',rd,2)) for k,n in enumerate(num))+''.join(rot(k*15+7.500,O(0,-92.500,1.700,rd)) for k in range(24))
d+=''.join(rot(k*30+15,P(word(DJ+'DejaVuSans.ttf',chr(9800+k),19,0,-59.500),hi)) for k in range(12))+''.join(rot(k*30,L('M0-79.500V-54',go,1.400)) for k in range(12))+''.join(rot(k*24+6,star(0,-44,5,3.400,1.400,hi)) for k in range(15))
o['DIAL']=d
o['RAYS']=''.join(rot(k*22.5,P('M-6-22Q0-40 6-22Z' if k%2==0 else 'M-5-22C-7-32 4-32-1-40C9-34 2-28 5-22Z',(go,'#d9803a')[k%2])) for k in range(16))
o['HANDS']=rot(0,P('M-3-24L-1.500-90H1.500L3-24Z',cr,dk,1)+P('M0-109L7.500-88H-7.500Z',rd,cr,1.500)+O(0,-66,5.500,go,dk,1))
cheeks=O(-13.500,5,3.200,'#eeb068')+O(13.500,5,3.200,'#eeb068'); nose=L('M0-3L-2 4H1',dk,2)
o['AWAKE']=O(-8,-4.500,2.500,dk)+O(8,-4.500,2.500,dk)+L('M-12-10q4-4 8-1M4-11q4-3 8 1',dk,1.800)+nose+P('M-10 8Q0 11 10 8Q8 19 0 19Q-8 19-10 8Z','#8a2a21',dk,1.500)+cheeks
o['ASLEEP']=L('M-12-4.500q4 4.500 8 0M4-4.500q4 4.500 8 0',dk,2.200)+nose+L('M-6 13Q0 9 6 13',dk,2)+cheeks
t=lambda v:re.sub(r'(\.\d*?)0+(?=[^\d])',r'\1',v).replace(' stroke="none" stroke-width="0" ','').replace(' rx="0"','')
open(HERE+'/../src/bells.ts','w').write('// Made by tools/make_ending.py. Drawings only.\n'+''.join(f"export const {k} = '{re.sub(r'[.](?=[^0-9])','',t(v))}';\n" for k,v in o.items()))

"""Genera las ilustraciones SVG provisionales (sustituibles por fotografías)."""
import os
P=os.path.join(os.path.dirname(__file__),'..','public','assets','img')
BG={'azul':('#EAF6FC','#B8DDF2'),'rosa':('#FDF0F5','#F5C4D8'),'lila':('#F4F0FC','#E5DDF6'),'menta':('#EFF8F3','#CBE8D8'),'crema':('#FFF8EC','#FBE3B8')}
INK='#29465B';B='#397FA8';R='#BB527D';A='#B8DDF2';S='#F5C4D8';L='#E5DDF6';W='#FFFFFF';Y='#F6CF7A';G='#9CCFB4'
def svg(path,w,h,tone,body,label=True,title=''):
    c1,c2=BG[tone]
    tag=f'<text x="{w-12}" y="{h-12}" text-anchor="end" font-family="sans-serif" font-size="{max(9,w//55)}" fill="#536B7D">Ilustración provisional</text>' if label else ''
    open(f'{P}/{path}.svg','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop stop-color="{c1}"/><stop offset="1" stop-color="{c2}"/></linearGradient></defs><rect width="{w}" height="{h}" fill="url(#g)"/><circle cx="{w*.86}" cy="{h*.16}" r="{h*.2}" fill="#fff" opacity=".45"/><circle cx="{w*.08}" cy="{h*.9}" r="{h*.28}" fill="#fff" opacity=".35"/>{body}{tag}</svg>')
def g(x,y,s,body): return f'<g transform="translate({x} {y}) scale({s})">{body}</g>'
def star(x,y,r,c=W): return f'<path transform="translate({x} {y}) scale({r/10})" d="M0-10 2.6-2.6 10 0 2.6 2.6 0 10-2.6 2.6-10 0-2.6-2.6Z" fill="{c}"/>'
def person(skin,hair,top,style=0,coat=False,steth=False):
    """Busto centrado en (0,0), unos 200x260."""
    back={0:f'<path d="M-62-30C-70-110 70-110 62-30L70 50H-70Z" fill="{hair}"/>',1:'',2:f'<circle cx="0" cy="-92" r="30" fill="{hair}"/>',3:''}[style]
    b=back+f'<path d="M-100 150C-100 62-55 42 0 42S100 62 100 150Z" fill="{top}"/><rect x="-17" y="14" width="34" height="46" rx="16" fill="{skin}"/>'
    if coat: b+=f'<path d="M-100 150C-100 70-64 48-26 44L0 100 26 44C64 48 100 70 100 150Z" fill="#fff"/>'
    b+=f'<circle cx="0" cy="-22" r="55" fill="{skin}"/>'
    front={0:'M-56-24C-62-90 30-96 56-40C20-42-10-54-22-68C-28-46-42-30-56-24Z',1:'M-56-26C-66-96 60-102 57-28C46-56 30-62 0-62S-46-56-56-26Z',2:'M-56-22C-64-96 64-96 56-22C40-60 12-64 0-64S-42-56-56-22Z',3:'M-55-30C-70-60-40-92-18-80C-8-100 34-94 34-76C60-80 68-46 55-28C44-52 28-58 0-58S-44-52-55-30Z'}[style]
    b+=f'<path d="{front}" fill="{hair}"/><circle cx="-20" cy="-20" r="5" fill="{INK}"/><circle cx="20" cy="-20" r="5" fill="{INK}"/><path d="M-17 5Q0 21 17 5" stroke="{INK}" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="-33" cy="0" r="9" fill="#F29AA8" opacity=".45"/><circle cx="33" cy="0" r="9" fill="#F29AA8" opacity=".45"/>'
    if steth: b+=f'<path d="M-34 48C-40 108 30 108 32 48" stroke="{B}" stroke-width="7" fill="none"/><circle cx="-2" cy="100" r="13" fill="{B}"/>'
    return b
def baby(top=A,skin='#F6CDB0'):
    return f'<ellipse cx="0" cy="52" rx="52" ry="55" fill="{top}"/><circle cx="0" cy="-22" r="44" fill="{skin}"/><path d="M-6-64c-2-16 20-18 18-4-6-5-10 0-8 5" fill="none" stroke="#8A5A44" stroke-width="5" stroke-linecap="round"/><circle cx="-15" cy="-22" r="4.5" fill="{INK}"/><circle cx="15" cy="-22" r="4.5" fill="{INK}"/><path d="M-10-4Q0 7 10-4" stroke="{INK}" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="-27" cy="-8" r="8" fill="#F29AA8" opacity=".5"/><circle cx="27" cy="-8" r="8" fill="#F29AA8" opacity=".5"/><circle cx="-46" cy="40" r="16" fill="{skin}"/><circle cx="46" cy="40" r="16" fill="{skin}"/>'
MUM=person('#F2C4A5','#6B3F32',R,0); DAD=person('#D9A07C','#2F2A33',B,1)
def family(w,h,tone,path,label=True):
    s=h/420
    body=f'<path d="M0 {h*.78}Q{w*.3} {h*.64} {w*.6} {h*.78}T{w} {h*.74}V{h}H0Z" fill="#fff" opacity=".7"/>'
    body+=g(w*.34,h*.6,s*1.15,MUM)+g(w*.66,h*.55,s*1.2,DAD)+g(w*.5,h*.73,s*1.05,baby(Y))
    body+=star(w*.14,h*.2,14*s)+star(w*.8,h*.36,10*s,Y)+star(w*.52,h*.12,9*s,R)
    svg(path,w,h,tone,body,label)
family(720,780,'azul','inicio/familia-portada')
family(800,600,'rosa','inicio/familia-acceso')
family(900,520,'lila','guias/recuerdos-portada')
# equipo sanitario
svg('profesionales/equipo-sanitario',900,600,'azul',g(220,370,1.5,person('#E8B391','#3A2A24',G,2,True,True))+g(680,370,1.5,person('#C58A66','#1F1B22',L,3,True,True))+g(450,390,1.75,person('#F4CBAE','#8A4B2F',S,0,True,True))+star(120,110,18)+star(760,150,13,Y))
pros=[('#F4CBAE','#8A4B2F',A,0,'azul'),('#C58A66','#1F1B22',G,1,'menta'),('#E8B391','#3A2A24',S,2,'rosa'),('#F6D3B8','#C98B3F',L,0,'crema'),('#D9A07C','#4A2F27',L,2,'lila'),('#F2C4A5','#55555F',A,3,'azul')]
for i,(sk,hr,tp,st,tn) in enumerate(pros,1):
    svg(f'profesionales/pro-{i}',480,480,tn,g(240,285,1.45,person(sk,hr,tp,st,True,True)),True)
av=[('#F2C4A5','#6B3F32',R,0,'rosa'),('#D9A07C','#2F2A33',B,1,'azul'),('#F6D3B8','#C98B3F',G,2,'menta'),('#C58A66','#1F1B22',Y,3,'crema'),('#E8B391','#9A4A36',L,0,'lila'),('#F4CBAE','#3A2A24',A,2,'rosa')]
for i,(sk,hr,tp,st,tn) in enumerate(av,1): svg(f'comunidad/avatar-{i}',200,200,tn,g(100,118,.68,person(sk,hr,tp,st)),False)
svg('comunidad/avatar-bebe',200,200,'azul',g(100,112,1.1,baby(S)),False)
svg('comunidad/avatar-anonimo',200,200,'lila',f'<circle cx="100" cy="80" r="34" fill="{INK}" opacity=".35"/><path d="M40 175c0-80 120-80 120 0Z" fill="{INK}" opacity=".35"/>',False)
# objetos (lienzo 300x300 centrado en 150,150)
def wheel(x,y,r=24): return f'<circle cx="{x}" cy="{y}" r="{r}" fill="{INK}"/><circle cx="{x}" cy="{y}" r="{r*.4}" fill="#fff"/>'
O={
'carrito':f'<path d="M70 130h150c0 55-35 80-75 80s-75-25-75-80Z" fill="{B}"/><path d="M145 130V55c45 0 75 35 75 75Z" fill="{A}"/><path d="M220 130l35-55h18" stroke="{INK}" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M110 205l-15 35M180 205l15 35" stroke="{INK}" stroke-width="8"/>'+wheel(92,245)+wheel(198,245),
'mochila':f'<rect x="95" y="65" width="110" height="170" rx="45" fill="{G}"/><path d="M105 90C45 100 50 200 100 215M195 90c60 10 55 110 5 125" stroke="{INK}" stroke-width="13" fill="none"/><circle cx="150" cy="95" r="30" fill="#F6CDB0"/><rect x="115" y="155" width="70" height="50" rx="18" fill="#fff" opacity=".7"/>',
'cuna':f'<rect x="55" y="165" width="190" height="42" rx="8" fill="#fff"/><path d="M55 100v155M245 100v155M55 112h190M55 207h190M85 112v95M115 112v95M145 112v95M175 112v95M205 112v95" stroke="#C79A6B" stroke-width="10" stroke-linecap="round"/>',
'movil':f'<path d="M70 80h160M150 40v40M80 80v80M150 80v120M220 80v65" stroke="{INK}" stroke-width="5"/>'+star(80,185,30,Y)+f'<path d="M150 190c-50-30-15-65 0-38 15-27 50 8 0 38Z" fill="{R}"/><circle cx="220" cy="170" r="27" fill="{B}"/>',
'trona':f'<path d="M105 150L75 260M195 150l30 110M90 215h120" stroke="#C79A6B" stroke-width="12" stroke-linecap="round"/><rect x="105" y="45" width="90" height="100" rx="35" fill="{S}"/><rect x="75" y="135" width="150" height="26" rx="13" fill="{R}"/>',
'biberon':f'<rect x="110" y="105" width="80" height="150" rx="28" fill="#fff"/><rect x="110" y="165" width="80" height="90" rx="28" fill="{A}"/><rect x="104" y="85" width="92" height="30" rx="10" fill="{B}"/><path d="M128 85c0-22 12-22 12-42a10 10 0 0 1 20 0c0 20 12 20 12 42Z" fill="{Y}"/><path d="M122 135h22M122 195h22M122 220h14" stroke="{INK}" stroke-width="4"/>',
'body':f'<path d="M105 65h25q20 25 40 0h25l55 45-28 35-22-15v70l-30 45h-40l-30-45v-70l-22 15-28-35Z" fill="{S}"/><circle cx="150" cy="150" r="22" fill="#fff"/>'+star(150,150,14,Y),
'abrigo':f'<path d="M110 70h80l55 55-30 30-15-15v110H100V140l-15 15-30-30Z" fill="{B}"/><path d="M150 75v175" stroke="#fff" stroke-width="5"/><path d="M110 70c10 35 70 35 80 0" fill="{A}"/>',
'bloques':f'<rect x="60" y="165" width="85" height="85" rx="14" fill="{B}"/><rect x="155" y="165" width="85" height="85" rx="14" fill="{R}"/><rect x="108" y="72" width="85" height="85" rx="14" fill="{Y}"/>'+star(150,114,22)+f'<circle cx="102" cy="207" r="19" fill="#fff"/><path d="M197 188l22 38h-44Z" fill="#fff"/>',
'peluche':f'<circle cx="100" cy="85" r="30" fill="#C79A6B"/><circle cx="200" cy="85" r="30" fill="#C79A6B"/><ellipse cx="150" cy="205" rx="68" ry="60" fill="#C79A6B"/><circle cx="150" cy="120" r="62" fill="#D8AF82"/><ellipse cx="150" cy="140" rx="28" ry="21" fill="#fff"/><circle cx="128" cy="108" r="6" fill="{INK}"/><circle cx="172" cy="108" r="6" fill="{INK}"/><circle cx="150" cy="133" r="8" fill="{INK}"/><path d="M130 190l20 12 20-12v28l-20-12-20 12Z" fill="{R}"/>',
'banera':f'<path d="M45 150h210c0 60-40 90-105 90S45 210 45 150Z" fill="{A}"/><rect x="35" y="138" width="230" height="22" rx="11" fill="{B}"/><circle cx="165" cy="105" r="22" fill="{Y}"/><ellipse cx="145" cy="130" rx="38" ry="20" fill="{Y}"/><circle cx="172" cy="99" r="4" fill="{INK}"/><circle cx="80" cy="90" r="14" fill="#fff"/><circle cx="105" cy="60" r="9" fill="#fff"/>',
'neceser':f'<rect x="65" y="125" width="170" height="115" rx="30" fill="{L}"/><path d="M110 125c0-55 80-55 80 0" stroke="{INK}" stroke-width="9" fill="none"/><path d="M65 165h170" stroke="#fff" stroke-width="7"/><path d="M150 220c-38-23-11-47 0-27 11-20 38 4 0 27Z" fill="{R}"/>'}
def obj(path,key,tone,w=600,h=600,label=True):
    s=min(w,h)/330
    svg(path,w,h,tone,f'<ellipse cx="{w/2}" cy="{h/2+120*s}" rx="{120*s}" ry="{14*s}" fill="{INK}" opacity=".1"/>'+g(w/2-150*s,h/2-155*s,s,O[key]),label)
prod=['carrito','mochila','cuna','movil','trona','biberon','body','abrigo','bloques','peluche','banera','neceser']
tones=['azul','menta','crema','lila','rosa','azul','rosa','crema','menta','lila','azul','rosa']
for i,(k,t) in enumerate(zip(prod,tones),1): obj(f'productos/prod-{i}',k,t)
for i,k in enumerate(['carrito','cuna','trona','body','bloques','mochila','banera','peluche'],1): obj(f'segunda-mano/anuncio-{i}',k,['crema','menta','azul','lila','rosa','crema','lila','menta'][i-1])
for k,o,t in [('paseo','carrito','azul'),('descanso','cuna','lila'),('alimentacion','biberon','crema'),('ropa','body','rosa'),('juguetes','bloques','menta'),('higiene','banera','azul')]: obj(f'productos/cat-{k}',o,t,400,300,False)
# guías
def guide(n,tone,body): svg(f'guias/{n}',900,520,tone,body)
guide('llegada','azul',g(150,110,1.2,O['cuna'])+g(520,140,1,O['movil'])+star(470,90,20,Y))
guide('bolsa','rosa',g(260,80,1.3,O['neceser'])+g(80,200,.8,O['body'])+g(610,190,.8,O['biberon']))
guide('primeros-dias','crema',g(330,320,1.5,person('#F2C4A5','#6B3F32',R,2))+g(530,350,1.25,baby(A)))
guide('habitacion','menta',g(90,130,1.2,O['cuna'])+g(430,40,.9,O['movil'])+g(580,210,.95,O['peluche']))
guide('bienestar','lila',g(250,330,1.45,MUM)+g(650,310,1.5,DAD)+g(450,375,1.1,baby(S))+star(450,110,26,Y))
os.replace(f'{P}/guias/recuerdos-portada.svg',f'{P}/guias/recuerdos.svg')
svg('comunidad/foto-habitacion',800,450,'menta',g(120,90,1.1,O['cuna'])+g(450,110,1,O['peluche']))
svg('comunidad/foto-paseo',800,450,'azul',g(250,70,1.2,O['carrito'])+star(150,110,24,Y))
svg('comunidad/foto-juego',800,450,'rosa',g(180,80,1.1,O['bloques'])+g(500,220,1.25,baby(Y)))
for i,(ini,t) in enumerate([('CB','azul'),('MM','rosa'),('AP','lila'),('CT','menta'),('PT','crema')],1):
    svg(f'equipo/fundadora-{i}',320,320,t,f'<text x="160" y="190" text-anchor="middle" font-family="Nunito,Arial,sans-serif" font-weight="800" font-size="92" fill="{INK}">{ini}</text>',False)

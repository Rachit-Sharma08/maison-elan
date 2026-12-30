"""Blender source for the three additional Maison Élan silhouettes."""
from pathlib import Path
from math import sin,cos,pi,exp
import bpy as b

root=Path(__file__).parent
b.ops.wm.read_factory_settings(use_empty=True)

def cloth(name,color,roughness=.41,metallic=.05):
    m=b.data.materials.new(name)
    m.use_nodes=True
    node=m.node_tree.nodes['Principled BSDF']
    node.inputs['Base Color'].default_value=(*color,1)
    node.inputs['Roughness'].default_value=roughness
    node.inputs['Metallic'].default_value=metallic
    m.use_backface_culling=False
    return m

def surface(name,fn,mat,slices=96,rows=48):
    vs=[fn(2*pi*i/slices,j/rows) for j in range(rows+1) for i in range(slices)]
    faces=[]
    for row in range(rows):
        for col in range(slices):
            i=row*slices+col
            j=row*slices+(col+1)%slices
            faces.append((i,j,j+slices,i+slices))
    mesh=b.data.meshes.new(name)
    mesh.from_pydata(vs,[],faces)
    mesh.materials.append(mat)
    o=b.data.objects.new(name,mesh)
    b.context.collection.objects.link(o)
    for p in mesh.polygons:p.use_smooth=True

def profile(a,t,rows):
    i=min(len(rows)-2,int(t*(len(rows)-1)))
    f=t*(len(rows)-1)-i
    return [x*(1-f)+y*f for x,y in zip(rows[i],rows[i+1])]

def export(name):
    b.ops.export_scene.gltf(filepath=str(root/'public'/(name+'.glb')),export_format='GLB')
    b.ops.wm.save_as_mainfile(filepath=str(root/(name+'.blend')))
    b.ops.wm.read_factory_settings(use_empty=True)

def evening(a,t):
    c,s=cos(a),sin(a)
    u=max(0,1-t/.705)
    r=.296+.693*u**1.23+.109*exp(-((t-.927)/.103)**2)
    pleats=sin(19*a+.65*sin(a*5+t*4)+.45*t)
    r+=(.006+.074*u)*pleats+.014*u*sin(38*a+t)
    return (r*c,.8*r*s,2.94*t-1.47+.035*u*sin(a*8)+t**12*(.109*cos(4*a)-.045*cos(8*a))*(-s if s<0 else 0))
surface('Pleated organza',evening,cloth('Petrol blue',(.006,.084,.079),.31,.18),144,66)
def sash(a,t):
    return (.315*cos(a),.254*sin(a),.527+.044*t)
surface('Gold cord',sash,cloth('Champagne',(.79,.48,.16),.27,.78),80,2)
export('lagoon')

def sleeves(wool,scale,shoulder,wrinkles):
    for sign in [-1,1]:
        def arm(a,t):
            z,x,w,y=profile(a,t,[(0,.73,.101,-.14),(.09,.73,.106,-.137),(.16,.72,.139,-.116),(.42,.697,.144,-.05),(.56,.67,.154,.014),(.74,.632,.167,.004),(.88,.596,.166,0),(.95,.563,.146,0),(.988,.522,.093,0),(1,.49,.024,0)])
            w+=.008*sin(36*t+4*sin(a))*(1-t)+.004*sin(wrinkles*a)
            return (scale*(sign*x+w*cos(a)),scale*(y+1.21*w*sin(a)),shoulder+(z-1)*1.66*scale)
        surface('Set-in sleeve',arm,wool,56,42)

knit=cloth('Cashmere',(.78,.66,.51),.84,0)
def jumper(a,t):
    z,x,y=profile(a,t,[(-.91,.47,.272),(-.80,.475,.272),(-.745,.552,.33),(-.64,.557,.337),(-.53,.533,.327),(-.12,.517,.313),(.33,.546,.315),(.55,.565,.267),(.657,.516,.231),(.72,.286,.19),(.75,.218,.172),(.82,.254,.209),(.99,.245,.208),(1,.217,.18),(.946,.20,.166)])
    r=.0045*sin(66*a)+.008*sin(14*a+z*3)+.014*cos(a*4+z*22)*exp(-((z+.53)/.26)**2)
    return ((x+r)*cos(a),(y+r)*sin(a),z+.026*sin(3*a+1)*cos(z*4))
surface('Folded rib rollneck',jumper,knit,176,56)
sleeves(knit,1,.664,22)
export('ivoire')

copper=cloth('Burnished sienna',(.33,.067,.019),.45,.065)
def midi(a,t):
    z,w,h=profile(a,t,[(-1.34,.85,.68),(-1.32,.853,.68),(-.89,.72,.58),(-.28,.502,.395),(.34,.282,.235),(.47,.25,.208),(.69,.314,.252),(.91,.387,.311),(1.04,.413,.245),(1.125,.39,.176),(1.192,.17,.145),(1.285,.16,.139)])
    u=max(0,(.4-z)/1.74)
    p=(.007+.089*u)*sin(a*14+sin(3*a)+u*.8)
    return ((w+p)*cos(a),(h+p)*sin(a),z+.055*u*sin(5*a))
surface('Fluted dress',midi,copper,116,55)
sleeves(copper,.716,1.122,9)
surface('Belt',lambda a,t:(.297*cos(a),.247*sin(a),.335+.115*t),cloth('Leather',(.115,.023,.008)),64,2)
b.ops.mesh.primitive_torus_add(major_radius=.061,minor_radius=.012,major_segments=32,minor_segments=8,location=(0,-.255,.392),rotation=(pi/2,0,0))
b.context.object.data.materials.append(cloth('Brass',(.68,.42,.145),.27,.78))
export('sienna')

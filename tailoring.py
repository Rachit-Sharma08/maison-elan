"""Generate the second floating atelier garment in Blender background mode."""
import bpy as b
from pathlib import Path
from math import cos,sin,pi,sqrt
P=Path(__file__).parent
b.ops.wm.read_factory_settings(use_empty=True)
def fabric(name,color,rough=.65,metal=0):
    mat=b.data.materials.new(name)
    mat.use_nodes=True
    inputs=mat.node_tree.nodes['Principled BSDF'].inputs
    inputs['Base Color'].default_value=(*color,1)
    inputs['Metallic'].default_value=metal
    inputs['Roughness'].default_value=rough
    return mat
wool=fabric('Wool',(.024,.021,.022))
lapel=fabric('Satin',(.042,.036,.036),.3,.16)
silk=fabric('Lining',(.009,.006,.006),.32)
bronze=fabric('Antique brass',(.46,.26,.12),.28,.78)
def make(name,v,f,mat,thickness=.012,sub=0):
    mesh=b.data.meshes.new(name)
    mesh.from_pydata(v,[],f)
    obj=b.data.objects.new(name,mesh)
    b.context.collection.objects.link(obj)
    mesh.materials.append(mat)
    for p in mesh.polygons:p.use_smooth=True
    if sub:
        mod=obj.modifiers.new('Cut','SUBSURF')
        mod.levels=sub
    mod=obj.modifiers.new('Seam','SOLIDIFY')
    mod.thickness=thickness
    mod=obj.modifiers.new('Edges','BEVEL')
    mod.width=.006
    mod.segments=2
def loft(name,rings,mat,openFront=False):
    v=[];f=[];n=60
    for j,(z,x,y,w,h,gap) in enumerate(rings):
        for i in range(n+1):
            t=i/n
            a=-pi/2+gap+(2*pi-2*gap)*t
            fold=.006*sin(12*a+z)*sin(3*a) if j>0 else 0
            v.append((x+(w+fold)*cos(a),y+(h+fold)*sin(a)-(.022*t if openFront else 0),z))
            k=len(v)-1
            if j*i:f.append([k-n-2,k-n-1,k,k-1])
    make(name,v,f,mat,.018,2)
loft('Bespoke jacket',[(z,0,0,w,h,g) for z,w,h,g in [
(-1,.57,.32,.16),(-.99,.57,.32,.08),(-.88,.56,.325,-.07),(-.37,.496,.30,-.12),(-.19,.48,.294,-.11),(.04,.50,.31,.014),(.38,.57,.34,.24),(.67,.62,.29,.36),(.78,.615,.25,.42),(.83,.49,.21,.6),(.92,.235,.185,.95),(.925,.22,.18,1.03)]],wool,True)
loft('Inner back',[(.04,0,.07,.2,.09,0),(.79,0,.06,.28,.1,0),(.94,0,.04,.19,.11,0)],silk)
loft('Stand collar',[(.8,0,0,.27,.235,.54),(.94,0,0,.225,.195,.64),(1,0,0,.205,.17,.69)],lapel)
for s in [-1,1]:
    loft('Sleeve',[(z,s*x,y,w,h,0) for z,x,y,w,h in [
    (-.935,.69,-.118,.139,.15),(-.93,.69,-.115,.14,.15),(-.88,.684,-.1,.14,.148),(-.24,.647,.005,.15,.178),(-.17,.642,.025,.158,.18),(-.14,.64,.018,.147,.183),(.28,.614,.01,.172,.206),(.64,.56,.0,.192,.238),(.76,.56,0,.173,.184),(.816,.54,0,.119,.12),(.836,.53,0,.01,.01)]],wool)
    def panel(name,pts,mat):
        v=[(s*x,y,z) for x,y,z in pts]
        make(name,v, [list(range(len(v)))[::s]],mat,.014)
    panel('Notched lapel',[(.006,-.339,-.088),(.356,-.299,.579),(.27,-.316,.61),(.21,-.304,.713),(.12,-.334,.413)],lapel)
    panel('Collar leaf',[(.27,-.316,.61),(.348,-.274,.68),(.143,-.132,1),(.119,-.234,.824),(.135,-.323,.49)],lapel)
    panel('Pocket flap',[(.205,-.305,-.477),(.487,-.177,-.419),(.487,-.176,-.324),(.205,-.304,-.382)],wool)
    def button(loc,r):
        b.ops.mesh.primitive_uv_sphere_add(segments=20,ring_count=10,location=loc)
        ob=b.context.object
        ob.scale=(r,.011,r)
        ob.data.materials.append(bronze)
    for i in range(4):button((s*.787,-.229+i*.006,-.86+i*.048),.016)
for z in [-.12,-.34]:button((.016,-.341,z),.031)
panel('Breast welt',[(.255,-.334,.345),(.45,-.25,.384),(.45,-.25,.429),(.255,-.334,.39)],lapel)
b.ops.wm.save_as_mainfile(filepath=str(P/'Midnight.blend'))
b.ops.export_scene.gltf(filepath=str(P/'public/midnight.glb'),export_format='GLB',export_apply=True)

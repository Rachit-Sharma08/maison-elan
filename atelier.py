import bpy as b, math as m
from pathlib import Path
P=Path(__file__).parent
b.ops.wm.read_factory_settings(use_empty=True)
def mat(name,color,metal,rough):
 a=b.data.materials.new(name);a.use_nodes=True
 s=a.node_tree.nodes.get('Principled BSDF')
 for k,v in [('Base Color',(*color,1)),('Metallic',metal),('Roughness',rough)]:s.inputs[k].default_value=v
 return a
silk=mat('Garnet satin',(.235,.014,.031),.23,.32)
gold=mat('Brushed gold',(.65,.38,.12),.85,.23)
def grid(name,fn,n,l,material):
 v=[fn(i*2*m.pi/n,j/l) for j in range(l+1) for i in range(n)]
 f=[(j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i) for j in range(l) for i in range(n)]
 me=b.data.meshes.new(name);me.from_pydata(v,[],f);me.materials.append(material)
 ob=b.data.objects.new(name,me);b.context.collection.objects.link(ob)
 for p in me.polygons:p.use_smooth=True
 return ob
S,C=m.sin,m.cos
def dress(a,t):
 u=max(0,1-t/.68)
 r=.286+.44*u**1.7+.094*m.exp(-((t-.535)/.085)**2)+.105*m.exp(-((t-.879)/.08)**2)
 r+=(.013+.093*u**1.7)*S(13*a+3*t+S(4*a+7*t))+.035*u*S(6*a+4*t)
 r+=.014*S(85*t+5*S(a+3*t))*m.exp(-((t-.72)/.16)**2)
 return (r*C(a)-.36*u**3,(.71+.18*u)*r*S(a)+.14*u*u,3*t-1.5+.102*u*u*S(5*a+1)+.21*C(a)*t**10-.09*S(a)**2*t**12)
ob=grid('Bias cut silk',dress,144,104,silk)
b.context.view_layer.objects.active=ob
mod=ob.modifiers.new('Hem','SOLIDIFY');mod.thickness=.008
b.ops.object.modifier_apply(modifier=mod.name)
grid('Gilded waist',lambda a,t:(.309*C(a),.228*S(a),.53+.044*t+.045*C(a)),96,4,gold)
b.ops.wm.save_as_mainfile(filepath=str(P/'Garnet.blend'))
b.ops.export_scene.gltf(filepath=str(P/'public/garnet.glb'),export_format='GLB')

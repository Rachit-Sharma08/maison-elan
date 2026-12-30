from pathlib import Path
exec((Path(__file__).parent/'capsule.py').read_text(encoding='utf-8-sig').split('def evening')[0])

def panel(name,rows,mat,x=0,pleat=.014):
    def pt(a,t):
        z,w,d,k=profile(a,t,rows)
        f=1+pleat*(sin(12*a+t)+.6*sin(19*a-3*t))
        return x*k+w*f*cos(a),d*f*sin(a),z
    surface(name,pt,mat,56,4*(len(rows)-1))

for m in (0,1):
    fabric=cloth('Twill',(.078,.038,.02) if m else (.134,.15,.055))
    trim=cloth('Belt',(.028,.014,.009))
    gold=cloth('Brass',(.8,.45,.13),.24,.8)
    for side in (-1,1):
        panel('Pressed leg',[(0,.216-.05*m,.193,1.28),(.05,.215-.05*m,.19,1.28),(.87,.167,.161,1.1),(1.46,.207,.204,1),(1.73,.211,.229,.92),(1.89,.19,.195,.9)],fabric,.209*side,.029)
    panel('Yoke',[(1.68,.398,.222,0),(1.8,.41,.229,0),(2,.362,.189,0)],fabric)
    panel('Waistband',[(1.91,.39,.214,0),(2,.37,.201,0)],trim)
    b.ops.mesh.primitive_cube_add(location=(0,-.216,1.95))
    b.context.object.scale=(.062,.014,.041)
    b.context.object.data.materials.append(gold)
    export(['olive','espresso'][m])
    for j in (0,1):
        color=[(.57,.215,.18),(.089,.009,.014),(.41,.175,.049),(.014,.032,.079)][2*m+j]
        fabric=cloth('Leather' if j else 'Silk',color,.29 if j else .39)
        trim=cloth('Binding',tuple(v*.56 for v in color))
        gold=cloth('Horn',(.75,.51,.23),.26,.6)
        w=.48+.052*m+.04*j
        base=.29*j*(1-m)
        panel('Bodice',[(base,w-.03,.24,0),(.41,w-.068,.224,0),(.84,w,.282,0),(1.13,w,.234,0),(1.23,w-.05,.194,0),(1.31,.201,.15,0)],fabric,pleat=.025)
        panel('Collar',[(1.244,.255,.19,0),(1.35,.21,.16,0),(1.41,.214,.17,0)],trim)
        if j:panel('Rib hem',[(base-.05,w-.052,.231,0),(base+.076,w-.024,.25,0)],trim)
        end=.64 if m and not j else .015
        for s in (-1,1):
            panel('Sleeve',[(end,.116,.12,1.34),(end+.14,.148,.158,1.31),(.85,.166,.17,1.14),(1.09,.144,.175,1),(1.21,.063,.103,.9)],fabric,s*w,.031)
            panel('Cuff',[(end-.06,.117,.122,1.36),(end+.058,.129,.142,1.33)],trim,s*w)
            mesh=b.data.meshes.new('Point collar')
            mesh.from_pydata([(x*s,y,z) for x,y,z in [(0,-.278,1.09),(.18,-.305,.904),(.322,-.209,1.246),(.132,-.148,1.37)]],[],[(0,1,2,3)])
            mesh.materials.append(fabric)
            b.context.collection.objects.link(b.data.objects.new('Point collar',mesh))
        for i in range(42 if j else 7):
            z=base+(1.12-base)*i/(41 if j else 6)
            d=.247-.02*min(1,(z-base)/(.41-base))+.058*max(0,min(1,(z-.41)/.43))-.045*max(0,(z-.84)/.29)
            b.ops.mesh.primitive_uv_sphere_add(segments=12,ring_count=6,location=(0,-d-.008,z))
            b.context.object.scale=(.016,.012,.019) if j else (.026,.016,.026)
            b.context.object.data.materials.append(gold)
        export(['rose','oxblood','caramel','navy'][2*m+j])

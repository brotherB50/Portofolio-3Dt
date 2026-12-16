import os,bpy,math,random
from mathutils import Vector
from math import sin,cos,pi
from pathlib import Path
base = Path(__file__).resolve().parent
os.chdir(base)
Path('toma').mkdir(exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene
sc.render.fps=24
sc.render.engine='CYCLES'
sc.render.threads_mode='FIXED';sc.render.threads=2
sc.cycles.samples=36;sc.cycles.max_bounces=3;sc.cycles.diffuse_bounces=1;sc.cycles.glossy_bounces=2
sc.cycles.use_denoising=True
sc.render.resolution_percentage=100
sc.render.resolution_x=1440;sc.render.resolution_y=1800
sc.render.image_settings.file_format='PNG';sc.render.image_settings.color_mode='RGB'
sc.view_settings.view_transform='AgX';sc.view_settings.look='AgX - Medium High Contrast'
sc.world=bpy.data.worlds.new("Noche");sc.world.use_nodes=True
sc.world.node_tree.nodes.get('Background').inputs[0].default_value=(.03,.026,.067,1)
sc.world.node_tree.nodes.get('Background').inputs[1].default_value=.29
def col(name):
 c=bpy.data.collections.new(name);sc.collection.children.link(c);return c
def move(obj,c):
 for own in list(obj.users_collection):own.objects.unlink(obj)
 c.objects.link(obj)
def get(path,c):
 before=set(bpy.data.objects);bpy.ops.import_scene.gltf(filepath=os.path.abspath(path))
 obs=set(bpy.data.objects)-before
 for o in obs:
  move(o,c)
  if o.type=='EMPTY':o.empty_display_size=.027
 return obs
hero=get('../../Senor00.glb',col('01   /   SEÑOR 00'))
furn=get('props.glb',col('02   /   Mobiliario'))
stage=col('03   /   Estudio');lights=col('04   /   Iluminación');cams=col('05   /   Cámaras')
for m in bpy.data.materials:
 ns=m.node_tree.nodes;ls=m.node_tree.links
 bs=next((x for x in ns if x.type=='BSDF_PRINCIPLED'),None)
 if not bs:
  if m.name.startswith('Píx'):
   for x in ns:
    if x.type=='EMISSION':x.inputs[1].default_value=5.1
  continue
 def setValue(key,value):
  for l in list(bs.inputs[key].links):ls.remove(l)
  bs.inputs[key].default_value=value
 def bump(d,s):
  tex=ns.new('ShaderNodeTexNoise');tex.location=(-430,-500)
  tex.inputs['Scale'].default_value=s;tex.inputs['Detail'].default_value=2.4
  b=ns.new('ShaderNodeBump');b.location=(-130,-470)
  b.inputs['Strength'].default_value=.25;b.inputs['Distance'].default_value=d
  ls.new(tex.outputs['Fac'],b.inputs['Height']);ls.new(b.outputs['Normal'],bs.inputs['Normal'])
 if m.name in ['Sarga de lana','Solapas de satén']:
  setValue('Roughness',.735 if m.name=='Sarga de lana' else .55)
  setValue('Specular IOR Level',.215 if m.name=='Sarga de lana' else .28);setValue('Sheen Weight',.092);bump(.00048,368)
 elif m.name.startswith(('Seda','Nudo')):
  setValue('Roughness',.44);setValue('Sheen Weight',.135);bump(.00018,164)
 elif m.name.startswith('Carcasa'):
  setValue('Roughness',.363);setValue('Coat Weight',.13);setValue('Coat Roughness',.31);bump(.000042,245)
 elif m.name.startswith(('Piel','Guantes')):
  bump(.00021,177);setValue('Roughness',.46)
 elif m.name.startswith('Popelina'):
  setValue('Base Color',(.575,.566,.62,1));bump(.00009,285)
 elif m.name.startswith('Cristal'):
  setValue('Roughness',.26);setValue('Metallic',.8)
def point(o,loc,target):
 o.location=loc;o.rotation_euler=(Vector(target)-Vector(loc)).to_track_quat('-Z','Y').to_euler()
def lamp(name,loc,at,color,power,w,h):
 l=bpy.data.lights.new(name,'AREA');l.shape='RECTANGLE';l.size=w;l.size_y=h;l.energy=power;l.color=color
 o=bpy.data.objects.new(name,l);lights.objects.link(o);point(o,loc,at);return o
lamp('Seda · lateral alto',(1.31,-1.34,2.52),(0,0,1.26),(.935,.93,1),70,.73,1.22)
lamp('Negativo · plata',(-1.78,-1.391,1.87),(0,0,1.04),(.715,.703,1),21.24,.43,1.41)
lamp('Contraluz · amatista',(-.76,.295,1.56),(0,0,1.17),(.45,.018,1),59,.23,1.01)
lamp('Recorte frío',(.71,.34,1.68),(0,0,1.14),(.62,.54,1),48.19,.34,1.19)
lamp('Acento · cenital',(-.17,.064,2.61),(0,0,.79),(.95,.848,1),14,.88,.34)
lamp('Relleno · corbata',(.228,-1.4,.74),(0,0,.93),(.695,.55,.88),8.1,.57,.53)
lamp('Contraluz · zapatos',(-.9,.441,.36),(0,0,.26),(.43,.025,1),36,.18,.81)
def material(name,color,em=0,rough=.44):
 m=bpy.data.materials.new(name);m.use_nodes=True
 bs=m.node_tree.nodes.get('Principled BSDF');bs.inputs['Base Color'].default_value=(*color,1)
 bs.inputs['Roughness'].default_value=rough
 if em:bs.inputs['Emission Color'].default_value=(*color,1);bs.inputs['Emission Strength'].default_value=em
 return m
def cub(name,loc,scale,m):
 bpy.ops.mesh.primitive_cube_add(size=1,location=loc);o=bpy.context.object;o.scale=scale;o.name=name;o.data.materials.append(m);move(o,stage);return o
floor=material('Suelo grafito',(.013,.012,.02),0,.41)
cub('Plató',(0,0,-.041),(15,15,.07),floor)
wall=material('Fondo',(.018,.014,.026),.27,.91)
cub('Ciclorama',(0,3.8,2),(24,.05,12),wall);cub('Lateral',(4.87,0,2),(.05,16,12),wall)
lamp('Fondo púrpura',(1.26,2.44,1.64),(1.6,3.7,1.46),(.37,.042,1),145.7,1.51,1.99)
lamp('Fondo frío',(-1.413,2.54,.944),(-1.7,3.7,1.57),(.18,.22,1),75,1.6,1.1)
rng=random.Random(42)
im=material('Fachada',(.01,.01,.025),.24)
im.node_tree.nodes.get('Principled BSDF').inputs['Specular IOR Level'].default_value=.06
pin=[material('Luz de ciudad %02d'%j,c,1.6) for j,c in enumerate([(.24,.25,.72),(.18,.064,.61),(.038,.044,.19),(.72,.42,.71)])]
for i in range(-9,12):
 x=i*.41;y=2.97+rng.uniform(-.35,.35);z=rng.uniform(.27,2.31)
 cub('Silueta',(x,y,z/2),(.359,.33,z),im)
 for j in range(13):
  xx=x+rng.choice([-.115,-.04,.04,.115]);zz=z-.05-rng.randint(0,12)*.097
  if zz<.23:continue
  o=cub('Ventana',(xx,y-.171,zz),(rng.uniform(.012,.053),.003,rng.uniform(.012,.064)),rng.choice(pin));o.visible_diffuse=False;o.visible_glossy=False
for i in range(-4,6):cub('Columna',(i*1.35,1.952,2),(.094,.14,5),floor)
for i in range(92):
 x,y,z=rng.uniform(-1.45,1.52),rng.uniform(.26,1.8),rng.uniform(.072,2.484)
 bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1,radius=rng.uniform(.00086,.0041),location=(x,y,z));o=bpy.context.object;o.data.materials.append(rng.choice(pin));move(o,stage);o.name='Polvo';o.visible_diffuse=False;o.visible_glossy=False
sc.use_nodes=True;nt=sc.node_tree;nt.nodes.clear()
rl=nt.nodes.new('CompositorNodeRLayers');rl.location=(-300,0);fx=nt.nodes.new('CompositorNodeGlare');fx.glare_type='FOG_GLOW';fx.quality='HIGH';fx.threshold=1.3;fx.size=7;fx.mix=-.71
out=nt.nodes.new('CompositorNodeComposite');out.location=(300,0);nt.links.new(rl.outputs['Image'],fx.inputs['Image']);nt.links.new(fx.outputs['Image'],out.inputs['Image'])
def camera(name,axes):
 c=bpy.data.cameras.new(name);o=bpy.data.objects.new(name,c);cams.objects.link(o);c.lens={'Marcha':69,'Saludo':65}.get(name.split(' · ')[-1],72);c.dof.use_dof=True;c.dof.aperture_fstop=2.7 if axes[0][0]<160 else 3.1;c.dof.aperture_blades=8
 c.sensor_fit='VERTICAL';c.sensor_height=32
 for f,ang,dist,cz,aim,off,target in axes:
  loc=(dist*sin(ang),-dist*cos(ang),cz)
  point(o,loc,(off,0,aim));c.dof.focus_distance=(Vector(loc)-Vector(target)).length
  for prop in ['location','rotation_euler']:o.keyframe_insert(data_path=prop,frame=f)
  c.dof.keyframe_insert(data_path='focus_distance',frame=f)
 return o
def sequence(name,start,end,angles):
 for o in hero:
  ad=o.animation_data
  if not ad:continue
  src=ad.nla_tracks[name].strips[0].action;ad.action=None
  track=ad.nla_tracks.get('00 · Secuencia') or ad.nla_tracks.new()
  track.name='00 · Secuencia';track.mute=False
  strip=track.strips.new(name,start,src)
  strip.action_frame_start=1;strip.action_frame_end=max(2,min(end-start+1,src.frame_range[-1]))
  strip.extrapolation='HOLD_FORWARD'
  if strip.frame_end<end:strip.repeat=(end-start+1)/(strip.frame_end-start)
  strip.frame_end=end
 for o in furn:
  a=o
  while a.parent:a=a.parent
  show=name=='Teclado' or (name=='Reflexión' and a.name=='Sillón')
  o.hide_render=not show;o.hide_viewport=not show
  o.keyframe_insert(data_path='hide_render',frame=start);o.keyframe_insert(data_path='hide_viewport',frame=start)
 cam=camera('Cámara · '+name,angles)
 mark=sc.timeline_markers.new(name,frame=start);mark.camera=cam
 return cam
c1=sequence('Reflexión',1,96,[(1,-.62,2.49,.808,1.018,.007,(0,-.088,1.281)),(96,-.36,2.12,1.017,1.104,.018,(0,-.084,1.239))])
sequence('Teclado',97,168,[(97,.428,2.549,1.062,1,.021,(0,-.209,1.273)),(168,-.226,2.34,1.24,1.044,0,(0,-.224,1.286))])
sequence('Marcha',169,222,[(169,-.976,4.987,1.139,.956,0,(0,0,1.7)),(222,-.416,4.91,.73,.975,0,(0,-.14,1.704))])
sequence('Saludo',223,295,[(223,.434,3.497,1.461,1.262,.043,(0,-.163,1.728)),(295,.081,2.606,1.538,1.431,.079,(0,-.144,1.73))])
sequence('Quietud',296,415,[(296,-.68,6.21,.959,.942,0,(0,0,1.75)),(415,.55,5.97,.864,.963,0,(0,0,1.702))])
sc.frame_start=1;sc.frame_end=415;sc.camera=c1;sc.frame_set(24)
for o in bpy.data.objects:o.select_set(False)
for scr in bpy.data.screens:
 for area in scr.areas:
  if area.type=='VIEW_3D':
   space=area.spaces.active;space.overlay.show_overlays=False;space.region_3d.view_perspective='CAMERA';space.shading.color_type='MATERIAL';space.shading.light='STUDIO'
sc.render.filepath='//fotogramas/00_'
bpy.ops.file.pack_all()
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath('toma/Senor00-Estudio.blend'),compress=True)
sc.cycles.samples=17;sc.render.resolution_x=1344;sc.render.resolution_y=1680
sc.render.filepath=os.path.abspath('toma/Senor00.png')
bpy.ops.render.render(write_still=True)

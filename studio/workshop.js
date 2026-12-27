import * as T from "three"

// World units are metres. +Y is up, the sea is north (-Z).
export function workshop(renderer,bell,environment,canvas,refresh){
 const world=new T.Scene(),eye=new T.PerspectiveCamera(60,1,.045,120)
 const pi=Math.PI, V=T.Vector3
 world.environment=environment;world.environmentIntensity=.38
 world.fog=new T.FogExp2(0xc68c5c,.032)
 let seed=812
 const random=()=>((seed=seed*16807%2147483647)/2147483647)
 const box=new T.BoxGeometry(),sphere=new T.SphereGeometry(1,16,10),cylinder=new T.CylinderGeometry(1,1,1,20)
 const basic=(color,options)=>new T.MeshBasicMaterial({color,...options})
 const matte=(color,props)=>new T.MeshStandardMaterial({color,roughness:.73,...props})
 const grain=canvas(1024,256,(c,w,h)=>{
  c.fillStyle='#b8845a';c.fillRect(0,0,w,h)
  for(let j=0;j<1900;j++){
   let y=random()*h
   c.fillStyle=random()>.43?'#36130124':'#ffe2aa19'
   c.fillRect(random()*w,y,random()*400,random()*1.9)
  }
  for(let j=0;j<70;j++){
   c.beginPath();let b=random()*h
   for(let i=0;i<=w;i+=8)c.lineTo(i,b+3*Math.sin(i/160+b)+Math.sin(i/30+b))
   c.strokeStyle='#51230b33';c.stroke()
  }
 })
 grain.wrapT=grain.wrapS=T.RepeatWrapping;grain.anisotropy=2
 const oak=matte(0xb88560,{map:grain,roughness:.51,bumpMap:grain,bumpScale:.003})
 const walnut=matte(0x765338,{map:grain,roughness:.54})
 const brass=matte(0xc8893b,{roughness:.32,metalness:.77}),gold=matte(0xe5ac5a,{roughness:.36,metalness:.66})
 const teal=matte(0x103a37),ink=matte(0x071616),stone=matte(0xffdead),leather=matte(0x672f22),shade=matte(0x311b12),clay=matte(0xc25d2d),milk=matte(0xf1dab1),olive=matte(0x495b2d)
 const light=basic(0xffcf70,{toneMapped:false}),ivory=basic(0xffffdb,{toneMapped:false})
 const set=new Map(),temp=new T.Object3D()
 function part(g,m,x,y,z,w,h,d,rx=0,ry=0,rz=0){
  const key=g.id+' '+m.id
  if(!set.has(key))set.set(key,{g,m,list:[]})
  temp.position.set(x,y,z);temp.scale.set(w,h,d);temp.rotation.set(rx,ry,rz);temp.updateMatrix()
  set.get(key).list.push(temp.matrix.clone())
 }
 const B=(m,...v)=>part(box,m,...v),C=(m,x,y,z,r,h)=>part(cylinder,m,x,y,z,r,h,r)
 const S=(m,x,y,z,w,h=w,d=w,rz=0)=>part(sphere,m,x,y,z,w,h,d,0,0,rz)
 function add(g,m,x,y,z){let a=new T.Mesh(g,m);a.position.set(x,y,z);world.add(a);return a}
 const ring=(m,x,y,z,r,t,flat=false)=>{let o=add(new T.TorusGeometry(r,t,10,64),m,x,y,z);if(flat)o.rotation.x=pi/2;return o}
 const bloom=canvas(128,128,c=>{let f=c.createRadialGradient(64,64,0,64,64,64);for(let [n,a] of [[0,1],[.13,.63],[.37,.25],[.69,.065],[1,0]])f.addColorStop(n,'rgba(255,255,255,'+a+')');c.fillStyle=f;c.fillRect(0,0,128,128)})
 const glow=(x,y,z,w,k)=>{const o=new T.Sprite(new T.SpriteMaterial({map:bloom,color:0xffb257,transparent:true,opacity:k,blending:T.AdditiveBlending,depthWrite:false}));o.position.set(x,y,z);o.scale.setScalar(w);world.add(o)}
 const shadow=basic(0x170a05,{transparent:true,map:bloom,opacity:.95,depthWrite:false})
 function contact(x,y,z,w,d){const o=add(new T.PlaneGeometry(w,d),shadow,x,y+.004,z);o.rotation.x=-pi/2}
 // Parquet, timber ribs, paneled walls and long floor skirtings.
 B(shade,0,-.082,0,10.3,.12,8.4)
 for(let i=0;i<32;i++)for(let j=-2;j<=2;j++)B(i%4?oak:walnut,j*2.8+(i%2)*1.4,-.022,-3.875+i*.25,2.797,.044,.247)
 B(teal,0,2.45,4.06,10,.0+4.9,.12)
 B(walnut,0,4.83,0,10,.14,8.4)
 for(let i=-4;i<=4;i++)B(oak,i,4.61,0,.19,.32,8.1)
 for(let s of [-1,1]){
  B(teal,s*5.07,2.4,0,.16,4.8,8.2)
  B(teal,s*3.91,2.4,-4.05,2.18,4.8,.14)
  for(let j of [-3.86,-2.05,0,2.05,3.86]){
   B(walnut,s*4.86,2.41,j,.2,4.82,.2)
   for(let y of [.23,1.02,3.86,4.32]) B(brass,s*4.86,y,j,.24,.04,.24)
  }
  for(let y of [.17,1.04,4.29]){
   B(oak,4.9*s,y,0,.2,.13,8)
   B(gold,4.785*s,y+.048,0,.017,.014,8)
  }
 }
 for(let z of [-3.95,3.95]){
  for(let y of [.12,.82,4.43])B(oak,0,y,z,9.95,.14,.17)
  for(let i=-18;i<=18;i++)B(walnut,i*.27,.456,z,.265,.64,.16)
 }
 B(teal,0,4.54,-4.06,5.7,.64,.13)
 // Individual screens and turned posts create working sun shadows.
 for(let x of [-2.82,-1.73,1.73,2.82]){
  C(walnut,x,2.56,-3.8,.101,3.52)
  for(let y of [1,1.13,1.36,3.24,3.41,4.18]){C(oak,x,y,-3.8,.143,.081);C(gold,x,y+.06,-3.8,.126,.018)}
 }
 for(let s of [-1,1]){
  for(let i=0;i<19;i++)B(oak,s*2.274,1.27+i*.095,-3.78,.99,.051,.105,-.34)
  for(let x of [1.84,2.15,2.44,2.7])B(walnut,s*x,2.1,-3.68,.04,2.37,.052)
  for(let i=0;i<5;i++)for(let j=0;j<5;j++)for(let r of [-1,1])B(oak,s*(1.88+.199*i),3.42+.183*j,-3.8,.27,.026,.05,0,0,r*pi/4)
  B(oak,s*2.25,3.29,-3.77,1.18,.093,.21)
 }
 for(let y of [.92,1.13,4.28])B(oak,0,y,-3.76,6.05,.13,.42)
 B(gold,0,1.04,-3.54,5.85,.033,.023)
 for(let i=0;i<30;i++){
  const a=(i+.5)*pi/30
  for(let [r,m,h] of [[1.73,oak,.16],[1.63,gold,.025],[1.56,walnut,.049]])B(m,r*Math.cos(a),2.47+r*Math.sin(a),-3.78,r*.11,h,.17,0,0,a-pi/2)
  B(walnut,1.72*Math.cos(a),4.21,-3.9,.17,Math.max(.08,3.46-3.44*Math.sin(a)),.1)
 }
 // Carved cabinets, books and pottery
 function jar(x,y,z,r,m){
  S(m,x,y+1.02*r,z,r,r*1.15,r)
  C(m,x,y+1.96*r,z,r*.52,r*.55)
  C(oak,x,y+2.3*r,z,.59*r,.18*r);C(brass,x,y+2.43*r,z,.21*r,.13*r)
  C(gold,x,y+.53*r,z,r*.942,.039*r)
 }
 const books=[leather,teal,walnut,olive,shade,clay]
 function shelf(cx,z,width,n,food=false){
  B(shade,cx,1.86,z-.18,width,3.62,.12)
  for(let i of [-1,1])B(oak,cx+i*width/2,1.82,z,.12,3.67,.56)
  for(let j=0;j<=n;j++){
   let y=.22+3.33*j/n
   B(oak,cx,y,z,width+.19,.098,.62)
   B(brass,cx,y+.027,z+.316,width+.1,.013,.012)
   if(j===n)break
   let x=cx-width/2+.12
   if(food||j===3){
    while(x<cx+width/2-.24){let r=.12+.098*random();jar(x+r,y+.08,z+.08,r,[clay,milk,teal,olive][Math.floor(random()*4)]);x+=r*2+.07}
   }else while(x<cx+width/2-.19){
    let w=.056+.072*random(),h=(.52+random()*.36)*3.33/n
    B(books[Math.floor(random()*6)],x,y+.05+h/2,z+.085,w,h,.34)
    for(let at of [.13,.77,.84])B(brass,x,y+.05+h*at,z+.26,w*.93,.015,.012)
    x+=w+.012
   }
  }
 }
 shelf(-3.93,-3.57,1.65,6);shelf(3.93,-3.57,1.65,5,true)
 function desk(x,z,w,d){
  B(oak,x,.965,z,w,.14,d);B(brass,x,.918,z,w+.012,.025,d+.012)
  B(walnut,x,.81,z,w-.17,.185,d-.14)
  for(let s of [-1,1])for(let k of [-1,1]){
   let a=x+(w/2-.22)*s,b=z+(d/2-.19)*k
   C(walnut,a,.42,b,.084,.84)
   for(let h of [.09,.61,.72]){C(brass,a,h,b,.109,.055);S(oak,a,h+.073,b,.101,.08,.101)}
   contact(a,0,b,.87,.79)
  }
  for(let j of [-1,0,1]){
   B(oak,x+w*.292*j,.788,z+d*.5-.04,w*.273,.145,.042)
   S(gold,x+w*.292*j,.79,z+d*.5,.036)
  }
  contact(x,0,z,w*1.65,d*2.3)
 }
 desk(0,-2.18,3.95,1.46)
 contact(0,1.035,-2.1,1.56,1.08)
 const siraj=bell.clone();siraj.scale.setScalar(.304);siraj.position.set(0,1.585,-2.1);world.add(siraj)
 // Compass, chart and a gimbaled globe on the desk
 const map=canvas(512,336,(c,w,h)=>{
  c.fillStyle='#dfb575';c.fillRect(0,0,w,h)
  c.strokeStyle='#854628';c.strokeRect(10,10,w-20,h-20)
  for(let i=0;i<27;i++){
   c.beginPath();for(let j=0;j<w;j+=4)c.lineTo(j,Math.sin(j*.03+i*.06)*24+Math.sin(j*.009)*68+i*11);c.stroke()
  }
  c.translate(370,156);for(let i=0;i<16;i++){c.rotate(pi/8);c.beginPath();c.moveTo(0,0);c.lineTo(0,114);c.stroke()}
  for(let r of [74,79,88]){c.beginPath();c.arc(0,0,r,0,pi*2);c.stroke()}
 })
 B(matte(0xffffff,{map}),.89,1.04,-1.92,.85,.009,.59,0,.16)
 C(brass,1.08,1.067,-1.76,.143,.05);C(ink,1.098,1.095,-1.76,.115,.014)
 B(gold,1.097,1.105,-1.76,.027,.004,.19,0,-.61)
 C(oak,-1.26,1.094,-2.18,.26,.111);C(gold,-1.26,1.23,-2.18,.032,.31)
 S(teal,-1.26,1.62,-2.18,.31)
 ring(brass,-1.26,1.62,-2.18,.37,.017).rotation.y=.54
 for(let j=-2;j<=2;j++)ring(gold,-1.26,1.62+j*.092,-2.18,Math.sqrt(.097-(j*.092)**2),.0037,true)
 for(let j=0;j<3;j++){B(books[j],-.8,1.081+j*.091,-1.92,.44,.085,.33,0,.21*j);B(stone,-.8,1.081+j*.091,-1.914,.428,.053,.334,0,.21*j)}
 function lamp(x,y,z,h){
  for(let k of [0,.1,.83,.91])C(brass,x,y+k*h,z,h*(k===.91?.15:.225),h*.07)
  for(let s of [-1,1])for(let t of [-1,1])C(walnut,x+h*.133*s,y+.47*h,z+t*.133*h,h*.017,h*.73)
  S(ivory,x,y+.46*h,z,h*.106,h*.302,h*.106)
  glow(x,y+.47*h,z+.12,h*1.82,.68)
  const point=new T.PointLight(0xff922b,2.6*h,3,2);point.position.set(x,y+.5*h,z+.15);world.add(point)
 }
 lamp(1.58,1.07,-2.39,.71)
 // Pantry counter faces west. A continuous shelving unit occupies the east wall.
 B(walnut,4.54,.49,-.92,.82,.98,3.52)
 B(oak,4.49,1,-.92,1.02,.105,3.61)
 for(let i=0;i<5;i++){
  let z=-2.31+i*.69
  B(teal,4.121,.52,z,.036,.81,.62);B(oak,4.098,.52,z,.025,.68,.51);S(gold,4.05,.74,z,.04)
 }
 for(let j=0;j<3;j++){
  let y=1.75+j*.7
  B(oak,4.67,y,-.93,.6,.088,3.45)
  for(let k=0;k<8;k++)jar(4.58,y+.068,-2.38+k*.421,.126+random()*.069,[milk,clay,olive,teal][(k+j)%4])
 }
 for(let i=0;i<3;i++){
  const z=-1.7+i*.79
  S([milk,walnut,teal][i],4.39,1.15,z,.286,.128,.286)
  for(let j=0;j<7;j++)S(i===1?clay:milk,4.39+Math.cos(j*1.047)*.15,1.28+(j===6?.112:0),z+Math.sin(j*1.047)*.15,.078,.105,.077,j*.12)
 }
 lamp(4.35,1.053,.45,.63)
 // The two in-engine stills hang inside deep frames on the west wall.
 const loader=new T.TextureLoader()
 for(let i of [0,1]){
  let z=-1.51+i*3.16
  B(walnut,-4.737,2.01,z,.206,1.77,2.89)
  B(gold,-4.62,2.01,z,.045,1.62,2.74)
  B(ink,-4.592,2.01,z,.034,1.55,2.68)
  let tex=loader.load('../projects/'+(i?'before-the-third-bell/media/reception':'who-is-breathing/media/pursuit')+'.jpg',refresh)
  tex.colorSpace=T.SRGBColorSpace
  const screen=add(new T.PlaneGeometry(2.54,1.429),basic(0xffffff,{map:tex,toneMapped:false}),-4.565,2.01,z)
  screen.rotation.y=pi/2
  B(brass,-4.49,3.03,z,.134,.083,1.4);B(light,-4.48,2.986,z,.128,.018,1.34)
  B(walnut,-4.57,.51,z,.65,.94,2.85)
  for(let j=0;j<5;j++){B(oak,-4.235,.53,z-1.08+j*.54,.04,.77,.48);S(gold,-4.198,.67,z-1.08+j*.54,.036)}
 }
 // South reading station, analogue bar chart, bound folios and door.
 B(walnut,0,.49,3.52,4.04,.96,.82);B(oak,0,1,3.48,4.2,.102,1.01)
 B(brass,0,2.17,3.86,3.88,1.91,.11);B(ink,0,2.17,3.785,3.78,1.81,.08)
 for(let j=0;j<8;j++)B(teal,0,1.5+j*.19,3.72,3.37,.012,.033)
 for(let j=0;j<21;j++){
  let h=.19+random()*.84+.22*Math.sin(j*.44)
  B(j%3?gold:light,1.55-j*.154,1.51+h/2,3.69,.085,h,.064)
 }
 for(let j=0;j<6;j++)B(books[j],-1.2,1.1+j*.095,3.44,.72,.09,.48,0,j*.06)
 lamp(1.43,1.063,3.39,.81)
 for(let x of [-3.46,3.46]){
  B(walnut,x,1.85,3.85,1.87,3.71,.19)
  for(let j=0;j<4;j++){
   B(oak,x,.53+j*.87,3.71,1.65,.78,.097)
   B(walnut,x,.53+j*.87,3.653,1.44,.62,.035)
  }
  S(brass,x+.6,1.23,3.56,.086)
 }
 // Hand-drawn woven medallions. No baked image of the room is used.
 const rug=canvas(768,1024,(c,w,h)=>{
  c.fillStyle='#70291c';c.fillRect(0,0,w,h)
  for(let [n,v] of [[8,'#b88b52'],[23,'#163635'],[78,'#b88b52'],[91,'#3e140f']]){c.strokeStyle=v;c.lineWidth=n===23?22:8;c.strokeRect(n,n,w-n*2,h-n*2)}
  for(let j=0;j<15;j++)for(let k=0;k<11;k++){
   c.save();c.translate(64+k*64,64+j*64);c.rotate(pi/4)
   c.fillStyle=(j+k)%2?'#36261c':'#a25b32';c.fillRect(-18,-18,36,36)
   c.strokeStyle='#d09c5a';c.lineWidth=3;c.strokeRect(-12,-12,24,24);c.restore()
  }
  c.translate(w/2,h/2)
  for(let j=0;j<16;j++){c.rotate(pi/8);c.fillStyle='#123633';c.fillRect(-50,-185,100,370);c.strokeStyle='#d39a58';c.strokeRect(-41,-174,82,348)}
 })
 B(matte(0xffffff,{map:rug}),0,.01,.66,3.25,.02,3.98)
 // Batch repeated meshes by material; static lighting only needs a single shadow pass.
 for(let {g,m,list} of set.values()){
  const inst=new T.InstancedMesh(g,m,list.length)
  list.forEach((v,i)=>inst.setMatrixAt(i,v))
  inst.castShadow=inst.receiveShadow=!m.isMeshBasicMaterial
  world.add(inst)
 }
 world.add(new T.HemisphereLight(0xffe2c5,0xb9956e,.53))
 const lightSun=new T.DirectionalLight(0xffcb84,5.4)
 lightSun.position.set(4.6,5.8,-11);lightSun.target.position.set(-.2,0,1.55)
 world.add(lightSun,lightSun.target);lightSun.castShadow=true
 Object.assign(lightSun.shadow.camera,{left:-6,right:6,bottom:-5,top:5,near:.5,far:28})
 lightSun.shadow.mapSize.set(1024,1024);lightSun.shadow.normalBias=.009;lightSun.shadow.bias=-.00024
 lightSun.shadow.autoUpdate=false;lightSun.shadow.needsUpdate=true
 const fill=new T.DirectionalLight(0xffdeb4,.88);fill.position.set(-2,3,4);world.add(fill)
 // A panoramic sky, a separate water plane and a sailing dhow beyond the lattice.
 const sky=canvas(1024,512,(c,w,h)=>{
  const g=c.createLinearGradient(0,0,0,h)
  for(let [y,v] of [[0,'#2d666f'],[.32,'#5693a0'],[.47,'#ffc17c'],[.51,'#ffe4a6'],[.65,'#ce7950'],[1,'#623222']])g.addColorStop(y,v)
  c.fillStyle=g;c.fillRect(0,0,w,h)
 })
 add(new T.SphereGeometry(70,48,32),basic(0xffffff,{map:sky,side:T.BackSide,fog:false,toneMapped:false}),0,0,0)
 const sun=add(new T.SphereGeometry(.94,32,24),basic(0xfff9c9,{fog:false,toneMapped:false}),9,4.45,-30)
 glow(9,4.45,-29,18,1.1)
 const sea=new T.ShaderMaterial({uniforms:{time:{value:0}},vertexShader:`varying vec3 p;void main(){vec4 w=modelMatrix*vec4(position,1.);p=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,fragmentShader:`varying vec3 p;uniform float time;
 void main(){vec3 v=normalize(p-cameraPosition);float q=sin(p.z*12.+sin(p.x*2.+time)*2.+time*2.)*.35+.38*sin(p.z*7.3+sin(p.x*3.1-time*.61))+sin(p.z*25.2+sin(p.x*5.4)+time*1.4)*.23;
 float l=exp(-pow(abs(v.x-.285)*6.0,1.4));
 vec3 c=mix(vec3(.016,.128,.144),vec3(.92,.54,.26),smoothstep(0.,.95,.73+v.y+q*.3));
 c+=vec3(1.,.64,.27)*l*(.75+smoothstep(.15,.65,q)*3.); gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 }`})
 const seaPlane=add(new T.PlaneGeometry(115,64),sea,0,-.62,-36);seaPlane.rotation.x=-pi/2
 const boat=new T.Group();world.add(boat);boat.position.set(-3,-.48,-18)
 function sail(points,color){let sh=new T.Shape(points.map(([x,y])=>new T.Vector2(x,y)));let o=new T.Mesh(new T.ShapeGeometry(sh),basic(color,{side:T.DoubleSide}));boat.add(o)}
 sail([[-1.62,.18],[1.49,.11],[1.17,-.22],[-1.15,-.22]],0x432c22)
 sail([[-.1,.23],[-.1,2.28],[-1.42,.38]],0x8e5630);sail([[0,2.15],[1.23,.3],[.04,.27]],0xf4b671)
 return {world,eye,siraj,update(t){sea.uniforms.time.value=t;boat.rotation.z=.025*Math.sin(t);boat.position.y=-.48+.05*Math.sin(1.3*t)}}
}

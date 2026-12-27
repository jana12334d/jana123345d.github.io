import {navigator3D} from "./walk.js"
// Siraj, a clockwork pearl diver. Distances are in local model units.
import * as T from "three"
export function openBell(host,motion){
 const gl=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'})
 const scene=new T.Scene(), cam=new T.PerspectiveCamera(28,1,.1,45), PI=Math.PI
 cam.position.set(0,1.35,9.7);cam.lookAt(0,.04,0)
 gl.toneMapping=T.ACESFilmicToneMapping;gl.toneMappingExposure=1.17
 const stage=new T.Group();scene.add(stage)
 function canvas(w,h,fn){
  let c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h)
  let tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;return tex
 }
 // Reflection cards represent the window, its mullions, the desk and a cool fill.
 const env=canvas(1024,512,(c,w,h)=>{
  let bg=c.createLinearGradient(0,0,0,h)
  for(let [t,col] of [[0,'#3c3530'],[.31,'#886450'],[.5,'#141316'],[.68,'#784325'],[1,'#100806']])bg.addColorStop(t,col)
  c.fillStyle=bg;c.fillRect(0,0,w,h)
  for(let x of [10,58,108,160,903,955])for(let y of [74,145,216]){
    c.fillStyle='#ffedba';c.fillRect(x,y,42,64)
  }
  c.fillStyle='#89caca';c.fillRect(466,113,73,120)
  c.fillStyle='#ffecd5';c.fillRect(640,77,98,56);c.fillRect(824,130,11,202)
 })
 env.mapping=T.EquirectangularReflectionMapping;scene.environment=env;scene.environmentIntensity=1.17
 function key(color,k,x,y,z){const l=new T.DirectionalLight(color,k);l.position.set(x,y,z);scene.add(l);return l}
 key(0xffdda7,4.1,5,4,1);key(0x9ee4ff,1.6,-4,3,2);key(0xffa251,5,3,1,-4)
 const grain=canvas(512,512,(c,w,h)=>{
  let seed=917;function rnd(){seed=seed*16807%2147483647;return seed/2147483647}
  for(let i=0;i<h;i++){let v=140+Math.round(41*rnd());c.fillStyle='rgb('+[v,v,v]+')';c.fillRect(0,i,w,1)}
  for(let i=0;i<7000;i++){c.fillStyle='rgba(40,30,24,.21)';c.fillRect(w*rnd(),h*rnd(),rnd()*18,.5)}
 });grain.colorSpace=T.NoColorSpace;grain.wrapS=grain.wrapT=T.RepeatWrapping;grain.repeat.set(3,2)
 const metal=(color,m=.82,r=.39)=>new T.MeshStandardMaterial({color,metalness:m,roughness:r,roughnessMap:grain,bumpMap:grain,bumpScale:.003})
 const brass=metal(0xd58a39), rim=metal(0xf3be68,.86,.3),copper=metal(0x9d4927), dark=metal(0x39251d,.69,.64),patina=metal(0x124346,.62,.56),wood=metal(0x472114,.08,.85)
 const visor=new T.MeshStandardMaterial({color:0x04191c,roughness:.17,metalness:.46,envMapIntensity:.44})
 const luminous=new T.MeshBasicMaterial({color:0x83ffef,toneMapped:false})
 const cream=new T.MeshBasicMaterial({color:0xfff1ba,toneMapped:false})
 function at(p,o,x=0,y=0,z=0){p.add(o);o.position.set(x,y,z);return o}
 const group=(p,...xyz)=>at(p,new T.Group(),...xyz)
 const mesh=(p,g,m,...xyz)=>at(p,new T.Mesh(g,m),...xyz)
 const ballGeo=new T.SphereGeometry(1,48,32),smallGeo=new T.SphereGeometry(1,16,12),unit=new T.CylinderGeometry(1,1,1,64)
 function ball(p,m,x,y,z,a,b=a,c=a){let o=mesh(p,a<.16?smallGeo:ballGeo,m,x,y,z);o.scale.set(a,b,c);return o}
 function disk(p,m,y,r,h){let o=mesh(p,unit,m,0,y,0);o.scale.set(r,h,r);return o}
 function hoop(p,m,x,y,z,r,t,flat=false){let o=mesh(p,new T.TorusGeometry(r,t,12,96),m,x,y,z);if(flat)o.rotation.x=PI/2;return o}
 function pipe(p,m,d,pts){return mesh(p,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(v=>new T.Vector3(...v))),32,d,10,false),m)}
 // All the fixed studs, knurls and calibration marks share one draw per finish.
 function repeat(p,geo,m,n,position){
  const ins=new T.InstancedMesh(geo,m,n),o=new T.Object3D()
  for(let j=0;j<n;j++){position(o,j*2*PI/n,j);o.updateMatrix();ins.setMatrixAt(j,o.matrix)}
  return at(p,ins)
 }
 const base=group(stage,0,-1.75,0)
 for(let [y,r,h,m] of [[0,1.47,.115,dark],[.064,1.55,.04,rim],[.15,1.5,.15,wood],[.235,1.49,.04,brass],[.29,1.4,.088,dark],[.35,1.35,.05,brass],[.38,1.24,.04,patina]])disk(base,m,y,r,h)
 for(let [y,r] of [[.02,1.5],[.215,1.47],[.32,1.37],[.396,1.18],[.395,.92]])hoop(base,rim,0,y,0,r,.019,true)
 repeat(base,new T.BoxGeometry(.016,.015,1),rim,96,(o,t,j)=>{o.position.set(1.05*Math.sin(t),.403,1.05*Math.cos(t));o.rotation.y=t;o.scale.z=j%6?.072:.18})
 repeat(base,smallGeo,brass,32,(o,t)=>{o.position.set(1.5*Math.sin(t),.15,1.5*Math.cos(t));o.scale.setScalar(.026)})
 const orbit=group(stage,0,.05,-.33);orbit.rotation.z=-.27
 hoop(orbit,brass,0,0,0,1.78,.036);hoop(orbit,rim,0,0,0,1.86,.011)
 repeat(orbit,new T.BoxGeometry(.012,1,.02),rim,120,(o,t,j)=>{o.position.set(1.71*Math.sin(t),1.71*Math.cos(t),0);o.rotation.z=-t;o.scale.y=j%5?.042:.1})
 const satellite=group(orbit)
 ball(satellite,rim,0,1.82,0,.115);ball(satellite,luminous,0,1.82,.066,.072)
 const body=group(stage,0,-.03,0)
 ball(body,patina,0,-.74,0,.61,.6,.47)
 for(let s of [-1,1]){
  const boot=group(body,.34*s,-1.14,.06);boot.rotation.y=s*.2
  ball(boot,dark,0,-.075,.07,.293,.128,.374)
  ball(boot,brass,0,.005,.07,.285,.175,.362)
  hoop(boot,copper,0,.082,0,.243,.045,true)
  pipe(body,dark,.106,[[s*.44,-.5,0],[s*.75,-.7,0],[s*.88,-.99,.15]])
  ball(body,brass,s*.79,-.76,.016,.175)
  ball(body,patina,s*.89,-.98,.18,.201,.223,.196)
  ball(body,rim,s*.78,-.94,.29,.097)
  pipe(body,copper,.057,[[s*.78,.17,-.33],[s*1.16,-.25,-.4],[s*.57,-.91,-.25]])
 }
 ball(body,brass,0,-.79,.415,.26,.255,.095);ball(body,dark,0,-.79,.487,.2,.2,.038)
 const needle=group(body,0,-.79,.53);ball(needle,rim,0,0,0,.03,.163,.024)
 ball(body,cream,0,-.79,.57,.036)
 const head=group(body,0,.375,0)
 ball(head,brass,0,0,0,1.033,.981,.965)
 for(let [y,r,m] of [[-.84,.6,dark],[-.782,.67,rim],[-.72,.698,copper]])hoop(head,m,0,y,0,r,.053,true)
 for(let s of [-1,1]){
  const ear=group(head,s*.984,.01,0);ear.rotation.z=-s*PI/2
  for(let [y,r,h,m] of [[0,.385,.18,copper],[.104,.35,.081,rim],[.18,.298,.09,dark],[.248,.27,.09,brass]])disk(ear,m,y,r,h)
  ball(ear,patina,0,.294,0,.224,.08,.224)
  hoop(ear,rim,0,.34,0,.14,.021,true)
  ball(ear,luminous,0,.365,0,.079,.027,.079)
 }
 const face=group(head,0,.022,.655)
 ball(face,dark,0,0,0,.93,.832,.295)
 for(let [r,t,z,m] of [[.852,.069,.078,copper],[.824,.083,.13,brass],[.745,.025,.167,rim],[.721,.026,.167,dark]]){
  let o=hoop(face,m,0,0,z,r,t);o.scale.y=.899
 }
 ball(face,visor,0,0,.15,.723,.648,.259)
 repeat(face,smallGeo,rim,16,(o,t)=>{o.position.set(.822*Math.sin(t),.74*Math.cos(t),.21);o.scale.set(.033,.033,.024)})
 const eyes=[]
 for(let s of [-1,1]){
  const eye=group(face,s*.279,.038,.389);eye.rotation.y=.15*s
  ball(eye,luminous,0,0,0,.073,.158,.027)
  ball(eye,cream,-.012,.047,.024,.032,.059,.01)
  eyes.push(eye)
 }
 pipe(face,luminous,.013,[[-.085,-.116,.405],[0,-.154,.403],[.085,-.116,.405]])
 const top=group(head,0,.94,0)
 disk(top,copper,0,.267,.079);hoop(top,rim,0,.05,0,.221,.027,true)
 hoop(top,brass,0,.174,0,.144,.042)
 pipe(head,brass,.029,[[.42,.86,.04],[.55,1.13,0],[.85,1.247,.05]])
 ball(head,rim,.86,1.25,.055,.089);ball(head,luminous,.9,1.277,.08,.066)
 const shadowTex=canvas(256,256,c=>{let g=c.createRadialGradient(128,128,1,128,128,128);g.addColorStop(0,'#000');g.addColorStop(.53,'#000e');g.addColorStop(1,'#0000');c.fillStyle=g;c.fillRect(0,0,256,256)})
 let floor=mesh(stage,new T.PlaneGeometry(5.3,4.6),new T.MeshBasicMaterial({map:shadowTex,transparent:true,depthWrite:false}),-.27,-1.81,0);floor.rotation.x=-PI/2
 const shade=mesh(stage,new T.PlaneGeometry(2.4,1.7),new T.MeshBasicMaterial({map:shadowTex,transparent:true,depthWrite:false}),0,-1.334,0);shade.rotation.x=-PI/2
 let yaw=-.42,target=-.42,x=0,y=0,spin=0,sceneIndex=0,last=-100,active=true,wake=0
 let navigatorRoom,inside=false
 function size(){if(inside)return;gl.setPixelRatio(Math.min(devicePixelRatio,1.65,1152/host.clientWidth));gl.setSize(host.clientWidth,host.clientWidth,false)}
 function draw(ms){
  if(inside||host.closest('[inert]'))return
  let t=motion.matches?0:ms*.001
  yaw+= (target-yaw)*(motion.matches?1:.13)
  stage.rotation.y=.066+Math.sin(t*.55)*.041
  body.rotation.y=yaw+x*.22
  head.rotation.x=.031+y*.15+Math.sin(t*1.6)*.028
  head.rotation.z=Math.sin(t*.91)*.046+Math.sin(wake*PI)*.13
  head.position.y=.375+Math.sin(t*1.75)*.026
  const blink=1-.94*Math.pow(Math.max(0,Math.cos(t*1.51-2.6)),190)
  for(const eye of eyes)eye.scale.y=blink
  satellite.rotation.z=t*.22+.61+spin
  needle.rotation.z=.47+Math.sin(t*.92)*.41+spin
  orbit.rotation.y=.32*Math.sin(t*.47)+.16
  gl.render(scene,cam)
 }
 function frame(ms){
  if(!active)return
  if(!host.isConnected)return
  if(!host.closest('[inert]')&&!host.dataset.paused&&ms-last>=31){draw(ms);last=ms;wake=Math.max(0,wake-.045)}
  if(!motion.matches)requestAnimationFrame(frame)
 }
 size();draw(0);gl.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();host.classList.remove('ready')});gl.domElement.addEventListener('webglcontextrestored',()=>{draw(0);host.classList.add('ready')});host.append(gl.domElement);host.classList.add('ready')
 new ResizeObserver(()=>{size();draw(performance.now())}).observe(host)
 document.addEventListener('visibilitychange',()=>{active=!document.hidden;if(active)frame(performance.now())})
 motion.addEventListener('change',()=>frame(performance.now()))
 window.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'&&!motion.matches){x=e.clientX/innerWidth*2-1;y=e.clientY/innerHeight*2-1}})
 frame(performance.now())
 const update=(angle,index,hello)=>{target=angle;if(hello)wake=1;if(sceneIndex!==index){spin=index*PI/3;sceneIndex=index}if(motion.matches)draw(0)}

 update.enter=api=>{
  if(!navigatorRoom)navigatorRoom=navigator3D(gl,stage,env,canvas,motion,api)
  inside=true;navigatorRoom.start(api.english)
 }
 update.leave=()=>{
  if(!inside)return
  navigatorRoom.stop();inside=false;host.append(gl.domElement);size();draw(performance.now())
 }
 update.refresh=()=>navigatorRoom?.refresh()
 return update
}

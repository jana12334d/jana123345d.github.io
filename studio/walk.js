import * as T from 'three'
import {workshop} from './workshop.js'

export function navigator3D(gl,stage,env,makeTexture,motion,api){
 const {root,exit,open,english}=api
 const q=id=>root.querySelector('#'+id)
 const points=[
  [0,1.84,1.83,0,-.024,0,1.69,-2.1,'سِراج','Siraj'],
  [-2.43,1.77,-1.51,Math.PI/2,.07,-4.53,2.02,-1.51,'مَن يتنفّس؟','Who Is Breathing?'],
  [-2.22,1.77,1.65,Math.PI/2,.07,-4.53,2.02,1.65,'قبل الرنّة الثالثة','Before the Third Bell'],
  [2.22,1.6,-.91,-Math.PI/2,.05,4.08,1.66,-.91,'مخزن البيت','Living Pantry'],
  [0,1.74,1.02,Math.PI,.1,0,2.07,3.64,'ورشة البيانات','Data workshop']
 ]
 let pose=points[0].slice(0,5),dest=null,dirty=true,active=false,last=0,raf,first=true
 let keys=new Set(),stick=[0,0],touch=null,joystick=null,focus=0
 const view=workshop(gl,stage,env,makeTexture,()=>{dirty=true})
 const cam=view.eye, v=new T.Vector3(),globe=gl.domElement
 cam.rotation.order='YXZ'
 const markers=points.map((p,i)=>{
  const btn=document.createElement('button');btn.className='spot';btn.textContent=p[english?9:8]
  btn.onclick=()=>open(i);btn.hidden=true;root.append(btn);return btn
 })
 const map=q('places')
 points.forEach((p,i)=>{
  const opt=document.createElement('option');opt.value=i;opt.textContent=p[english?9:8];map.append(opt)
 })
 function size(){
  if(!active)return
  let w=root.clientWidth,h=root.clientHeight
  cam.aspect=w/h;cam.fov=w<h?74:61;cam.updateProjectionMatrix()
  gl.setPixelRatio(Math.min(devicePixelRatio,w<h?1.15:1.4,1320/Math.max(w,h)));gl.setSize(w,h,false)
  dirty=true
 }
 function confine(){
  pose[0]=T.MathUtils.clamp(pose[0],-3.72,3.65)
  pose[2]=T.MathUtils.clamp(pose[2],Math.abs(pose[0])>2.35?-2.55:-1.03,2.5)

  pose[4]=T.MathUtils.clamp(pose[4],-1.16,1.22)
 }
 function fly(i){
  focus=i;map.value=i;reset()
  const a=pose.slice(),b=points[i].slice(0,5)
  b[3]=a[3]+Math.atan2(Math.sin(b[3]-a[3]),Math.cos(b[3]-a[3]))
  dest={a,b,start:performance.now()};dirty=true
  if(motion.matches){pose=b;dest=null}
 }
 function reset(){
  keys.clear();touch=joystick=null;stick=[0,0];q('nub').style.transform=''
 }
 const pad=q('pad')
 function padmove(e){
  if(joystick!==e.pointerId)return
  let b=pad.getBoundingClientRect(),x=(e.clientX-b.left-b.width/2)/(b.width*.32),y=(e.clientY-b.top-b.height/2)/(b.height*.32)
  let d=Math.max(1,Math.hypot(x,y));stick=[x/d,y/d]
  q('nub').style.transform='translate('+stick[0]*25+'px,'+stick[1]*25+'px)'
 }
 pad.onpointerdown=e=>{joystick=e.pointerId;pad.setPointerCapture(e.pointerId);dest=null;padmove(e)}
 pad.onpointermove=padmove
 pad.onlostpointercapture=()=>{joystick=null;stick=[0,0];q('nub').style.transform=''}
 const surface=q('look')
 surface.onpointerdown=e=>{touch=[e.pointerId,e.clientX,e.clientY,pose[3],pose[4]];surface.setPointerCapture(e.pointerId);dest=null}
 surface.onpointermove=e=>{
  if(touch&&touch[0]===e.pointerId){
   pose[3]=touch[3]+(e.clientX-touch[1])*.005
   pose[4]=T.MathUtils.clamp(touch[4]+(e.clientY-touch[2])*.004,-1.16,1.22)
   dirty=true
  }
 }
 surface.onlostpointercapture=()=>touch=null
 function key(e){
  if(!active||document.querySelector('dialog[open]')||e.target===map||e.metaKey||e.ctrlKey||e.altKey)return
  if(e.code==='Escape'){exit();return}
  if(!['KeyW','KeyS','KeyA','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))return
  e.preventDefault();keys.add(e.code);dest=null
 }
 function release(e){keys.delete(e.code)}
 function tick(ms){
  if(!active)return
  raf=requestAnimationFrame(tick)
  if(document.hidden||document.querySelector('dialog[open]')){reset();return}
  if(ms-last<30)return
  let dt=Math.min(.075,(ms-last)/1000);last=ms
  let dx=stick[0]+keys.has('KeyD')-keys.has('KeyA')
  let dz=stick[1]+keys.has('KeyS')-keys.has('KeyW')+keys.has('ArrowDown')-keys.has('ArrowUp')
  let turn=keys.has('ArrowLeft')-keys.has('ArrowRight')
  if(dest){
   let t=T.MathUtils.clamp((ms-dest.start)/1120,0,1);t=t*t*(3-2*t)
   pose=dest.a.map((n,i)=>n+(dest.b[i]-n)*t)
   confine()
   if(t===1)dest=null
   dirty=true
  }else if(dx||dz||turn){
   pose[3]+=turn*dt*1.84
   const c=Math.cos(pose[3]),s=Math.sin(pose[3]),k=dt*2.15/Math.max(1,Math.hypot(dx,dz))
   pose[0]+=k*(dx*c+dz*s);pose[2]+=k*(dz*c-dx*s);confine();dirty=true
  }
  if(!dirty&&motion.matches)return
  cam.position.set(...pose.slice(0,3));cam.rotation.set(pose[4],pose[3],0,'YXZ')
  cam.updateMatrixWorld()
  let nearest=-1,score=Infinity
  for(let i=0;i<points.length;i++){
   let p=points[i],m=markers[i]
   v.set(p[5],p[6],p[7]);let dist=v.distanceTo(cam.position);v.project(cam)
   m.hidden=v.z>1||v.z<0||Math.abs(v.x)>.76||Math.abs(v.y)>.68||dist>6.6
   if(!m.hidden){
    const rank=Math.hypot(v.x,v.y)+dist*.026
    if(rank<score){nearest=i;score=rank}
    let u=T.MathUtils.clamp((1+v.x)*root.clientWidth*.5,80,root.clientWidth-80)
    let y=T.MathUtils.clamp((1-v.y)*root.clientHeight*.5+Math.min(134,root.clientHeight*.17),78,root.clientHeight-128)
    m.style.left=u+'px';m.style.top=y+'px'
   }
  }
  if(!dest&&nearest>=0&&nearest!==focus){focus=nearest;map.value=focus}
  let sec=motion.matches?0:ms*.001
  view.update(sec)
  view.siraj.rotation.y=.2*Math.sin(sec*.63)
  gl.render(view.world,cam)
  if(first){first=false;root.classList.add('open')}
  dirty=false
 }
 q('leave').onclick=exit
 q('previousPlace').onclick=()=>fly((focus+4)%5)
 q('nextPlace').onclick=()=>fly((focus+1)%5)
 map.onchange=()=>{fly(Number(map.value));globe.focus({preventScroll:true})}
 q('choose').onclick=()=>open(focus)
 q('resetView').onclick=()=>fly(0)
 return {
  start(useEnglish){
   if(active)return
   points.forEach((p,i)=>{markers[i].textContent=map.options[i].textContent=p[useEnglish?9:8]})
   dirty=true
   active=true;first=true;reset();globe.tabIndex=-1
   surface.replaceChildren(globe)
   gl.shadowMap.enabled=true;gl.shadowMap.type=T.PCFShadowMap
   gl.toneMappingExposure=1.13
   window.addEventListener('keydown',key);window.addEventListener('keyup',release);window.addEventListener('blur',reset)
   window.addEventListener('resize',size)
   size();last=-100;tick(performance.now());globe.focus({preventScroll:true})
  },
  stop(){
   active=false;cancelAnimationFrame(raf);reset()
   window.removeEventListener('keydown',key);window.removeEventListener('keyup',release);window.removeEventListener('blur',reset)
   window.removeEventListener('resize',size)
   gl.shadowMap.enabled=false;gl.toneMappingExposure=1.17
   root.classList.remove('open')
  },
  resize:size, refresh(){dirty=true}
 }
}

// Draw only on interaction or resize. All timber, screens and trim share one box geometry.
import * as T from 'https://cdn.jsdelivr.net/npm/three@0.186.0/build/three.module.js'
export function mount(host,state){
 const canvas=document.createElement('canvas')
 const context=canvas.getContext('webgl2',{alpha:true,antialias:true})
 const renderer=context ? new T.WebGLRenderer({canvas,context,alpha:true,antialias:true}) : null
 if(renderer){
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.6))
 renderer.shadowMap.enabled=true
 renderer.shadowMap.type=T.PCFShadowMap
 renderer.toneMapping=T.ACESFilmicToneMapping
 }
 const scene=new T.Scene(), cam=new T.OrthographicCamera(), windowBay=new T.Group()
 scene.add(windowBay)
 cam.position.set(0,-1.7,11)
 cam.lookAt(0,0,0)
 const key=new T.DirectionalLight(0xffe1b2,4), fill=new T.HemisphereLight(0xffeedb,0xe9b797,1.5)
 key.position.set(4,6,5)
 key.castShadow=true
 key.shadow.mapSize.set(768,768)
 Object.assign(key.shadow.camera,{left:-4,right:4,top:4,bottom:-4,near:.1,far:20})
 key.shadow.normalBias=.009
 scene.add(key,fill)
 const cube=new T.BoxGeometry(), blocks=[], obj=new T.Object3D()
 const wood=new T.MeshStandardMaterial({roughness:.65})
 const brass=new T.MeshStandardMaterial({roughness:.33,metalness:.55})
 const glass=new T.MeshStandardMaterial({emissive:0xffa444})
 function box(x,y,z,w,h,d,color,material=wood,rotation=0){
    obj.position.set(x,y,z);obj.scale.set(w,h,d);obj.rotation.z=rotation;obj.updateMatrix()
    blocks.push({matrix:obj.matrix.clone(),color:new T.Color(color),material})
 }
 const dark=0x492213,oak=0x85502c,walnut=0x64351e,light=0xae7042,gold=0xfed892
 box(0,0,-.33,3.74,3.8,.82,dark)
 for(let i=-1;i<=1;i++){
   let x=i*1.18
   box(x,.3,.12,1.08,2.63,.12,0xdea766,glass)
   for(let k=0;k<13;k++)box(x,-.66+k*.101,.24,1.08,.053,.13,k%3?oak:walnut)
   for(let k=0;k<6;k++)box(x-.45+k*.18,-.05,.31,.026,1.35,.04,dark)
   for(let j=-2;j<=2;j++)for(let k=0;k<4;k++)for(let r of [-1,1])
     box(x+j*.21,.79+k*.213,.26,.303,.036,.065,walnut,wood,r*Math.PI/4)
   for(let [width,height,depth,c] of [[1.08,.77,.22,oak],[.95,.64,.24,dark],[.87,.57,.28,light],[.78,.5,.30,walnut]])
     box(x,-1.21,.15,width,height,depth,c)
   for(let s of [.31,.235,.17])box(x,-1.21,.32,s,s,.035+s*.04,s===.235?dark:gold,brass,Math.PI/4)
   for(let n of [-1,1])box(x+n*.38,-1.21,.36,.045,.54,.08,light)
 }
 for(let i of [-1.5,-.5,.5,1.5]){
   const x=i*1.18
   box(x,0,.3,.146,3.59,.3,walnut)
   box(x,0,.465,.058,3.59,.054,light)
   for(let y of [-1.64,-.79,.62,1.61])box(x,y,.42,.22,.135,.24,oak)
   box(x,-1.97,-.12,.17,.58,.48,walnut)
   box(x,-2.22,-.16,.2,.08,.46,light)
 }
 for(let y of [-1.8,-.78,.635,1.66]){
   box(0,y,.3,3.82,.114,.27,oak)
   box(0,y+.048,.45,3.84,.024,.04,gold,brass)
 }
 for(let side of [-1,1]){
   for(let y=-1.58;y<1.65;y+=.115)box(side*1.88,y,-.22,.062,.072,.95,oak)
   for(let z of [-.74,.27])box(side*1.9,0,z,.11,3.7,.13,walnut)
 }
 for(let i=-10;i<=10;i++)box(.18*i,1.84,.28,.106,.2,.38,light)
 for(let [y,w,d,c] of [[1.97,4.1,1.65,oak],[2.06,4.25,1.76,walnut],[2.13,4.38,1.86,light],[-1.88,4,1.5,dark],[-1.96,4.13,1.6,oak]])
   box(0,y,-.08,w,.09,d,c)
 if(!renderer)return drawTimber(host,state,blocks,glass)
 for(const material of [wood,brass,glass]){
   const list=blocks.filter(b=>b.material===material)
   const mesh=new T.InstancedMesh(cube,material,list.length)
   list.forEach((b,i)=>{mesh.setMatrixAt(i,b.matrix);mesh.setColorAt(i,b.color)})
   mesh.castShadow=mesh.receiveShadow=true
   windowBay.add(mesh)
 }
 function render(){
   const [angle,night]=state()
   windowBay.rotation.y=T.MathUtils.degToRad(angle)
   glass.emissiveIntensity=night?3:.45
   key.intensity=night?1.55:4.5
   fill.intensity=night ? .84 : 1.8
   key.position.x=night?-4:4
   renderer.render(scene,cam)
 }
 function resize(){
   const w=host.clientWidth,h=host.clientHeight
   if(!w||!h)return
   const s=Math.max(3.09,3.0*h/w)
   Object.assign(cam,{top:s,bottom:-s,left:-s*w/h,right:s*w/h,near:.1,far:40})
   cam.updateProjectionMatrix();renderer.setSize(w,h,false);render()
 }
 resize()
 host.append(renderer.domElement)
 const fallback=host.querySelector('svg')
 fallback.style.visibility='hidden'
 renderer.domElement.addEventListener('webglcontextlost',()=>{fallback.style.visibility='visible';renderer.domElement.hidden=true})
 renderer.domElement.addEventListener('webglcontextrestored',()=>{fallback.style.visibility='hidden';renderer.domElement.hidden=false;render()})
 new ResizeObserver(resize).observe(host)
 return render
}

// Software projection for browsers without WebGL. Reuse the same timber transforms.
function drawTimber(host,state,blocks,glass){
 const canvas=document.createElement('canvas')
 const pen=canvas.getContext('2d')
 if(!pen)throw new Error('No canvas support')
 const parts=blocks.map(({matrix,color,material})=>{
   const corners=Array.from({length:8},(_,i)=>new T.Vector3(
     (i&1)-.5,((i>>1)&1)-.5,((i>>2)&1)-.5
   ).applyMatrix4(matrix))
   return {corners,color,lit:material===glass}
 })
 const surfaces=[[4,5,7,6],[0,2,3,1],[1,3,7,5],[0,4,6,2],[2,6,7,3],[0,1,5,4]]
 function render(){
   const [angle,night]=state(),w=canvas.width,h=canvas.height
   const rotation=new T.Matrix4().makeRotationFromEuler(new T.Euler(-.15,angle*Math.PI/180,0))
   const sun=new T.Vector3(night?-4:4,6,5).normalize(),faces=[]
   for(const {corners,color,lit} of parts){
     const vs=corners.map(v=>v.clone().applyMatrix4(rotation))
     for(const indices of surfaces){
       const [a,b,c,d]=indices.map(i=>vs[i])
       const n=new T.Vector3().subVectors(b,a).cross(new T.Vector3().subVectors(c,a)).normalize()
       if(n.z<=0)continue
       const light=Math.max(0,n.dot(sun)),factor=night ? .29+light*.8 : .66+light*1.42
       const fill=lit?(night?'#ffe7a6':'#ffc171'):color.clone().multiplyScalar(factor).getStyle()
       // Use the construction plane for coplanar layers so the wide backing cannot cover a narrow screen.
       const [u,,v]=indices.map(i=>corners[i])
       let depth=(u.z+v.z)/2
       if(Math.abs((u.x+v.x)/2)>1.84 && Math.abs((u.y+v.y)/2)<1.78)
         depth+=Math.sign((u.x+v.x)*-angle)*.72
       faces.push({points:[a,b,c,d],depth,fill})
     }
   }
   pen.clearRect(0,0,w,h)
   pen.save();pen.translate(w/2,h/2);const k=Math.min(h/6.18,w/6)
   pen.scale(k,-k)
   for(const face of faces.sort((a,b)=>a.depth-b.depth)){
     pen.fillStyle=face.fill;pen.beginPath()
     for(const v of face.points)pen.lineTo(v.x,v.y)
     pen.closePath();pen.fill()
   }
   pen.restore()
 }
 function resize(){
   const scale=Math.min(devicePixelRatio,1.6)
   canvas.width=host.clientWidth*scale;canvas.height=host.clientHeight*scale;render()
 }
 resize();host.append(canvas);host.querySelector('svg').style.visibility='hidden'
 new ResizeObserver(resize).observe(host)
 return render
}

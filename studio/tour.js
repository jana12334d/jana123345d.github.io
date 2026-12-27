const $=id=>document.getElementById(id)
const deck=$('deck'),panel=$('panel'),model=$('model'),motion=matchMedia('(prefers-reduced-motion:reduce)')
const github='https://github.com/jana12334d/',li='https://www.linkedin.com/in/jana-mufti-80632827a/'
const scenes=[
 ['home','JEDDAH   /   21°32′ N','رَوشَن','Roshan','أنا جنى مفتي. أبرمج ألعابًا عربية وأدوات للبيانات. وسِراج، غوّاص الورشة، يعرف الطريق لكل مشروع.','I’m Jana Mufti. I build Arabic games and data tools in Jeddah. Siraj, my little brass diver, keeps the workshop keys.','ادخل الورشة','Walk inside','عنّي','About me'],
 ['dive','01   /   THREE.JS + WEBGL','مَن يتنفّس؟','Who Is Breathing?','على عمق ١٨٣ مترًا، تلقى ليان خوذة أختها المفقودة. نبضة السونار تكشف لها الطريق، وتكشف للمخلوق مكانها.','At 183 metres, Layan finds her sister’s missing helmet. One sonar pulse reveals the way forward and gives away her position.','شاهد اللعبة','Watch preview','آلية السونار','Sonar design'],
 ['hotel','02   /   GODOT + GDSCRIPT','قبل الرنّة الثالثة','Before the Third Bell','جدّة، ١٩٩٨. تقفل ريم الباب وتنجو. في الفصل التالي، تلعب بأختها اللي تركتها خلف الباب.','Jeddah, 1998. Reem locks the door to escape. In the next chapter, you play as the sister she left behind.','ادخل الفندق','Visit the hotel','مسارات اللعبة','Game systems'],
 ['pantry','03   /   THE LIVING PANTRY','مخزن البيت','The Living Pantry','وصفة تحتاج ست بيضات. لو عندك أربع، إيش ينضاف لقائمة التسوّق؟ جرّب الفكرة من مشروع تخرّجنا في جامعة عفّت.','A recipe needs six eggs. You have four. Try the shopping logic from our team’s senior project at Effat University.','جرّب المخزن','Try the pantry','عن المشروع','Project notes'],
 ['work','04   /   PYTHON + DATA','ورشة البيانات','Data workshop','٩٬٨٠٠ سطر في سجل المبيعات، لكن عدد الطلبات ٤٬٩٢٢ فقط. افتح الكود وشوف كيف يغيّر تعريف الطلب النتيجة.','9,800 rows in a sales export. Just 4,922 orders. See how grouping by order ID changes the answer.','استكشف الكود','Browse code','مؤشر الأداء','SLA demo']
]
const backgrounds=['hall.webp','../projects/who-is-breathing/media/pursuit.jpg','../projects/before-the-third-bell/media/reception.jpg','pantry.webp']
let walking=false,attempt=0
let en=new URLSearchParams(location.search).get('lang')==='en',idx=0,light=!!navigator.connection?.saveData,angle=-.42,driver,loading=false,gesture,oldFocus
const t=(a,b)=>en?b:a
const route=()=>location.hash==='#performance'?4:Math.max(0,scenes.findIndex(s=>'#'+s[0]===location.hash))
const rooms=[...document.querySelectorAll('.room')]
function go(i){panel.close();i=(i+scenes.length)%scenes.length;if(i===idx)return;location.hash=scenes[i][0]}
function setModel(){
 if(walking&&driver)return
 const on=idx===0||idx===4
 $('figure').inert=!on
 if(!on||light||panel.open)model.dataset.paused='1';else delete model.dataset.paused
 if(!light&&on&&!driver&&!loading){
  loading=true
  import('./bell.js').then(m=>{
    if(!light){driver=m.openBell(model,motion);driver(angle,idx,false);if(walking)launch()}
  }).catch(err=>{console.error(err);if(walking)failed();light=true;if(idx===0){$('action').textContent=t('جولة خفيفة','Light tour');$('action').href='#dive'}model.classList.add('still');$('quality').textContent=t('إعادة المحاولة','Retry 3D');$('quality').setAttribute('aria-pressed','true');document.querySelector('.hint').textContent=t('اضغط لفتح الفهرس','Tap for index')}).finally(()=>loading=false)
 }
 model.classList.toggle('still',light)
 if(idx===0&&light){$('action').textContent=t('جولة خفيفة','Light tour');$('action').href='#dive'}
 if(on&&!light&&!panel.open)driver?.(angle,idx,false)
}
function update(){
 idx=route()
 deck.dataset.scene=idx
 $("play").hidden=idx!==1&&idx!==2; $("play").lastElementChild.textContent=idx===1?'00:23':'00:06'; $("play").setAttribute('aria-label',t('تشغيل المقطع','Play preview'))
 document.documentElement.lang=t('ar','en')
 document.documentElement.dir=t('rtl','ltr')
 $('lang').textContent=t('EN','عربي')
 $('catalog').firstElementChild.textContent=t('الفهرس','Index')
 $('quality').textContent=light?t('عرض مجسّم','Enable 3D'):t('وضع خفيف','Light mode')
 $('quality').setAttribute('aria-pressed',light)
 for(const [k,a,b] of [['prev','السابق','Previous'],['next','التالي','Next'],['close','إغلاق','Close'],['model','تدوير سِراج أو فتح الفهرس','Rotate Siraj or open the index']])$(k).setAttribute('aria-label',t(a,b))
 document.querySelector('.hint').textContent=light?t('اضغط لفتح الفهرس','Tap for index'):t('↔  اسحب لتدوير سِراج','↔  Drag to turn Siraj')
 const s=scenes[idx]
 $('num').textContent='0'+(idx+1)
 $('kicker').textContent=s[1]
 $('title').textContent=t(s[2],s[3])
 $('copy').textContent=t(s[4],s[5])
 $('action').textContent=t(s[6],s[7])
 $('more').textContent=t(s[8],s[9])
 $('action').href=['#room','../projects/who-is-breathing/?lang='+t('ar','en'),'../projects/before-the-third-bell/?lang='+t('ar','en'),'#pantry','#work'][idx]
 for(let [n,btn] of [...$('steps').children].entries()){
  btn.setAttribute('aria-current',n===idx)
  btn.setAttribute('aria-label',t(scenes[n][2],scenes[n][3]))
 }
 rooms.forEach((r,n)=>{
  const show=n===(idx===4?0:idx)
  if(show)r.style.backgroundImage='url("'+backgrounds[n]+'")'
  r.classList.toggle('visible',show)
 })
 if(!motion.matches)$('story').animate([{opacity:0,translate:'0 16px'},{opacity:1,translate:'0 0'}],{duration:490,easing:'ease-out'})
 angle=idx===4?.32:-.42;setModel()
}
function show(title,copy='',rows=[]){
 oldFocus=document.activeElement
 $('paneltitle').textContent=title
 const inside=$('inside');inside.replaceChildren()
 if(copy){const p=document.createElement('p');p.textContent=copy;inside.append(p)}
 rows.forEach(([label,target],n)=>{
  const link=document.createElement(typeof target==='function'?'button':'a')
  const mark=document.createElement('span');mark.textContent=String(n+1).padStart(2,'0')
  link.append(mark,label)
  if(typeof target==='function')link.onclick=target;else link.href=target
  inside.append(link)
 })
 if(!panel.open)panel.showModal()
 inside.scrollTop=0;panel.scrollTop=0;setModel()
}
function catalog(){show(t('فهرس الورشة','Workshop index'),'',[
 [t("المشي في الورشة","Walk inside"),()=>{panel.close();location.hash="room"}],
 ...scenes.map((s,n)=>[t(s[2],s[3]),()=>go(n)]),
 [t('الأداء التقني','IT performance'),()=>calc(true)],
 [t('عن جنى والتواصل','About & contact'),about],[t('تجربة النافذة الخشبية','Original wooden window'),'./window.html'],[t('المتاهة الأصلية','Original maze'),'../']])}
function about(){show(t('جنى مفتي','Jana Mufti'),t('مطوّرة برمجيات من جدّة. درست علوم الحاسب في جامعة عفّت وتدرّبت في إدارة أداء تقنية المعلومات بالخطوط السعودية. هنا أجمع تجاربي في البيانات والألعاب العربية.','Software developer in Jeddah. I studied computer science at Effat University and worked in IT Performance Management during my SAUDIA co-op.'),[['GitHub ↗',github],['LinkedIn ↗',li],[t('كود رَوشَن','Roshan source'),github+'jana123345d.github.io/tree/main/studio']])}
function code(){show(t('من الكود','Read the code'),'',[
 [t('تجميع طلبات المتجر','Retail order aggregation'),github+'labs-Big-Data/blob/main/analyze.py'],
 [t('فحص البيانات قبل التدريب','Pre-training audit'),github+'heart-pipeline/blob/main/audit.py'],
 [t('تجربة تحليل المشاعر','Sentiment comparison'),github+'Machine--Learning--labs/blob/main/compare.py'],
 ['JanaOS · JavaScript',github+'JanaOS'],[t('تجربة مؤشر الأداء','Try the SLA demo'),()=>calc(true)]])}
function calc(sla){
 show(sla?t('الأداء التقني','IT performance'):t('قائمة التسوّق','Shopping list'),sla?t('من كل ١٠٠ طلب، كم طلب اكتمل في وقته؟ الهدف الافتراضي ٩٥٪. الأرقام تعليمية ولا تتضمن بيانات الشركة.','How many of 100 requests finished on time? Fictional 95% target, no company data.'):t('الوصفة تحتاج ست بيضات. غيّر الكمية الموجودة في المطبخ.','This recipe needs six eggs. Adjust your stock.'))
 const label=document.createElement('label'),input=document.createElement('input'),out=document.createElement('output')
 label.textContent=sla?t('الطلبات في وقتها','On time'):t('البيض المتبقّي','Eggs on hand')
 input.type='range';input.dir='ltr';input.min=0;input.max=sla?100:12;input.value=sla?92:4;input.id=sla?'done':'stock'
 out.htmlFor.add(input.id)
 input.oninput=()=>{let n=+input.value,buy=Math.max(0,6-n)
 out.textContent=sla?n+'% · '+(n>=95?t('تحقّق الهدف','Target reached'):t('باقي '+(95-n)+' للوصول للهدف',(95-n)+' short of target')):t('المتوفر '+n+' · المطلوب شراؤه '+buy,n+' on hand · Buy '+buy)}
 label.append(input);$('inside').append(label,out);input.oninput()
}
function toggle(){light=!light;update()}
$('quality').onclick=toggle
$('catalog').onclick=catalog
$('lang').onclick=()=>{en=!en;let url=new URL(location.href);url.searchParams.set('lang',t('ar','en'));history.replaceState(null,'',url);update()}
$('close').onclick=()=>panel.close()
panel.onclick=e=>{if(e.target===panel){const b=panel.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)panel.close()}}
panel.onclose=()=>{if(walking)driver?.refresh();setModel();if(oldFocus?.isConnected)oldFocus.focus({preventScroll:true})}
$('action').onclick=e=>{if(idx>=3){e.preventDefault();idx===3?calc(false):code()}}
$('more').onclick=()=>[about,()=>location.assign(github+'who-is-breathing-showcase'),()=>location.assign(github+'before-the-third-bell-showcase'),()=>show('The Living Pantry',t('صمّم فريقنا تطبيقًا لمشاركة مخزون البيت ومتابعة الصلاحية واقتراح وصفات من المكونات المتوفرة. التجربة هنا تحاكي حساب النقص فقط، وما ترتبط بأي حساب منزلي.','Our team built shared inventory, expiry reminders and recipe ideas. This sample demonstrates just the shortfall calculation, with no household connection.'),[[t('جرّب المخزن','Try demo'),()=>calc(false)]]),()=>calc(true)][idx]()
$('next').onclick=()=>go(idx+1);$('prev').onclick=()=>go(idx-1)
scenes.forEach((_,i)=>{let b=document.createElement('button');b.onclick=()=>go(i);$('steps').append(b)})
model.onpointerdown=e=>{if(!e.isPrimary)return;gesture=[e.clientX,angle,e.clientY];model.setPointerCapture(e.pointerId)}
model.onpointermove=e=>{if(light||!gesture||!model.hasPointerCapture(e.pointerId))return;angle=Math.max(-1.55,Math.min(1.55,gesture[1]+(e.clientX-gesture[0])*.009));driver?.(angle,idx,false)}
model.onpointerup=e=>{if(gesture&&Math.hypot(e.clientX-gesture[0],e.clientY-gesture[2])<8)catalog();gesture=null}
model.onpointercancel=()=>gesture=null
model.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();catalog()}}
let last=0,swipe
deck.addEventListener('wheel',e=>{
 if(panel.open||e.ctrlKey||innerHeight<deck.scrollHeight||Math.abs(e.deltaY)<9)return
 let now=performance.now();if(now-last>840){go(idx+Math.sign(e.deltaY));last=now}
},{passive:true})
deck.addEventListener('touchstart',e=>{let a=e.touches[0];swipe=[a.clientX,a.clientY,model.contains(e.target)]},{passive:true})
deck.addEventListener('touchend',e=>{
 if(!swipe||panel.open||e.touches.length)return
 let dx=e.changedTouches[0].clientX-swipe[0],dy=e.changedTouches[0].clientY-swipe[1]
 if(Math.abs(dy)>60&&Math.abs(dy)>Math.abs(dx)&&innerHeight>=deck.scrollHeight)go(idx-Math.sign(dy))
 else if(!swipe[2]&&Math.abs(dx)>60&&Math.abs(dx)>Math.abs(dy))go(idx-Math.sign(dx))
 swipe=null
},{passive:true})
window.addEventListener('keydown',e=>{if(walking||panel.open||e.altKey||e.metaKey||e.ctrlKey)return
 if(['ArrowRight','ArrowDown','ArrowLeft','ArrowUp'].includes(e.key)){e.preventDefault();go(idx+(['ArrowRight','ArrowDown'].includes(e.key)?1:-1))}})

function leave(){location.hash='home'}
function failed(){
 $('loading').textContent=t('العرض ثلاثي الأبعاد غير متاح هنا. ارجع للمشاريع لفتح النسخة الخفيفة.','3D is unavailable here. Return to the light tour to see the projects.')
 $('leave').textContent=t('العودة للمشاريع','Return to projects')
 $('walk').classList.remove('open')
}
function launch(){
 if(!walking||!driver)return
 try{driver.enter({root:$('walk'),exit:leave,open:openPlace,english:en})}
 catch(err){console.error(err);driver.leave();failed()}
}
function openPlace(i){
 if(i===0){about();return}
 if(i===1||i===2){filmFor(i);return}
 if(i===3){calc(false);return}
 code()
}
function enter(){
 if(panel.open)panel.close()
 ++attempt
 if(location.hash==='#room'){
  light=false;walking=true
  document.documentElement.lang=t("ar","en");document.documentElement.dir=t("rtl","ltr")
  $('walk').hidden=false;deck.inert=true;deck.style.visibility='hidden'
  $('walk').setAttribute('aria-label',t('ورشة سراج','Siraj’s workshop'))
  $('loading').textContent=t('نفتح شبابيك الورشة…','Opening the shutters…')
  $('leave').textContent=t('×  خروج','×  Exit')
  $('resetView').textContent=t('العودة للمكتب','Desk view')
  $('places').setAttribute('aria-label',t('اختر المحطة','Choose a stop'))
  $('previousPlace').setAttribute('aria-label',t('السابق','Previous'))
  $('nextPlace').setAttribute('aria-label',t('التالي','Next'))
  $('choose').textContent=t('افتح المحطة','Open stop')
  $('how').textContent=matchMedia('(pointer:coarse)').matches?t('حرّك الدائرة للمشي واسحب للنظر','Move with the pad · Drag to look'):t('امشِ بمفاتيح WASD واسحب للنظر','WASD to walk · Drag to look')
  if(driver)launch()
  else{idx=0;setModel()}
  const ticket=attempt
  setTimeout(()=>{if(walking&&attempt===ticket&&!driver)failed()},30000)
  return
 }
 if(walking){
  walking=false;deck.inert=false;deck.style.visibility='';driver?.leave();$('walk').hidden=true
 }
 update()
 if(location.hash==='#performance')calc(true)
}
$('leave').onclick=leave

window.addEventListener('hashchange',enter)
enter()
$('play').onclick=()=>filmFor(idx)
function filmFor(idx){
 if(idx!==1&&idx!==2)return
 const file=idx===1?'who-is-breathing':'before-the-third-bell'
 show(scenes[idx][en?3:2],t('لقطات من داخل اللعبة. انتبه لتغيّر الإضاءة والأصوات المفاجئة.','In-engine preview with changing light and sudden sounds.'))
 panel.classList.add('film')
 const film=document.createElement('video')
 film.controls=film.playsInline=true;film.muted=true
 film.poster=backgrounds[idx]
 film.src='../projects/'+file+'/media/preview.mp4'
 $('inside').prepend(film)
 film.play().catch(()=>{})
}
panel.addEventListener('close',()=>{
 const clip=panel.querySelector('video')
 if(clip){clip.pause();clip.remove();panel.classList.remove('film')}
})

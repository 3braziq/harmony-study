{
const $=s=>document.querySelector(s),main=$('#main');
const f=s=>String(s).replace(/\{(.+?)\}/g,'<bdi dir="ltr">$1</bdi>');
const opt=s=>/[\u0600-\u06ff]/.test(s)?s:`<bdi dir="ltr">${s}</bdi>`;
const src=p=>`p/s${Math.floor((p-39)/5)}.webp`;
const KEY='harmony-week1';
const blank=()=>({v:1,t:0,start:'',done:{},read:{},best:{},miss:{},notes:{},page:39});
const iso=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
let S=blank();try{S={...S,...JSON.parse(localStorage.getItem(KEY)||'{}')}}catch(e){}
let U={day:1,run:null,zoom:false},ref=null,synced=false,tm,where='local';
const QB={},LK='harmony-lang',buildQ=()=>DAYS.forEach(d=>d.qs.forEach((q,i)=>QB[`d${d.n}q${i}`]={id:`d${d.n}q${i}`,t:q[0],o:q[1],a:q[2],why:q[3],pg:q[4]}));
let lang;try{lang=localStorage.getItem(LK)}catch(e){}
function useLang(l){setLang(l);buildQ();document.documentElement.lang=l;document.documentElement.dir=l==='ar'?'rtl':'ltr';document.title=T('مذاكرة الهارموني','Harmony Study');$('#nav').ariaLabel=T('الأقسام','Sections')}
useLang(lang==='en'||lang==='ar'?lang:location.protocol==='file:'&&!/^ar/i.test(navigator.language)?'en':'ar');

function save(){S.t=Date.now();try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}push()}
function push(){if(!ref||!synced)return;clearTimeout(tm);tm=setTimeout(()=>ref.set(JSON.parse(JSON.stringify(S))).then(()=>setWhere('cloud'),()=>setWhere('fail')),700)}
function setWhere(w){where=w;const e=$('#where');if(e)e.textContent=whereText()}
const whereText=()=>({local:T('تقدمك محفوظ على الجهاز ده بس.','Your progress is saved on this device only.'),cloud:T('تقدمك محفوظ على حسابك، وهتلاقيه على أي جهاز.','Your progress is saved to your account, on any device.'),fail:T('آخر حفظ على الحساب مانجحش. التقدم محفوظ على الجهاز ده.','The last save to your account failed. Your progress is saved on this device.')})[where];
function merge(a,b){const n=a.t>b.t?a:b,o=n===a?b:a,best={...o.best};for(const k in n.best)best[k]=Math.max(best[k]||0,n.best[k]);const notes={...o.notes};for(const k in n.notes)if(n.notes[k])notes[k]=n.notes[k];
 return{...blank(),...n,start:n.start||o.start||'',done:{...o.done,...n.done},read:{...o.read,...n.read},best,notes,miss:n.t?n.miss:o.miss}}
async function connect(){try{const [db,user]=await Promise.all([window.claude?.use?.('db'),window.claude?.use?.('user')]);const id=db&&user&&await user.id();if(!id)return;const r=db.doc(`data/users/${id}/week1`);
  r.onSnapshot(s=>{if(s.metadata?.fromCache)return;const d=s.exists?JSON.parse(JSON.stringify(s.data())):null;
   if(!synced){ref=r;synced=true;if(d)S={...blank(),...merge(S,d)};if(S.t)push();U.day=today();setWhere('cloud');soft()}
   else if(d&&d.t>S.t){S={...blank(),...d};soft()}
   try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}},()=>setWhere('fail'))}catch(e){}}
const soft=()=>{if(!U.run&&document.activeElement?.tagName!=='TEXTAREA')render()};

const dateOf=n=>{if(!S.start)return null;const [y,m,d]=S.start.split('-').map(Number);return new Date(y,m-1,d+n-1)};
const dstr=n=>{const d=dateOf(n);return d?d.toLocaleDateString(T('ar-EG-u-nu-latn','en-GB'),{weekday:'long',day:'numeric',month:'long'}):''};
function today(){if(!S.start)return 1;const [y,m,d]=S.start.split('-').map(Number),now=new Date();return Math.max(1,Math.min(7,Math.round((new Date(now.getFullYear(),now.getMonth(),now.getDate())-new Date(y,m-1,d))/864e5)+1))}
function tasks(d){const a=[];if(d.ear)a.push(['ear',DRILLS[d.ear][0],T('10 أسئلة، والهدف 8. حوالي 15 دقيقة.','10 questions, aim for 8. About 15 minutes.'),'drill:'+d.ear,T('ابدأ','Start')]);
 if(d.a)a.push(['read',null,'','read',T('افتح الكتاب','Open the book')]);
 if(d.qs.length)a.push(['qs',T('أسئلة الدرس','Lesson questions'),T(`${d.qs.length} أسئلة على قراءة النهارده.`,`${d.qs.length} questions on today’s reading.`),'day:'+d.n,T('جاوب','Answer')]);
 if(d.drill==='miss')a.push(['drill',T('أخطائي','My mistakes'),missText(),'miss',T('راجع','Review')]);
 else if(d.drill==='exam')a.push(['drill',T('امتحان الأسبوع','Weekly exam'),T('20 سؤال من كل اللي فات، والنجاح من 16.','20 questions on the whole week. 16 to pass.'),'exam',T('ابدأ الامتحان','Start the exam')]);
 else a.push(['drill',T('التحدي: ','Challenge: ')+DRILLS[d.drill][0],DRILLS[d.drill][1]+T('. الهدف 8 من 10.','. Aim for 8 out of 10.'),'drill:'+d.drill,T('ابدأ','Start')]);
 if(d.work)a.push(['work',d.work[0],d.work[1]+T(' حوالي 50 دقيقة.',' About 50 minutes.'),null]);return a}
const missText=()=>{const n=Object.keys(S.miss).length;return n?T(`${n} سؤال محتاج مراجعة.`,`${n} question${n>1?'s':''} to review.`):T('مفيش أخطاء متسجلة لحد دلوقتي.','No mistakes recorded so far.')};
const isDone=d=>tasks(d).every(t=>S.done[d.n+t[0]]);
const readCount=d=>{let c=0;for(let p=d.a;p<=d.b;p++)if(S.read[p])c++;return c};
const kb=(lo,hi,cls)=>{const bl=[1,3,6,8,10],ws=[];for(let m=lo;m<=hi;m++)if(!bl.includes(m%12))ws.push(m);const w=100/ws.length;let h='';ws.forEach((m,i)=>{h+=`<button class="w" data-m="${m}" aria-label="${note(m)}"></button>`;if(bl.includes((m+1)%12)&&m+1<hi)h+=`<button class="b" data-m="${m+1}" aria-label="${note(m+1)}" style="left:${(i+1)*w-w*.3}%;width:${w*.6}%"></button>`});return`<div class="kb ${cls}">${h}</div>`};
const note=m=>['C','C♯','D','E♭','E','F','F♯','G','A♭','A','B♭','B'][m%12]+(Math.floor(m/12)-1);
const pgBtn=p=>p?`<button class="pg" data-a="page:${p+OFF}">${T(`ص ${p} في الكتاب`,`Page ${p} in the book`)}</button>`:'';

const V={
today(){const d=DAYS[U.day-1],n=d.a?d.b-d.a+1:0,c=d.a?readCount(d):0;
 return`<section class="band hero"><div class="days" role="group" aria-label="${T('أيام الأسبوع','Days of the week')}">${DAYS.map(x=>`<button data-a="go:${x.n}" aria-pressed="${x.n===U.day}" class="${isDone(x)?'full':''}" aria-label="${T('اليوم','Day')} ${x.n}${isDone(x)?T('، خلص',', done'):''}">${x.n}</button>`).join('')}</div>
 <h1>${T('اليوم','Day')} ${d.n}: ${d.t}</h1><p>${dstr(d.n)?dstr(d.n)+'. ':''}${T('محتاج: ','You need ')}${d.need}.</p>
 ${kb(48,76,'show')}<div class="row"><button class="go" data-a="prog">${T('شغّل المثال','Play the example')}</button><div class="chips">${d.prog.map((p,i)=>`<button data-a="ch:${i}">${p}</button>`).join('')}</div></div></section>
 <section class="band"><h2>${T('خطة اليوم','Plan for the day')}</h2>${S.start?'':`<p class="row"><button class="go" data-a="start">${T('ابدأ الأسبوع النهارده','Start the week today')}</button><span>${T('أو اختار تاريخ من «الأسبوع».','Or pick a date under “Week”.')}</span></p>`}
 ${tasks(d).map(([k,t,p,a,l])=>{const id=d.n+k;if(k==='read'){t=T(`اقرا من صفحة ${d.a} لحد صفحة ${d.b}`,`Read from page ${d.a} to page ${d.b}`);p=T(`خلصت ${c} من ${n} صفحة. حوالي 40 دقيقة.`,`${c} of ${n} pages done. About 40 minutes.`)}
  return`<div class="task"><input type="checkbox" id="c${id}" data-c="${id}" ${S.done[id]?'checked':''}><div><h3><label for="c${id}" class="${k==='read'?'big':''}">${t}</label></h3><p>${p}</p>${k==='read'?`<div class="bar"><i style="width:${c/n*100}%"></i></div>`:''}</div>${a?`<button class="${k==='read'?'go':''}" data-a="${a}">${l}</button>`:''}</div>`}).join('')}</section>
 <section class="band soft"><h2>${T('الدرس باختصار','The lesson in short')}</h2><div class="two">${d.les.map(([h,b,p])=>`<article><h3>${h}</h3><p>${f(b)}</p>${pgBtn(p)}</article>`).join('')}</div></section>
 <section class="band"><h2><label for="note">${T('ملخصك','Your summary')}</label></h2><p>${T('اكتب اللي فهمته من غير ما تبص في الكتاب.','Write what you understood without looking at the book.')}</p><textarea id="note" dir="auto"></textarea><p id="where">${whereText()}</p></section>`},
book(){const p=S.page,q=p-OFF,d=DAYS.find(x=>x.n<6&&q>=x.a&&q<=x.b),end=d&&q===d.b;
 return`<section class="band"><h1>${T('الكتاب','The book')}</h1><p>${d?T(`قراءة اليوم ${d.n}: من صفحة ${d.a} لحد صفحة ${d.b}.`,`Day ${d.n} reading: page ${d.a} to page ${d.b}.`):''}</p>
 <div class="row"><button data-a="pv" ${p<=39?'disabled':''}>${T('الصفحة السابقة','Previous page')}</button><button class="go" data-a="nx" ${p>=131?'disabled':''}>${T('الصفحة التالية','Next page')}</button>
 <label class="sr" for="jump">${T('روح لصفحة','Go to page')}</label><select id="jump">${DAYS.slice(0,5).map(x=>`<optgroup label="${T('اليوم','Day')} ${x.n}: ${x.t}">${Array.from({length:x.b-x.a+1},(_,i)=>`<option value="${x.a+i+OFF}" ${x.a+i===q?'selected':''}>${T('صفحة','Page')} ${x.a+i}${S.read[x.a+i]?' ✓':''}</option>`).join('')}</optgroup>`).join('')}</select>
 <button data-a="zoom" aria-pressed="${U.zoom}">${U.zoom?T('صغّر','Zoom out'):T('كبّر','Zoom in')}</button></div>
 <div class="page ${U.zoom?'z':''}" tabindex="0"><div class="cut"><img src="${src(p)}" style="transform:translateY(-${(p-39)%5*20}%)" alt="${T(`صفحة ${q} من كتاب`,`Page ${q} of`)} Music Theory for the 21st-Century Classroom"></div></div>
 ${end?`<p class="stop">${T(`وقف هنا، دي آخر صفحة لليوم ${d.n}.`,`Stop here. This is the last page for day ${d.n}.`)}</p>`:''}
 <div class="row"><button class="go" data-a="mark">${S.read[q]?T('الصفحة متعلّمة، كمّل','Marked as read, continue'):T('خلصت الصفحة','I finished this page')}</button>${end?`<button data-a="day:${d.n}">${T('جاوب أسئلة اليوم','Answer today’s questions')}</button>`:''}</div></section>
 <section class="band soft">${T(`<h2>عن الكتاب</h2><p><bdi dir="ltr">Music Theory for the 21st-Century Classroom</bdi>، تأليف <bdi dir="ltr">Robert Hutchinson</bdi>، إصدار سبتمبر 2025. الصفحات 26–118 منقولة هنا كصور من غير تعديل، تحت رخصة <bdi dir="ltr">GNU Free Documentation License 1.2</bdi> أو أحدث.</p>
 <p>الفيديوهات اللي في الصفحات بتفتح من <a href="https://musictheory.pugetsound.edu/mt21c/frontmatter.html">النسخة الأونلاين</a>. وتقدر تحمّل <a href="https://musictheory.pugetsound.edu/">الكتاب كامل</a>، أو تقرا <a href="LICENSE.txt">نص الرخصة</a>. رقم الصفحة في الـ PDF أكبر من المطبوع بـ 13.</p>`,`<h2>About the book</h2><p>Music Theory for the 21st-Century Classroom by Robert Hutchinson, September 2025 edition. Pages 26–118 are reproduced here as unmodified images, under the GNU Free Documentation License 1.2 or later.</p>
 <p>The videos in the pages open from the <a href="https://musictheory.pugetsound.edu/mt21c/frontmatter.html">online edition</a>. You can also download the <a href="https://musictheory.pugetsound.edu/">full book</a> or read the <a href="LICENSE.txt">license</a>. PDF page numbers are the printed number plus 13.</p>`)}</section>`},
train(){return`<section class="band hero"><h1>${T('التحديات','Challenges')}</h1><p>${T('كل تحدي 10 أسئلة جديدة كل مرة. البس سماعة لتحديات السمع.','Each challenge has 10 new questions every time. Wear headphones for the ear challenges.')}</p><div class="row"><button class="go" data-a="miss">${T('راجع أخطائي','Review my mistakes')} (${Object.keys(S.miss).length})</button><button data-a="exam">${T('امتحان الأسبوع','Weekly exam')}</button></div></section>
 <section class="band"><div class="drills">${Object.entries(DRILLS).map(([k,[t,s]])=>`<button data-a="drill:${k}"><b>${t}</b><small>${s}</small><small>${S.best[k]!=null?T(`أحسن نتيجة: ${S.best[k]} من 10`,`Best score: ${S.best[k]} out of 10`):T('لسه ماجربتوش','Not tried yet')}</small></button>`).join('')}</div></section>`},
week(){const tot=DAYS.flatMap(d=>tasks(d).map(t=>d.n+t[0])),dn=tot.filter(k=>S.done[k]).length;
 return`<section class="band"><h1>${T('الأسبوع الأول','Week one')}</h1><p>${T(`خلصت ${dn} من ${tot.length} مهمة.`,`${dn} of ${tot.length} tasks done.`)}</p><div class="bar"><i style="width:${dn/tot.length*100}%"></i></div><p class="row"><label for="start">${T('يوم البداية','Start date')}</label><input type="date" id="start" value="${/^[\d-]*$/.test(S.start)?S.start:''}"></p>
 ${DAYS.map(d=>`<div class="wk"><b class="n">${d.n}</b><div><h3>${d.t}${isDone(d)?' <span class="ok-t">'+T('خلص','Done')+'</span>':''}</h3><p>${[dstr(d.n),d.a?T(`صفحات ${d.a}–${d.b}`,`pages ${d.a}–${d.b}`):T('من غير قراءة','no reading'),d.work?d.work[0]:''].filter(Boolean).join(T('، ',', '))}</p></div><button data-a="go:${d.n}">${T('افتح','Open')}</button></div>`).join('')}</section>
 <section class="band soft"><h2>${T('إزاي تذاكر بيه','How to study with it')}</h2><p>${T('ابدأ بالسمع وودنك مرتاحة، وبعدها اقرا لحد صفحة اليوم. جاوب الأسئلة من غير ما ترجع للكتاب، واللي تغلط فيه بيتسجل في «أخطائي» لحد ما تجاوبه صح. وقفل يومك بالتطبيق على الآلة أو الـ DAW.','Start with the ear challenge while your ears are fresh, then read up to the day’s page. Answer the questions without going back to the book; anything you miss stays in “My mistakes” until you get it right. End the day with the hands-on task on your instrument or DAW.')}</p></section>`},
quiz(){const r=U.run;if(!r)return V.train();if(r.i>=r.q.length){const need=Math.ceil(r.q.length*.8),ok=r.s>=need;return`<section class="band quiz"><h1>${r.s} ${T('من','out of')} ${r.q.length}</h1><p>${ok?T('ممتاز، عدّيت الهدف.','Great, you passed the target.'):T(`الهدف ${need}. راجع الدرس وجرّب تاني.`,`The target is ${need}. Review the lesson and try again.`)}</p><div class="row"><button class="go" data-a="again">${T('جرّب تاني','Try again')}</button><button data-a="quit">${T('ارجع','Back')}</button></div></section>`}
 const q=r.q[r.i],an=r.an!=null;return`<section class="band quiz"><div class="row" style="justify-content:space-between"><b>${r.title}</b><span>${T(`سؤال ${r.i+1} من ${r.q.length}، صح ${r.s}`,`Question ${r.i+1} of ${r.q.length}, ${r.s} correct`)}</span></div><div class="bar"><i style="width:${r.i/r.q.length*100}%"></i></div><h2>${f(q.t)}</h2>
 ${q.ev||q.eq?`<button class="go" data-a="hear">${T('اسمع','Listen')}</button>`:''}
 ${q.keys?kb(60,83,'pick')+`<div class="row"><button class="go" data-a="check" ${an?'disabled':''}>${T('تأكيد','Check')}</button><span>${T(`اختار ${q.keys.length} نوت`,`Pick ${q.keys.length} notes`)}</span></div>`:`<div class="opts">${q.o.map((o,i)=>`<button data-a="ans:${i}" ${an?'disabled':''} class="${an?(i===q.a?'ok':i===r.an?'no':''):''}">${opt(o)}</button>`).join('')}</div>`}
 ${an?`<div class="fb"><p><span class="${r.ok?'ok-t':'no-t'}">${r.ok?T('صح.','Correct.'):T('غلط.','Wrong.')}</span> ${f(q.why)}</p><div class="row"><button class="go" data-a="next" id="next">${T('التالي','Next')}</button>${q.after?`<button data-a="after">${T('اسمع الكورد','Hear the chord')}</button>`:''}</div>${q.pg?`<p>${T('المرجع: صفحة','See page')} ${q.pg}.</p>`:''}</div>`:''}
 <p style="margin-top:24px"><button data-a="quit">${T('اخرج','Exit')}</button></p></section>`}
};
const NAV=[['today','النهارده','Today'],['book','الكتاب','Book'],['train','التحديات','Practice'],['week','الأسبوع','Week']];
const view=()=>{const h=location.hash.slice(1);return NAV.some(n=>n[0]===h)?h:'today'};
function render(top){stop();const v=U.run?'quiz':view();main.innerHTML=V[v]();$('#nav').innerHTML=NAV.map(([k,ar,en])=>`<a href="#${k}" ${k===view()&&!U.run?'aria-current="page"':''}>${T(ar,en)}</a>`).join('')+(U.run?'':`<button data-a="lang" lang="${T('en','ar')}">${T('English','عربي')}</button>`);
 const n=$('#note');if(n)n.value=S.notes[U.day]||'';
 if(U.run?.pick)U.run.pick.forEach(m=>$(`.pick [data-m="${m}"]`)?.classList.add('on'));
 if(v==='book'){[1,-1].forEach(k=>{const p=S.page+k;if(p>=39&&p<=131)new Image().src=src(p)})}if(top)scrollTo(0,0)}
const goto=h=>{if(view()===h)render(1);else location.hash=h};
function start(kind){const [k,x]=kind.split(':');let q,title;
 if(k==='drill'){q=[];let last='';while(q.length<10){const g=GEN[x]();const s=JSON.stringify([g.t,g.why]);if(s!==last)q.push(g);last=s}title=DRILLS[x][0]}
 if(k==='day'){q=DAYS[x-1].qs.map((_,i)=>QB[`d${x}q${i}`]);title=T('أسئلة اليوم ','Questions, day ')+x}
 if(k==='miss'){q=shuf(Object.keys(S.miss).filter(i=>QB[i])).map(i=>QB[i]);title=T('أخطائي','My mistakes')}
 if(k==='exam'){q=shuf([...DAYS.slice(0,5).flatMap(d=>shuf(d.qs.map((_,i)=>QB[`d${d.n}q${i}`])).slice(0,2)),...['int','qual','qual','cad','prog','nct','eq','spell','spell7','roman'].map(g=>GEN[g]())]);title=T('امتحان الأسبوع','Weekly exam')}
 if(!q.length){S.done['6drill']=1;save();$('#live').textContent=T('مفيش أخطاء للمراجعة','No mistakes to review');render();return}
 U.run={kind,title,q,i:0,s:0,an:null,ok:false,pick:[],back:U.run?.back||view(),day:U.run?.day||U.day};render(1)}
function answer(ok,i){const r=U.run,q=r.q[r.i];if(r.an!=null)return;r.an=i;r.ok=ok;if(ok)r.s++;if(q.id){if(ok)delete S.miss[q.id];else S.miss[q.id]=1;save()}render();$('#live').textContent=ok?T('إجابة صح','Correct answer'):T('إجابة غلط','Wrong answer');$('#next')?.focus({preventScroll:true});$('#next')?.scrollIntoView({block:'nearest'})}
function finish(){const r=U.run,[k,x]=r.kind.split(':'),d=DAYS[r.day-1],ok=r.s>=Math.ceil(r.q.length*.8);if(k==='drill')S.best[x]=Math.max(S.best[x]||0,r.s);
 if(k==='day')S.done[x+'qs']=1;if(k==='miss')S.done['6drill']=1;if(k==='exam'){S.best.exam=Math.max(S.best.exam||0,r.s);if(ok)S.done['7drill']=1}
 if(k==='drill'&&ok){if(d.ear===x)S.done[d.n+'ear']=1;if(d.drill===x)S.done[d.n+'drill']=1}save()}
const turn=n=>{const p=S.page+n;if(p<39||p>131)return;S.page=p;save();render();main.querySelector('.page').scrollTop=0};
const A={
 lang(){const l=T('en','ar');try{localStorage.setItem(LK,l)}catch(e){}useLang(l);render()},
 go(n){U.day=+n;goto('today')},start(){S.start=iso(new Date());U.day=1;save();render()},
 read(){const d=DAYS[U.day-1];let p=d.a;while(p<d.b&&S.read[p])p++;S.page=p+OFF;save();goto('book')},
 page(p){S.page=+p;save();goto('book')},pv(){turn(-1)},nx(){turn(1)},zoom(){U.zoom=!U.zoom;render()},
 mark(){const q=S.page-OFF;S.read[q]=1;DAYS.forEach(d=>{if(d.a&&q>=d.a&&q<=d.b&&readCount(d)===d.b-d.a+1)S.done[d.n+'read']=1});const d=DAYS.find(x=>q===x.b&&x.n<6);if(d||S.page>=131){save();render()}else turn(1)},
 prog(){const d=DAYS[U.day-1];play(seq(voices(d.prog.map(c=>get(c,...d.key).notes)),1),i=>document.querySelectorAll('.hero .chips button').forEach((b,j)=>b.classList.toggle('on',i===j)))},
 ch(i){const d=DAYS[U.day-1];play([[voices(d.prog.map(c=>get(c,...d.key).notes))[i],0,1.5]],s=>document.querySelectorAll('.hero .chips button').forEach((b,j)=>b.classList.toggle('on',s===0&&j==i)))},
 drill(x){start('drill:'+x)},day(x){start('day:'+x)},miss(){start('miss')},exam(){start('exam')},
 hear(){const q=U.run.q[U.run.i];q.eq?eqPlay(q.eq):play(q.ev)},after(){play(U.run.q[U.run.i].after)},
 ans(i){answer(+i===U.run.q[U.run.i].a,+i)},
 check(){const r=U.run,p=[...new Set(r.pick.map(m=>m%12))].sort((a,b)=>a-b);answer(p.join()===r.q[r.i].keys.join(),0)},
 next(){const r=U.run;r.i++;r.an=null;r.pick=[];if(r.i>=r.q.length)finish();render(1);const q=r.q[r.i];if(q&&(q.ev||q.eq))A.hear()},
 again(){start(U.run.kind)},quit(){const b=U.run.back;U.run=null;if(view()===b)render(1);else location.hash=b}
};
document.addEventListener('click',e=>{const m=e.target.closest('[data-m]');if(m){const n=+m.dataset.m;if(m.closest('.pick')&&U.run?.an==null){const p=U.run.pick,i=p.indexOf(n);i<0?p.push(n):p.splice(i,1);m.classList.toggle('on',i<0)}play([[[n],0,.7]]);return}
 const b=e.target.closest('[data-a]');if(!b)return;const [k,...x]=b.dataset.a.split(':');A[k]?.(x.join(':'))});
document.addEventListener('change',e=>{const t=e.target;if(t.dataset.c){if(t.checked)S.done[t.dataset.c]=1;else delete S.done[t.dataset.c];save()}if(t.id==='jump'){S.page=+t.value;save();render()}if(t.id==='start'){S.start=t.value;U.day=today();save();render()}});
document.addEventListener('input',e=>{if(e.target.id==='note'){S.notes[U.day]=e.target.value;save()}});
document.addEventListener('keydown',e=>{if(U.run||view()!=='book'||/SELECT|TEXTAREA|INPUT/.test(e.target.tagName)||U.zoom)return;if(e.key==='ArrowRight')turn(1);if(e.key==='ArrowLeft')turn(-1)});
addEventListener('hashchange',()=>{U.run=null;render(1)});
const boot=d=>{if(d?.U)U=d.U;else U.day=today();render();connect()};
const hot=window.claude?.hot;hot?.snapshot?.(()=>({U}));if(hot?.ready)hot.ready(boot);else boot(hot?.data);
}

// Theory helpers: a note is [letterIndex, pitchClass], so spelling stays correct (B♯ vs C).
const LET='CDEFGAB',NAT=[0,2,4,5,7,9,11],mod=(a,b)=>((a%b)+b)%b;
const rnd=a=>a[Math.floor(Math.random()*a.length)];
const shuf=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const parse=s=>{const l=LET.indexOf(s[0]);return[l,mod(NAT[l]+(s[1]==='♯'?1:s[1]==='♭'?-1:0),12)]};
const nm=([l,p])=>{const d=mod(p-NAT[l]+6,12)-6;return LET[l]+(d>0?'♯'.repeat(d):'♭'.repeat(-d))};
const up=([l,p],ls,st)=>[mod(l+ls,7),mod(p+st,12)];
const QUAL={'':[[0,0],[2,4],[4,7]],m:[[0,0],[2,3],[4,7]],'°':[[0,0],[2,3],[4,6]],'+':[[0,0],[2,4],[4,8]],sus4:[[0,0],[3,5],[4,7]],sus2:[[0,0],[1,2],[4,7]],
 maj7:[[0,0],[2,4],[4,7],[6,11]],'7':[[0,0],[2,4],[4,7],[6,10]],m7:[[0,0],[2,3],[4,7],[6,10]],'ø7':[[0,0],[2,3],[4,6],[6,10]],'°7':[[0,0],[2,3],[4,6],[6,9]]};
const chord=(r,q)=>QUAL[q].map(([l,s])=>up(r,l,s));
const ROM={M:{I:[0,0,''],ii:[1,2,'m'],iii:[2,4,'m'],IV:[3,5,''],V:[4,7,''],vi:[5,9,'m'],'vii°':[6,11,'°'],Imaj7:[0,0,'maj7'],ii7:[1,2,'m7'],iii7:[2,4,'m7'],IVmaj7:[3,5,'maj7'],V7:[4,7,'7'],vi7:[5,9,'m7'],'viiø7':[6,11,'ø7']},
 m:{i:[0,0,'m'],'ii°':[1,2,'°'],III:[2,3,''],iv:[3,5,'m'],V:[4,7,''],VI:[5,8,''],VII:[6,10,''],'vii°':[6,11,'°']}};
const KEYS={M:['C','G','D','A','E','F','B♭','E♭','A♭'],m:['A','E','B','D','G','C']};
// Roman numeral (in key) or a plain chord symbol -> {sym, notes}
function get(sym,key,mode){const r=ROM[mode][sym];let root,q;if(r){root=up(parse(key),r[0],r[1]);q=r[2]}else{const m=sym.match(/^([A-G][♯♭]?)(.*)$/);root=parse(m[1]);q=m[2]}
 return{sym:nm(root)+q,notes:chord(root,q)}}
function voice(notes,prev){const pcs=notes.map(n=>n[1]);let best,bs=1e9;for(let i=0;i<pcs.length;i++){const v=[];let x=60+pcs[i];for(let j=0;j<pcs.length;j++){const p=pcs[(i+j)%pcs.length];if(j)x+=mod(p-x,12);v.push(x)}
  if(v[v.length-1]>76)continue;const c=prev?v.reduce((s,a,k)=>s+Math.abs(a-(prev[k]??a)),0):Math.abs(v[0]-62);if(c<bs){bs=c;best=v}}
 if(!best){best=pcs.map(p=>60+p)}return[48+pcs[0],...best]}
function voices(list){let p;return list.map(n=>{const v=voice(n,p);p=v.slice(1);return v})}

let AC,timers=[],live=[];
function ctx(){AC=AC||new (window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume().catch(()=>{});return AC}
function stop(){timers.forEach(clearTimeout);timers=[];live.forEach(n=>{try{n.stop()}catch(e){}});live=[];light([])}
function light(ms){document.querySelectorAll('.kb.show .on').forEach(k=>k.classList.remove('on'));ms.forEach(m=>document.querySelector(`.kb.show [data-m="${m}"]`)?.classList.add('on'))}
function tone(m,t,d,g=.13){const c=ctx(),f=440*2**((m-69)/12),e=c.createGain(),lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.setValueAtTime(3200,t);lp.frequency.exponentialRampToValueAtTime(900,t+d);
 e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(g,t+.012);e.gain.exponentialRampToValueAtTime(g*.35,t+Math.min(.5,d*.6));e.gain.linearRampToValueAtTime(0,t+d);e.connect(lp).connect(c.destination);
 [['triangle',1,1],['sine',2,.25]].forEach(([w,k,a])=>{const o=c.createOscillator(),q=c.createGain();o.type=w;o.frequency.value=f*k;q.gain.value=a;o.connect(q).connect(e);o.start(t);o.stop(t+d+.05);live.push(o)})}
// events: [[midi...], start, duration]
function play(ev,onStep){stop();const c=ctx(),t0=c.currentTime+.08;ev.forEach(([ms,s,d],i)=>{ms.forEach(m=>tone(m,t0+s,d));timers.push(setTimeout(()=>{light(ms);onStep?.(i)},(s+.08)*1000))});
 const end=Math.max(...ev.map(e=>e[1]+e[2]));timers.push(setTimeout(()=>{light([]);onStep?.(-1)},end*1000+120))}
let pink;function eqPlay(f){stop();const c=ctx();if(!pink){const n=c.sampleRate*2;pink=c.createBuffer(1,n,c.sampleRate);const d=pink.getChannelData(0);let a=0,b=0,e=0;for(let i=0;i<n;i++){const w=Math.random()*2-1;a=.99765*a+w*.099046;b=.963*b+w*.2965164;e=.57*e+w*1.0526913;d[i]=(a+b+e+w*.1848)*.05}}
 const s=c.createBufferSource(),q=c.createBiquadFilter(),g=c.createGain(),t=c.currentTime+.05;s.buffer=pink;s.loop=true;q.type='peaking';q.frequency.value=f;q.Q.value=1.4;q.gain.setValueAtTime(0,t);
 [1.5,4.5].forEach(x=>{q.gain.setValueAtTime(12,t+x);q.gain.setValueAtTime(0,t+x+1.5)});g.gain.value=.5;s.connect(q).connect(g).connect(c.destination);s.start(t);s.stop(t+6);live.push(s)}

const seq=(vs,d=.95)=>vs.map((v,i)=>[v,i*d,d*.98]);
const mc=(t,right,pool,why,ev,x)=>{const o=shuf([right,...shuf([...new Set(pool)].filter(p=>p!==right)).slice(0,3)]);return{t,o,a:o.indexOf(right),why,ev,...x}};
const INTS=['','minor 2nd','major 2nd','minor 3rd','major 3rd','perfect 4th','tritone','perfect 5th','minor 6th','major 6th','minor 7th','major 7th','octave'];
const CAD={Authentic:['I','IV','V','I'],Plagal:['I','V','IV','I'],Deceptive:['I','IV','V','vi'],Half:['I','vi','IV','V']};
const PROGS=['I–V–vi–IV','I–vi–IV–V','vi–IV–I–V','I–IV–V–IV','ii–V–I–vi','I–iii–IV–V','vi–ii–V–I'];
const FN={I:'Tonic',iii:'Tonic prolongation',vi:'Tonic prolongation',ii:'Pre-dominant',IV:'Pre-dominant',V:'Dominant','vii°':'Dominant'};
const FNS=['Tonic','Tonic prolongation','Pre-dominant','Dominant'];
// [type, three semitone offsets above C, chords under them (in C)]
const NCT=[['Passing',[0,2,4],['C']],['Passing',[7,5,4],['C']],['Neighbor',[4,5,4],['C']],['Neighbor',[7,9,7],['C']],['Appoggiatura',[0,5,4],['C']],['Appoggiatura',[4,9,7],['C']],['Escape',[4,5,0],['C']],['Escape',[7,9,4],['C']],
 ['Suspension',[12,12,11],['F','G','G']],['Retardation',[11,11,12],['G','C','C']],['Anticipation',[14,12,12],['G','G','C']]];
const NW={Passing:'step ثم step في نفس الاتجاه.',Neighbor:'step ثم رجوع لنفس النوتة.',Appoggiatura:'leap ثم step.',Escape:'step ثم leap في الاتجاه العكسي.',Suspension:'نفس النوتة اتأخرت، وبعدها نزلت step.',Retardation:'نفس النوتة اتأخرت، وبعدها طلعت step.',Anticipation:'وصلت step بدري، وفضلت مع الكورد الجاي.'};
const KN={M:'major',m:'minor'};
const GEN={
 int(){const s=1+Math.floor(Math.random()*12),r=52+Math.floor(Math.random()*10);return mc(T('المسافة بين النوتتين؟','What is the distance between the two notes?'),INTS[s],INTS.slice(1),T(`{${INTS[s]}}: ${s} نص تون.`,`{${INTS[s]}}: ${s} half step${s>1?'s':''}.`),[[[r],0,.8],[[r+s],.8,.8],[[r,r+s],1.7,1.4]])},
 qual(){const L={'':'major',m:'minor','°':'diminished','+':'augmented',maj7:'maj7','7':'dominant 7',m7:'m7','ø7':'half-dim ø7','°7':'dim °7'};const big=Math.random()<.6,ks=big?['maj7','7','m7','ø7','°7']:['','m','°','+'],k=rnd(ks),r=50+Math.floor(Math.random()*12),v=QUAL[k].map(x=>r+x[1]);
  return mc(T('نوع الكورد؟','What type of chord is it?'),L[k],ks.map(x=>L[x]),T('أنصاف التون فوق الجذر: ','Half steps above the root: ')+`{${QUAL[k].slice(1).map(x=>x[1]).join(' – ')}}`,[...v.map((m,i)=>[[m],i*.35,.4]),[v,v.length*.35+.1,1.8]])},
 cad(){const k=rnd(KEYS.M),n=rnd(Object.keys(CAD));return mc(T('القفلة في الآخر نوعها إيه؟','Which cadence is at the end?'),n,Object.keys(CAD),`{${CAD[n].join('–')}} ${T('في مقام','in')} {${k}}`,seq(voices(CAD[n].map(c=>get(c,k,'M').notes))))},
 prog(){const k=rnd(KEYS.M),p=rnd(PROGS),cs=p.split('–');const v=voices(['I',...cs].map(c=>get(c,k,'M').notes));return mc(T('هتسمع الـ {I} الأول وبعده سكتة، وبعدها الـ progression. إيه هي؟','You hear {I} first, then a pause, then the progression. Which one is it?'),p,PROGS,`${T('في مقام','In')} {${k}}: {${cs.map(c=>get(c,k,'M').sym).join('–')}}`,[[v[0],0,1.2],...v.slice(1).map((x,i)=>[x,1.9+i*.95,.93])])},
 eq(){const F=[125,250,500,1000,2000,4000,8000],l=f=>f<1000?f+' Hz':f/1000+' kHz',i=Math.floor(Math.random()*7),s=Math.max(0,Math.min(3,i-Math.floor(Math.random()*4))),o=F.slice(s,s+4);return{t:T('الصوت بيبدأ flat وبعدها boost {12 dB}، ويتكرر مرتين. الـ boost فين؟','The sound starts flat, then gets a {12 dB} boost, twice. Where is the boost?'),o:o.map(l),a:o.indexOf(F[i]),why:`${T('الـ boost عند','The boost is at')} {${l(F[i])}}`,eq:F[i]}},
 nct(){const [n,m,cs]=rnd(NCT),tr=rnd([0,-3,2,-5]),full=cs.length>1?cs:[cs[0],cs[0],cs[0]],b=m.map((x,i)=>{const r={C:0,F:5,G:7}[full[i]];const same=i&&full[i]===full[i-1];return[[72+tr+x,...(same?[]:[])],i*.8,.78]});
  const ch=[];full.forEach((c,i)=>{if(i&&full[i]===full[i-1]){ch[ch.length-1][2]+=.8;return}const r={C:0,F:5,G:7}[c];ch.push([[48+tr+r,52+tr+r,55+tr+r],i*.8,.78])});
  return mc(T('النوتة اللي في نص اللحن نوعها إيه؟','What type is the middle note of the melody?'),n,Object.keys(NW),T(NW[n],NW_EN[n]),[...ch,...b].sort((a,c)=>a[1]-c[1]))},
 spell(q){const k=q||rnd(['','m','°','+','sus4','sus2']),r=parse(rnd(['C','D','E','F','G','A','B','B♭','E♭','A♭','F♯'])),c=chord(r,k);return{t:`${T('ابني','Build')} {${nm(r)+k}}`,keys:c.map(n=>n[1]).sort((a,b)=>a-b),why:`{${c.map(nm).join('–')}}`,after:[[voice(c),0,1.8]]}},
 spell7(){return GEN.spell(rnd(['maj7','7','m7','ø7','°7']))},
 roman(){const m=Math.random()<.65?'M':'m',k=rnd(KEYS[m]),rs=Object.keys(ROM[m]),r=rnd(rs),g=get(r,k,m);const near=rs.filter(x=>/7$/.test(x)===/7$/.test(r)).map(x=>get(x,k,m).sym);return mc(T(`{${r}} في {${k} ${KN[m]}}؟`,`What is {${r}} in {${k} ${KN[m]}}?`),g.sym,near,`{${r} = ${g.sym}}${T('، ونوته',': ')} {${g.notes.map(nm).join('–')}}`,null,{after:[[voice(g.notes),0,1.6]]})},
 func(){const k=rnd(KEYS.M),r=rnd(Object.keys(FN)),s=get(r,k,'M').sym;return{t:T(`في {${k} major}، {${s}} وظيفته الأساسية؟`,`In {${k} major}, what is the main function of {${s}}?`),o:FNS,a:FNS.indexOf(FN[r]),why:`{${s}} ${T('هو','is')} {${r}}`}}
};

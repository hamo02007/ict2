(function(){
'use strict';
const $=s=>document.querySelector(s);
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const ar=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
const L=window.LESSONS,Q=window.QUESTIONS,QBY={},LBY={};Q.forEach(q=>QBY[q.id]=q);L.forEach(l=>LBY[l.id]=l);
const KEY='zakerly.v2';
const S=Object.assign({profile:null,ai:{provider:'',key:'',model:'',base:'',auto:true},qs:{},chat:[],lite:false,theme:'auto',onb:false,last:null},JSON.parse(localStorage.getItem(KEY)||'{}'));
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};

/* ===== الشخصية ===== */
const GOALS=[
 {id:'eng',e:'👷',m:'مهندس',f:'مهندسة',tm:'بشمهندس',tf:'بشمهندسة'},
 {id:'doc',e:'🩺',m:'دكتور',f:'دكتورة',tm:'دكتور',tf:'دكتورة'},
 {id:'prog',e:'💻',m:'مبرمج',f:'مبرمجة',tm:'هاكر',tf:'هاكر'},
 {id:'teach',e:'📚',m:'مدرس',f:'مدرسة',tm:'أستاذ',tf:'أستاذة'},
 {id:'law',e:'⚖️',m:'محامي',f:'محامية',tm:'متر',tf:'متر'},
 {id:'pilot',e:'✈️',m:'طيار',f:'طيارة',tm:'كابتن',tf:'كابتن'},
 {id:'off',e:'🎖️',m:'ظابط',f:'ظابطة',tm:'باشا',tf:'هانم'},
 {id:'other',e:'✨',m:'حاجة تانية',f:'حاجة تانية',tm:'',tf:''}];
const P=()=>S.profile||{name:'',gender:'m',goal:'other'};
const G=()=>GOALS.find(g=>g.id===P().goal)||GOALS[7];
const fem=()=>P().gender==='f';
const call=()=>{const g=G(),t=fem()?g.tf:g.tm,n=P().name||'';return 'يا '+(t?t+' ':'')+n};
const dream=()=>{const g=G();return g.id==='other'?(P().goalText||''):(fem()?g.f:g.m)};
const gx=(m,f)=>fem()?f:m;

/* ===== الإتقان ===== */
const cKey=(l,c)=>l+'.'+c;
const cQs={};Q.forEach(q=>{(cQs[cKey(q.l,q.c)]=cQs[cKey(q.l,q.c)]||[]).push(q)});
function mastery(l,c){const qs=cQs[cKey(l,c)]||[];let t=0,k=0;qs.forEach(q=>{if(q.id in S.qs){t++;k+=S.qs[q.id]}});return{t,k,p:t?k/t:null}}
function status(l,c){const m=mastery(l,c);if(m.p===null)return'new';if(m.p>=.8)return'ok';if(m.p>=.67)return'mid';return'bad'}
function lessonStat(l){const ls=LBY[l];let done=0,ok=0,t=0,k=0;ls.concepts.forEach(c=>{const s=status(l,c.id);if(s!=='new')done++;if(s==='ok')ok++;const m=mastery(l,c.id);t+=m.t;k+=m.k});
 return{done,ok,n:ls.concepts.length,t,k,pct:ls.concepts.length?Math.round(ok/ls.concepts.length*100):0,weak:ls.concepts.filter(c=>{const s=status(l,c.id);return s==='bad'}).map(c=>c.id)}}
const chip=s=>({new:'<span class="chip new">لسه</span>',ok:'<span class="chip ok">فاهمها ✓</span>',mid:'<span class="chip mid">قربت</span>',bad:'<span class="chip bad">محتاجة شرح</span>'}[s]);

/* ===== التنقل ===== */
const TABS=[{id:'home',e:'🏠',t:'الرئيسية',c:'#007AFF'},{id:'lessons',e:'📚',t:'الدروس',c:'#FF9500'},{id:'sum',e:'📝',t:'الملخصات',c:'#34C759'},{id:'bank',e:'❓',t:'بنك الأسئلة',c:'#FF2D55'},{id:'chat',e:'✨',t:'المساعد',c:'#AF52DE'},{id:'settings',e:'⚙️',t:'الإعدادات',c:'#8E8E93'}];
let stack=[{v:'home'}],tab='home';
function go(v,p,anim){stack.push(Object.assign({v},p||{}));render(anim||'push')}
function back(){if(SHEET){closeSheet();return true}if(stack.length>1){stack.pop();render('pop');return true}if(tab!=='home'){setTab('home');return true}return false}
window.appBack=back;
function setTab(t){tab=t;stack=[{v:t}];render('fade')}
function chrome(){
 $('#nav').innerHTML=TABS.map(t=>`<button type="button" data-a="tab" data-p="${t.id}" class="${tab===t.id?'on':''}"><span class="ic" style="background:${t.c}">${t.e}</span>${t.t}</button>`).join('');
 $('#tabbar').innerHTML=TABS.map(t=>`<button type="button" data-a="tab" data-p="${t.id}" class="${tab===t.id?'on':''}"><span>${t.e}</span>${t.t}</button>`).join('');
 const p=P();$('#me').innerHTML=`<div class="av">${esc((p.name||'؟').trim().charAt(0))}</div><div><b>${esc(call())}</b><small>${esc(gx('نفسه','نفسها'))} ${gx('يبقى','تبقى')} ${esc(dream())||'—'}</small></div>`;
}
const TITLES={home:'',lessons:'الدروس',sum:'الملخصات',bank:'بنك الأسئلة',chat:'المساعد الرقمي',settings:'الإعدادات'};
function render(anim){
 const cur=stack[stack.length-1];if(QZ&&cur.v!=='quiz')QZ=QZ.done?null:QZ;
 chrome();const v=$('#view');let h='',title='';
 try{const r=VIEWS[cur.v](cur);h=r.h;title=r.t}catch(e){h='<div class="card">حصلت مشكلة: '+esc(e.message)+'</div>';console.error(e)}
 v.innerHTML=h;$('#ttl').textContent=title||'';
 $('#backBtn').classList.toggle('ghost',stack.length<2);
 $('#backBtn').innerHTML=cur.v==='quiz'?'✕ إنهاء':'‹ رجوع';
 v.classList.remove('in-push','in-pop','in-fade');void v.offsetWidth;if(anim)v.classList.add('in-'+anim);
 $('#scroller').scrollTop=0;
 const af=VIEWS[cur.v].after;if(af)af(cur);
}

/* ===== الاختبار ===== */
let QZ=null;
function pickFor(l,cids,per,cap){let out=[];cids.forEach(c=>{let qs=shuffle(cQs[c.includes('.')?c:cKey(l,c)]||[]);qs.sort((a,b)=>rank(a)-rank(b));out=out.concat(qs.slice(0,per))});return shuffle(out).slice(0,cap)}
function rank(q){return q.id in S.qs?(S.qs[q.id]?2:0):1}
function startQuiz(l,mode,list){
 const ls=LBY[l];let qs;
 if(list)qs=list;
 else if(mode==='weak'){const w=lessonStat(l).weak;qs=pickFor(l,w.length?w:ls.concepts.map(c=>c.id),4,14)}
 else if(mode==='retry'){qs=pickFor(l,QZ_RETRY,4,14)}
 else qs=pickFor(l,ls.concepts.map(c=>c.id),3,14);
 QZ={l,mode,list:qs.map(q=>({q,opts:q.k==='tf'?null:shuffle(q.o.map((t,i)=>({t,ok:i===0})))})),i:0,ans:[],picked:null,done:false};
 go('quiz',{},'push');
}
let QZ_RETRY=[];
function answer(idx){
 if(!QZ||QZ.picked!==null)return;const it=QZ.list[QZ.i],q=it.q;let ok;
 if(q.k==='tf')ok=(idx===1)===(q.a===1);else ok=it.opts[idx].ok;
 QZ.picked=idx;QZ.ans.push({id:q.id,ok,c:q.c,l:q.l});S.qs[q.id]=ok?1:0;S.last={l:QZ.l,t:Date.now()};save();
 render(null);if(!ok){const c=document.querySelector('.qcard');c&&c.classList.add('shake')}
 setTimeout(()=>{const f=document.querySelector('.fb');f&&f.scrollIntoView({behavior:'smooth',block:'nearest'})},60);
}
const PRAISE=()=>[`برافو ${call()} 👏`,`كده صح ✅`,`الله ينور ${call()}!`,`ممتاز، كمّل كده 🔥`,`${gx('جامد','جامدة')} 💪`][Math.random()*5|0];
const COMF=()=>[`ولا يهمك ${call()}، دي هنفهمها سوا`,`مش مشكلة، كده عرفنا نقطة نذاكرها`,`قربت! خد بالك من دي`][Math.random()*3|0];
function nextQ(){if(!QZ)return;if(QZ.i<QZ.list.length-1){QZ.i++;QZ.picked=null;render('push')}else{QZ.done=true;const r={l:QZ.l,ans:QZ.ans,mode:QZ.mode};stack.pop();go('result',{r},'fade')}}

/* ===== الشيت ===== */
let SHEET=null;
function openSheet(html,after){closeSheet();const bg=document.createElement('div');bg.className='sheet-bg';bg.dataset.a='closeSheet';const s=document.createElement('div');s.className='sheet glass';s.innerHTML='<div class="grab"></div>'+html;document.body.append(bg,s);SHEET={bg,s};if(after)after(s)}
function closeSheet(){if(!SHEET)return;SHEET.bg.remove();SHEET.s.remove();SHEET=null}
function toast(t){const d=document.createElement('div');d.className='toast glass';d.textContent=t;document.body.appendChild(d);setTimeout(()=>d.remove(),2200)}

/* ===== الذكاء الاصطناعي ===== */
const aiOn=()=>!!(S.ai.provider&&(S.ai.key||S.ai.provider==='custom'));
function sysPrompt(extra){
 const p=P(),weak=[];L.forEach(l=>l.concepts.forEach(c=>{if(status(l.id,c.id)==='bad')weak.push(l.title+' ← '+c.t)}));
 const recent=Object.keys(S.qs).filter(id=>S.qs[id]===0).slice(-4).map(id=>QBY[id]).filter(Boolean).map(q=>'- '+q.q);
 return `انت "نور"، مساعد مذاكرة ${gx('لطالب','لطالبة')} في تانية إعدادي بيذاكر كتاب الكمبيوتر وتكنولوجيا المعلومات (ICT) الترم الأول.
نادي ${gx('الطالب','الطالبة')} دايمًا بـ "${call()}". ${gx('هو','هي')} ${gx('عايز','عايزة')} ${gx('يبقى','تبقى')} ${dream()||'حاجة كبيرة'} لما ${gx('يكبر','تكبر')}، فاربط الأمثلة بالمجال ده كل ما تقدر.
اتكلم بالعامية المصرية بس، بأسلوب صاحب كبير دافي ومشجع. خلي ردك قصير وواضح (أقل من ١٢٠ كلمة)، جمل بسيطة، ممكن نقط قليلة، وتشبيه من الحياة. ماتنقلش كلام الكتاب حرفيًا.
لو ${gx('سأل','سألت')} في حاجة برا المنهج جاوب باختصار وارجعه للمذاكرة.
المنهج:
${L.map(l=>'• '+l.full+': '+l.concepts.map(c=>c.t).join('، ')).join('\n')}
النقط اللي ${gx('ضعيف','ضعيفة')} فيها دلوقتي: ${weak.join('، ')||'لسه مفيش'}
آخر أسئلة غلط فيها:
${recent.join('\n')||'مفيش'}
${extra||''}`;
}
async function askAI(userText,extra){
 S.chat.push({role:'user',content:userText});S.chat=S.chat.slice(-40);save();
 if(tab!=='chat'){tab='chat';stack=[{v:'chat'}];render('fade')}else render(null);
 TYPING=true;paintChat();
 try{const out=await callAI(S.ai,sysPrompt(extra),S.chat.slice(-12).map(m=>({role:m.role,content:m.content})));S.chat.push({role:'assistant',content:out})}
 catch(e){S.chat.push({role:'assistant',content:'⚠️ مقدرتش أوصل للمساعد: '+e.message+'\nاتأكد من النت والمفتاح من الإعدادات.',err:1})}
 TYPING=false;S.chat=S.chat.slice(-40);save();if(stack[stack.length-1].v==='chat')paintChat();
}
let TYPING=false;
function aiAsk(title,prompt){openSheet(`<h2 style="font-size:28px;margin:4px 0 14px">${esc(title)}</h2><div id="aiOut" style="font-size:21px;line-height:1.7"><div class="typing"><span></span><span></span><span></span></div></div><button class="btn gray w" type="button" data-a="closeSheet" style="margin-top:20px">تمام، فهمت 👍</button>`);
 callAI(S.ai,sysPrompt(),[{role:'user',content:prompt}]).then(o=>{const el=$('#aiOut');if(el)el.innerHTML=md(o)}).catch(e=>{const el=$('#aiOut');if(el)el.innerHTML='⚠️ '+esc(e.message)})}
function md(t){let h=esc(t).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>').replace(/`([^`]+)`/g,'<code>$1</code>');
 const lines=h.split('\n');let out='',inl=false;lines.forEach(x=>{const m=x.match(/^\s*(?:[-*•]|\d+[.)])\s+(.*)/);if(m){if(!inl){out+='<ul>';inl=true}out+='<li>'+m[1]+'</li>'}else{if(inl){out+='</ul>';inl=false}out+=x?x+'<br>':'<br>'}});if(inl)out+='</ul>';return out.replace(/(<br>)+$/,'')}
function paintChat(){const box=$('#chatbox');if(!box)return;
 box.innerHTML=(S.chat.length?'':`<div class="msg sys">ابدأ اسأل نور في أي حاجة في المنهج 👇</div><div class="sugg">${['اشرحلي IoT بمثال من '+(dream()||'الحياة'),'إيه الفرق بين UX و UI؟','اديني سؤال صعب في البيانات الضخمة','أنا ضعيف في إيه؟ ونذاكر إزاي؟'].map(s=>`<button type="button" data-a="sugg" data-p="${esc(s)}">${esc(s)}</button>`).join('')}</div>`)
 +S.chat.map(m=>`<div class="msg ${m.role==='user'?'me':'ai'}">${m.role==='user'?esc(m.content).replace(/\n/g,'<br>'):md(m.content)}</div>`).join('')
 +(TYPING?'<div class="msg ai typing"><span></span><span></span><span></span></div>':'');
 const sc=$('#scroller');sc.scrollTop=sc.scrollHeight}
let COACH=null;
async function coach(kind,data,el){
 if(!aiOn()||!S.ai.auto||!el)return;el.innerHTML='<div class="typing"><span></span><span></span><span></span></div>';
 let prompt;
 if(kind==='home')prompt=`${gx('الطالب','الطالبة')} لسه ${gx('فاتح','فاتحة')} التطبيق. سلّم ${gx('عليه','عليها')} بالاسم واللقب في جملة، وقوله في جملتين يبدأ بإيه النهارده بناءً على نقط ضعفه وتقدمه (الدرس المقترح: ${data}). من غير مقدمات.`;
 else prompt=`${gx('الطالب','الطالبة')} لسه ${gx('خلص','خلصت')} اختبار في درس "${data.t}" وجاب ${data.k} من ${data.n}. النقط اللي وقع فيها: ${data.w||'مفيش'}. علّق في ٣ جمل بالكتير: شجعه، وقوله يركز على إيه، وادي نصيحة صغيرة مرتبطة بحلمه.`;
 try{const out=await callAI(S.ai,sysPrompt(),[{role:'user',content:prompt}]);if(kind==='home')COACH=out;if(document.body.contains(el))el.innerHTML=md(out)}
 catch(e){if(document.body.contains(el))el.innerHTML='<span style="opacity:.8">⚠️ المساعد مش متاح دلوقتي ('+esc(e.message.slice(0,80))+')</span>'}
}

/* ===== الشاشات ===== */
function nextLesson(){for(const l of L){const s=lessonStat(l.id);if(s.weak.length)return{l,why:'weak'}}for(const l of L){const s=lessonStat(l.id);if(s.done<s.n)return{l,why:'new'}}return{l:L[0],why:'review'}}
const VIEWS={
home(){const hr=new Date().getHours(),greet=hr<12?'صباح الفل':hr<18?'نهارك سعيد':'مساء الفل';
 let t=0,k=0;Object.values(S.qs).forEach(v=>{t++;k+=v});const weakN=L.reduce((a,l)=>a+lessonStat(l.id).weak.length,0);
 const nx=nextLesson(),why={weak:'فيه نقط محتاجة نقفلها هنا',new:'لسه ماختبرتش نفسك فيه',review:'مراجعة سريعة'}[nx.why];
 return{t:'',h:`<div class="large">${greet} ${esc(call())} 👋</div><p class="sub">${esc(dream())?`كل سؤال بتحله بيقربك خطوة إنك ${gx('تبقى','تبقى')} ${esc(dream())} 💙`:'يلا نذاكر بذكاء مش بتعب'}</p>
 <div class="hero tap" data-a="startDiag" data-p="${nx.l.id}" style="cursor:pointer"><div class="big">${nx.l.icon}</div><div style="flex:1"><h3>${esc(nx.l.title)}</h3><p>${why} — هنبدأ بأسئلة، وبعدها نشرح بس اللي هتقع فيه</p></div><button class="btn white" type="button">ابدأ ←</button></div>
 <div class="sec">✨ المساعد بيقولك</div>
 <div class="card" style="font-size:21px">${aiOn()?(S.ai.auto?`<div id="coach">${COACH?md(COACH):''}</div>`:'المتابعة التلقائية مقفولة. تقدر تكلم نور من تبويب المساعد.'):`<div class="row" style="justify-content:space-between"><div>ضيف مساعد ذكاء اصطناعي يتابع معاك خطوة بخطوة ويشرحلك بطريقتك.</div><button class="btn" type="button" data-a="aiSheet">ضيف المساعد</button></div>`}</div>
 <div class="grid g3" style="margin-top:18px">
  <div class="card"><div style="font-size:40px;font-weight:800">${ar(t)}</div><div style="color:var(--label2)">سؤال حليته</div></div>
  <div class="card"><div style="font-size:40px;font-weight:800;color:var(--green)">${t?ar(Math.round(k/t*100))+'٪':'—'}</div><div style="color:var(--label2)">نسبة الصح</div></div>
  <div class="card tap" data-a="tab" data-p="lessons" style="cursor:pointer"><div style="font-size:40px;font-weight:800;color:var(--red)">${ar(weakN)}</div><div style="color:var(--label2)">نقطة محتاجة شرح</div></div>
 </div>
 <div class="sec">الدروس</div><div class="grid g2">${L.map(lessonCard).join('')}</div>`}},
lessons(){return{t:'الدروس',h:`<div class="large">الدروس</div><p class="sub">${ar(L.length)} دروس في وحدتين. كل درس: اختبار الأول ← وبعدين نشرح اللي وقعت فيه بس.</p>
 ${[1,2].map(u=>`<div class="sec">الوحدة ${u===1?'الأولى':'التانية'}</div><div class="grid g2">${L.filter(l=>l.unit===u).map(lessonCard).join('')}</div>`).join('')}`}},
lesson(c){const l=LBY[c.l],s=lessonStat(c.l);
 return{t:l.title,h:`<div class="row" style="gap:20px;margin-bottom:10px"><div class="lesson" style="padding:0"><div class="em" style="background:${l.color}22;width:96px;height:96px;font-size:52px">${l.icon}</div></div><div style="flex:1"><div style="color:var(--label2);font-weight:700">الوحدة ${l.unit===1?'الأولى':'التانية'} • الدرس ${ar(l.num)}</div><div class="large" style="font-size:38px">${esc(l.full)}</div></div></div>
 <div class="card" style="margin-top:10px"><div class="row" style="justify-content:space-between"><div><b style="font-size:23px">${s.done?`فاهم ${ar(s.ok)} من ${ar(s.n)} أفكار`:'لسه ماختبرتش نفسك هنا'}</b><div style="color:var(--label2)">${s.done?'كمّل لحد ما كله يبقى أخضر':'هنسألك ١٤ سؤال سريع ونشوف إنت فين'}</div></div>
 <div class="row">${s.weak.length?`<button class="btn red" type="button" data-a="startWeak" data-p="${l.id}">🎯 ركز على ضعفي (${ar(s.weak.length)})</button>`:''}<button class="btn" type="button" data-a="startDiag" data-p="${l.id}">${s.done?'اختبرني تاني':'ابدأ الاختبار'}</button></div></div>
 <div class="bar"><i style="width:${s.pct}%"></i></div></div>
 <div class="sec">أفكار الدرس (${ar(s.n)})</div><div class="list">${l.concepts.map(x=>`<div class="li tap" data-a="learnOne" data-p="${l.id}|${x.id}" style="cursor:pointer"><span style="font-size:32px">${x.e}</span><div class="grow"><b>${esc(x.t)}</b><small>${ar((cQs[cKey(l.id,x.id)]||[]).length)} سؤال</small></div>${chip(status(l.id,x.id))}<span style="color:var(--label3);font-size:26px">‹</span></div>`).join('')}</div>
 <div class="row" style="margin-top:18px"><button class="btn gray" type="button" data-a="sumOf" data-p="${l.id}">📝 الملخص</button><button class="btn gray" type="button" data-a="bankOf" data-p="${l.id}">❓ كل أسئلة الدرس (${ar(Q.filter(q=>q.l===l.id).length)})</button></div>`}},
quiz(){if(!QZ)return{t:'',h:'<div class="card">مفيش اختبار شغال.</div>'};const it=QZ.list[QZ.i],q=it.q,n=QZ.list.length,pk=QZ.picked,dn=pk!==null;
 const kind={mcq:'اختر',tf:'صح ولا غلط',fill:'أكمل',essay:'سؤال مقالي ← اختر'}[q.k];
 let opts;
 if(q.k==='tf'){const right=q.a===1?1:0;opts=`<div class="opts tf">${[[1,'✅','صح'],[0,'❌','غلط']].map(([v,e,t])=>{let cl='';if(dn){if(v===right)cl='right';else if(v===pk)cl='wrong';else cl='dim'}return`<button class="opt ${cl}" type="button" data-a="ans" data-p="${v}" ${dn?'disabled':''}><span class="e">${e}</span>${t}</button>`}).join('')}</div>`}
 else opts=`<div class="opts">${it.opts.map((o,i)=>{let cl='';if(dn){if(o.ok)cl='right';else if(i===pk)cl='wrong';else cl='dim'}return`<button class="opt ${cl}" type="button" data-a="ans" data-p="${i}" ${dn?'disabled':''}><span class="k">${'أبجد'[i]||i+1}</span><span>${esc(o.t)}</span></button>`}).join('')}</div>`;
 const ok=dn&&QZ.ans[QZ.ans.length-1].ok;
 const corr=q.k==='tf'?(q.a===1?'صح':'غلط'):q.o[0];
 const fb=dn?`<div class="fb ${ok?'ok':'no'}"><b>${ok?esc(PRAISE()):esc(COMF())}</b>${!ok?`الإجابة الصح: <b style="display:inline;font-size:inherit">${esc(corr)}</b><br>`:''}${q.x?esc(q.x):''}</div>
 <div class="qfoot">${!ok&&aiOn()?`<button class="btn gray" type="button" data-a="why">✨ فهمني ليه</button>`:''}<button class="btn" type="button" data-a="next">${QZ.i<n-1?'السؤال اللي بعده ←':'شوف النتيجة 🎉'}</button></div>`:'';
 return{t:LBY[QZ.l].title,h:`<div class="qwrap"><div class="qhead"><div class="qcount">${ar(QZ.i+1)} من ${ar(n)}</div><div class="bar"><i style="width:${(QZ.i+(dn?1:0))/n*100}%"></i></div></div>
 <div class="qcard"><div class="qsrc"><span class="chip new">${kind}</span><span class="chip new">${esc(q.s)}</span></div><p class="qtext">${esc(q.q)}</p>${opts}${fb}</div></div>`}},
result(c){const r=c.r,l=LBY[r.l],n=r.ans.length,k=r.ans.filter(a=>a.ok).length,p=n?k/n:0;
 const per={};r.ans.forEach(a=>{const kk=cKey(a.l,a.c);(per[kk]=per[kk]||{t:0,k:0});per[kk].t++;per[kk].k+=a.ok?1:0});const CB=kk=>{const[a,b]=kk.split('.');return LBY[a].concepts.find(x=>x.id===b)};
 const weak=Object.keys(per).filter(id=>per[id].k/per[id].t<.67);c.weak=weak;
 const C=2*Math.PI*80,col=p>=.8?'var(--green)':p>=.5?'var(--orange)':'var(--red)';
 const msg=p>=.9?`${gx('عبقري','عبقرية')} ${call()}! 🏆`:p>=.7?`شغل حلو ${call()} 👏`:p>=.5?`نص الطريق ${call()}، كمّل 💪`:`ولا يهمك ${call()}، عشان كده إحنا هنا 💙`;
 return{t:'النتيجة',h:`<div class="card" style="display:flex;gap:30px;align-items:center;flex-wrap:wrap"><div class="ring"><svg width="190" height="190"><circle cx="95" cy="95" r="80" fill="none" stroke="rgba(120,120,128,.18)" stroke-width="16"/><circle id="rg" cx="95" cy="95" r="80" fill="none" stroke="${col}" stroke-width="16" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${C}" style="transition:stroke-dashoffset 1s var(--ease)" data-off="${C*(1-p)}"/></svg><div class="n" style="font-size:38px">${ar(k)} من ${ar(n)}</div></div>
 <div style="flex:1;min-width:260px"><div class="large" style="font-size:36px">${esc(msg)}</div><p class="sub" style="margin-bottom:16px">${weak.length?`وقعت في ${ar(weak.length)} ${weak.length>2?'أفكار':'فكرة'}. هنشرحهم بس، من غير رغي.`:'مفيش ولا فكرة محتاجة شرح. كده تمام!'}</p>
 ${weak.length?`<button class="btn w" type="button" data-a="learnWeak">📖 افهم اللي وقعت فيه</button>`:`<button class="btn green w" type="button" data-a="nextLesson" data-p="${l.id}">الدرس اللي بعده ←</button>`}</div></div>
 ${aiOn()&&S.ai.auto?'<div class="sec">✨ نور بيقولك</div><div class="card" id="rcoach" style="font-size:21px"></div>':''}
 <div class="sec">تفاصيل كل فكرة</div><div class="card">${Object.keys(per).map(kk=>{const x=CB(kk),m=per[kk],pp=m.k/m.t;return`<div class="crow"><span class="e">${x.e}</span><div style="flex:1"><b>${esc(x.t)}</b><div class="bar"><i style="width:${pp*100}%;background:${pp>=.67?'var(--green)':'var(--red)'}"></i></div></div><b>${ar(m.k)} من ${ar(m.t)}</b></div>`}).join('')}</div>
 <div class="row" style="margin-top:18px"><button class="btn gray" type="button" data-a="startDiag" data-p="${l.id}">🔁 اختبار جديد</button><button class="btn gray" type="button" data-a="openLesson" data-p="${l.id}">رجوع للدرس</button></div>`}},
learn(c){const ids=c.ids,i=c.i||0,[lid,cid]=ids[i].split('.'),l=LBY[lid],x=l.concepts.find(z=>z.id===cid),missed=(c.missed||[]).map(id=>QBY[id]).filter(q=>q&&q.l===lid&&q.c===cid);
 const last=i===ids.length-1;
 return{t:x.t,h:`<div class="cx">${ids.length>1?`<div class="dots">${ids.map((_,j)=>`<i class="${j===i?'on':''}"></i>`).join('')}</div>`:''}
 <div class="card" style="padding:34px"><div class="cxe">${x.e}</div><div style="color:var(--label2);font-weight:700;margin-top:10px">${esc(l.title)}</div><div class="one">${x.one}</div>
 <div class="like"><span class="i">💡</span><div>${x.like}</div></div>
 <ul class="pts">${x.pts.map(p=>`<li><div>${p}</div></li>`).join('')}</ul>
 <div class="trap"><span class="i">⚠️</span><div><b>فخ الامتحان:</b> ${x.trap}</div></div></div>
 ${missed.length?`<div class="sec">الأسئلة اللي وقعت فيها</div>${missed.map(q=>`<div class="miss">${esc(q.q)}<div class="a">✓ ${esc(q.k==='tf'?(q.a===1?'صح':'غلط'):q.o[0])}</div></div>`).join('')}`:''}
 <div class="qfoot">${aiOn()?`<button class="btn gray" type="button" data-a="aiExplain" data-p="${l.id}|${x.id}">✨ اشرحهالي تاني</button>`:''}
 ${last?`<button class="btn green" type="button" data-a="retry">🎯 اختبرني فيهم تاني</button>`:`<button class="btn" type="button" data-a="learnNext">الفكرة اللي بعدها ←</button>`}</div></div>`}},
sum(c){const sel=c.l||L[0].id,l=LBY[sel];
 const body=`<p>${esc(l.full)} — ${l.concepts.length} أفكار أساسية:</p>`+l.concepts.map(x=>`<h3>${x.e} ${esc(x.t)}</h3><p><b>${x.one}</b></p><ul>${x.pts.map(p=>`<li>${p}</li>`).join('')}</ul><p>⚠️ ${x.trap}</p>`).join('');
 const wc=body.replace(/<[^>]+>/g,' ').split(/\s+/).filter(Boolean).length;
 return{t:'الملخصات',h:`<div class="large">الملخصات</div><p class="sub">كل درس في صفحة واحدة — أقل من ١٠٠٠ كلمة.</p>
 <div class="hscroll"><div class="seg">${L.map(x=>`<button type="button" class="${x.id===sel?'on':''}" data-a="sumOf" data-p="${x.id}" data-r="1">${x.icon} ${esc(x.title)}</button>`).join('')}</div></div>
 <div class="card sum" style="margin-top:18px"><div class="row" style="justify-content:space-between"><b style="font-size:28px">${l.icon} ${esc(l.title)}</b><span class="wc">${ar(wc)} كلمة</span></div>${body}
 <div class="row" style="margin-top:24px"><button class="btn" type="button" data-a="startDiag" data-p="${l.id}">اختبر نفسك في الدرس ده</button></div></div>`}},
bank(c){const sel=c.l||'all',kf=c.k||'all';let qs=Q.filter(q=>(sel==='all'||q.l===sel)&&(kf==='all'||q.k===kf));
 const shown=qs.slice(0,c.more||30);
 return{t:'بنك الأسئلة',h:`<div class="large">بنك الأسئلة</div><p class="sub">${ar(Q.length)} سؤال من الكتاب والتقييمات الأسبوعية — والمقالي اتحوّل لاختيارات.</p>
 <div class="hscroll"><div class="seg"><button type="button" class="${sel==='all'?'on':''}" data-a="bankOf" data-p="all">الكل</button>${L.map(x=>`<button type="button" class="${x.id===sel?'on':''}" data-a="bankOf" data-p="${x.id}">${x.icon} ${esc(x.title)}</button>`).join('')}</div></div>
 <div class="hscroll" style="margin-top:10px"><div class="seg">${[['all','كل الأنواع'],['mcq','اختر'],['tf','صح وغلط'],['fill','أكمل'],['essay','مقالي']].map(([k,t])=>`<button type="button" class="${kf===k?'on':''}" data-a="bankK" data-p="${k}">${t}</button>`).join('')}</div></div>
 <div class="row" style="margin:18px 0;justify-content:space-between"><b style="font-size:21px">${ar(qs.length)} سؤال</b><button class="btn" type="button" data-a="bankAll" ${qs.length?'':'disabled'}>حل ${qs.length>20?'٢٠ عشوائي':'الكل'} ←</button></div>
 ${shown.map(q=>{const st=q.id in S.qs?(S.qs[q.id]?'ok':'no'):'';return`<div class="bq tap" data-a="bankOne" data-p="${q.id}"><span class="st ${st}">${st==='ok'?'✓':st==='no'?'✕':'؟'}</span><div><p>${esc(q.q)}</p><small>${esc(LBY[q.l].title)} • ${esc(q.s)}</small></div></div>`}).join('')}
 ${qs.length>shown.length?`<button class="btn gray w" type="button" data-a="bankMore">اعرض أكتر (${ar(qs.length-shown.length)})</button>`:''}`}},
chat(){return{t:'المساعد الرقمي',h:aiOn()?`<div class="chat" id="chatbox"></div><div style="height:90px"></div>`:`<div class="card" style="text-align:center;padding:50px 30px;max-width:760px;margin:0 auto"><div style="font-size:80px">✨</div><div class="large" style="font-size:36px">نور، مساعدك الرقمي</div><p class="sub">${gx('اربطه','اربطيه')} بأي ذكاء اصطناعي عن طريق مفتاح API، وهو هيتابع معاك من أول ما تفتح، ويشرحلك اللي وقعت فيه بأمثلة من مجال ${esc(dream())||'حلمك'}.</p><button class="btn" type="button" data-a="aiSheet">ضيف المساعد</button></div>`}},
settings(){const p=P(),pv=AI_PROVIDERS[S.ai.provider];
 return{t:'الإعدادات',h:`<div class="large">الإعدادات</div>
 <div class="sec">أنا</div><div class="list"><div class="li tap" data-a="editProfile" style="cursor:pointer"><div class="av">${esc((p.name||'؟').charAt(0))}</div><div class="grow"><b>${esc(call())}</b><small>${gx('ولد','بنت')} • ${gx('نفسه','نفسها')} ${gx('يبقى','تبقى')} ${esc(dream())||'—'}</small></div><span style="color:var(--blue)">تعديل</span></div></div>
 <div class="sec">المساعد الرقمي</div><div class="list">
  <div class="li tap" data-a="aiSheet" style="cursor:pointer"><span class="ic" style="background:#AF52DE">✨</span><div class="grow">مزود الذكاء الاصطناعي<small>${pv?esc(pv.name)+' • '+esc(S.ai.model||pv.model):'مش متوصل'}</small></div><span style="color:var(--blue)">${pv?'تغيير':'ضيف'}</span></div>
  <div class="li"><span class="ic" style="background:#34C759">🔔</span><div class="grow">متابعة تلقائية<small>نور يعلّق أول ما تفتح وبعد كل اختبار</small></div><button type="button" class="sw ${S.ai.auto?'on':''}" data-a="tgAuto" aria-label="متابعة تلقائية"></button></div>
  ${pv?`<div class="li tap" data-a="aiRemove" style="cursor:pointer;color:var(--red)"><span class="ic" style="background:#FF3B30">🗑</span><div class="grow">امسح المفتاح من الجهاز</div></div>`:''}</div>
 <div class="sec">الشكل والأداء</div><div class="list">
  <div class="li"><span class="ic" style="background:#007AFF">🌓</span><div class="grow">المظهر</div><div class="seg">${[['auto','تلقائي'],['light','فاتح'],['dark','غامق']].map(([k,t])=>`<button type="button" class="${S.theme===k?'on':''}" data-a="theme" data-p="${k}">${t}</button>`).join('')}</div></div>
  <div class="li"><span class="ic" style="background:#FF9500">⚡</span><div class="grow">الوضع الخفيف<small>يقفل تأثير الزجاج عشان الأجهزة الضعيفة</small></div><button type="button" class="sw ${S.lite?'on':''}" data-a="tgLite" aria-label="الوضع الخفيف"></button></div></div>
 <div class="sec">التقدم</div><div class="list"><div class="li tap" data-a="resetProg" style="cursor:pointer;color:var(--red)"><span class="ic" style="background:#FF3B30">↺</span><div class="grow">ابدأ من الأول (امسح الإجابات)</div></div><div class="li tap" data-a="clearChat" style="cursor:pointer"><span class="ic" style="background:#8E8E93">💬</span><div class="grow">امسح المحادثة مع نور</div></div></div>
 <p style="text-align:center;color:var(--label2);font-size:16px;margin-top:30px">ذاكرلي • ${ar(L.length)} دروس • ${ar(Q.length)} سؤال</p>`}}
};
VIEWS.chat.after=()=>{if(aiOn()){paintChat();showComposer(true)}};
VIEWS.home.after=()=>{const el=$('#coach');if(el&&!COACH)coach('home',nextLesson().l.title,el)};
VIEWS.result.after=c=>{const g=$('#rg');if(g)requestAnimationFrame(()=>requestAnimationFrame(()=>g.style.strokeDashoffset=g.dataset.off));
 const el=$('#rcoach');if(el&&!c.r.coached){const r=c.r,l=LBY[r.l];c.r.coached=1;coach('result',{t:l.title,k:r.ans.filter(a=>a.ok).length,n:r.ans.length,w:(c.weak||[]).map(kk=>{const[a,b]=kk.split('.');return LBY[a].concepts.find(x=>x.id===b).t}).join('، ')},el).then(()=>{c.r.coachHtml=el.innerHTML})}
 else if(el&&c.r.coachHtml)el.innerHTML=c.r.coachHtml};
function lessonCard(l){const s=lessonStat(l.id);return`<div class="card lesson tap" data-a="openLesson" data-p="${l.id}"><div class="em" style="background:${l.color}22">${l.icon}</div><div style="flex:1;min-width:0"><small>الوحدة ${l.unit===1?'الأولى':'التانية'} • الدرس ${ar(l.num)}</small><h4>${esc(l.title)}</h4><div class="bar"><i style="width:${s.pct}%"></i></div></div>${s.weak.length?`<span class="chip bad">${ar(s.weak.length)}</span>`:s.done===s.n?'<span class="chip ok">✓</span>':''}</div>`}

/* composer */
let COMP=null;
function showComposer(on){if(COMP){COMP.remove();COMP=null}if(!on)return;COMP=document.createElement('form');COMP.className='composer glass';
 COMP.innerHTML=`<textarea rows="1" placeholder="اسأل نور…" aria-label="رسالة"></textarea><button class="send" type="submit" aria-label="ابعت">↑</button>`;document.body.appendChild(COMP);
 const ta=COMP.querySelector('textarea');ta.addEventListener('input',()=>{ta.style.height='auto';ta.style.height=Math.min(ta.scrollHeight,160)+'px'});
 COMP.addEventListener('submit',e=>{e.preventDefault();const t=ta.value.trim();if(!t||TYPING)return;ta.value='';ta.style.height='';askAI(t)})}
const _render=render;render=function(a){_render(a);const v=stack[stack.length-1].v;if(v!=='chat'||!aiOn())showComposer(false)};

/* ===== المساعد: شيت الإعداد ===== */
function aiForm(onDone,inOnb){
 const cur=S.ai.provider||'gemini';
 return`<h2 style="font-size:32px;margin:6px 0">✨ ضيف المساعد الرقمي</h2><p style="color:var(--label2);font-size:19px;margin:0 0 10px">اختار المزود، وحط مفتاح الـ API بتاعك.</p>
 <div class="pick three" id="pvs">${Object.entries(AI_PROVIDERS).map(([k,v])=>`<button type="button" class="pk ${k===cur?'on':''}" data-pv="${k}" style="min-height:96px"><span style="font-size:30px">${v.icon}</span>${esc(v.name)}</button>`).join('')}</div>
 <div id="pvhint" class="note" style="background:rgba(0,122,255,.09)"></div>
 <div id="baseWrap"><label class="lb">رابط السيرفر</label><input class="field" id="aiBase" dir="ltr" placeholder="https://.../v1" value="${esc(S.ai.base)}"></div>
 <label class="lb">مفتاح API</label><input class="field" id="aiKey" type="password" dir="ltr" autocomplete="off" placeholder="sk-... / AIza..." value="${esc(S.ai.key)}">
 <label class="lb">الموديل</label><input class="field" id="aiModel" dir="ltr" value="${esc(S.ai.model)}">
 <div class="note">🔐 المفتاح بيتحفظ على الجهاز ده بس وبيتبعت للمزود مباشرة. ماتستخدمش مفتاح مهم أو عليه فلوس كتير، وماتشاركش التطبيق والمفتاح جواه.</div>
 <div id="aiMsg" style="margin-top:12px;font-size:18px;min-height:28px"></div>
 <div class="obnav"><button class="btn gray" type="button" id="aiTest">جرّب الاتصال</button><button class="btn" type="button" id="aiSave">${inOnb?'احفظ وكمّل':'احفظ'}</button></div>`;
}
function wireAI(root,onDone){
 let pv=S.ai.provider||'gemini';
 const sync=()=>{root.querySelectorAll('[data-pv]').forEach(b=>b.classList.toggle('on',b.dataset.pv===pv));const d=AI_PROVIDERS[pv];
  root.querySelector('#pvhint').textContent=d.hint||('الموديل الافتراضي: '+(d.model||'اكتبه بنفسك'));root.querySelector('#baseWrap').style.display=pv==='custom'?'':'none';
  const m=root.querySelector('#aiModel');if(!m.value||Object.values(AI_PROVIDERS).some(x=>x.model===m.value))m.value=d.model;};
 root.querySelectorAll('[data-pv]').forEach(b=>b.addEventListener('click',()=>{pv=b.dataset.pv;sync()}));sync();
 const read=()=>({provider:pv,key:root.querySelector('#aiKey').value.trim(),model:root.querySelector('#aiModel').value.trim(),base:root.querySelector('#aiBase').value.trim(),auto:S.ai.auto!==false});
 const msg=(t,c)=>{const m=root.querySelector('#aiMsg');m.textContent=t;m.style.color=c||''};
 root.querySelector('#aiTest').addEventListener('click',async()=>{const c=read();msg('بجرّب…');try{const o=await callAI(c,'رد بكلمة واحدة بالمصري.',[{role:'user',content:'قول أهلا'}]);msg('✅ شغال! رد: '+o.slice(0,60),'var(--green)')}catch(e){msg('❌ '+e.message.slice(0,160),'var(--red)')}});
 root.querySelector('#aiSave').addEventListener('click',()=>{const c=read();if(!c.key&&pv!=='custom'){msg('حط المفتاح الأول','var(--red)');return}S.ai=c;COACH=null;save();onDone&&onDone()});
}

/* ===== الترحيب ===== */
let OB={step:0,name:'',gender:'',goal:'',goalText:''};
function onb(){const o=$('#onb');o.classList.remove('hidden');const st=OB.step,N=6;
 const dots=`<div class="steps">${Array.from({length:N},(_,i)=>`<i class="${i===st?'on':''}"></i>`).join('')}</div>`;
 const f=OB.gender==='f';let h='';
 if(st===0)h=`<div class="big">📘</div><h1>أهلًا بيك في ذاكرلي</h1><p class="l">هنذاكر كمبيوتر تانية إعدادي بطريقة جديدة: هنسألك الأول، وبعدين نشرحلك بس اللي محتاجه — بالمصري ومن غير رغي.</p><div class="obnav"><button class="btn" type="button" data-o="next">يلا بينا ←</button></div>`;
 if(st===1)h=`<div class="big">👋</div><h1>اسمك إيه؟</h1><p class="l">عشان أناديك باسمك.</p><input class="field" id="obName" maxlength="24" placeholder="اكتب اسمك" value="${esc(OB.name)}" style="min-height:72px;font-size:26px"><div class="obnav"><button class="btn gray" type="button" data-o="prev">رجوع</button><button class="btn" type="button" data-o="name">التالي ←</button></div>`;
 if(st===2)h=`<div class="big">🙂</div><h1>أهلًا ${esc(OB.name)}! إنت…</h1><p class="l">عشان أكلمك صح.</p><div class="pick"><button type="button" class="pk ${OB.gender==='m'?'on':''}" data-o="g" data-v="m"><span>👦</span>ولد</button><button type="button" class="pk ${OB.gender==='f'?'on':''}" data-o="g" data-v="f"><span>👧</span>بنت</button></div><div class="obnav"><button class="btn gray" type="button" data-o="prev">رجوع</button></div>`;
 if(st===3)h=`<div class="big">🚀</div><h1>${f?'عايزة تبقي':'عايز تبقى'} إيه لما ${f?'تكبري':'تكبر'}؟</h1><p class="l">هنناديك بلقبك من النهارده 😉</p><div class="pick three">${GOALS.map(g=>`<button type="button" class="pk ${OB.goal===g.id?'on':''}" data-o="goal" data-v="${g.id}"><span>${g.e}</span>${f?g.f:g.m}${g.tm?`<small>يا ${f?g.tf:g.tm} ${esc(OB.name)}</small>`:''}</button>`).join('')}</div>
 <div id="otherW" style="display:${OB.goal==='other'?'':'none'}"><input class="field" id="obOther" placeholder="${f?'عايزة':'عايز'} تبقى إيه؟" value="${esc(OB.goalText)}" style="margin-top:14px"></div>
 <div class="obnav"><button class="btn gray" type="button" data-o="prev">رجوع</button><button class="btn" type="button" data-o="goalNext" ${OB.goal?'':'disabled'}>التالي ←</button></div>`;
 if(st===4)h=aiForm(null,true)+`<button class="btn gray w" type="button" data-o="skipAI" style="margin-top:12px">بعدين، من غير مساعد</button>`;
 if(st===5){S.profile={name:OB.name,gender:OB.gender,goal:OB.goal,goalText:OB.goalText};h=`<div class="big">🎉</div><h1>جاهزين ${esc(call())}!</h1><p class="l">${aiOn()?'نور (مساعدك) هيتابع معاك خطوة بخطوة.':'تقدر تضيف المساعد بعدين من الإعدادات.'}<br>هنبدأ دايمًا بالأسئلة، واللي هتقع فيه بس هو اللي هنشرحه.</p><div class="obnav"><button class="btn green" type="button" data-o="done">ابدأ المذاكرة ←</button></div>`}
 o.innerHTML=`<div class="ob glass">${dots}${h}</div>`;
 if(st===1){const i=$('#obName');i.focus();i.addEventListener('keydown',e=>{if(e.key==='Enter')obAct('name')})}
 if(st===4)wireAI(o,()=>{OB.step=5;onb()});
}
function obAct(a,v){
 if(a==='next'){OB.step++;onb()}
 else if(a==='prev'){OB.step--;onb()}
 else if(a==='name'){const n=$('#obName').value.trim();if(!n){$('#obName').classList.add('shake');setTimeout(()=>$('#obName')&&$('#obName').classList.remove('shake'),400);return}OB.name=n;OB.step=2;onb()}
 else if(a==='g'){OB.gender=v;setTimeout(()=>{OB.step=3;onb()},180);onb()}
 else if(a==='goal'){OB.goal=v;onb();if(v==='other')setTimeout(()=>$('#obOther')&&$('#obOther').focus(),50)}
 else if(a==='goalNext'){if(OB.goal==='other'){OB.goalText=($('#obOther').value||'').trim()}OB.step=S.onb?5:4;onb()}
 else if(a==='skipAI'){OB.step=5;onb()}
 else if(a==='done'){S.onb=true;save();$('#onb').classList.add('hidden');$('#onb').innerHTML='';$('#app').hidden=false;COACH=null;setTab('home')}
}

/* ===== الأحداث ===== */
document.addEventListener('click',e=>{
 const ob=e.target.closest('[data-o]');if(ob){obAct(ob.dataset.o,ob.dataset.v);return}
 const el=e.target.closest('[data-a]');if(!el)return;const a=el.dataset.a,p=el.dataset.p;const cur=stack[stack.length-1];
 switch(a){
 case'tab':setTab(p);break;
 case'openLesson':go('lesson',{l:p});break;
 case'startDiag':startQuiz(p,'diag');break;
 case'startWeak':startQuiz(p,'weak');break;
 case'ans':answer(+p);break;
 case'next':nextQ();break;
 case'why':{const q=QZ.list[QZ.i].q;const corr=q.k==='tf'?(q.a===1?'صح':'غلط'):q.o[0];aiAsk('✨ ليه كده؟',`فهمني باختصار ليه إجابة السؤال ده هي "${corr}":\n${q.q}`);break}
 case'learnWeak':{const r=cur.r;go('learn',{l:r.l,ids:cur.weak,i:0,missed:r.ans.filter(x=>!x.ok).map(x=>x.id)});break}
 case'learnOne':{const[l,c]=p.split('|');go('learn',{l,ids:[cKey(l,c)],i:0,missed:Object.keys(S.qs).filter(id=>S.qs[id]===0).map(Number)});break}
 case'learnNext':cur.i++;render('push');break;
 case'retry':QZ_RETRY=cur.ids;startQuiz(cur.ids[0].split('.')[0],'retry');break;
 case'aiExplain':{const[l,c]=p.split('|');const x=LBY[l].concepts.find(z=>z.id===c);aiAsk(x.e+' '+x.t,`مش فاهم "${x.t}" في درس ${LBY[l].title}. اشرحهالي تاني بطريقة تانية خالص وبمثال من مجال ${dream()||'الحياة'}.`);break}
 case'nextLesson':{const i=L.findIndex(x=>x.id===p);setTab('lessons');go('lesson',{l:L[(i+1)%L.length].id});break}
 case'sumOf':if(cur.v==='sum'){cur.l=p;render(null)}else{tab='sum';stack=[{v:'sum',l:p}];render('fade')}break;
 case'bankOf':if(cur.v==='bank'){cur.l=p;cur.more=0;render(null)}else{tab='bank';stack=[{v:'bank',l:p}];render('fade')}break;
 case'bankK':cur.k=p;cur.more=0;render(null);break;
 case'bankMore':{const y=$('#scroller').scrollTop;cur.more=(cur.more||30)+30;render(null);$('#scroller').scrollTop=y;break}
 case'bankAll':{let qs=Q.filter(q=>(!cur.l||cur.l==='all'||q.l===cur.l)&&(!cur.k||cur.k==='all'||q.k===cur.k));qs=shuffle(qs).slice(0,20);startQuiz(qs[0].l,'bank',qs);break}
 case'bankOne':{const q=QBY[+p];startQuiz(q.l,'bank',[q]);break}
 case'aiSheet':openSheet(aiForm(),s=>wireAI(s,()=>{closeSheet();toast('✅ اتحفظ — نور جاهز');render(null)}));break;
 case'closeSheet':closeSheet();break;
 case'aiRemove':S.ai={provider:'',key:'',model:'',base:'',auto:S.ai.auto};save();toast('اتمسح المفتاح');render(null);break;
 case'tgAuto':S.ai.auto=!S.ai.auto;save();render(null);break;
 case'tgLite':S.lite=!S.lite;save();applyLook();render(null);break;
 case'theme':S.theme=p;save();applyLook();render(null);break;
 case'resetProg':if(confirm('متأكد؟ كل الإجابات هتتمسح.')){S.qs={};save();toast('اتمسح التقدم');render(null)}break;
 case'clearChat':S.chat=[];save();toast('اتمسحت المحادثة');break;
 case'sugg':askAI(p);break;
 case'editProfile':OB={step:1,name:P().name,gender:P().gender,goal:P().goal,goalText:P().goalText||''};S.onb=true;$('#app').hidden=true;onb();break;
 }
});
$('#backBtn').addEventListener('click',()=>{const cur=stack[stack.length-1];if(cur.v==='quiz'&&QZ&&QZ.ans.length&&!confirm('تخرج من الاختبار؟'))return;if(cur.v==='quiz')QZ=null;back()});
$('#aiBtn').addEventListener('click',()=>{if(aiOn())setTab('chat');else openSheet(aiForm(),s=>wireAI(s,()=>{closeSheet();toast('✅ اتحفظ — نور جاهز');render(null)}))});
document.addEventListener('keydown',e=>{if(e.key==='Escape')back()});

/* ===== الشكل ===== */
const mq=window.matchMedia('(prefers-color-scheme: dark)');
function applyLook(){const d=S.theme==='dark'||(S.theme==='auto'&&mq.matches);document.documentElement.classList.toggle('dark',d);document.documentElement.classList.toggle('lite',!!S.lite);
 const m=document.querySelector('meta[name=theme-color]');m&&m.setAttribute('content',d?'#000000':'#F2F2F7')}
mq.addEventListener&&mq.addEventListener('change',applyLook);
applyLook();

if(S.onb&&S.profile){$('#app').hidden=false;render('fade')}else onb();
/* فحص سلاسة تلقائي أول مرة: لو الجهاز مش ملاحق نشغّل الوضع الخفيف */
if(S.fpsChecked===undefined){setTimeout(()=>{let n=0;const s0=performance.now();(function f(){n++;if(performance.now()-s0<1500)requestAnimationFrame(f);else{const fps=n/1.5;S.fpsChecked=Math.round(fps);if(fps<40&&!S.lite){S.lite=true;applyLook();toast('⚡ شغّلت الوضع الخفيف عشان يبقى أسرع')}save()}})()},1200)}
window.__Z={S,L,Q,lessonStat,mastery};
})();

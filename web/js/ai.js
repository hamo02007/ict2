// ربط المساعد الرقمي بأي مزود عن طريق API — الطلب بيروح من الجهاز للمزود مباشرة
window.AI_PROVIDERS={
 gemini:{name:'Google Gemini',icon:'✦',model:'gemini-2.0-flash',hint:'مفتاح من aistudio.google.com — فيه خطة مجانية'},
 openai:{name:'OpenAI (ChatGPT)',icon:'◎',model:'gpt-4o-mini',base:'https://api.openai.com/v1'},
 openrouter:{name:'OpenRouter',icon:'⇄',model:'openai/gpt-4o-mini',base:'https://openrouter.ai/api/v1',hint:'فيه موديلات مجانية آخرها :free'},
 groq:{name:'Groq',icon:'⚡',model:'llama-3.3-70b-versatile',base:'https://api.groq.com/openai/v1',hint:'سريع جدًا وفيه خطة مجانية'},
 anthropic:{name:'Anthropic Claude',icon:'✺',model:'claude-3-5-haiku-latest'},
 custom:{name:'سيرفر تاني (OpenAI-compatible)',icon:'⚙︎',model:'',base:''}
};
window.callAI=async function(cfg,system,msgs,signal){
 const p=cfg.provider, key=(cfg.key||'').trim(), model=(cfg.model||AI_PROVIDERS[p].model).trim();
 if(!key && p!=='custom') throw new Error('مفيش مفتاح API');
 let r,j;
 const chk=async r=>{let t=await r.text();let d;try{d=JSON.parse(t)}catch(e){d=null}
   if(!r.ok){const m=d&&(d.error&&(d.error.message||d.error))||t.slice(0,200);throw new Error('('+r.status+') '+(typeof m==='string'?m:JSON.stringify(m)))}return d};
 if(p==='gemini'){
  r=await fetch('https://generativelanguage.googleapis.com/v1beta/models/'+encodeURIComponent(model)+':generateContent?key='+encodeURIComponent(key),{method:'POST',signal,headers:{'Content-Type':'application/json'},
   body:JSON.stringify({systemInstruction:{parts:[{text:system}]},contents:msgs.map(m=>({role:m.role==='assistant'?'model':'user',parts:[{text:m.content}]})),generationConfig:{temperature:.7,maxOutputTokens:900}})});
  j=await chk(r);return (j.candidates&&j.candidates[0]&&j.candidates[0].content&&j.candidates[0].content.parts||[]).map(x=>x.text||'').join('')||'…';
 }
 if(p==='anthropic'){
  r=await fetch('https://api.anthropic.com/v1/messages',{method:'POST',signal,headers:{'Content-Type':'application/json','x-api-key':key,'anthropic-version':'2023-06-01','anthropic-dangerous-direct-browser-access':'true'},
   body:JSON.stringify({model,max_tokens:900,system,messages:msgs})});
  j=await chk(r);return (j.content||[]).map(x=>x.text||'').join('')||'…';
 }
 const base=(p==='custom'?cfg.base:AI_PROVIDERS[p].base||'').replace(/\/+$/,'');
 if(!base) throw new Error('اكتب رابط السيرفر');
 const h={'Content-Type':'application/json'};if(key)h.Authorization='Bearer '+key;
 if(p==='openrouter'){h['HTTP-Referer']='https://github.com';h['X-Title']='Zakerly'}
 r=await fetch(base+'/chat/completions',{method:'POST',signal,headers:h,body:JSON.stringify({model,temperature:.7,max_tokens:900,messages:[{role:'system',content:system}].concat(msgs)})});
 j=await chk(r);return j.choices&&j.choices[0]&&j.choices[0].message&&j.choices[0].message.content||'…';
};

import {collection,onSnapshot} from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js';
import {faculty} from '/faculty.js?v=planner1';
const questionBank=[
  {q:'أي هجوم بالذكاء الاصطناعي ينشئ وسائط مزيفة شديدة الواقعية؟',o:['Adversarial AI','AI Social Engineering','Dark AI','Deepfake'],a:3,e:'الـ Deepfake يركّب صورة أو صوتًا أو فيديو مزيفًا بشكل واقعي.'},
  {q:'أي هجوم قد يؤدي إلى انهيار النظام أو تصعيد الصلاحيات؟',o:['Phishing','Buffer overflow','Credential stuffing','SQL injection'],a:1,e:'تجاوز سعة الذاكرة قد يغيّر مسار التنفيذ ويؤدي إلى تصعيد الصلاحيات.'},
  {q:'استعادة البيانات من النسخ الاحتياطية بعد هجوم فدية مثال على:',o:['Preventative Control','Corrective Control','Detective Control','Recovery Control'],a:3,e:'ضابط الاستعادة يعيد الخدمة والبيانات بعد وقوع الحادث.'},
  {q:'أي خيار يمثل هجومًا نشطًا؟',o:['Traffic analysis','Packet observation','Credential monitoring','Modification to the data'],a:3,e:'الهجوم النشط يغيّر البيانات أو يؤثر في الخدمة.'},
  {q:'ما الخاصية التي تصف الهجوم السلبي؟',o:['Observation without changing the data','Data alteration','Service disruption','Resource exhaustion'],a:0,e:'الهجوم السلبي يراقب المعلومات دون تعديلها.'},
  {q:'فحص أن تكون علامة الطالب بين 0 و100 يسمى:',o:['Consistency validation','Data size validation','Format validation','Range validation'],a:3,e:'التحقق من الحدود الدنيا والعليا هو Range validation.'},
  {q:'أي هجوم يستخدم كلمة مرور شائعة واحدة ضد حسابات متعددة؟',o:['Credential stuffing','Brute force','Dictionary attack','Password spraying'],a:3,e:'Password spraying يجرّب كلمة شائعة واحدة على حسابات كثيرة.'},
  {q:'الميزة الأساسية لإخفاء المعلومات (Steganography) مقارنة بالتشفير هي أن:',o:['الرسالة لا تجذب الانتباه لأنها مخفية داخل ملف آخر','تستخدم خوارزميات رياضية أقوى','لا تحتاج مفتاحًا لفك التشفير','تعمل فقط مع الملفات الصوتية'],a:0,e:'الرسالة تكون مخفية داخل وسيط ظاهر بدل أن تبدو كنص مشفّر.'},
  {q:'تحويل plaintext إلى ciphertext يسمى:',o:['Unscrambling','Deciphering','Restoring plaintext','Enciphering or encryption'],a:3,e:'التشفير هو تحويل النص الصريح إلى نص مشفّر.'},
  {q:'أي تقنية تستبدل البيانات الحساسة بقيم وهمية واقعية من جدول محدد؟',o:['Shuffling','Substitution','Encryption','Hashing'],a:1,e:'Substitution تستبدل القيمة بقيمة أخرى محافظة على شكل البيانات.'}
];
const planData={
  DA:[['المتطلبات',['STAT 101','MATH 101','MATH 241','CS 142']],['الأساسيات',['DA 201','DA 202','DA 210','DA 220','DA 240','DA 253']],['التخصص',['DA 330','DA 340','DA 350','DA 360','DA 370','DA 380']],['الاختيارية والتخرج',['DA 450','DA 460','DA 470','DA 480','DA 498','DA 499']]],
  DRG:[['المتطلبات',['MATH 101','CS 142','CS 130','CS 111']],['الأساسيات',['DRG 201','DRG 202','DRG 210','DRG 220','DRG 253']],['التخصص',['DRG 302','DRG 310','DRG 330','DRG 350','DRG 360','DRG 420']],['الاختيارية والتخرج',['DRG 430','DRG 440','DRG 450','DRG 460','DRG 492','DRG 498','DRG 499']]],
  BIT:[['المتطلبات',['STAT 111','MATH 101','CS 142','CYS 230']],['الأساسيات',['BIT 201','BIT 221','BIT 250','BIT 332','BIT 370','BIT 381']],['التخصص',['BIT 364','BIT 370L','BIT 385','BIT 461','BIT 481','BIT 483']],['الاختيارية والتخرج',['BIT 484','BIT 490','BIT 497','BIT 498','BIT 499']]],
  CS:[['المتطلبات',['STAT 111','MATH 101','MATH 102','CS 142']],['الأساسيات',['CS 130','CS 210','CS 220','CS 253','CS 260','CS 332']],['التخصص',['CS 310','CS 342','CS 355','CS 360','CS 376','CS 432']],['الاختيارية والتخرج',['CS 433','CS 440','CS 470','CS 480','CS 492','CS 497','CS 498','CS 499']]],
  CIS:[['المتطلبات',['STAT 111','MATH 101','CS 142','CYS 230']],['الأساسيات',['CIS 111','CIS 120','CIS 210','CIS 214','CIS 253','CIS 260','CIS 332']],['التخصص',['CIS 340','CIS 350','CIS 360','CIS 367','CIS 382','CIS 440','CIS 468']],['الاختيارية والتخرج',['CIS 450','CIS 464','CIS 470','CIS 480','CIS 492','CIS 498','CIS 499']]],
  CSE:[['المتطلبات',['STAT 111','MATH 101','CS 142','CYS 230']],['الأساسيات',['CSE 210','CSE 220','CSE 230','CSE 240','CSE 253','CSE 260']],['التخصص',['CSE 310','CSE 315','CSE 330','CSE 340','CSE 350','CSE 360','CSE 370']],['الاختيارية والتخرج',['CSE 380','CSE 430','CSE 433','CSE 440','CSE 460','CSE 480','CSE 498','CSE 499']]]
};
const formatDate=value=>new Intl.DateTimeFormat('ar-JO',{dateStyle:'medium',timeStyle:'short'}).format(value);
const decode=base64=>Uint8Array.from(atob(base64),x=>x.charCodeAt(0));
export async function encodeFile(file){
  const url=await new Promise((resolve,reject)=>{
    const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=reject;reader.readAsDataURL(file);
  });
  return url.split(',')[1];
}
function controls(node){
  function button(title,run,attributes={}){
    const b=node('button',title,{type:'button',...attributes});b.onclick=run;return b;
  }
  function field(parent,title,name,tag='input',attrs={}){
    const label=node('label',title);
    const input=node(tag,'',{name,...attrs});
    label.append(input);parent.append(label);return input;
  }
  function select(parent,title,name,options){
    const input=field(parent,title,name,'select',{required:''});
    for(const [key,label] of options)input.append(node('option',label,{value:key}));
    return input;
  }
  function form(parent,label,run,options={}){
    const form=node('form'), status=node('p','',{role:'status','aria-live':'polite',class:'status'});
    parent.append(form,status);
    const finish=()=>{
      const send=node('button',label,{type:'submit',class:'primary'});
      form.append(send);
      form.onsubmit=async event=>{
        event.preventDefault();send.disabled=true;status.textContent='';
        try{const info=await run(new FormData(form));status.dataset.error='false';status.textContent=info||'تم الحفظ.';if(options.reset!==false)form.reset();}
        catch(error){status.dataset.error='true';status.textContent=error.message||'تعذّر تنفيذ الطلب.';}
        finally{send.disabled=false;}
      };
    };
    return {form,finish};
  }
  return {button,field,select,form};
}
export function communityPanel({main,user,db,community,reminderRequest,node,names,alarmNav,alarmArea,before}){
  const c=controls(node), wrapper=node('section','',{class:'study-section'});
  const nav=node('nav','',{'aria-label':'أدوات الطالب'}), pane=node('section','',{class:'admin-card',hidden:''});
  wrapper.append(node('h2','أدوات الدراسة'),nav,pane);
  if(before?.parentNode)before.parentNode.insertBefore(wrapper,before);else main.append(wrapper);
  const reminders=collection(db,'students',user.uid,'reminders');
  let activePanel='';
  const tab=(id,title,render)=>{
    const button=c.button(title,()=>{
      activePanel=id;pane.hidden=false;
      for(const b of nav.children)b.setAttribute('aria-pressed',String(b===button));
      pane.replaceChildren(node('h3',title));render();
    });
    nav.append(button);return button;
  };
  const alarmPane=node('section','',{id:'exam-reminders',hidden:''});
  const alarmCard=node('div','',{class:'admin-card'});
  alarmPane.append(alarmCard);
  const notices=node('div','',{role:'status','aria-live':'polite'});
  alarmArea.append(notices,alarmPane);
  const alarmButton=c.button('التنبيهات',()=>{
    alarmPane.hidden=!alarmPane.hidden;
    alarmButton.setAttribute('aria-expanded',String(!alarmPane.hidden));
    if(!alarmPane.hidden)drawAlarms(list);
  },{'aria-expanded':'false','aria-controls':'exam-reminders'});
  alarmNav.append(alarmButton);
  alarmCard.append(node('h3','منبّه الامتحانات'));
  const pushStatus=node('p','',{class:'muted',role:'status'});
  const supported='serviceWorker' in navigator&&'PushManager' in window&&'Notification' in window;
  const registration=supported?navigator.serviceWorker.register('/reminder-sw.js').catch(()=>null):Promise.resolve(null);
  const pushConfig=reminderRequest({action:'config'}).catch(()=>null);
  const enable=c.button('فعّل إشعارات الجهاز',async()=>{
    enable.disabled=true;
    try{
      if(await Notification.requestPermission()!=='granted')throw new Error('اسمح بالإشعارات من إعدادات المتصفح.');
      const [worker,config]=await Promise.all([registration,pushConfig]);
      if(!worker||!config?.publicKey)throw new Error('إشعارات الجهاز غير متاحة حاليًا.');
      const active=await navigator.serviceWorker.ready;
      const subscription=await active.pushManager.getSubscription()??await active.pushManager.subscribe({
        userVisibleOnly:true,applicationServerKey:decode(config.publicKey.replace(/-/g,'+').replace(/_/g,'/'))
      });
      await reminderRequest({action:'enable',subscription:subscription.toJSON()});
      pushStatus.textContent='إشعارات الموقع مفعّلة على هذا الجهاز.';
    }catch(error){pushStatus.textContent=error.message||'تعذّر تفعيل إشعارات الجهاز.';}
    finally{enable.disabled=false;}
  });
  const disable=c.button('أوقف إشعارات الجهاز',async()=>{
    disable.disabled=true;
    try{
      const worker=await registration;
      const subscription=await worker?.pushManager.getSubscription();
      if(subscription){
        await reminderRequest({action:'disable',endpoint:subscription.endpoint});
        await subscription.unsubscribe();
      }
      pushStatus.textContent='إشعارات الموقع متوقفة على هذا الجهاز.';
    }catch{pushStatus.textContent='تعذّر إيقاف إشعارات الجهاز.';}
    finally{disable.disabled=false;}
  });
  if(supported){
    const actions=node('div','',{class:'study-actions'});
    actions.append(enable,disable);alarmCard.append(actions);
  }else pushStatus.textContent='على iPhone أو iPad، أضف الموقع إلى الشاشة الرئيسية وافتحه من هناك لتفعيل الإشعارات.';
  alarmCard.append(pushStatus);
  const draft=c.form(alarmCard,'حفظ الموعد',async values=>{
    const at=new Date(values.get('at')).getTime();
    if(!Number.isFinite(at)||at<=Date.now())throw new Error('اختر موعدًا في المستقبل.');
    await reminderRequest({action:'save',title:values.get('title').trim(),at,lead:Number(values.get('lead'))});
    return 'تم حفظ الموعد.';
  });
  c.field(draft.form,'عنوان الامتحان أو الكويز','title','input',{required:'',maxlength:'120'});
  c.field(draft.form,'الموعد','at','input',{required:'',type:'datetime-local'});
  c.select(draft.form,'ذكّرني قبل الموعد بـ','lead',[[15,'١٥ دقيقة'],[30,'٣٠ دقيقة'],[60,'ساعة'],[1440,'يوم']]);
  draft.finish();
  const list=node('div');
  alarmCard.append(list);
  let alarms=[];
  const seen=new Set();
  function check(){
    const now=Date.now();
    for(const row of alarms)if(row.at>now&&row.at-row.lead*60000<=now&&!seen.has(row.id)){
      seen.add(row.id);
      const alert=node('p','اقترب موعد «'+row.title+'» — '+formatDate(row.at),{class:'status'});
      notices.append(alert);
    }
    if(!alarmPane.hidden)drawAlarms(list);
  }
  function drawAlarms(list){
    const now=Date.now();
    list.replaceChildren();
    if(!alarms.length)list.append(node('p','ما عندك مواعيد محفوظة.',{class:'muted'}));
    for(const row of alarms){
      const left=Math.ceil((row.at-now)/60000);
      const timer=left<=0?'انتهى الموعد':Math.floor(left/1440)+' يوم، '+Math.floor((left%1440)/60)+' ساعة، '+left%60+' دقيقة';
      const line=node('div','',{class:'admin-row'});
      line.append(node('span',row.title+' · '+formatDate(row.at)+' · '+timer),c.button('إزالة',async()=>{
        try{await reminderRequest({action:'remove',id:row.id});}catch{notices.append(node('p','تعذّر إزالة الموعد.',{class:'status','data-error':'true'}));}
      }));
      list.append(line);
    }
  }
  const unsubscribe=onSnapshot(reminders,snapshot=>{
    alarms=snapshot.docs.map(x=>({id:x.id,...x.data()})).sort((a,b)=>a.at-b.at);check();
  },()=>notices.append(node('p','تعذّر تحميل مواعيدك.',{class:'status','data-error':'true'})));
  const timer=setInterval(check,30000);
  window.addEventListener('pagehide',e=>{if(!e.persisted){unsubscribe();clearInterval(timer);}},{once:true});
  let plannerCache=null, plannerTimer=null;
  const plannerRequest=async op=>{
    if(!plannerCache)plannerCache=await community({action:'planner',op:'list'});
    return plannerCache;
  };
  const plannerSave=async payload=>{const result=await community({action:'planner',...payload});plannerCache=null;return result;};
  const countdown=at=>{
    const minutes=Math.round((Number(at)-Date.now())/60000), absolute=Math.abs(minutes);
    if(minutes<0)return 'منذ '+Math.floor(absolute/1440)+' يوم و'+Math.floor((absolute%1440)/60)+' ساعة';
    return 'بعد '+Math.floor(minutes/1440)+' يوم و'+Math.floor((minutes%1440)/60)+' ساعة و'+(minutes%60)+' دقيقة';
  };
  const clearPlannerTimer=()=>{if(plannerTimer){clearInterval(plannerTimer);plannerTimer=null;}};
  tab('planner-exams','الامتحانات والمواعيد',()=>{
    clearPlannerTimer();
    const draft=c.form(pane,'حفظ الموعد',async values=>{
      const at=new Date(values.get('at')).getTime();
      if(!Number.isFinite(at))throw new Error('اختر التاريخ والوقت.');
      await plannerSave({op:'saveExam',title:values.get('title'),subject:values.get('subject'),kind:values.get('kind'),at,location:values.get('location'),link:values.get('link')});
      await draw();return 'تم حفظ الموعد لحسابك.';
    });
    c.field(draft.form,'اسم الامتحان أو الموعد','title','input',{required:'',maxlength:'120'});
    c.field(draft.form,'المادة','subject','input',{required:'',maxlength:'120'});
    c.select(draft.form,'النوع','kind',[['exam','امتحان'],['quiz','كويز'],['assignment','تسليم واجب'],['important','موعد مهم']]);
    c.field(draft.form,'التاريخ والوقت','at','input',{required:'',type:'datetime-local'});
    c.field(draft.form,'القاعة','location','input',{maxlength:'120',placeholder:'مثال: قاعة 204 أو أونلاين'});
    c.field(draft.form,'الرابط (اختياري)','link','input',{type:'url',maxlength:'300',placeholder:'https://...'});
    draft.finish();
    const content=node('div');pane.append(content);
    async function draw(){
      const data=await plannerRequest();content.replaceChildren();
      if(!data.exams.length)content.append(node('p','لا توجد مواعيد محفوظة بعد.',{class:'muted'}));
      data.exams.forEach(row=>{
        const line=node('div','',{class:'admin-row'}), place=row.location||(row.link?'رابط إلكتروني':'');
        const text=node('span',row.title+' · '+row.subject+' · '+formatDate(row.at)+' · '+countdown(row.at)+(place?' · '+place:''));
        const remove=c.button('حذف',async()=>{remove.disabled=true;await plannerSave({op:'deleteExam',id:row.id});await draw();});
        line.append(text,remove);if(row.link)line.append(node('a','فتح الرابط',{href:row.link,target:'_blank',rel:'noopener'}));content.append(line);
      });
    }
    draw().catch(()=>content.append(node('p','تعذّر تحميل مواعيدك.',{class:'status','data-error':'true'})));
    plannerTimer=setInterval(()=>{if(activePanel==='planner-exams')draw().catch(()=>{});},30000);
  });
  tab('planner-schedule','جدول المحاضرات واللابات',()=>{
    clearPlannerTimer();
    const draft=c.form(pane,'حفظ الحصة',async values=>{await plannerSave({op:'saveSchedule',subject:values.get('subject'),section:values.get('section'),days:values.get('days'),start:values.get('start'),end:values.get('end'),location:values.get('location'),instructor:values.get('instructor')});await draw();return 'تم حفظ الحصة لحسابك.';});
    c.field(draft.form,'المادة','subject','input',{required:'',maxlength:'120'});c.field(draft.form,'الشعبة (اختياري)','section','input',{maxlength:'40'});c.field(draft.form,'الأيام','days','input',{required:'',maxlength:'100',placeholder:'الأحد والثلاثاء'});
    c.field(draft.form,'وقت البداية','start','input',{required:'',type:'time'});c.field(draft.form,'وقت النهاية','end','input',{required:'',type:'time'});c.field(draft.form,'القاعة','location','input',{required:'',maxlength:'120'});c.field(draft.form,'اسم المدرس (اختياري)','instructor','input',{maxlength:'120'});draft.finish();
    const content=node('div');pane.append(content);
    async function draw(){const data=await plannerRequest();content.replaceChildren();if(!data.schedules.length)content.append(node('p','لا يوجد جدول محفوظ بعد.',{class:'muted'}));data.schedules.forEach(row=>{const line=node('div','',{class:'admin-row'});line.append(node('span',row.subject+(row.section?' · شعبة '+row.section:'')+' · '+row.days+' · '+row.start+'–'+row.end+' · '+row.location+(row.instructor?' · '+row.instructor:'')),c.button('حذف',async()=>{await plannerSave({op:'deleteSchedule',id:row.id});await draw();}));content.append(line);});}
    draw().catch(()=>content.append(node('p','تعذّر تحميل جدولك.',{class:'status','data-error':'true'})));
  });
  tab('planner-gpa','حساب المعدل من 100',()=>{
    clearPlannerTimer();
    const baseDraft=c.form(pane,'حفظ المعدل السابق',async values=>{await plannerSave({op:'saveBase',gpa:values.get('baseGpa'),hours:values.get('baseHours')});await draw();return 'تم حفظ معدلك السابق وساعاتك السابقة.';},{reset:false});
    const baseGpa=c.field(baseDraft.form,'المعدل التراكمي السابق من 100','baseGpa','input',{required:'',type:'number',min:'0',max:'100',step:'0.01'});
    const baseHours=c.field(baseDraft.form,'الساعات المجتازة سابقًا','baseHours','input',{required:'',type:'number',min:'0',max:'500',step:'1'});baseDraft.finish();
    const draft=c.form(pane,'حفظ العلامة',async values=>{await plannerSave({op:'saveGrade',subject:values.get('subject'),code:values.get('code'),hours:values.get('hours'),grade:values.get('grade'),term:values.get('term')});await draw();return 'تم حفظ العلامة.';});
    c.field(draft.form,'اسم المادة','subject','input',{required:'',maxlength:'120'});c.field(draft.form,'رمز المادة (اختياري)','code','input',{maxlength:'30'});c.field(draft.form,'عدد الساعات','hours','input',{required:'',type:'number',min:'1',max:'20',step:'1'});c.field(draft.form,'العلامة من 100','grade','input',{required:'',type:'number',min:'0',max:'100',step:'0.01'});c.field(draft.form,'الفصل الدراسي','term','input',{required:'',maxlength:'60',placeholder:'مثال: 2026/2027 - الأول'});draft.finish();
    const content=node('div');pane.append(content);
    async function draw(){
      const data=await plannerRequest(), grades=data.grades, base=data.base||{};
      baseGpa.value=base.gpa??'';baseHours.value=base.hours??'';
      content.replaceChildren();
      const terms=[...new Set(grades.map(x=>x.term).filter(Boolean))];
      const latestTerm=grades.slice().sort((a,b)=>(b.createdAt||0)-(a.createdAt||0))[0]?.term||terms[terms.length-1];
      const current=grades.filter(x=>x.term===latestTerm), currentHours=current.reduce((s,x)=>s+Number(x.hours||0),0), currentPoints=current.reduce((s,x)=>s+Number(x.hours||0)*Number(x.grade||0),0), currentGpa=currentHours?currentPoints/currentHours:null;
      const oldGpa=Number(base.gpa),oldHours=Number(base.hours),validBase=Number.isFinite(oldGpa)&&Number.isInteger(oldHours),newHours=validBase?oldHours+currentHours:0,newGpa=validBase&&newHours?(oldGpa*oldHours+currentPoints)/newHours:null,difference=newGpa===null?null:newGpa-oldGpa;
      const summary=node('div','',{class:'grid'});
      summary.append(node('article','معدل الفصل '+(latestTerm||'الحالي')+': '+(currentGpa===null?'—':currentGpa.toFixed(2))+' / 100',{class:'subject-card'}));
      summary.append(node('article','المعدل التراكمي الجديد: '+(newGpa===null?'أدخل معدلك السابق أولًا':newGpa.toFixed(2)+' / 100'),{class:'subject-card'}));
      summary.append(node('article','الفرق عن المعدل السابق: '+(difference===null?'—':(difference>=0?'+':'')+difference.toFixed(2)),{class:'subject-card'}));
      content.append(summary);
      if(!grades.length)content.append(node('p','أضف موادك وعلاماتها أولًا، ثم يظهر معدل الفصل والتراكمي الجديد.',{class:'muted'}));
      for(const term of terms){const rows=grades.filter(x=>x.term===term),hours=rows.reduce((s,x)=>s+Number(x.hours||0),0),points=rows.reduce((s,x)=>s+Number(x.hours||0)*Number(x.grade||0),0);content.append(node('p','معدل '+term+': '+(hours?(points/hours).toFixed(2):'—')+' / 100',{class:'muted'}));}
      grades.forEach(row=>{const line=node('div','',{class:'admin-row'});line.append(node('span',(row.code?row.code+' · ':'')+row.subject+' · '+row.grade+'/100 · '+row.hours+' ساعات · '+row.term),c.button('حذف',async()=>{await plannerSave({op:'deleteGrade',id:row.id});await draw();}));content.append(line);});
    }
    draw().catch(()=>content.append(node('p','تعذّر تحميل العلامات.',{class:'status','data-error':'true'})));
  });
  tab('question-bank','بنك الأسئلة',()=>{
    clearPlannerTimer();let index=0,score=0,answered=false;const area=node('div');pane.append(area);
    function draw(){
      const item=questionBank[index];answered=false;area.replaceChildren();
      const progress=node('p','السؤال '+(index+1)+' من '+questionBank.length+' · النتيجة '+score,{class:'muted'}),card=node('article','',{class:'discussion-item'});card.append(node('h3',item.q));
      const options=node('div','',{class:'study-actions'});item.o.forEach((choice,n)=>{const button=c.button(choice,()=>{if(answered)return;answered=true;button.classList.add(n===item.a?'primary':'wrong');if(n===item.a)score++;feedback.textContent=(n===item.a?'إجابة صحيحة. ':'إجابة غير صحيحة. ')+item.e;progress.textContent='السؤال '+(index+1)+' من '+questionBank.length+' · النتيجة '+score;next.hidden=false;});options.append(button);});
      const feedback=node('p','',{class:'status','aria-live':'polite'}),next=c.button(index===questionBank.length-1?'إعادة الاختبار':'السؤال التالي',()=>{if(index===questionBank.length-1){index=0;score=0;}else index++;draw();},{class:'primary',hidden:''});card.append(options,feedback,next);area.append(progress,card);
    }
    draw();
  });
  tab('study-plans','الخطة الدراسية',()=>{
    clearPlannerTimer();
    const box=node('div');const select=c.select(box,'اختر التخصص','plan',[['DA','DA — علم البيانات والذكاء الاصطناعي'],['DRG','DRG — التصميم الجرافيكي'],['BIT','BIT — تكنولوجيا معلومات الأعمال'],['CS','CS — علوم الحاسوب'],['CIS','CIS — نظم المعلومات الحاسوبية'],['CSE','CSE — هندسة البرمجيات']]);const tree=node('div','',{class:'plan-tree'});const note=node('p','خطة شجرية مبسطة بدون شعار؛ الأسهم بين المراحل توضّح التسلسل والمتطلبات السابقة.',{class:'muted'});box.append(tree,note);const show=()=>{tree.replaceChildren();for(const [title,courses] of planData[select.value]){const column=node('section','',{class:'plan-stage'});column.append(node('h4',title));for(const course of courses)column.append(node('span',course,{class:'plan-node'}));tree.append(column);}};select.onchange=show;show();pane.append(box);
  });
  tab('faculty','دليل المدرسين',()=>{
    clearPlannerTimer();const list=node('div','',{class:'grid'});faculty.forEach(person=>{
      const card=node('article','',{class:'subject-card faculty-card'});
      const displayName=person.fullName||person.name;
      if(person.image){card.append(node('img','',{src:person.image,alt:displayName,loading:'lazy'}));}
      card.append(node('strong',displayName));
      const title=[person.title,person.department].filter(Boolean).join(' · ');
      if(title)card.append(node('span',title,{class:'faculty-meta'}));
      const area=person.sub||person.specialization;
      if(area)card.append(node('span',area,{class:'faculty-meta'}));
      const contact=node('div','',{class:'faculty-contact'});
      if(person.email)contact.append(node('a',person.email,{href:'mailto:'+person.email}));
      if(person.office)contact.append(node('small','المكتب: '+person.office));
      const phone=[person.phone,person.extension].filter(Boolean).join(' · ');
      if(phone)contact.append(node('small',phone));
      if(person.profile)contact.append(node('a','الملف الكامل',{href:person.profile,target:'_blank',rel:'noopener'}));
      card.append(contact);list.append(card);
    });pane.append(list);
  });
  tab('summaries','ملخصات المحاضرات',async()=>{
    const content=node('div','جارٍ تحميل الملخصات…');pane.append(content);
    try{
      const {items}=await community({action:'summaries'});
      if(activePanel!=='summaries'||!content.isConnected)return;
      content.replaceChildren();
      if(!items.length)content.append(node('p','لا توجد ملخصات منشورة حاليًا.',{class:'muted'}));
      for(const item of items){
        const line=node('div','',{class:'admin-row'});
        const download=c.button('تحميل PDF',async()=>{
          download.disabled=true;
          try{
            const response=await community({action:'summaryFile',id:item.id});
            const url=URL.createObjectURL(new Blob([decode(response.content)],{type:'application/pdf'}));
            const a=node('a','',{href:url,download:item.title+'.pdf'});document.body.append(a);a.click();a.remove();
            setTimeout(()=>URL.revokeObjectURL(url),2000);
          }catch(error){line.append(node('p',error.message,{class:'status','data-error':'true'}));}
          finally{download.disabled=false;}
        });
        line.append(node('span',item.title+(item.subjectName?' · '+item.subjectName:(names.has(item.subject)?' · '+names.get(item.subject):''))),download);content.append(line);
      }
    }catch{content.textContent='تعذّر تحميل الملخصات.';}
  });
  tab('requests','طلب مادة أو سنة',()=>{
    const draft=c.form(pane,'إرسال الطلب',async values=>{
      await community({action:'request',title:values.get('title'),year:values.get('year')});return 'وصل طلبك لصاحب الموقع.';
    });
    c.field(draft.form,'اسم المادة','title','input',{required:'',maxlength:'120'});
    c.field(draft.form,'السنة المطلوبة (اختياري)','year','input',{inputmode:'numeric',pattern:'(19|20)[0-9]{2}',maxlength:'4'});
    draft.finish();
  });
  tab('contact','تواصل مع صاحب الموقع',()=>{
    const draft=c.form(pane,'إرسال الرسالة',async values=>{
      await community({action:'contact',title:values.get('title'),body:values.get('body')});return 'تم إرسال رسالتك إلى صاحب الموقع.';
    });
    c.field(draft.form,'عنوان الاقتراح أو الشكوى','title','input',{required:'',maxlength:'120'});
    c.field(draft.form,'الرسالة','body','textarea',{required:'',rows:'4',maxlength:'1500'});draft.finish();
  });
}
export function examConversation({pane,community,node,exam}){
  const c=controls(node), title=node('h3','الحلول والنقاش'), comments=node('div');
  pane.append(title,comments);
  let page=0, generation=0;
  async function refresh(){
    const request=++generation;
    comments.textContent='جارٍ تحميل النقاش…';
    try{
      const {items}=await community({action:'discussion',exam,page});
      if(request!==generation)return;
      comments.replaceChildren();
      if(!items.length)comments.append(node('p','لا توجد مشاركات على هذه الصورة.',{class:'muted'}));
      for(const item of items){
        const card=node('article','',{class:'discussion-item'});
        card.append(node('strong',item.authorName),node('p',item.body),node('small',formatDate(item.createdAt),{class:'muted'}));
        comments.append(card);
      }
    }catch{if(request===generation)comments.textContent='تعذّر تحميل النقاش.';}
  }
  const add=c.form(pane,'نشر المشاركة',async data=>{
    const target=page;
    await community({action:'comment',exam,page:target,body:data.get('body')});
    if(page===target)await refresh();
    return 'تم نشر المشاركة.';
  });
  c.field(add.form,'اكتب حلًا أو تعليقًا','body','textarea',{required:'',maxlength:'1500',rows:'3'});
  add.finish();
  const details=node('details');details.append(node('summary','الإبلاغ عن خطأ'));pane.append(details);
  const report=c.form(details,'إرسال البلاغ',async data=>{
    await community({action:'report',exam,page,kind:data.get('kind'),body:data.get('body')});
    return 'وصل البلاغ لصاحب الموقع.';
  });
  c.select(report.form,'نوع المشكلة','kind',[['image','خطأ في الصورة'],['solution','خطأ في الحل']]);
  c.field(report.form,'وصف المشكلة','body','textarea',{required:'',maxlength:'1500',rows:'3'});report.finish();
  return index=>{page=index;title.textContent='الحلول والنقاش · صورة '+(index+1);add.form.reset();report.form.reset();refresh();};
}

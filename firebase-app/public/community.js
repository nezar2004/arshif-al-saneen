import {collection,onSnapshot} from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js';
import {faculty} from '/faculty.js?v=planner1';
const officialPlans={
  DA:{label:'DA — علم البيانات والذكاء الاصطناعي',year:'2025',url:'https://it.yu.edu.jo/images/2026website/Bac_plan2025/ITCS-DA-Study_Plan_2025.pdf'},
  DRG:{label:'DRG — الواقع الرقمي وتطوير الألعاب',year:'2025',url:'https://it.yu.edu.jo/images/2026website/Bac_plan2025/ITCS-DRG-Study_Plan_2025.pdf'},
  BIT:{label:'BIT — تكنولوجيا معلومات الأعمال',year:'2025',url:'https://it.yu.edu.jo/images/2026website/Bac_plan2025/ITCS-BIT-Study_Plan_2025.pdf'},
  CS:{label:'CS — علوم الحاسوب',year:'2025',url:'https://it.yu.edu.jo/images/2026website/Bac_plan2025/ITCS-CS-Study_Plan_2025.pdf'},
  CIS:{label:'CIS — نظم المعلومات الحاسوبية',year:'2025',url:'https://it.yu.edu.jo/images/2026website/Bac_plan2025/ITCS-CIS-Study_Plan_2025.pdf'},
  CYS:{label:'CYS — الأمن السيبراني',year:'2025',url:'https://it.yu.edu.jo/images/2026website/Bac_plan2025/ITCS-CYS-Study_Plan_2025.pdf'},
  CSE:{label:'CSE — مسار CSE',year:'2025',url:'https://it.yu.edu.jo/'},
};
// The department supplied the original tree-plan posters. Keep those posters
// as the visual source so the online plan stays identical to the approved one.
const posterImages={
  DA:'/study-plans/da-2025.png',
  DRG:'/study-plans/drg-2025.png',
  BIT:'/study-plans/bit-2025.png',
  CS:'/study-plans/cs-2025.png',
  CIS:'/study-plans/cis-2025.png',
  CSE:'/study-plans/cse-2025.png',
};
const course=(code,name,prereq='')=>({code,name,prereq});
const treePlans={
  DA:{columns:[
    ['المتطلبات السابقة',[course('STAT 111','مبادئ الإحصاء'),course('MATH 101','تفاضل وتكامل (1)'),course('MATH 241','جبر خطي'),course('CS 142','هياكل متقطعة'),course('CIS 120','مقدمة في نظم المعلومات والبرمجة')]],
    ['الأساسيات',[course('DA 201','أساسيات علم البيانات'),course('DA 201L','مختبر برمجة علم البيانات','DA 201'),course('DA 202','أساسيات الذكاء الاصطناعي','CS 210'),course('DA 220','نظم الحوسبة لعلم البيانات والذكاء الاصطناعي'),course('CIS 260','نظم قواعد البيانات'),course('DA 332','هندسة البيانات وتحليلاتها','DA 201 و CIS 260')]],
    ['مواد التخصص الإجباري',[course('DA 340','تمثيل واستدلال المعرفة','DA 202'),course('DA 350','التعلم الآلي والشبكات العصبونية','DA 202'),course('DA 350L','مختبر التعلم الآلي','DA 350'),course('DA 360','تمييز الأنماط','DA 350'),course('DA 370','تنقيب البيانات ومستودعاتها','DA 350'),course('DA 380','نمذجة البيانات ومحاكاتها','CIS 260 و STAT 111'),course('DA 450','التعلم العميق','DA 350')]],
    ['اختياري وتخرج',[course('DA 460','البيانات الضخمة والمرئية','DA 332'),course('DA 470','معالجة اللغات الطبيعية وتنقيب النصوص','DA 370'),course('DA 480','الروبوتات المتنقلة الذكية','DA 350'),course('DA 482','مسائل وخوارزميات التحسين','MATH 241 و STAT 111'),course('DA 483','تحليل بيانات الوسائط والشبكات الاجتماعية','DA 370'),course('DA 492','موضوعات خاصة','DA 201 و DA 202'),course('DA 498','تدريب عملي'),course('DA 499','مشروع تخرج')]]
  ]},
  DRG:{columns:[
    ['المتطلبات السابقة',[course('MATH 101','تفاضل وتكامل (1)'),course('CS 111','البرمجة بلغة مختارة'),course('CS 130','أساسيات نظم التشغيل','CS 111'),course('CS 142','هياكل متقطعة','MATH 101'),course('CIS 120','مقدمة في نظم المعلومات والبرمجة')]],
    ['الأساسيات',[course('CS 210','البرمجة الكينونية','CS 111'),course('CS 210L','مختبر البرمجة الكينونية','CS 210'),course('CS 253','تراكيب البيانات والخوارزميات','CS 210'),course('CIS 214','البرمجة المرئية','CIS 120 و CS 210'),course('DRG 201','رياضيات وفيزياء الألعاب','MATH 101'),course('DRG 202','النمذجة والتحريك ثنائية الأبعاد','DRG 201'),course('DRG 210','مقدمة في تطوير الألعاب','CS 210')]],
    ['مواد التخصص الإجباري',[course('DRG 302','النمذجة والتحريك ثلاثية الأبعاد','DRG 202'),course('DRG 310','تطوير الألعاب المتقدم','DRG 210'),course('DRG 350','تصميم وتطوير الواقع الرقمي','DRG 302'),course('DRG 352','تطبيقات الواقع الرقمي','DRG 350'),course('DRG 360','تصميم الصوتيات والمؤثرات للألعاب','DRG 202'),course('DRG 410','تصميم واجهة المستخدم وتجربة المستخدم','DRG 310'),course('DRG 420','الذكاء الاصطناعي للألعاب','DRG 310')]],
    ['اختياري وتخرج',[course('DRG 330','تسويق الألعاب وكسب المال','DRG 310'),course('DRG 380','تحليل بيانات الألعاب','DRG 310'),course('DRG 430','القصة المصورة للواقع الرقمي','DRG 350'),course('DRG 440','تحسين الألعاب وضبط الأداء','DRG 350'),course('DRG 450','الأنظمة اللمسية للواقع الرقمي','DRG 350'),course('DRG 460','ميكانيكا اللعبة ونمطها','DRG 310'),course('DRG 492','موضوعات خاصة في تطوير الألعاب'),course('DRG 498','تدريب عملي'),course('DRG 499A','مشروع تخرج (1)'),course('DRG 499B','مشروع تخرج (2)','DRG 499A')]]
  ]},
  BIT:{columns:[
    ['المتطلبات السابقة',[course('STAT 111','مبادئ الإحصاء'),course('MATH 101','تفاضل وتكامل (1)'),course('CS 142','هياكل متقطعة'),course('CYS 230','مبادئ الأمن السيبراني')]],
    ['الأساسيات',[course('BIT 201','نظم المعلومات الإدارية'),course('BIT 221','التجارة الإلكترونية'),course('BIT 250','إدارة الأعمال'),course('BIT 332','إدارة الموارد'),course('BIT 370','تطبيقات الأعمال'),course('BIT 381','تطوير تطبيقات الإنترنت')]],
    ['مواد التخصص الإجباري',[course('BIT 364','إدارة المشاريع'),course('BIT 370L','مختبر نظم تخطيط الموارد'),course('BIT 385','تمثيل مرئي للبيانات'),course('BIT 461','إدارة وضبط الأداء'),course('BIT 481','تطبيقات الذكاء الاصطناعي للأعمال'),course('BIT 483','ذكاء الأعمال')]],
    ['اختياري وتخرج',[course('BIT 484','تطبيقات الذكاء الاصطناعي في الأعمال'),course('BIT 490','موضوعات خاصة'),course('BIT 497','شهادة تدريبية'),course('BIT 498','تدريب عملي'),course('BIT 499','مشروع تخرج')]]
  ]},
  CS:{columns:[
    ['المتطلبات السابقة',[course('STAT 111','مبادئ الإحصاء'),course('MATH 101','تفاضل وتكامل (1)'),course('MATH 102','تفاضل وتكامل (2)'),course('CS 142','هياكل متقطعة')]],
    ['الأساسيات',[course('CS 111','البرمجة بلغة مختارة'),course('CS 111L','مختبر البرمجة'),course('CS 130','أساسيات نظم التشغيل'),course('CS 210','البرمجة الكينونية','CS 111'),course('CS 220','تصميم منطق الحاسوب'),course('CS 253','تراكيب البيانات والخوارزميات','CS 210'),course('CS 332','تراسل البيانات والشبكات')]],
    ['مواد التخصص الإجباري',[course('CS 310','برمجة متقدمة','CS 210'),course('CS 342','النظرية الحاسوبية','CS 142'),course('CS 355','حل المسائل','CS 253'),course('CS 376','الذكاء الاصطناعي','CS 253'),course('CS 411','برمجة تطبيقات الهواتف الذكية','CS 310'),course('CS 432','معمارية الحاسوب','CS 253')]],
    ['اختياري وتخرج',[course('CS 360','الشبكات اللاسلكية'),course('CS 380','الرسم بالحاسوب'),course('CS 433','معمارية وتطبيقات خدمات الإنترنت'),course('CS 440','اختبار البرمجيات'),course('CS 470','النظم الخبيرة'),course('CS 480','معالجة الصور'),course('CS 492','موضوعات خاصة'),course('CS 498','تدريب عملي'),course('CS 499A','مشروع تخرج (1)'),course('CS 499B','مشروع تخرج (2)')]]
  ]},
  CIS:{columns:[
    ['المتطلبات السابقة',[course('STAT 111','مبادئ الإحصاء'),course('MATH 101','تفاضل وتكامل (1)'),course('CS 142','هياكل متقطعة'),course('CYS 230','مبادئ الأمن السيبراني')]],
    ['الأساسيات',[course('CIS 111','البرمجة بلغة مختارة'),course('CIS 120','مقدمة في نظم المعلومات والبرمجة'),course('CIS 210','البرمجة الكينونية'),course('CIS 214','البرمجة المرئية','CIS 120 و CS 210'),course('CIS 253','تراكيب البيانات'),course('CIS 260','نظم قواعد البيانات'),course('CIS 332','تراسل البيانات والشبكات')]],
    ['مواد التخصص الإجباري',[course('CIS 340','تحليل وتصميم النظم'),course('CIS 350','تطبيقات نظم المعلومات'),course('CIS 360','تطوير نظم قواعد البيانات'),course('CIS 367','مستودعات البيانات'),course('CIS 382','الحوسبة السحابية','CIS 260'),course('CIS 440','اختبار البرمجيات'),course('CIS 468','إدارة البيانات الضخمة','CIS 260')]],
    ['اختياري وتخرج',[course('CIS 450','التنقيب عن البيانات','CS 253'),course('CIS 464','استرجاع المعلومات'),course('CIS 470','النظم الذكية'),course('CIS 480','معالجة الصور'),course('CIS 492','موضوعات خاصة'),course('CIS 498','تدريب عملي'),course('CIS 499','مشروع تخرج')]]
  ]},
  CYS:{columns:[
    ['المتطلبات السابقة',[course('STAT 111','مبادئ الإحصاء'),course('MATH 101','تفاضل وتكامل (1)'),course('CS 142','هياكل متقطعة'),course('CS 111','البرمجة بلغة مختارة')]],
    ['الأساسيات',[course('CYS 210','البرمجة الكينونية'),course('CYS 220','شبكات الحاسوب'),course('CYS 230','مبادئ الأمن السيبراني'),course('CYS 240','مدخل إلى الأمن السيبراني'),course('CYS 253','تراكيب البيانات'),course('CYS 260','نظم قواعد البيانات')]],
    ['مواد التخصص الإجباري',[course('CYS 310','برمجة الويب الآمن'),course('CYS 330','الاختراق الأخلاقي'),course('CYS 331','سرية وخصوصية البيانات'),course('CYS 340','أمن الشبكات'),course('CYS 360','تحقيقات الأدلة الرقمية'),course('CYS 370','إدارة المخاطر والموازنات'),course('CYS 380','التدقيق في الأمن السيبراني')]],
    ['اختياري وتخرج',[course('CYS 410','أمن التطبيقات'),course('CYS 430','أمن الحوسبة السحابية'),course('CYS 440','علم التشفير'),course('CYS 460','الاستجابة للحوادث'),course('CYS 480','مختبر أمن المعلومات'),course('CYS 498','تدريب عملي'),course('CYS 499','مشروع تخرج')]]
  ]},
  CSE:{columns:[
    ['المتطلبات السابقة',[course('STAT 111','مبادئ الإحصاء'),course('MATH 101','تفاضل وتكامل (1)'),course('CS 142','هياكل متقطعة'),course('CYS 230','مبادئ الأمن السيبراني')]],
    ['الأساسيات',[course('CSE 210','البرمجة الكينونية'),course('CSE 220','شبكات الحاسوب'),course('CSE 230','مبادئ الأمن السيبراني'),course('CSE 240','مدخل إلى الأمن السيبراني'),course('CSE 253','تراكيب البيانات'),course('CSE 260','نظم قواعد البيانات')]],
    ['مواد التخصص الإجباري',[course('CSE 310','برمجة الويب الآمن'),course('CSE 315','لغة الآلة'),course('CSE 330','الاختراق الأخلاقي'),course('CSE 340','أمن الشبكات'),course('CSE 350','تطبيقات الأمن السيبراني'),course('CSE 360','تحقيقات الأدلة الرقمية'),course('CSE 370','إدارة أمن المعلومات')]],
    ['اختياري وتخرج',[course('CSE 380','التدقيق في الأمن السيبراني'),course('CSE 430','أمن الحوسبة السحابية'),course('CSE 433','الاستجابة للحوادث'),course('CSE 440','علم التشفير'),course('CSE 460','تحليل البرمجيات الخبيثة'),course('CSE 480','مختبر أمن المعلومات'),course('CSE 498','تدريب عملي'),course('CSE 499','مشروع تخرج')]]
  ]}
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
  tab('study-plans','الخطة الدراسية',()=>{
    clearPlannerTimer();
    const box=node('div','',{class:'official-plan'});
    const options=Object.entries(officialPlans).map(([key,plan])=>[key,plan.label]);
    const select=c.select(box,'اختر التخصص','plan',options);
    const heading=node('h4'),note=node('p','اضغط على مربع المادة نفسها لتحديد المواد التي أنجزتها. ستتحول إلى اللون الأخضر وتبقى محفوظة في حسابك.',{class:'muted'});
    const actions=node('div','',{class:'study-actions'});
    const open=node('a','فتح الخطة الرسمية في صفحة جديدة',{target:'_blank',rel:'noopener'});
    const progress=node('div','',{class:'plan-progress','role':'status','aria-live':'polite'});
    const progressText=node('span','',{class:'plan-progress-text'});
    const progressBar=node('span','',{class:'plan-progress-bar',role:'progressbar','aria-label':'نسبة إنجاز الخطة','aria-valuemin':'0','aria-valuemax':'100','aria-valuenow':'0'});
    const progressFill=node('span','',{class:'plan-progress-fill'});progressBar.append(progressFill);progress.append(progressText,progressBar);
    const updateProgress=(done,total)=>{const count=Math.max(0,Math.min(Number(done)||0,Number(total)||0)),all=Math.max(0,Number(total)||0),percent=all?Math.round(count/all*100):0;progressText.textContent=`نسبة الإنجاز: ${percent}% (${count} من ${all} مادة)`;progressBar.setAttribute('aria-valuenow',String(percent));progressFill.style.width=percent+'%';};
    const shell=node('div','',{class:'plan-board-shell'});
    const board=node('div','',{class:'plan-board',dir:'rtl'});
    const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
    svg.setAttribute('class','plan-lines');svg.setAttribute('viewBox','0 0 1400 960');svg.setAttribute('aria-hidden','true');
    const defs=document.createElementNS('http://www.w3.org/2000/svg','defs');
    for(const [name,color] of [['blue','#1168c9'],['red','#d92e23']]){
      const marker=document.createElementNS('http://www.w3.org/2000/svg','marker');
      marker.setAttribute('id','plan-arrow-'+name);marker.setAttribute('viewBox','0 0 10 10');marker.setAttribute('refX','9');marker.setAttribute('refY','5');marker.setAttribute('markerWidth','7');marker.setAttribute('markerHeight','7');marker.setAttribute('orient','auto-start-reverse');
      const path=document.createElementNS('http://www.w3.org/2000/svg','path');path.setAttribute('d','M 0 0 L 10 5 L 0 10 z');path.setAttribute('fill',color);marker.append(path);defs.append(marker);
    }
    const lineGroup=document.createElementNS('http://www.w3.org/2000/svg','g');svg.append(defs,lineGroup);
    const brand=node('div','سنوات IT',{class:'plan-brand'}),title=node('div','',{class:'plan-board-title'});
    const legend=node('div','',{class:'plan-legend'});
    legend.append(node('strong','دليل الخطة'),node('span','إجباري',{class:'legend-required'}),node('span','اختياري',{class:'legend-elective'}),node('span','مادة منجزة',{class:'legend-done'}));
    const posterImage=node('img','',{class:'plan-poster-image',alt:'الخطة الشجرية للتخصص لعام 2025'});
    const posterOverlay=node('div','',{class:'plan-poster-overlay'});let posterRegionsPromise,posterRegionsSource='';
    board.append(svg,brand,title,legend);shell.append(board);
    const status=node('p','',{class:'status','role':'status','aria-live':'polite'});
    actions.append(open);
    box.append(select,heading,note,actions,progress,shell,status);
    let request=0;
    const svgPath=(d,color,kind='blue')=>{
      const path=document.createElementNS('http://www.w3.org/2000/svg','path');path.setAttribute('d',d);path.setAttribute('fill','none');path.setAttribute('stroke',color);path.setAttribute('stroke-width','4');path.setAttribute('stroke-linecap','round');path.setAttribute('stroke-linejoin','round');path.setAttribute('marker-end','url(#plan-arrow-'+kind+')');lineGroup.append(path);
    };
    const drawConnection=(source,target,kind='blue')=>{
      const sx=source.x+105,tx=target.x-105,mid=sx+(tx-sx)/2;
      const color=kind==='red'?'#d92e23':'#1168c9';
      svgPath(`M ${sx} ${source.y} C ${mid} ${source.y}, ${mid} ${target.y}, ${tx} ${target.y}`,color,kind);
    };
    const detectPosterRegions=async(source)=>{
      if(posterRegionsSource!==source){posterRegionsSource=source;posterRegionsPromise=null;posterImage.src=source;}
      if(posterRegionsPromise)return posterRegionsPromise;
      posterRegionsPromise=new Promise(resolve=>{
        const detect=()=>{
          const canvas=document.createElement('canvas'),width=posterImage.naturalWidth,height=posterImage.naturalHeight;canvas.width=width;canvas.height=height;
          if(!width||!height){resolve([]);return;}
          const context=canvas.getContext('2d',{willReadFrequently:true});context.drawImage(posterImage,0,0);const pixels=context.getImageData(0,0,width,height).data,mask=new Uint8Array(width*height),seen=new Uint8Array(width*height);
          // The posters use both bright blue and dark navy course badges. The
          // wider threshold keeps the dark badges clickable as well.
          const isBadge=(r,g,b)=>((r>125&&r>g*1.38&&r>b*1.28)||(b>72&&b>r*1.22&&b>g*1.02&&b-r>18));
          for(let y=0;y<height;y++)for(let x=0;x<width;x++){const i=(y*width+x)*4;if(isBadge(pixels[i],pixels[i+1],pixels[i+2]))mask[y*width+x]=1;}
          // Find the filled badge rectangles by their horizontal color runs.
          // This deliberately ignores long connecting arrows, which are the
          // reason a connected-component detector can miss otherwise valid
          // cards when an arrow touches a badge.
          const runs=[];
          for(let y=100;y<height;y++){
            let x=0;
            while(x<width){while(x<width&&!mask[y*width+x])x++;const start=x;while(x<width&&mask[y*width+x])x++;if(x-start>=20)runs.push({y,x:start,w:x-start});}
          }
          const groups=[];
          for(const run of runs){
            // White course text cuts the coloured badge into several runs.
            // Allow those small vertical gaps to belong to the same badge;
            // using only a two-pixel gap made every real card disappear.
            const match=groups.find(group=>run.y<=group.lastY+12&&run.x<group.maxX-3&&run.x+run.w>group.minX+3);
            if(match){match.runs.push(run);match.lastY=run.y;match.minX=Math.min(match.minX,run.x);match.maxX=Math.max(match.maxX,run.x+run.w-1);}
            else groups.push({runs:[run],lastY:run.y,minX:run.x,maxX:run.x+run.w-1});
          }
          const found=[];
          for(const group of groups){
            if(group.runs.length<8)continue;
            const starts=group.runs.map(run=>run.x).sort((a,b)=>a-b),ends=group.runs.map(run=>run.x+run.w-1).sort((a,b)=>a-b),middle=Math.floor(starts.length/2);
            const x=starts[middle],right=ends[middle],y=group.runs[0].y,h=group.lastY-y+1,w=right-x+1;
            if(w>=22&&w<=115&&h>=22&&h<=115&&!(x>width*.78&&y<height*.38))found.push({x,y,w,h});
          }
          // Merge overlapping detections produced by the split pass, then
          // expose a stable top-to-bottom/left-to-right order for saved picks.
          const unique=[];for(const candidate of found){const duplicate=unique.some(item=>{const overlap=Math.max(0,Math.min(item.x+item.w,candidate.x+candidate.w)-Math.max(item.x,candidate.x))*Math.max(0,Math.min(item.y+item.h,candidate.y+candidate.h)-Math.max(item.y,candidate.y));return overlap/(item.w*item.h+candidate.w*candidate.h-overlap)>.2;});if(!duplicate)unique.push(candidate);}
          unique.sort((a,b)=>a.y-b.y||a.x-b.x);resolve(unique);
        };
        if(posterImage.complete&&posterImage.naturalWidth)detect();else posterImage.addEventListener('load',detect,{once:true});
      });
      return posterRegionsPromise;
    };
    const show=async()=>{
      const sequence=++request;
      const plan=officialPlans[select.value];
      const map=treePlans[select.value]||treePlans.DA;
      heading.textContent=plan.label+' · الخطة الرسمية '+plan.year;
      open.href=plan.url;
      status.textContent='';status.dataset.error='false';
      let data;
      try{data=await plannerRequest();}catch{data={plan:null};}
      if(sequence!==request)return;
      const saved=data.plan?.major===select.value?new Set(data.plan.completed||[]):new Set();
      const posterSource=posterImages[select.value];
      if(posterSource){
        board.classList.add('poster-mode');board.style.width='';board.style.height='';board.replaceChildren(posterImage,posterOverlay);posterOverlay.replaceChildren();
        const regions=await detectPosterRegions(posterSource);if(sequence!==request)return;
        board.style.width=posterImage.naturalWidth+'px';board.style.height=posterImage.naturalHeight+'px';
        posterImage.alt='الخطة الشجرية لتخصص '+select.value+' لعام 2025';
        const all=regions.map((_,index)=>'poster:'+index),posterSaved=new Set([...saved].filter(id=>all.includes(id))),refreshPosterProgress=()=>updateProgress(posterSaved.size,regions.length);
        regions.forEach((region,index)=>{
          const id=all[index],done=posterSaved.has(id),button=node('button','',{type:'button',class:'poster-course','data-done':String(done),'aria-pressed':String(done),title:'اضغط لتحديد هذه المادة كمُنجزة'});
          button.style.left=Math.max(0,region.x-100)+'px';button.style.top=Math.max(0,region.y-8)+'px';button.style.width=Math.min(210,region.w+100)+'px';button.style.height=Math.min(105,region.h+16)+'px';
          button.onclick=async()=>{if(button.disabled)return;if(posterSaved.has(id))posterSaved.delete(id);else posterSaved.add(id);button.dataset.done=String(posterSaved.has(id));button.setAttribute('aria-pressed',String(posterSaved.has(id)));refreshPosterProgress();button.disabled=true;status.textContent='جارٍ حفظ التحديد…';try{await plannerSave({op:'savePlan',major:select.value,completed:[...posterSaved]});status.textContent='تم حفظ المواد المنجزة.';}catch{status.dataset.error='true';status.textContent='تعذّر حفظ التحديد.';}finally{button.disabled=false;}};
          posterOverlay.append(button);
        });
        refreshPosterProgress();return;
      }
      board.classList.remove('poster-mode');board.style.width='';board.style.height='';board.replaceChildren(svg,brand,title,legend);
      const all=map.columns.flatMap(([,items])=>items);
      const refreshProgress=()=>updateProgress(saved.size,all.length);
      lineGroup.replaceChildren();
      title.textContent='الخطة الشجرية لتخصص الـ '+select.value+'/2025';
      const x=[135,465,805,1150],points=new Map(),buttons=[];
      map.columns.forEach(([label,items],stage)=>{
        const columnLabel=node('div',label,{class:'plan-column-label'});columnLabel.style.left=x[stage]+'px';board.append(columnLabel);
        const step=Math.min(82,700/Math.max(1,items.length-1)),start=170+(700-(items.length-1)*step)/2;
        items.forEach((item,index)=>{
          const y=start+index*step;points.set(item.code,{x:x[stage],y,stage});
          const done=saved.has(item.code),button=node('button','',{type:'button',class:'plan-node plan-course '+(stage===3?'plan-elective':'plan-required'),'data-done':String(done),'aria-pressed':String(done),title:item.prereq?'المتطلب السابق: '+item.prereq:'اضغط لتحديد المادة كمُنجزة'});
          button.style.left=x[stage]+'px';button.style.top=y+'px';
          button.append(node('strong',item.code),node('span',item.name),node('small',(item.hours||(/مختبر|lab/i.test(item.name)?1:3))+' ساعات'+(item.prereq?' · سابق: '+item.prereq:'')));
          button.onclick=async()=>{
            if(button.disabled)return;
            if(saved.has(item.code))saved.delete(item.code);else saved.add(item.code);
            button.dataset.done=String(saved.has(item.code));button.setAttribute('aria-pressed',String(saved.has(item.code)));refreshProgress();
            button.disabled=true;status.textContent='جارٍ حفظ التحديد…';
            try{await plannerSave({op:'savePlan',major:select.value,completed:[...saved]});status.textContent='تم حفظ المواد المنجزة.';}
            catch{status.dataset.error='true';status.textContent='تعذّر حفظ التحديد.';}
            finally{button.disabled=false;}
          };
          buttons.push(button);board.append(button);
        });
      });
      [300,635,975].forEach(left=>{const divider=node('div','',{class:'plan-divider'});divider.style.left=left+'px';board.append(divider);});
      const codePattern=/[A-Z]{2,5}\s?\d{3}[A-Z]?/g;
      map.columns.forEach(([label,items],stage)=>items.forEach((item,index)=>{
        if(stage===0)return;
        const target=points.get(item.code),dependencies=[...(item.prereq||'').matchAll(codePattern)].map(match=>match[0].replace(/\s+/g,' ').trim());
        let linked=false;
        dependencies.forEach(code=>{const source=points.get(code);if(source&&source.x<target.x){drawConnection(source,target,stage>=2?'red':'blue');linked=true;}});
        if(!linked){const previous=map.columns[stage-1][1],source=points.get(previous[Math.min(index,previous.length-1)]?.code);if(source)drawConnection(source,target,stage>=2?'red':'blue');}
      }));
      refreshProgress();
    };
    select.onchange=()=>{plannerCache=null;show();};show();pane.append(box);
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

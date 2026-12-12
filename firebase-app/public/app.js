import {initializeApp} from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js';
import {getAuth,connectAuthEmulator,onAuthStateChanged,signInWithEmailAndPassword,signInWithCustomToken,sendEmailVerification,sendPasswordResetEmail,signOut} from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js';
import {getFirestore,connectFirestoreEmulator,collection,query,where,getDocs,doc,getDoc} from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js';
import {getFunctions,connectFunctionsEmulator,httpsCallable} from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-functions.js';
import {getStorage,connectStorageEmulator} from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-storage.js';
import {production} from '/config.js';
import {adminWorkspace} from '/admin.js?v=summary-packages4';
import {groupSubjects,normalize,studyWorkspace} from '/study.js?v=planner10';
const local=['localhost','127.0.0.1'].includes(location.hostname);
const main=document.querySelector('#main'), theme=document.querySelector('#theme');
const pref=matchMedia('(prefers-color-scheme: dark)');
function setTheme(mode){document.documentElement.dataset.theme=mode;theme.textContent=mode==='dark'?'الوضع الفاتح':'الوضع الداكن';}
setTheme(localStorage.getItem('archive-theme')||(pref.matches?'dark':'light'));
theme.onclick=()=>{const mode=document.documentElement.dataset.theme==='dark'?'light':'dark';localStorage.setItem('archive-theme',mode);setTheme(mode);};

const app=local||production?initializeApp(local?{projectId:'demo-archive-phase',apiKey:'demo-key',authDomain:'localhost',storageBucket:'demo-archive-phase.appspot.com'}:production):null;
const auth=app&&getAuth(app), db=app&&getFirestore(app);
const functions=app&&getFunctions(app,local?'us-central1':location.origin+'/api');
const storage=local&&getStorage(app);
if(local){
  connectAuthEmulator(auth,'http://127.0.0.1:9099',{disableWarnings:true});
  connectFirestoreEmulator(db,'127.0.0.1',8080);
  connectFunctionsEmulator(functions,'127.0.0.1',5001);
  connectStorageEmulator(storage,'127.0.0.1',9199);
}
const account=async data=>(await httpsCallable(functions,'accounts')(data)).data;
const warningCommunity=async data=>(await httpsCallable(functions,'community')(data)).data;
const route=location.pathname.replace(/\/$/,'')||'/';
function node(tag,text,props={}){const n=document.createElement(tag);if(text)n.textContent=text;for(const [k,v] of Object.entries(props))n.setAttribute(k,v);return n;}
const link=(label,href)=>node('a',label,{href});
function field(form,label,name,attrs={}){
  const wrap=node('label',label),input=node('input','',{name,required:'',...attrs});
  wrap.append(input);form.append(wrap);return input;
}
const emailAttrs={type:'email',autocomplete:'email',dir:'ltr',maxlength:254};
const universityEmailAttrs={...emailAttrs,placeholder:'5837194062@ses.yu.edu.jo',pattern:'[0-9]{1,20}@[sS][eE][sS]\\.[yY][uU]\\.[eE][dD][uU]\\.[jJ][oO]'};
function universityEmailField(form){
  const input=field(form,'البريد الجامعي','email',{...universityEmailAttrs,'aria-describedby':'university-email-hint'});
  input.parentElement.append(node('small','اكتب رقمك الجامعي متبوعًا بـ @ses.yu.edu.jo',{id:'university-email-hint',class:'muted'}));
  input.addEventListener('input',()=>input.setCustomValidity(''));
  input.addEventListener('invalid',()=>{
    if(input.value)input.setCustomValidity('اكتب رقمك الجامعي قبل @ses.yu.edu.jo.');
  });
}
const passAttrs={type:'password',dir:'ltr',maxlength:128};
const numAttrs={inputmode:'numeric',autocomplete:'username',dir:'ltr',maxlength:20};
function formFrame(title,description){
  main.replaceChildren(document.querySelector('#frame').content.cloneNode(true));
  main.querySelector(route==='/staff'?'nav a:last-child':'nav a:first-child').setAttribute('aria-current','page');
  const body=main.querySelector('#body');
  body.append(node('h1',title),node('p',description,{class:'muted'}));
  if(['/','/staff','/register','/activate','/reset','/verify','/first-login','/set-password'].includes(route)){
    const banner=announcementBar(cachedAnnouncement());
    body.prepend(banner);
    // Do not make the first paint wait on the free Render instance or a
    // Firebase callable. Refresh the text quietly after the page is usable.
    deferAnnouncementUpdate(banner);
  }
  document.title=title+' | سنوات IT';
  return body;
}
function message(parent){
  const status=node('p','',{class:'status',role:'status','aria-live':'polite'});
  parent.append(status);
  return (text,error=false)=>{status.textContent=text;status.dataset.error=String(error);};
}
function deliveryNotice(title,text){
  const notice=node('aside','',{class:'delivery-note',role:'note'});
  notice.append(node('strong',title),node('p',text));
  return notice;
}
const defaultAnnouncement='تمت إضافة مواد وأسئلة جديدة إلى أرشيف سنوات IT.';
const announcementCacheKey='archive-announcement-text';
function cachedAnnouncement(){
  try{return localStorage.getItem(announcementCacheKey)||defaultAnnouncement;}catch{return defaultAnnouncement;}
}
function cacheAnnouncement(value){
  try{localStorage.setItem(announcementCacheKey,value);}catch{}
}
function announcementBar(text=defaultAnnouncement){
  const bar=node('aside','',{class:'announcement-bar','aria-label':'إعلانات الموقع'});
  const stack=node('div','',{class:'announcement-stack'});
  const viewport=node('div','',{class:'announcement-viewport','aria-label':'نص الإعلان المتحرك'});
  const displayText=String(text||defaultAnnouncement).trim().replace(/\s*\r?\n\s*/g,'\u00a0\u00a0\u00a0');
  const track=node('span','',{class:'announcement-track'});
  const copy=(hidden=false)=>node('span',displayText,{class:'announcement-copy',...(hidden?{'aria-hidden':'true'}:{})});
  const gap=()=>node('span','\u00a0\u00a0\u00a0',{class:'announcement-gap','aria-hidden':'true'});
  track.append(copy(),gap(),copy(true),gap());
  viewport.append(track);
  stack.append(viewport);
  bar.append(stack);return bar;
}
function deferAnnouncementUpdate(target){
  const run=()=>updateAnnouncement(target);
  if(typeof window.requestIdleCallback==='function')window.requestIdleCallback(run,{timeout:2500});
  else window.setTimeout(run,1200);
}
async function updateAnnouncement(target){
  if(!app||!target?.isConnected)return;
  try{
    const result=(await httpsCallable(functions,'announcements')({})).data;
    // Keep the announcement visible on authentication pages even when the
    // admin has temporarily disabled the editable announcement. The default
    // text and Gaza prayer are still useful before a student signs in.
    if(result?.active===false){
    if(['/','/staff','/register','/activate','/reset','/verify','/first-login','/set-password'].includes(route))return;
      target.remove();
      return;
    }
    const value=typeof result?.text==='string'&&result.text.trim()?result.text.trim():defaultAnnouncement;
    cacheAnnouncement(value);
    if(target.isConnected)target.replaceWith(announcementBar(value));
  }catch{}
}
async function studentAnnouncement(){
  try{
    const result=(await httpsCallable(functions,'announcements')({})).data;
    if(result?.active===false)return null;
    const value=typeof result?.text==='string'&&result.text.trim()?result.text.trim():defaultAnnouncement;
    cacheAnnouncement(value);
    return announcementBar(value);
  }catch{return announcementBar(defaultAnnouncement);}
}
function warningGate(warning){
  const gate=node('section','',{class:'student-warning-gate',role:'alert'});
  const labels={name:'تصحيح الاسم',photos:'تنبيه بخصوص الصور',custom:'تنبيه من الإدارة'};
  gate.append(
    node('span','تنبيه مطلوب',{class:'warning-kicker'}),
    node('h2',labels[warning.type]||labels.custom),
    node('p',warning.message||'يرجى مراجعة التنبيه وإكمال المطلوب.')
  );
  if(warning.deadlineAt){
    const date=new Intl.DateTimeFormat('ar-JO',{dateStyle:'medium'}).format(new Date(warning.deadlineAt));
    gate.append(node('p','المهلة حتى '+date+'. إذا لم يكتمل المطلوب سيتوقف الحساب تلقائيًا.',{class:'warning-deadline'}));
  }
  const report=message(gate);
  const actions=node('div','',{class:'student-warning-actions'});
  if(warning.type==='name'){
    const form=node('form');
    field(form,'الاسم الكامل الصحيح','fullName',{autocomplete:'name',maxlength:120,minlength:5});
    submit(form,'حفظ الاسم وفتح الحساب',async({fullName})=>{
      const result=await account({action:'resolveNameWarning',fullName});
      if(result?.status==='clear')location.reload();
    },report);
    gate.append(form);
  }else{
    gate.append(node('p','بعد الضغط على «قرأت التنبيه» سيتم رفع القيد وفتح المكتبة مباشرة.',{class:'muted'}));
    const acknowledge=node('button','قرأت التنبيه',{class:'primary',type:'button'});
    acknowledge.onclick=async()=>{
      acknowledge.disabled=true;report('');
      try{await account({action:'acknowledgeWarning'});report('تم تسجيل إقرارك. انتظر مراجعة الإدارة.');}
      catch(error){report(explain(error),true);acknowledge.disabled=false;}
    };
    actions.append(acknowledge);
  }

  gate.append(actions);

  return gate;
}
function explain(error){
  if(error instanceof Error&&!error.code&&error.message)return error.message;
  if(['functions/resource-exhausted','resource-exhausted'].includes(error?.code))return error.message||'تم تجاوز حصة قراءة قاعدة البيانات اليومية. ستعود الخدمة بعد إعادة ضبط الحصة.';
  if(/quota exceeded|resource[_ -]?exhausted|حصة قراءة قاعدة البيانات/i.test(`${error?.details??''} ${error?.message??''} ${String(error)}`))return 'تم تجاوز حصة قراءة قاعدة البيانات اليومية. ستعود الخدمة بعد إعادة ضبط الحصة.';
  if(error?.code?.startsWith('functions/')&&!['functions/internal','functions/unknown','functions/unavailable'].includes(error.code)) return error.message;
  if(error?.code==='auth/too-many-requests')return 'محاولات كثيرة. جرّب بعد قليل.';
  if(['auth/invalid-credential','auth/wrong-password','auth/user-not-found'].includes(error?.code))return 'البريد الإلكتروني أو كلمة المرور غير صحيحة.';
  if(error?.code==='auth/network-request-failed'||error?.code==='unavailable')return 'تعذّر الاتصال بخدمة تسجيل الدخول. تحقّق من اتصالك وحاول مرة أخرى.';
  if(error?.code==='permission-denied')return 'تعذّر التحقق من صلاحية حسابك. إذا استمرت المشكلة تواصل مع إدارة الموقع.';
  if(error?.code?.startsWith('auth/'))return 'تعذّر إكمال الطلب. تحقّق من بياناتك وحاول مرة أخرى.';
  return 'تعذّر الاتصال بالخدمة. جرّب مرة أخرى.';
}
const quotaError=error=>['functions/resource-exhausted','resource-exhausted'].includes(error?.code)||/quota exceeded|resource[_ -]?exhausted|حصة قراءة قاعدة البيانات/i.test(`${error?.details??''} ${error?.message??''} ${String(error)}`);
async function retryRequest(run,attempts=3){
  let lastError;
  for(let attempt=0;attempt<attempts;attempt++){
    try{return await run();}
    catch(error){
      lastError=error;
      if(attempt===attempts-1)throw error;
      if(['functions/resource-exhausted','resource-exhausted'].includes(error?.code)||/quota exceeded|resource[_ -]?exhausted|حصة قراءة قاعدة البيانات/i.test(`${error?.details??''} ${error?.message??''} ${String(error)}`))throw error;
      await new Promise(resolve=>setTimeout(resolve,500*(attempt+1)));
    }
  }
  throw lastError;
}
function submit(form,label,run,report){
  const button=node('button',label,{class:'primary',type:'submit'});form.append(button);
  form.onsubmit=async event=>{
    event.preventDefault();
    if(!app){report('هذه معاينة للتصميم. يلزم ربط Firebase لتشغيل الحسابات.',true);return;}
    button.disabled=true;report('');
    try{await run(Object.fromEntries(new FormData(form)));}
    catch(error){report(explain(error),true);}
    finally{button.disabled=false;}
  };
}
function appendLinks(body,...items){const p=node('div','',{class:'links'});p.append(...items);body.append(p);}
function login(staff=false,activate=false){
  const body=formFrame(staff?'دخول صاحب الموقع والمساعدين':activate?'متابعة تفعيل الحساب':'دخول الطالب',
    staff?'استخدم البريد الإلكتروني المخصص لحساب الإدارة.':activate?'أدخل بريد التسجيل وكلمة المرور لمتابعة التفعيل.':'استخدم بريدك الجامعي وكلمة المرور للوصول إلى موادك.');
  const report=message(body), form=node('form');
  if(staff) field(form,'البريد الإلكتروني','email',emailAttrs);
  else field(form,'الرقم الجامعي أو البريد الجامعي','email',{type:'text',autocomplete:'username',dir:'ltr',maxlength:254,placeholder:'5837194062'});
  field(form,'كلمة المرور','password',{...passAttrs,autocomplete:'current-password'});
  submit(form,'تسجيل الدخول',async data=>{
    const loginId=data.email.trim().replace(/[٠-٩]/g,d=>String(d.charCodeAt(0)-1632)).replace(/[۰-۹]/g,d=>String(d.charCodeAt(0)-1776));
    const email=staff?loginId.toLowerCase():/^\d{1,20}$/.test(loginId)?loginId+'@ses.yu.edu.jo':loginId.toLowerCase();
    const credential=await signInWithEmailAndPassword(auth,email,data.password);
    if(activate||(!staff&&!credential.user.emailVerified)){location.assign('/verify');return;}
    if(staff&&!credential.user.emailVerified){
      try{await sendEmailVerification(credential.user);report('تم طلب إرسال رابط التفعيل. افتحه ثم سجّل الدخول مجددًا.');}
      finally{await signOut(auth);}
      return;
    }
    const role=(await getDoc(doc(db,'roles',credential.user.uid))).data();
    if(!staff&&!role){location.assign('/verify');return;}
    if(!role?.active||!(staff?['owner','assistant'].includes(role.role):role.role==='student')){
      await signOut(auth);report('هذا الحساب لا يملك صلاحية الدخول من هذه الصفحة.',true);return;
    }
    location.assign(staff?'/workspace':'/library');
  },report);
  body.append(form);
  if(!staff)appendLinks(body,link('نسيت كلمة المرور؟','/reset'),link('إنشاء حساب طالب','/register'),link('تفعيل حساب جديد','/first-login'),link('متابعة التفعيل','/activate'));
}
async function firstLogin(){
  const body=formFrame('تفعيل حساب جديد','أدخل الرقم الجامعي الذي أضافه صاحب الموقع، ثم أنشئ كلمة مرور لحسابك.');
  const report=message(body),form=node('form');
  field(form,'الرقم الجامعي','number',numAttrs);
  submit(form,'متابعة إنشاء كلمة المرور',async({number})=>{
    await signOut(auth).catch(()=>{});
    const {token}=await account({action:'firstLoginStart',number});
    await signInWithCustomToken(auth,token);
    location.assign('/set-password');
  },report);
  body.append(form);
  appendLinks(body,link('العودة إلى دخول الطالب','/'));
}
function setPassword(){
  const body=formFrame('إنشاء كلمة المرور','اختر كلمة مرور قوية لحسابك، ثم استخدمها مع رقمك الجامعي في الدخول.');
  const report=message(body),form=node('form');
  const pwd=field(form,'كلمة المرور','password',{...passAttrs,autocomplete:'new-password',minlength:8,'aria-describedby':'rules'});
  field(form,'تأكيد كلمة المرور','confirm',{...passAttrs,autocomplete:'new-password',minlength:8});
  const rules=node('ul','',{class:'rules',id:'rules'});
  const progress=()=>rules.replaceChildren(...checks.map(([title,check])=>node('li',title,{'data-met':String(check(pwd.value))})));
  pwd.addEventListener('input',progress);progress();form.append(rules);
  submit(form,'حفظ كلمة المرور والدخول',async data=>{
    if(!checks.every(([,check])=>check(data.password))||data.confirm!==data.password)throw new Error('تحقّق من شروط كلمة المرور وتطابقها.');
    await account({action:'setInitialPassword',password:data.password,confirm:data.confirm});
    location.assign('/library');
  },report);
  body.append(form);appendLinks(body,link('العودة إلى دخول الطالب','/'));
}
const checks=[
  ['٨ أحرف على الأقل',value=>value.length>=8],
  ['حرف إنجليزي كبير',value=>/[A-Z]/.test(value)],
  ['رقم',value=>/\p{Nd}/u.test(value)],
  ['رمز مثل @ أو $',value=>/[^\p{L}\p{N}\s]/u.test(value)]
];
async function register(){
  const body=formFrame('إنشاء حساب طالب','أدخل بياناتك واختر المواد اللي بتدرسها.');
  const report=message(body), form=node('form','',{class:'register'});
  body.append(deliveryNotice('تنبيه بخصوص رسالة التفعيل','بعد إنشاء الحساب ستصلك رسالة تفعيل على بريدك الجامعي. إذا لم تظهر في البريد الوارد، افحص مجلد البريد غير المهم (Junk) أو مجلد أخرى (Other).'));
  const fullName=field(form,'الاسم الكامل','fullName',{autocomplete:'name',maxlength:120,minlength:5});
  const validateFullName=()=>{
    const name=fullName.value.trim().replace(/\s+/g,' ');
    const words=name.split(/[ '\u2019-]+/);
    const compact=name.replace(/[ '\u2019-]/g,'').toLowerCase();
    const valid=name.length>=5&&/^[\p{L}]+(?:[ '\u2019-][\p{L}]+){1,5}$/u.test(name)&&words.length>=2&&words.length<=6&&words.every(word=>word.length>=2)&&!/(.)\1{2,}/iu.test(name)&&!/(?:abcd|bcde|cdef|defg|efgh|qwer|wert|erty|rtyu|tyui|yuio|uiop|asdf|sdfg|dfgh|fghj|ghjk|hjkl|zxcv|xcvb|cvbn|vbnm)/i.test(compact);
    fullName.setCustomValidity(valid?'':'اكتب اسمًا كاملًا صحيحًا من كلمتين على الأقل.');
  };
  fullName.addEventListener('input',validateFullName);
  fullName.addEventListener('blur',validateFullName);
  field(form,'الرقم الجامعي','number',numAttrs);
  universityEmailField(form);
  field(form,'تاريخ الميلاد','birth',{type:'date',autocomplete:'bday',min:'1900-01-01',max:new Date().toISOString().slice(0,10)});
  const label=node('label','الجنس',{class:'wide'}),select=node('select','',{name:'gender',required:''});
  for(const [key,value] of [['','اختر'],['female','أنثى'],['male','ذكر'],['undisclosed','أفضل عدم الإفصاح']])select.append(node('option',value,{value:key}));
  label.append(select);form.append(label);
  const pwd=field(form,'كلمة المرور','password',{...passAttrs,autocomplete:'new-password',minlength:8,'aria-describedby':'rules'});
  field(form,'تأكيد كلمة المرور','confirm',{...passAttrs,autocomplete:'new-password',minlength:8});
  const rules=node('ul','',{class:'rules wide',id:'rules'});
  function progress(){rules.replaceChildren(...checks.map(([title,check])=>node('li',title,{'data-met':String(check(pwd.value))})));}
  pwd.addEventListener('input',progress);progress();form.append(rules);
  const subjects=node('fieldset','',{class:'wide'}), list=node('div','',{class:'subject-sections'}), status=node('p','جارٍ تحميل المواد…',{class:'muted'});
  const search=node('input','',{type:'search','aria-label':'ابحث في المواد',placeholder:'ابحث في المواد'});
  subjects.append(node('legend','المواد التي تدرسها'),search,list,status);form.append(subjects);
  search.addEventListener('input',()=>{
    const term=normalize(search.value.trim());
    let matches=0;
    for(const section of list.children){
      let sectionMatches=0;
      for(const choice of section.querySelectorAll('label')){
        choice.hidden=!normalize(section.dataset.name+' '+choice.textContent).includes(term);
        if(!choice.hidden)sectionMatches++;
      }
      section.hidden=sectionMatches===0;
      if(term&&sectionMatches)section.open=true;
      matches+=sectionMatches;
    }
    status.textContent=list.childElementCount&&!matches?'لا توجد مادة مطابقة.':'';
  });
  submit(form,'إنشاء الحساب',async data=>{
    const number=data.number.trim().replace(/[٠-٩]/g,d=>String(d.charCodeAt(0)-1632)).replace(/[۰-۹]/g,d=>String(d.charCodeAt(0)-1776));
    if(data.email.toLowerCase()!==number+'@ses.yu.edu.jo'){report('الرقم في البريد لازم يطابق الرقم الجامعي المدخل.',true);return;}
    if(!checks.every(([,check])=>check(data.password))||data.confirm!==data.password){report('تحقّق من شروط كلمة المرور وتطابقها.',true);return;}
    const selected=new FormData(form).getAll('subjects');
    if(!selected.length){report('اختر مادة واحدة على الأقل.',true);return;}
    const {token}=await account({action:'register',...data,subjects:selected});
    const {user}=await signInWithCustomToken(auth,token);
    try {await sendEmailVerification(user);} catch {location.assign('/verify?resend=1');return;}
    location.assign('/verify');
  },report);
  body.append(form);appendLinks(body,link('عندك حساب؟ سجّل الدخول','/'));
  if(!app){status.textContent='ستظهر المواد بعد ربط قاعدة البيانات.';return;}
  try{
    const result=await getDocs(query(collection(db,'subjects'),where('active','==',true)));
    for(const [name,items] of groupSubjects(result.docs)){
      const section=node('details','',{'data-name':name});
      const choices=node('div','',{class:'subjects'});
      section.append(node('summary',name),choices);
      for(const item of items){
        const choice=node('label',item.data().name);
        choice.prepend(node('input','',{type:'checkbox',name:'subjects',value:item.id}));choices.append(choice);
      }
      list.append(section);
    }
    status.textContent=result.empty?'ستظهر المواد عندما يضيفها صاحب الموقع.':'';
  }catch{status.textContent='تعذّر تحميل المواد. حدّث الصفحة.';}
}
function reset(){
  const body=formFrame('استعادة كلمة المرور','اكتب البريد الذي استخدمته عند التسجيل.');
  const report=message(body),form=node('form');
  field(form,'البريد الإلكتروني','email',emailAttrs);
  submit(form,'إرسال رابط الاستعادة',async({email})=>{
    try{await sendPasswordResetEmail(auth,email);}
    catch(error){if(error.code!=='auth/user-not-found')throw error;}
    report('إذا كان البريد مرتبطًا بحساب، سيصلك رابط الاستعادة.');
  },report);body.append(form);appendLinks(body,link('العودة إلى الدخول','/'));
}
const session=()=>new Promise(resolve=>{const stop=onAuthStateChanged(auth,user=>{stop();resolve(user);});});
function installMobileMenu({header,exit,nav}){
  if(!header||!exit||!nav||header.querySelector('.mobile-menu-toggle'))return;
  const exitMarker=node('span','',{class:'mobile-menu-marker'}),navMarker=node('span','',{class:'mobile-nav-marker'});
  header.insertBefore(exitMarker,exit);
  nav.parentNode.insertBefore(navMarker,nav);
  const toggle=node('button','☰',{type:'button',class:'mobile-menu-toggle','aria-label':'فتح القائمة','aria-expanded':'false','aria-controls':'mobile-menu'});
  const menu=node('div','',{class:'mobile-menu',id:'mobile-menu',hidden:''});
  const content=node('div','',{class:'mobile-menu-content'});
  menu.append(content);header.append(toggle,menu);
  const media=matchMedia('(max-width:700px)');
  const close=()=>{menu.hidden=true;toggle.setAttribute('aria-expanded','false');toggle.setAttribute('aria-label','فتح القائمة');};
  const place=()=>{
    const mobile=media.matches;
    if(mobile){content.append(exit,nav);}
    else{exitMarker.after(exit);navMarker.after(nav);close();}
  };
  toggle.onclick=()=>{
    const open=menu.hidden;
    menu.hidden=!open;toggle.setAttribute('aria-expanded',String(open));
    toggle.setAttribute('aria-label',open?'إغلاق القائمة':'فتح القائمة');
  };
  nav.addEventListener('click',()=>{if(media.matches)close();});
  media.addEventListener?.('change',place);window.addEventListener('resize',place,{passive:true});place();
}
async function verify(){
  const body=formFrame('فعّل بريدك الإلكتروني','افتح رابط التفعيل في بريدك، ثم ارجع وأكمل التسجيل.');
  const report=message(body);
  body.append(deliveryNotice('لم تجد رسالة التفعيل؟','افتح بريدك الجامعي وابحث في البريد غير المهم (Junk) أو مجلد أخرى (Other)، ثم اختر "ليست رسالة غير مهمة" واضغط رابط تفعيل الحساب.'));
  if(location.search.includes('resend=1'))report('تعذّر إرسال الرسالة. جرّب إعادة الإرسال.',true);
  const form=node('form');
  submit(form,'أكمل التسجيل',async()=>{
    const user=await session();
    if(!user){location.assign('/activate');return;}
    await user.reload();await user.getIdToken(true);
    if(!user.emailVerified){report('البريد لم يُفعّل بعد.',true);return;}
    await account({action:'finish'});
    location.assign('/library');
  },report);
  const resend=node('button','إعادة إرسال رابط التفعيل',{type:'button'});
  resend.onclick=async()=>{
    if(!app)return;
    resend.disabled=true;
    try{const user=await session();if(!user){location.assign('/activate');return;}await sendEmailVerification(user);report('تم إرسال رسالة جديدة.');}
    catch(error){report(explain(error),true);}finally{resend.disabled=false;}
  };
  body.append(form,resend);appendLinks(body,link('العودة إلى الدخول','/'));
}
async function dashboard(staff){
  main.className='dashboard';
  main.append(node('h1',staff?'مساحة الإدارة':'موادي'));
  if(!staff){
    const banner=await studentAnnouncement();
    if(banner)main.append(banner);
  }
  const report=message(main);
  if(!app){report('يلزم ربط Firebase لفتح هذه الصفحة.',true);return;}
  try{
    const user=await session();
    if(!user||!user.emailVerified){location.replace(staff?'/staff':'/');return;}
    let role;
    try{role=(await retryRequest(()=>getDoc(doc(db,'roles',user.uid)))).data();}
    catch(error){
      if(staff||!quotaError(error))throw error;
      role={role:'student',active:true};
    }
    if(!role?.active||!(staff?['owner','assistant'].includes(role.role):role.role==='student')){
      location.replace(staff?'/staff':'/');return;
    }
    const exit=node('button','تسجيل الخروج',{type:'button'});
    exit.onclick=async()=>{await signOut(auth);location.assign(staff?'/staff':'/');};
    const header=document.querySelector('.bar');
    header.append(exit);
    if(staff){
      await adminWorkspace({main,role:role.role,user,db,auth,storage,
        manage:async data=>(await httpsCallable(functions,'management')(data)).data,
        community:async data=>(await httpsCallable(functions,'community')(data)).data,node,field,message,submit});
      installMobileMenu({header,exit,nav:main.querySelector('nav[aria-label="أقسام الإدارة"]')});
      return;
    }
    // The archive library is read-only and is served from the secondary
    // project. Do not make its initial render depend on the primary
    // Firestore warning document, which can be temporarily quota-limited.
    // Keep the warning gate for the full workspace where student writes are
    // enabled.
    if(route!=='/library'){
      let warning={status:'clear'};
      try{warning=await retryRequest(()=>account({action:'warningStatus'}));}
      catch(error){if(!quotaError(error))throw error;}
      if(warning?.status==='suspended'){
        await signOut(auth);
        report(warning.message||'تم إيقاف الحساب مؤقتًا. تواصل مع صاحب الموقع.',true);
        return;
      }
      if(warning?.status==='pending'){
        main.append(warningGate(warning));
        return;
      }
    }
    await studyWorkspace({main,user,db,materials:[],favoriteSubjects:[],node,message,
      retry:retryRequest,
      reminders:async data=>(await retryRequest(()=>httpsCallable(functions,'reminders')(data))).data,
      library:async data=>(await retryRequest(()=>httpsCallable(functions,'library')(data))).data,
      community:async data=>(await retryRequest(()=>httpsCallable(functions,'community')(data))).data});
    installMobileMenu({header,exit,nav:main.querySelector('nav[aria-label="أدوات الطالب"]')});
  }catch(error){
    report(explain(error),true);
    const retry=node('button','إعادة المحاولة',{type:'button',class:'primary'});
    retry.onclick=()=>location.reload();
    main.append(retry);
  }
}
if(route==='/register')register();
else if(route==='/verify')verify();
else if(route==='/reset')reset();
else if(route==='/staff')login(true);
else if(route==='/first-login')firstLogin();
else if(route==='/set-password')setPassword();
else if(route==='/activate')login(false,true);
else if(route==='/library'||route==='/workspace')dashboard(route==='/workspace');
else login();



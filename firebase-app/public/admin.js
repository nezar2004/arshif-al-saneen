import {addDoc,collection,doc,setDoc,updateDoc,getDocs,getDoc,onSnapshot,query,where} from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js';
import {ref,uploadBytes} from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-storage.js';
import {sendPasswordResetEmail} from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js';
import {encodeFile} from '/community.js';
const types={'image/jpeg':'jpg','image/png':'png','image/webp':'webp'};
const kinds={mid:'ميد',final:'فاينل',quiz:'كويز',makeup:'ميك أب'};
const terms={first:'الأول',second:'الثاني',summer:'الصيفي'};
const courseSections={
  CIS:'CIS — نظم المعلومات الحاسوبية',CS:'CS — علوم الحاسوب',CYS:'CYS — الأمن السيبراني',
  BIT:'BIT — تكنولوجيا معلومات الأعمال',DA:'DA — علم البيانات والذكاء الاصطناعي',LAB:'LAB — اللابات'
};
const sectionOptions=Object.entries(courseSections).map(([key,label])=>[label,label]);
const inferSection=name=>{
  const prefix=String(name??'').match(/\b(CIS|CS|CYS|BIT|DA|LAB)\s*[-–—]?\s*\d/iu)?.[1]?.toUpperCase();
  return courseSections[prefix]||'';
};
const subjectSection=subject=>String(subject?.section||'').trim()||inferSection(subject?.name);
const size=10*1024*1024;
const fingerprint=async file=>{
  const digest=await crypto.subtle.digest('SHA-256',await file.arrayBuffer());
  return Array.from(new Uint8Array(digest),byte=>byte.toString(16).padStart(2,'0')).join('');
};
export async function adminWorkspace({main,role,user,db,auth,storage,manage,community,node,field,message,submit}){
  const owner=role==='owner';
  const fullAccess=owner||role==='assistant';
  const report=message(main);
  const nav=node('nav','',{'aria-label':'أقسام الإدارة'});
  main.append(nav);
  const section=node('div');
  main.append(section);
  let stopWatchingAccounts=()=>{},directoryData;
  const loadDirectory=async()=>{directoryData??=await manage({action:'directory'});return directoryData;};
  const list=async name=>(await loadDirectory())[name]||[];
  const button=(label,run)=>{
    const b=node('button',label,{type:'button'});
    b.onclick=async()=>{b.disabled=true;report('');try{await run();}catch(error){report(error.message,true);}finally{b.disabled=false;}};
    return b;
  };
  const exportArchive=button('تحميل الأرشيف الكامل',async()=>{
    const token=await user.getIdToken();
    const response=await fetch('/api/export-archive',{headers:{Authorization:'Bearer '+token}});
    if(!response.ok)throw new Error('تعذّر إنشاء ملف الأرشيف الكامل.');
    const blob=await response.blob(),url=URL.createObjectURL(blob),link=document.createElement('a');
    link.href=url;link.download='arshif-all-exams.zip';document.body.append(link);link.click();link.remove();
    setTimeout(()=>URL.revokeObjectURL(url),60_000);
    report('بدأ تنزيل الأرشيف الكامل.');
  });
  exportArchive.className='primary';
  nav.append(exportArchive);
  const row=(name,...controls)=>{
    const item=node('div','',{class:'admin-row'});
    item.append(node('span',name),...controls);
    return item;
  };
  const select=(form,label,name,options)=>{
    const wrap=node('label',label), input=node('select','',{name,required:''});
    input.append(node('option','اختر',{value:''}));
    for(const [value,label] of options)input.append(node('option',label,{value}));
    wrap.append(input);form.append(wrap);return input;
  };
  function card(title){
    const box=node('section','',{class:'admin-card'});
    box.append(node('h2',title));section.append(box);return box;
  }
  async function upload(){
    const box=card('رفع صور امتحان'),form=node('form');
    const subjects=await list('subjects');
    field(form,'عنوان الامتحان','title',{maxlength:160});
    const sectionSelect=select(form,'القسم','section',sectionOptions);
    const subjectSelect=select(form,'المادة','subject',[]);
    const activeSubjects=subjects.filter(s=>s.active);
    const refreshSubjects=()=>{
      const chosen=sectionSelect.value;
      subjectSelect.replaceChildren(node('option','اختر',{value:''}));
      for(const item of activeSubjects.filter(subject=>subjectSection(subject)===chosen))
        subjectSelect.append(node('option',item.name,{value:item.id}));
      subjectSelect.disabled=!chosen;
    };
    sectionSelect.addEventListener('change',refreshSubjects);refreshSubjects();
    select(form,'نوع الامتحان','kind',Object.entries(kinds));
    const input=field(form,'الصور بالترتيب المطلوب','images',{type:'file',multiple:'',accept:'image/jpeg,image/png,image/webp'});
    form.append(node('p','حتى ٢٠ صورة في الدفعة، و١٠ ميغابايت لكل صورة.',{class:'muted'}));
    if(!subjects.some(s=>s.active))box.append(node('p','يجب تفعيل مادة أولًا.',{class:'muted'}));
    let pending;
    const progress=node('p','',{role:'status','aria-live':'polite',class:'muted'});
    input.onchange=()=>{pending=undefined;progress.textContent=Array.from(input.files,f=>f.name).join('، ');};
    submit(form,'رفع وحفظ الدفعة',async metadata=>{
      const files=Array.from(input.files);
      if(!files.length||files.length>20||files.some(file=>!types[file.type]||file.size<1||file.size>size)){
        report('اختر من صورة إلى ٢٠ صورة بصيغة JPG أو PNG أو WebP، بحجم لا يتجاوز ١٠ ميغابايت لكل صورة.',true);return;
      }
      progress.textContent='جارٍ فحص الصور المكررة…';
      const hashes=await Promise.all(files.map(fingerprint));
      if(new Set(hashes).size!==hashes.length){
        report('توجد صورة مكررة داخل الدفعة نفسها. احذف النسخة المكررة ثم أعد المحاولة.',true);return;
      }
      pending??={batch:crypto.randomUUID(),names:files.map(file=>crypto.randomUUID()+'.'+types[file.type]),done:0};
      input.disabled=true;
      try {
        while(pending.done<files.length){
          const index=pending.done;
          progress.textContent='جارٍ رفع '+(index+1)+' من '+files.length+'…';
          if(storage)await uploadBytes(ref(storage,'exam-images/'+user.uid+'/'+pending.batch+'/'+pending.names[index]),files[index],{contentType:files[index].type});
          else await manage({action:'uploadImage',batch:pending.batch,name:pending.names[index],type:files[index].type,content:await encodeFile(files[index])});
          pending.done++;
        }
        const {images,...classification}=metadata;
        await manage({action:'publish',...classification,batch:pending.batch,files:pending.names,hashes});
        pending=undefined;form.reset();progress.textContent='';
        await show('upload','تم حفظ دفعة الصور.');
      } finally {input.disabled=false;}
    },report);
    box.append(form,progress);
    const batches=fullAccess?collection(db,'examBatches'):query(collection(db,'examBatches'),where('uploader','==',user.uid));
    const history=card('الدفعات المسجلة');
    const records=(await list('examBatches')).sort((a,b)=>Number(b.createdAt||0)-Number(a.createdAt||0));
    if(!records.length)history.append(node('p','لا توجد دفعات بعد.'));
    for(const item of records)history.append(row([item.title,subjects.find(x=>x.id===item.subject)?.name,item.year,terms[item.term],kinds[item.kind],item.files.length+' صورة'].filter(Boolean).join(' · ')));
  }
  async function catalog(){
    const [subjects,years]=await Promise.all([list('subjects'),list('years')]);
    const subjectsBox=card('المواد'),form=node('form');
    const input=field(form,'اسم المادة','name',{maxlength:120});
    const sectionSelect=select(form,'القسم','section',sectionOptions);
    const save=node('button','إضافة المادة',{type:'submit',class:'primary'});
    let selected;
    form.append(save);
    form.onsubmit=async event=>{
      event.preventDefault();save.disabled=true;
      try{
        const name=input.value.trim();
        if(!name){report('أدخل اسم المادة.',true);return;}
        const sectionName=sectionSelect.value;
        if(!sectionName){report('اختر القسم الذي تتبع له المادة.',true);return;}
        if(subjects.some(item=>item.name===name&&item.id!==selected?.id)){report('هذا الاسم موجود.',true);return;}
        if(selected)await manage({action:'saveSubject',id:selected.id,name,section:sectionName});
        else await manage({action:'saveSubject',name,section:sectionName});
        await show('catalog','تم حفظ المادة.');
      }catch(error){report(error.message,true);}finally{save.disabled=false;}
    };
    subjectsBox.append(form);
    for(const item of subjects){
      subjectsBox.append(row([item.name,subjectSection(item),item.active?'':'مؤرشفة'].filter(Boolean).join(' · '),button('تعديل',async()=>{
        input.value=item.name;sectionSelect.value=subjectSection(item);selected=item;save.textContent='حفظ المادة';input.focus();
      }),button(item.active?'أرشفة':'تفعيل',async()=>{
        await manage({action:'toggleSubject',id:item.id,active:!item.active});await show('catalog','تم تحديث حالة المادة.');
      }),button('حذف المادة',async()=>{
        if(!window.confirm('هل تريد حذف مادة «'+item.name+'» نهائيًا؟'))return;
        await manage({action:'deleteSubject',subject:item.id});
        await show('catalog','تم حذف المادة.');
      })));
    }
    const yearsBox=card('السنوات'),yearsForm=node('form');
    field(yearsForm,'السنة','year',{inputmode:'numeric',pattern:'20[0-9]{2}',placeholder:'2026'});
    submit(yearsForm,'إضافة سنة',async({year})=>{
      if(years.some(item=>item.id===year)){report('السنة موجودة بالفعل.',true);return;}
      await manage({action:'saveYear',year});await show('catalog','تم حفظ السنة.');
    },report);
    yearsBox.append(yearsForm);
    for(const item of years.sort((a,b)=>b.id.localeCompare(a.id)))yearsBox.append(row(item.id+(item.active?'':' · مؤرشفة'),button(item.active?'أرشفة':'تفعيل',async()=>{
      await manage({action:'toggleYear',year:item.id,active:!item.active});await show('catalog','تم تحديث حالة السنة.');
    })));
  }
  async function accounts(assistants){
    const key=assistants?'assistants':'students';
    const box=card(assistants?'المساعدون':'الطلاب');
    let roles=await list('roles');
    if(!box.isConnected)return;
    if(assistants){
      const form=node('form');
      field(form,'بريد المساعد','email',{type:'email',maxlength:254,dir:'ltr'});
      submit(form,'إرسال دعوة',async({email})=>{
        const invite=await manage({action:'invite',email});
        await sendPasswordResetEmail(auth,invite.email);
        await show(key,'تم طلب إرسال رابط تعيين كلمة المرور. يُفعّل المساعد بريده عند أول دخول.');
      },report);
      box.append(form);
    }else{
      const form=node('form','',{class:'admin-student-create'});
      form.append(node('h3','إضافة طالب وتفعيل الحساب تلقائيًا'));
      field(form,'الاسم الكامل','fullName',{autocomplete:'name',maxlength:120,minlength:5});
      field(form,'الرقم الجامعي','number',{inputmode:'numeric',autocomplete:'off',dir:'ltr',maxlength:20,pattern:'[0-9]{1,20}'});
      const birthWrap=node('label','تاريخ الميلاد (اختياري)'),birth=node('input','',{name:'birth',type:'date',autocomplete:'bday',min:'1900-01-01',max:new Date().toISOString().slice(0,10)});
      birthWrap.append(birth);form.append(birthWrap);
      select(form,'الجنس','gender',[['undisclosed','أفضل عدم الإفصاح'],['female','أنثى'],['male','ذكر']]).value='undisclosed';
      const subjects=await list('subjects'),activeSubjects=subjects.filter(item=>item.active);
      const subjectBox=node('details','',{class:'admin-student-subjects'}),summary=node('summary','المواد التي يدرسها الطالب (اختياري)');
      const choices=node('div','',{class:'subjects'});
      for(const item of activeSubjects){
        const choice=node('label',item.name),check=node('input','',{type:'checkbox',name:'subjects',value:item.id});
        choice.prepend(check);choices.append(choice);
      }
      subjectBox.append(summary,choices);form.append(subjectBox);
      form.append(node('p','سيظهر للطالب رابط «تفعيل حساب جديد». يكتب الرقم الجامعي ثم ينشئ كلمة المرور بنفسه.',{class:'muted'}));
      submit(form,'إضافة الطالب وتفعيله',async data=>{
        const selected=Array.from(form.querySelectorAll('input[name="subjects"]:checked'),input=>input.value);
        const result=await manage({action:'createStudent',...data,subjects:selected});
        await show(key,'تمت إضافة الطالب وتفعيل حسابه. الرقم الجامعي: '+result.number+' — يمكنه الآن اختيار «تفعيل حساب جديد» وإنشاء كلمة المرور.');
      },report);
      box.append(form);
    }
    let records=assistants?roles.filter(item=>item.role==='assistant'):[];
    const total=node('p','جارٍ تحميل عدد الطلاب…',{class:'muted',role:'status'});
    const search=node('input','',{type:'search',placeholder:assistants?'ابحث بالبريد':'ابحث بالاسم أو الرقم أو البريد','aria-label':assistants?'ابحث عن مساعد':'ابحث عن طالب'});
    const results=node('div'), empty=node('p','لا توجد نتائج.',{hidden:''});
    if(!assistants)box.append(total);
    box.append(search,results,empty);
    function render(){
      if(!roles)return;
      const term=search.value.trim().toLowerCase();
      results.replaceChildren();
      for(const item of records){
        const record=roles.find(r=>r.id===item.id);
        const label=[item.fullName,item.number,item.email].filter(Boolean).join(' · ')||item.id;
        if(!label.toLowerCase().includes(term))continue;
        const controls=[button(record?.active?'إيقاف':'تفعيل',async()=>{
          await manage({action:'setActive',uid:item.id,active:!record?.active});
          await show(key,'تم تحديث حالة الحساب.');
        })];
        if(!assistants)controls.push(button('حذف',async()=>{
          if(!window.confirm('حذف حساب الطالب نهائيًا؟'))return;
          await manage({action:'deleteStudent',uid:item.id});
          await show(key,'تم حذف حساب الطالب.');
        }));
        if(!assistants&&record?.warning)controls.push(button('رفع التقييد',async()=>{
          if(!window.confirm('رفع التنبيه وفتح حساب الطالب؟'))return;
          await manage({action:'clearStudentWarning',uid:item.id});
          await show(key,'تم رفع التقييد عن الحساب.');
        }));
        const itemRow=row(label+(record?.active?' · مفعّل':' · موقوف')+(record?.firstLogin?' · بانتظار كلمة المرور':'')+(record?.warning?' · عليه تنبيه':''),...controls);
        if(!assistants&&fullAccess){
          const warningToggle=node('button','!',{
            type:'button',class:'warning-trigger',
            title:'إرسال تنبيه إلى '+(item.fullName||item.email||item.number),
            'aria-label':'إرسال تنبيه إلى '+(item.fullName||item.email||item.number)
          });
          const panel=node('div','',{class:'student-warning-panel',hidden:''});
          const warningForm=node('form');
          const warningType=select(warningForm,'نوع التنبيه','warningType',[
            ['name','تصحيح الاسم'],['photos','تنبيه بخصوص الصور'],['custom','تنبيه إداري']
          ]);
          const messageLabel=node('label','رسالة التنبيه');
          const messageInput=node('textarea','',{name:'message',maxlength:'500',rows:'3',required:''});
          messageLabel.append(messageInput);warningForm.append(messageLabel);
          const days=field(warningForm,'المهلة بالأيام','deadlineDays',{type:'number',min:'1',max:'30',value:'7',inputmode:'numeric'});
          const defaults={
            name:'يرجى تعديل الاسم الكامل إلى اسمك الحقيقي من كلمتين على الأقل.',
            photos:'تنبيه: يمنع تصوير أو مشاركة صور الأرشيف خارج الموقع.',
            custom:'يرجى مراجعة إدارة الموقع لتصحيح بيانات الحساب.'
          };
          warningType.value=record?.warning?.type||'name';
          messageInput.value=record?.warning?.message||defaults[warningType.value];
          warningType.onchange=()=>{if(!messageInput.value.trim()||Object.values(defaults).includes(messageInput.value.trim()))messageInput.value=defaults[warningType.value];};
          const actions=node('div','',{class:'warning-form-actions'});
          const send=node('button','إرسال التنبيه وتقييد الحساب',{type:'submit',class:'primary'});
          const cancel=node('button','إلغاء',{type:'button'});
          actions.append(send,cancel);warningForm.append(actions);panel.append(warningForm);
          warningToggle.onclick=()=>{panel.hidden=!panel.hidden;if(!panel.hidden)messageInput.focus();};
          cancel.onclick=()=>{panel.hidden=true;};
          warningForm.onsubmit=async event=>{
            event.preventDefault();send.disabled=true;report('');
            try{
              await manage({action:'warnStudent',uid:item.id,warningType:warningType.value,message:messageInput.value.trim(),deadlineDays:Number(days.value)});
              await show(key,'تم إرسال التنبيه وتقييد الحساب حتى تصحيح المطلوب.');
            }catch(error){report(error.message,true);send.disabled=false;}
          };
          itemRow.append(warningToggle,panel);
        }
        results.append(itemRow);
      }
      empty.hidden=Boolean(results.childElementCount);
    }
    search.oninput=render;
    if(assistants){render();return;}
    const directory=await loadDirectory();
    records=directory.students||[];
    total.textContent='عدد الطلاب المسجّلين: '+new Intl.NumberFormat('ar-JO').format(records.length);
    render();
    stopWatchingAccounts=()=>{};
  }
  async function announcement(){
    const box=card('شريط الإعلانات'),form=node('form');
    const current=await manage({action:'announcementGet'});
    const label=node('label','نص الإعلان');
    const textarea=node('textarea','',{name:'text',maxlength:'280',rows:'4',class:'announcement-editor-text',required:''});
    textarea.value=typeof current?.text==='string'&&current.text.trim()?current.text:'تمت إضافة مواد وأسئلة جديدة إلى أرشيف سنوات IT.';
    label.append(textarea);form.append(label);
    const toggle=node('label','',{class:'announcement-toggle'}),active=node('input','',{type:'checkbox',name:'active'});
    active.checked=current?.active!==false;
    toggle.append(active,node('span','إظهار الإعلان للطلاب'));form.append(toggle);
    form.append(node('p','يظهر الإعلان المتحرك داخل صفحة موادي للطلاب فقط.',{class:'muted'}));
    submit(form,'حفظ الإعلان',async()=>{
      const text=textarea.value.trim();
      if(!text)throw new Error('اكتب نص الإعلان.');
      await manage({action:'announcementSet',text,active:active.checked});
      await show('announcement','تم حفظ الإعلان وتحديثه للطلاب.');
    },report);
    box.append(form);
  }
  async function review(){
    const [inbox,subjects]=await Promise.all([community({action:'inbox'}),list('subjects')]);
    const activeSubjects=subjects.filter(s=>s.active),summary=card('باكدجات ملخصات المحاضرات'),form=node('form');
    field(form,'اسم الباكدج','packageTitle',{maxlength:140,placeholder:'مثال: ملخصات مواد الفصل الأول'});
    const packageRows=node('div','',{class:'summary-package-editor'});
    const addRow=node('button','إضافة مادة وملف',{type:'button',class:'summary-add-row'});
    const progress=node('p','',{role:'status','aria-live':'polite',class:'muted'});
    const makeRow=()=>{
      const item=node('div','',{class:'summary-package-row'});
      const subjectWrap=node('label','المادة'),subject=node('select','',{required:'',name:'packageSubject'});
      subject.append(node('option','اختر مادة',{value:''}));
      activeSubjects.forEach(entry=>subject.append(node('option',entry.name,{value:entry.id})));
      subjectWrap.append(subject);
      const titleWrap=node('label','عنوان الملخص (اختياري عند اختيار عدة ملفات)'),title=node('input','',{name:'packageItemTitle',maxlength:'140',placeholder:'مثال: المحاضرة الأولى'});
      titleWrap.append(title);
      const fileWrap=node('label','ملفات PDF'),file=node('input','',{required:'',name:'packageFile',type:'file',multiple:'',accept:'application/pdf,.pdf'});
      fileWrap.append(file);
      const remove=node('button','حذف',{type:'button',class:'summary-remove-row'});
      remove.onclick=()=>{if(packageRows.children.length>1)item.remove();};
      item.append(subjectWrap,titleWrap,fileWrap,remove);packageRows.append(item);
    };
    addRow.onclick=makeRow;makeRow();
    form.append(packageRows,addRow,node('p','يمكنك جمع مواد متعددة في باكدج واحد، واختيار أكثر من ملف PDF لكل مادة. عند اختيار عدة ملفات يُستخدم اسم كل ملف كعنوان تلقائي.',{class:'muted'}));
    submit(form,'حفظ الباكدج كمسودات',async data=>{
      const packageTitle=String(data.packageTitle||'').trim(),items=Array.from(packageRows.children).map(item=>({
        subject:item.querySelector('[name=packageSubject]').value,
        title:item.querySelector('[name=packageItemTitle]').value.trim(),
        files:Array.from(item.querySelector('[name=packageFile]').files||[])
      }));
      if(!packageTitle)throw new Error('اكتب اسم الباكدج.');
      if(!items.length)throw new Error('أضف مادة واحدة على الأقل.');
      if(items.some(item=>!item.subject||!item.files.length))throw new Error('اختر المادة وأضف ملفًا واحدًا على الأقل لكل صف.');
      const files=items.flatMap(item=>item.files);
      if(files.length>20)throw new Error('يمكن أن يحتوي الباكدج على ٢٠ ملفًا كحد أقصى.');
      if(files.some(file=>(file.type&&file.type!=='application/pdf'&&!/\.pdf$/iu.test(file.name))||file.size<1||file.size>15*1024*1024))throw new Error('كل ملف يجب أن يكون PDF وبحجم لا يتجاوز ١٥ ميغابايت.');
      const uploads=items.flatMap(item=>item.files.map(file=>({subject:item.subject,title:item.files.length===1&&item.title?item.title:(item.title?item.title+' — ':'')+file.name.replace(/\.pdf$/iu,''),file})));
      const packageId=crypto.randomUUID();
      for(const [index,item] of uploads.entries()){
        progress.textContent='جارٍ رفع الملف '+(index+1)+' من '+uploads.length+'…';
        await community({action:'summaryUpload',packageId,packageTitle,title:item.title,subject:item.subject,file:await encodeFile(item.file)});
      }
      await show('review','تم حفظ الباكدج كمسودات.');
    },report);
    summary.append(form,progress);
    const groups=new Map();
    for(const item of inbox.queues.summaries){
      const key=item.packageId||'legacy-'+item.id;
      let group=groups.get(key);
      if(!group){group={title:item.packageTitle||'ملخص منفرد',items:[]};groups.set(key,group);}
      group.items.push(item);
    }
    if(!groups.size)summary.append(node('p','لا توجد ملخصات مرفوعة بعد.',{class:'muted'}));
    for(const group of groups.values()){
      const packageBox=node('details','',{class:'summary-package',open:''});
      packageBox.append(node('summary',group.title+' · '+group.items.length+' ملف'));
      const bySubject=new Map();
      for(const item of group.items){
        const key=item.subject||'unknown';
        if(!bySubject.has(key))bySubject.set(key,[]);
        bySubject.get(key).push(item);
      }
      for(const [subjectId,items] of bySubject){
        const subjectName=activeSubjects.find(subject=>subject.id===subjectId)?.name||items[0].subjectName||'مادة غير معروفة';
        const subjectBox=node('section','',{class:'summary-subject-group'});
        subjectBox.append(node('h3',subjectName));
        items.forEach(item=>subjectBox.append(row(item.title+' · '+(item.status==='published'?'منشور':'مسودة'),button(item.status==='published'?'إلغاء النشر':'نشر',async()=>{
          await community({action:'summaryReview',id:item.id,status:item.status==='published'?'draft':'published'});
          await show('review','تم تحديث حالة الملخص.');
        }))));
        packageBox.append(subjectBox);
      }
      summary.append(packageBox);
    }
    const totals=card('الأكثر طلبًا');
    if(!inbox.totals.length)totals.append(node('p','لا توجد طلبات بعد.'));
    for(const item of inbox.totals)totals.append(row([item.title,item.year,item.count+' طلب'].filter(Boolean).join(' · ')));
    for(const [kind,title] of [['reports','البلاغات'],['messages','الرسائل'],['requests','طلبات المواد والسنوات'],['comments','الحلول والتعليقات']]){
      const box=card(title);
      if(!inbox.queues[kind].length)box.append(node('p','لا توجد عناصر بعد.'));
      for(const item of inbox.queues[kind]){
        const label=[item.title||item.examTitle,item.page===undefined?'':'صورة '+(item.page+1),
          item.kind==='solution'?'خطأ في الحل':item.kind==='image'?'خطأ في الصورة':'',item.year,item.authorName,item.replyEmail,item.body,
          item.status==='resolved'?'تمت المراجعة':''].filter(Boolean).join(' · ');
        const controls=[];
        if(item.status!=='resolved')controls.push(button(kind==='comments'?'حذف التعليق':'تمت المراجعة',async()=>{
          if(kind==='comments'&&!window.confirm('حذف التعليق؟'))return;
          await community({action:'resolve',kind,id:item.id});
          await show('review','تم تحديث القائمة.');
        }));
        box.append(row(label,...controls));
      }
    }
  }
  const pages={upload:['رفع الصور',upload]};
  if(fullAccess)Object.assign(pages,{catalog:['المواد والسنوات',catalog],students:['الطلاب',()=>accounts(false)],assistants:['المساعدون',()=>accounts(true)],announcement:['الإعلانات',announcement],review:['المراجعة والملخصات',review]});
  async function show(key,notice=''){
    stopWatchingAccounts();
    stopWatchingAccounts=()=>{};
    directoryData=undefined;
    nav.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.page===key)));
    section.replaceChildren();
    try{await pages[key][1]();if(notice)report(notice);}
    catch(error){report(error.message,true);}
  }
  for(const [key,[title]] of Object.entries(pages)){
    const tab=button(title,()=>show(key));tab.dataset.page=key;nav.append(tab);
  }
  await show('upload');
}


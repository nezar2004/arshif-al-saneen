const {onCall,onRequest,HttpsError}=require('firebase-functions/v2/https');
const {initializeApp,cert}=require('firebase-admin/app');
const {getAuth}=require('firebase-admin/auth');
const {getFirestore,Timestamp,FieldValue}=require('firebase-admin/firestore');
const {createHash}=require('node:crypto');
const {readFileSync}=require('node:fs');
// The existing Firebase project remains the primary project for accounts,
// students, roles, and the current storage bucket. Archive records can be
// moved to a second Firebase project without requiring a second private key:
// the primary service account can be granted Firestore access to the archive
// project and reused with an explicit projectId.
const credential=process.env.ARCHIVE_FIREBASE_CREDENTIALS;
const primaryOptions=credential?{credential:cert(JSON.parse(credential))}:undefined;
initializeApp(primaryOptions);
const db=getFirestore(), auth=getAuth();
let archiveCredential=process.env.ARCHIVE_LIBRARY_FIREBASE_CREDENTIALS;
if(!archiveCredential){
  try{archiveCredential=readFileSync(
    process.env.ARCHIVE_LIBRARY_FIREBASE_CREDENTIALS_FILE||'/etc/secrets/archive-library-service-account.json',
    'utf8'
  );}catch{}
}
// Keep the archive project opt-in. A dedicated archive credential is preferred
// when supplied; otherwise ARCHIVE_LIBRARY_PROJECT_ID reuses the primary
// credential after cross-project Firestore access has been granted.
const archiveEnabled=process.env.ARCHIVE_LIBRARY_ENABLED==='true';
const archiveProjectId=process.env.ARCHIVE_LIBRARY_PROJECT_ID;
const archiveCredentialOptions=archiveCredential
  ? {credential:cert(JSON.parse(archiveCredential)),...(archiveProjectId?{projectId:archiveProjectId}:{})}
  : (archiveProjectId&&credential?{credential:cert(JSON.parse(credential)),projectId:archiveProjectId}:null);
const archiveApp=archiveEnabled&&archiveCredentialOptions
  ? initializeApp(archiveCredentialOptions,'archive-library')
  : null;
const archiveDb=archiveApp?getFirestore(archiveApp):db;
let archiveCredentialProject=null;
try{archiveCredentialProject=JSON.parse(archiveCredential||'{}').project_id||null;}catch{}
console.log(JSON.stringify({archiveEnabled,archiveTargetProject:archiveApp?.options?.projectId??null,archiveCredentialProject,archiveUsesPrimary:archiveDb===db}));
if(archiveApp){
  archiveDb.collection('examBatches').limit(1).get()
    .then(snapshot=>console.log(JSON.stringify({archiveProbe:'ok',archiveProbeSize:snapshot.size})))
    .catch(error=>console.error(JSON.stringify({archiveProbe:'error',code:error?.code??null,details:error?.details||error?.message||String(error)})));
}
const activeStudentCache=new Map();
const studentWatermarkCache=new Map();
let libraryCatalogCache=null,libraryCatalogPromise=null;
let archiveSubjectCache=null,archiveSubjectPromise=null;
const quotaExceeded=error=>Number(error?.code)===8||/quota exceeded|resource_exhausted/i.test(`${error?.details??''} ${error?.message??''} ${String(error)}`);
const invalid=message=>{ throw new HttpsError('invalid-argument',message); };
const generic='الرقم الجامعي أو كلمة المرور غير صحيحة.';
const numberOf=value=>{
  const number=String(value??'').trim().replace(/[٠-٩]/g,x=>String(x.charCodeAt(0)-1632)).replace(/[۰-۹]/g,x=>String(x.charCodeAt(0)-1776));
  if(!/^\d{1,20}$/.test(number)) invalid('أدخل الرقم الجامعي بالأرقام فقط.');
  return number;
};
const text=(value,max)=>typeof value==='string'&&value.trim().length<=max?value.trim():'';
// Public, read-heavy data can be served by the Cloudflare D1 edge worker.
// Keep Firebase as the authoritative fallback until the corresponding rows
// have been synchronized into D1.
const d1ApiUrl=text(process.env.D1_API_URL,500).replace(/\/+$/,'');
async function d1Public(path){
  if(!d1ApiUrl)return null;
  try{
    const response=await fetch(d1ApiUrl+path,{headers:{Accept:'application/json'},signal:AbortSignal.timeout(2500)});
    if(!response.ok)return null;
    const value=await response.json();
    return value&&typeof value==='object'?value:null;
  }catch{return null;}
}
function subjectSectionFromId(id){
  const prefix=String(id??'').match(/^(CIS|CS|CYS|BIT|DA|LAB)/i)?.[1]?.toUpperCase();
  return courseSections[prefix]||'';
}
async function archiveLibraryCatalog(){
  if(archiveSubjectCache&&archiveSubjectCache.expiresAt>Date.now())return archiveSubjectCache.value;
  if(!archiveSubjectPromise)archiveSubjectPromise=(async()=>{
    const [itemsResult,primaryResult]=await Promise.allSettled([
      archiveDb.collection('examBatches').select('subject','subjectName','section').get(),
      db.collection('subjects').where('active','==',true).select('name','section').get()
    ]);
    const items=itemsResult.status==='fulfilled'?itemsResult.value:{docs:[]};
    const primarySubjects=primaryResult.status==='fulfilled'?primaryResult.value:{docs:[]};
    const values=new Map(primarySubjects.docs.map(item=>{
      const value=item.data()||{},id=item.id;
      return [id,{id,name:text(value.name,180)||id,section:text(value.section,160)||subjectSectionFromId(id),active:true}];
    }));
    for(const item of items.docs){
      const value=item.data()||{},id=String(value.subject??'').trim();
      if(!id)continue;
      const previous=values.get(id);
      values.set(id,{id,name:previous?.name||text(value.subjectName,180)||id,section:previous?.section||text(value.section,160)||subjectSectionFromId(id),active:previous?.active!==false});
    }
    return [...values.values()];
  })().then(value=>{archiveSubjectCache={value,expiresAt:Date.now()+5*60_000};return value;}).finally(()=>{archiveSubjectPromise=null;});
  return archiveSubjectPromise;
}
const courseSections={
  CIS:'CIS — نظم المعلومات الحاسوبية',CS:'CS — علوم الحاسوب',CYS:'CYS — الأمن السيبراني',
  BIT:'BIT — تكنولوجيا معلومات الأعمال',DA:'DA — علم البيانات والذكاء الاصطناعي',LAB:'LAB — اللابات'
};
const subjectSection=subject=>{
  const explicit=text(subject?.section,160);
  if(explicit)return explicit;
  const prefix=String(subject?.name??'').match(/\b(CIS|CS|CYS|BIT|DA|LAB)\s*[-–—]?\s*\d/iu)?.[1]?.toUpperCase();
  return courseSections[prefix]||'';
};
const validPassword=value=>typeof value==='string'&&value.length>=8&&value.length<=128&&/[A-Z]/.test(value)&&/\p{Nd}/u.test(value)&&/[^\p{L}\p{N}\s]/u.test(value);
const validFullName=value=>{
  if(typeof value!=='string')return false;
  const name=value.trim().replace(/\s+/g,' ');
  if(name.length<5||name.length>120||!/^[\p{L}]+(?:[ '\u2019-][\p{L}]+){1,5}$/u.test(name))return false;
  const words=name.split(/[ '\u2019-]+/);
  if(words.length<2||words.length>6||words.some(word=>word.length<2))return false;
  if(/(.)\1{2,}/iu.test(name))return false;
  const compact=name.replace(/[ '\u2019-]/g,'').toLowerCase();
  if(/(?:abcd|bcde|cdef|defg|efgh|qwer|wert|erty|rtyu|tyui|yuio|uiop|asdf|sdfg|dfgh|fghj|ghjk|hjkl|zxcv|xcvb|cvbn|vbnm)/i.test(compact))return false;
  return true;
};
async function throttle(request,action,number) {
  const slot=Math.floor(Date.now()/600000);
  const keys=[['ip:'+request.rawRequest.ip,action==='register'?15:75],['number:'+number,10]];
  await db.runTransaction(async tx=>{
    const refs=keys.map(([key])=>db.doc('limits/'+createHash('sha256').update(action+key).digest('hex')));
    const snapshots=await tx.getAll(...refs);
    snapshots.forEach((snap,i)=>{
      const old=snap.data();
      const count=old?.slot===slot?old.count+1:1;
      if(count>keys[i][1]) throw new HttpsError('resource-exhausted','محاولات كثيرة. جرّب بعد دقائق.');
      tx.set(refs[i],{slot,count,expiresAt:Timestamp.fromMillis((slot+2)*600000)});
    });
  });
}
async function identity(method,body,key) {
  const emulator=process.env.FIREBASE_AUTH_EMULATOR_HOST;
  const base=emulator?'http://'+emulator+'/identitytoolkit.googleapis.com':'https://identitytoolkit.googleapis.com';
  const response=await fetch(base+'/v1/accounts:'+method+'?key='+encodeURIComponent(emulator?'demo-key':key),{
    method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),signal:AbortSignal.timeout(10000)
  });
  if(response.status>=500) throw new HttpsError('unavailable','خدمة الدخول غير متاحة الآن.');
  return response.ok ? response.json() : null;
}
exports.accounts=onCall({maxInstances:5},async request=>{
  const data=request.data??{}, key=process.env.ARCHIVE_WEB_API_KEY;
  if(data.action==='finish') {
    const uid=request.auth?.uid;
    if(!uid || request.auth.token.email_verified!==true) throw new HttpsError('permission-denied','فعّل بريدك الإلكتروني أولًا.');
    const profile=db.doc('students/'+uid), pending=db.doc('pending/'+uid), role=db.doc('roles/'+uid);
    await db.runTransaction(async tx=>{
      const [p,r,existing]=await tx.getAll(pending,role,profile);
      if(existing.exists&&r.data()?.role==='student'&&r.data()?.active===true) return;
      if(!p.exists||r.exists) throw new HttpsError('failed-precondition','لا يوجد تسجيل طالب قابل للإكمال.');
      const record=p.data();
      if(record.email!==request.auth.token.email?.toLowerCase()) throw new HttpsError('permission-denied','البريد لا يطابق طلب التسجيل.');
      const index=db.doc('studentNumbers/'+record.number);
      if((await tx.get(index)).exists) throw new HttpsError('already-exists','هذا الرقم الجامعي مرتبط بحساب.');
      tx.create(index,{uid,email:record.email});
      tx.create(profile,record);
      tx.create(role,{role:'student',active:true});
      tx.delete(pending);
    });
    // Keep the student name in Firebase Auth as well as the profile document.
    // The image service receives the Auth token and uses this value for the
    // watermark, so newly completed registrations show the real name.
    try{await auth.updateUser(uid,{displayName:record.fullName});}catch{}
    return {ok:true};
  }
  if(['warningStatus','resolveNameWarning','acknowledgeWarning'].includes(data.action)){
    const uid=request.auth?.uid;
    if(!uid)throw new HttpsError('unauthenticated','سجّل دخولك أولًا.');
    const roleRef=db.doc('roles/'+uid), roleSnap=await roleRef.get(), role=roleSnap.data();
    if(role?.role!=='student'||role.active!==true)throw new HttpsError('permission-denied','الحساب غير متاح.');
    const warning=role.warning;
    if(!warning)return {status:'clear'};
    const deadlineAt=warning.deadlineAt?.toMillis?.()??(typeof warning.deadlineAt==='number'?warning.deadlineAt:null);
    if(deadlineAt&&deadlineAt<=Date.now()){
      await roleRef.update({active:false,restricted:true,suspensionReason:'انتهت مهلة تصحيح البيانات.'});
      await auth.updateUser(uid,{disabled:true});
      return {status:'suspended',message:'انتهت مهلة تصحيح البيانات. تواصل مع صاحب الموقع لإعادة تفعيل الحساب.'};
    }
    if(data.action==='resolveNameWarning'){
      if(warning.type!=='name')throw new HttpsError('failed-precondition','هذا التنبيه لا يتطلب تعديل الاسم.');
      const fullName=text(data.fullName,120).replace(/\s+/g,' ');
      if(!validFullName(fullName))invalid('اكتب اسمًا كاملًا صحيحًا من كلمتين على الأقل، باستخدام الأحرف فقط.');
      await db.doc('students/'+uid).update({fullName});
      await roleRef.update({warning:null,restricted:false,suspensionReason:null});
      return {status:'clear'};
    }
    if(data.action==='acknowledgeWarning'){
      await roleRef.update({warning:null,restricted:false,suspensionReason:null,active:true});
      try{await auth.updateUser(uid,{disabled:false});}catch(error){if(error.code!=='auth/user-not-found')throw error;}
      return {status:'clear'};
    }
    return {status:'pending',type:warning.type,message:warning.message,deadlineAt};
  }
  if(!key&&!process.env.FIREBASE_AUTH_EMULATOR_HOST) throw new HttpsError('failed-precondition','إعداد Firebase غير مكتمل.');
  if(data.action==='firstLoginStart'){
    const number=numberOf(data.number);
    await throttle(request,'firstLoginStart',number);
    const entry=(await db.doc('studentNumbers/'+number).get()).data();
    const record=entry?.uid?(await db.doc('roles/'+entry.uid).get()).data():null;
    let user;
    try{user=entry?.uid?await auth.getUser(entry.uid):null;}catch(error){if(error.code!=='auth/user-not-found')throw error;}
    if(!entry||record?.role!=='student'||record.active!==true||record.firstLogin!==true||!user||user.disabled||!user.emailVerified)
      throw new HttpsError('unauthenticated','لا يوجد حساب طالب مفعّل ينتظر إنشاء كلمة المرور بهذا الرقم.');
    return {token:await auth.createCustomToken(entry.uid)};
  }
  if(data.action==='setInitialPassword'){
    const uid=request.auth?.uid;
    if(!uid)throw new HttpsError('unauthenticated','ابدأ تفعيل الحساب من صفحة تفعيل حساب جديد.');
    if(!validPassword(data.password)||data.confirm!==data.password)invalid('تحقّق من شروط كلمة المرور وتطابقها.');
    const roleRef=db.doc('roles/'+uid), role=(await roleRef.get()).data();
    if(role?.role!=='student'||role.active!==true||role.firstLogin!==true)
      throw new HttpsError('failed-precondition','هذا الحساب لا يحتاج إلى إنشاء كلمة مرور من هذه الصفحة.');
    await auth.updateUser(uid,{password:data.password,emailVerified:true,disabled:false});
    await roleRef.update({firstLogin:false,firstLoginAt:Timestamp.now()});
    activeStudentCache.delete(uid);
    return {ok:true};
  }
  if(!['register','login'].includes(data.action)) invalid('الطلب غير صالح.');
  const number=numberOf(data.number);
  if(typeof data.password!=='string'||!data.password||data.password.length>128) invalid('أدخل كلمة مرور صالحة.');
  await throttle(request,data.action,number);
  if(data.action==='login') {
    const entry=(await db.doc('studentNumbers/'+number).get()).data();
    const result=await identity('signInWithPassword',{email:entry?.email??'missing-account@example.invalid',password:data.password,returnSecureToken:true},key);
    if(!entry || result?.localId!==entry.uid) throw new HttpsError('unauthenticated',generic);
    const record=(await db.doc('roles/'+entry.uid).get()).data();
    const user=await auth.getUser(entry.uid);
    if(record?.role!=='student'||record.active!==true||!user.emailVerified||user.disabled) throw new HttpsError('unauthenticated',generic);
    return {token:await auth.createCustomToken(entry.uid)};
  }
  const email=text(data.email,254).toLowerCase(), fullName=text(data.fullName,120).replace(/\s+/g,' ');
  const birth=text(data.birth,10), date=Date.parse(birth+'T00:00:00Z');
  const choices=Array.isArray(data.subjects)?[...new Set(data.subjects)]:[];
  if(!validFullName(fullName)) invalid('اكتب اسمًا كاملًا صحيحًا من كلمتين على الأقل، باستخدام الأحرف فقط.');
  if(email!==number+'@ses.yu.edu.jo') invalid('الرقم في البريد لازم يطابق الرقم الجامعي المدخل، متبوعًا بـ @ses.yu.edu.jo.');
  if(!['female','male','undisclosed'].includes(data.gender)) invalid('اختر الجنس من القائمة.');
  if(!/^\d{4}-\d{2}-\d{2}$/.test(birth)||!Number.isFinite(date)||birth<'1900-01-01'||date>Date.now()||new Date(date).toISOString().slice(0,10)!==birth) invalid('أدخل تاريخ ميلاد صحيحًا.');
  if(!validPassword(data.password)||data.confirm!==data.password) invalid('تحقّق من شروط كلمة المرور وتطابقها.');
  if(!choices.length||choices.length>30||choices.some(id=>typeof id!=='string'||!/^[a-zA-Z0-9_-]{1,80}$/.test(id))) invalid('اختر مادة واحدة على الأقل.');
  const subjects=await db.getAll(...choices.map(id=>db.doc('subjects/'+id)));
  if(subjects.some(snap=>snap.data()?.active!==true)) invalid('إحدى المواد المختارة غير متاحة.');
  if((await db.doc('studentNumbers/'+number).get()).exists) throw new HttpsError('already-exists','هذا الرقم الجامعي مرتبط بحساب.');
  const account=await identity('signUp',{email,password:data.password,returnSecureToken:true},key);
  if(!account?.localId) throw new HttpsError('already-exists','تعذّر إنشاء الحساب بهذا البريد. جرّب استعادة كلمة المرور أو متابعة التفعيل.');
  try { await db.doc('pending/'+account.localId).create({number,fullName,email,gender:data.gender,birth,subjects:choices}); }
  catch(error) { await auth.deleteUser(account.localId); throw error; }
  return {token:await auth.createCustomToken(account.localId)};
});
const {getStorage}=require('firebase-admin/storage');
const {randomBytes}=require('node:crypto');
const uuid=/^[a-f0-9-]{36}$/;
const images={'image/jpeg':'jpg','image/png':'png','image/webp':'webp'};
function bucket() {
  if(process.env.ARCHIVE_SUPABASE_URL) return require('./private-storage.cjs').supabaseBucket();
  const project=process.env.GCLOUD_PROJECT||process.env.GOOGLE_CLOUD_PROJECT;
  const suffix=process.env.FIREBASE_STORAGE_EMULATOR_HOST?'.appspot.com':'.firebasestorage.app';
  return getStorage().bucket(process.env.ARCHIVE_BUCKET||project+suffix);
}
async function staffRole(request) {
  if(!request.auth?.token.email_verified) throw new HttpsError('permission-denied','يلزم دخول الإدارة ببريد مفعّل.');
  const role=(await db.doc('roles/'+request.auth.uid).get()).data();
  if(!role?.active||!['owner','assistant'].includes(role.role)) throw new HttpsError('permission-denied','لا تملك هذه الصلاحية.');
  return role.role;
}
exports.management=onCall({maxInstances:5},async request=>{
  const role=await staffRole(request);
  const data=request.data??{};
  if(data.action==='directory'){
    const [roles,students,subjects,years,examBatches]=await Promise.all([
      db.collection('roles').get(),db.collection('students').get(),db.collection('subjects').get(),
      db.collection('years').get(),archiveDb.collection('examBatches').get()
    ]);
    const pack=snap=>snap.docs.map(doc=>{
      const value=doc.data(),createdAt=value.createdAt?.toMillis?.();
      return {id:doc.id,...value,...(createdAt===undefined?{}:{createdAt})};
    });
    return {roles:pack(roles),students:pack(students),subjects:pack(subjects),years:pack(years),examBatches:pack(examBatches)};
  }
  if(data.action==='uploadImage'){
    const uid=request.auth.uid;
    if(typeof data.batch!=='string'||!uuid.test(data.batch)||typeof data.name!=='string'||
      !/^[a-f0-9-]{36}\.(jpg|png|webp)$/.test(data.name)||images[data.type]!==data.name.split('.').pop()||
      typeof data.content!=='string'||data.content.length>14_000_000||!/^[a-zA-Z0-9+/]+={0,2}$/.test(data.content))
      invalid('بيانات الصورة غير صالحة.');
    const bytes=Buffer.from(data.content,'base64');
    if(!bytes.length||bytes.length>10485760)invalid('حجم الصورة يتجاوز ١٠ ميغابايت.');
    if((await archiveDb.doc('examBatches/'+data.batch).get()).exists)throw new HttpsError('already-exists','هذه الدفعة محفوظة بالفعل.');
    const path='exam-images/'+uid+'/'+data.batch+'/'+data.name;
    const object=bucket().file(path);
    try{await object.save(bytes,{contentType:data.type,resumable:false,ifAbsent:true});}
    catch(error){
      if(Number(error.code)!==409)throw error;
      const [existing]=await object.download();
      if(!existing.equals(bytes))throw new HttpsError('already-exists','الاسم مرتبط بصورة أخرى.');
    }
    return {ok:true};
  }
  if(data.action==='publish') {
    const uid=request.auth.uid;
    const year=data.year||null, term=data.term||null;
    const section=text(data.section,160);
    if(!uuid.test(data.batch)||!['mid','final','quiz','makeup'].includes(data.kind)||
      (term!==null&&!['first','second','summer'].includes(term))||
      (year!==null&&(typeof year!=='string'||!/^20\d{2}$/.test(year)))||
      (data.section!==undefined&&!section)||
      typeof data.subject!=='string'||!/^[a-zA-Z0-9_-]{1,80}$/.test(data.subject)) invalid('تحقق من تصنيف الدفعة.');
    const title=text(data.title,160);
    const files=data.files;
    if(!title||!Array.isArray(files)||!files.length||files.length>20||new Set(files).size!==files.length||
      files.some(name=>typeof name!=='string'||!/^([a-f0-9-]{36})\.(jpg|png|webp)$/.test(name))) invalid('أدخل عنوانًا واختر من صورة إلى ٢٠ صورة.');
    const ref=archiveDb.doc('examBatches/'+data.batch);
    const paths=files.map(name=>'exam-images/'+uid+'/'+data.batch+'/'+name);
    const hashes=[];
    try {
      for(const path of paths){
        const object=bucket().file(path);
        let info;
        try { [info]=await object.getMetadata(); }
        catch(error){if(Number(error.code)===404)invalid('إحدى الصور لم يكتمل رفعها.');throw error;}
        if(images[info.contentType]!==path.split('.').pop()||!Number.isSafeInteger(Number(info.size))||Number(info.size)<1||Number(info.size)>10485760) invalid('صيغة إحدى الصور أو حجمها غير صالح.');
        const [bytes]=await object.download();
        const hex=bytes.subarray(0,12).toString('hex');
        const valid=info.contentType==='image/jpeg'?hex.startsWith('ffd8ff'):
          info.contentType==='image/png'?hex.startsWith('89504e470d0a1a0a'):
          hex.startsWith('52494646')&&hex.slice(16,24)==='57454250';
        if(!valid)invalid('إحدى الصور لا تطابق الصيغة المختارة.');
        hashes.push(createHash('sha256').update(bytes).digest('hex'));
        if(info.metadata?.firebaseStorageDownloadTokens){
          await object.setMetadata({metadata:{firebaseStorageDownloadTokens:null}});
        }
      }
      if(new Set(hashes).size!==hashes.length)throw new HttpsError('already-exists','توجد صور مكررة داخل الدفعة نفسها. احذف النسخة المكررة ثم أعد المحاولة.');
      const fingerprintRefs=hashes.map(hash=>archiveDb.doc('imageFingerprints/'+hash));
      const subject=db.doc('subjects/'+data.subject);
      const [subjectSnapshot,yearRecord]=year
        ? await db.getAll(subject,db.doc('years/'+year))
        : [await subject.get(),null];
      await archiveDb.runTransaction(async tx=>{
        const snapshots=await tx.getAll(ref,...fingerprintRefs);
        const existing=snapshots[0];
        const fingerprints=snapshots.slice(1);
        if(existing.exists){
          const old=existing.data();
          if(old.uploader!==uid||JSON.stringify(old.files)!==JSON.stringify(paths))throw new HttpsError('already-exists','هذه الدفعة موجودة.');
          fingerprintRefs.forEach((fingerprintRef,index)=>tx.set(fingerprintRef,{path:paths[index],batch:data.batch,createdAt:Timestamp.now()},{merge:true}));
          return;
        }
        if(fingerprints.some(snapshot=>snapshot.exists))throw new HttpsError('already-exists','إحدى الصور مكررة مسبقًا في الأرشيف. احذفها ثم أعد رفع الدفعة.');
        if(subjectSnapshot.data()?.active!==true||(year&&yearRecord.data()?.active!==true))invalid('اختر مادة مفعّلة وسنة مفعّلة إن حدّدتها.');
        if(section&&subjectSection(subjectSnapshot.data())!==section)invalid('القسم لا يطابق المادة المختارة.');
        tx.create(ref,{title,subject:data.subject,year,term,kind:data.kind,files:paths,imageHashes:hashes,uploader:uid,createdAt:Timestamp.now()});
        fingerprintRefs.forEach((fingerprintRef,index)=>tx.create(fingerprintRef,{path:paths[index],batch:data.batch,createdAt:Timestamp.now()}));
      });
      return {ok:true};
    } catch(error) {
      await Promise.all(paths.map(path=>bucket().file(path).delete({ignoreNotFound:true}).catch(()=>{})));
      throw error;
    }
  }
  if(!['owner','assistant'].includes(role))throw new HttpsError('permission-denied','هذه العملية لصاحب الموقع أو المساعدين.');
  if(data.action==='createStudent'){
    const number=numberOf(data.number), fullName=text(data.fullName,120).replace(/\s+/g,' ');
    if(!validFullName(fullName))invalid('اكتب اسمًا كاملًا صحيحًا من كلمتين على الأقل، باستخدام الأحرف فقط.');
    const gender=['female','male','undisclosed'].includes(data.gender)?data.gender:'undisclosed';
    const birth=text(data.birth,10);
    if(birth){
      const date=Date.parse(birth+'T00:00:00Z');
      if(!/^\d{4}-\d{2}-\d{2}$/.test(birth)||!Number.isFinite(date)||birth<'1900-01-01'||date>Date.now()||new Date(date).toISOString().slice(0,10)!==birth)
        invalid('أدخل تاريخ ميلاد صحيحًا أو اتركه فارغًا.');
    }
    const choices=Array.isArray(data.subjects)?[...new Set(data.subjects)]:[];
    if(choices.length>30||choices.some(id=>typeof id!=='string'||!/^[a-zA-Z0-9_-]{1,80}$/.test(id)))invalid('اختيارات المواد غير صالحة.');
    const subjectSnapshots=choices.length?await db.getAll(...choices.map(id=>db.doc('subjects/'+id))):[];
    if(subjectSnapshots.some(snap=>snap.data()?.active!==true))invalid('إحدى المواد المختارة غير متاحة.');
    const email=number+'@ses.yu.edu.jo', index=db.doc('studentNumbers/'+number);
    if((await index.get()).exists)throw new HttpsError('already-exists','هذا الرقم الجامعي مرتبط بحساب.');
    let created,existing=false;
    try{
      try{created=await auth.getUserByEmail(email);existing=true;}
      catch(error){if(error.code!=='auth/user-not-found')throw error;}
      if(existing){
        const [existingRole,existingProfile]=await db.getAll(db.doc('roles/'+created.uid),db.doc('students/'+created.uid));
        if(existingRole.exists||existingProfile.exists)
          throw new HttpsError('already-exists','هذا الرقم الجامعي مرتبط بحساب مكتمل بالفعل. استخدم حساب الطالب الموجود بدل إضافته مرة ثانية.');
        created=await auth.updateUser(created.uid,{emailVerified:true,disabled:false,displayName:created.displayName||fullName});
      }else{
        created=await auth.createUser({email,emailVerified:true,disabled:false,displayName:fullName,password:randomBytes(32).toString('base64url')+'aA!3'});
      }
      const now=Timestamp.now(), profile=db.doc('students/'+created.uid), roleRef=db.doc('roles/'+created.uid);
      await db.runTransaction(async tx=>{
        if((await tx.get(index)).exists)throw new HttpsError('already-exists','هذا الرقم الجامعي مرتبط بحساب.');
        tx.create(index,{uid:created.uid,email});
        tx.create(profile,{number,fullName,email,gender,birth,subjects:choices,createdAt:now,createdBy:request.auth.uid});
        tx.create(roleRef,{role:'student',active:true,firstLogin:existing?!created.metadata?.lastSignInTime:true,email,createdAt:now,createdBy:request.auth.uid});
      });
    }catch(error){
      if(created&&!existing)await auth.deleteUser(created.uid).catch(()=>{});
      throw error;
    }
    return {ok:true,number,email};
  }
  if(data.action==='saveSubject'){
    const name=text(data.name,120), section=text(data.section,160), id=text(data.id,80);
    if(!name||!section)invalid('أدخل اسم المادة والقسم.');
    if(id){
      if(!/^[a-zA-Z0-9_-]{1,80}$/.test(id))invalid('معرّف المادة غير صالح.');
      await db.doc('subjects/'+id).update({name,section});
    } else await db.collection('subjects').add({name,section,active:true});
    return {ok:true};
  }
  if(data.action==='toggleSubject'){
    const id=text(data.id,80);
    if(!/^[a-zA-Z0-9_-]{1,80}$/.test(id)||typeof data.active!=='boolean')invalid('بيانات المادة غير صالحة.');
    await db.doc('subjects/'+id).update({active:data.active});
    return {ok:true};
  }
  if(data.action==='saveYear'){
    const year=text(data.year,4);
    if(!/^20\d{2}$/.test(year))invalid('السنة غير صالحة.');
    await db.doc('years/'+year).set({active:true},{merge:true});
    return {ok:true};
  }
  if(data.action==='toggleYear'){
    const year=text(data.year,4);
    if(!/^20\d{2}$/.test(year)||typeof data.active!=='boolean')invalid('بيانات السنة غير صالحة.');
    await db.doc('years/'+year).update({active:data.active});
    return {ok:true};
  }
  if(data.action==='warnStudent'){
    const studentUid=text(data.uid,128);
    if(!/^[a-zA-Z0-9_-]{1,128}$/.test(studentUid))invalid('معرّف الحساب غير صالح.');
    const roleRef=db.doc('roles/'+studentUid), roleData=(await roleRef.get()).data();
    if(roleData?.role!=='student')throw new HttpsError('not-found','حساب الطالب غير موجود.');
    const warningType=['name','photos','custom'].includes(data.warningType)?data.warningType:'custom';
    const message=text(data.message,500);
    const deadlineDays=Number(data.deadlineDays);
    if(!message||!Number.isInteger(deadlineDays)||deadlineDays<1||deadlineDays>30)invalid('اكتب رسالة وحدد مهلة بين يوم و٣٠ يومًا.');
    await roleRef.update({
      warning:{type:warningType,message,deadlineAt:Timestamp.fromMillis(Date.now()+deadlineDays*86400000),createdAt:Timestamp.now(),createdBy:request.auth.uid,acknowledged:false},
      restricted:true,suspensionReason:null
    });
    return {ok:true};
  }
  if(data.action==='clearStudentWarning'){
    const studentUid=text(data.uid,128);
    if(!/^[a-zA-Z0-9_-]{1,128}$/.test(studentUid))invalid('معرّف الحساب غير صالح.');
    const roleRef=db.doc('roles/'+studentUid), roleData=(await roleRef.get()).data();
    if(roleData?.role!=='student')throw new HttpsError('not-found','حساب الطالب غير موجود.');
    await roleRef.update({warning:null,restricted:false,suspensionReason:null,active:true});
    try{await auth.updateUser(studentUid,{disabled:false});}catch(error){if(error.code!=='auth/user-not-found')throw error;}
    return {ok:true};
  }
  if(data.action==='announcementGet'){
    const snap=await db.doc('siteConfig/announcement').get();
    const value=snap.data()||{};
    return {text:text(value.text,280)||'تمت إضافة مواد وأسئلة جديدة إلى أرشيف سنوات IT.',active:value.active!==false};
  }
  if(data.action==='announcementSet'){
    const value=text(data.text,280);
    if(!value||typeof data.active!=='boolean')invalid('اكتب نص الإعلان واختر حالة الظهور.');
    await db.doc('siteConfig/announcement').set({text:value,active:data.active,updatedAt:Timestamp.now(),updatedBy:request.auth.uid});
    return {ok:true};
  }
  if(data.action==='deleteSubject'){
    const id=data.subject;
    if(typeof id!=='string'||!/^[a-zA-Z0-9_-]{1,80}$/.test(id))invalid('اختر مادة صالحة.');
    const ref=db.doc('subjects/'+id);
    const [exams,summaries]=await Promise.all([
      archiveDb.collection('examBatches').where('subject','==',id).limit(1).get(),
      db.collection('summaries').where('subject','==',id).limit(1).get()
    ]);
    await db.runTransaction(async tx=>{
      if(!(await tx.get(ref)).exists)return;
      if(!exams.empty||!summaries.empty)
        throw new HttpsError('failed-precondition','المادة مرتبطة بامتحانات أو ملخصات. استخدم الأرشفة لإخفائها عن الطلاب.');
      tx.delete(ref);
    });
    return {ok:true};
  }
  if(data.action==='invite'){
    const email=text(data.email,254).toLowerCase();
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))invalid('أدخل بريدًا صالحًا للمساعد.');
    let user;
    try{user=await auth.createUser({email,password:randomBytes(32).toString('base64url')+'aA!3'});}
    catch(error){
      if(error.code!=='auth/email-already-exists')throw error;
      user=await auth.getUserByEmail(email);
      const record=(await db.doc('roles/'+user.uid).get()).data();
      if(record?.role!=='assistant'||!record.active)throw new HttpsError('already-exists','هذا البريد مرتبط بحساب آخر أو بحساب مساعد موقوف.');
      return {email};
    }
    try{await db.doc('roles/'+user.uid).create({role:'assistant',active:true,email});}
    catch(error){await auth.deleteUser(user.uid);throw error;}
    return {email};
  }
  const uid=text(data.uid,128);
  if(!/^[a-zA-Z0-9_-]{1,128}$/.test(uid))invalid('معرّف الحساب غير صالح.');
  const ref=db.doc('roles/'+uid);
  const subjectRole=(await ref.get()).data();
  if(!['student','assistant'].includes(subjectRole?.role))throw new HttpsError('not-found','الحساب غير موجود أو محمي.');
  if(data.action==='setActive'&&typeof data.active==='boolean'){
    if(!data.active)await ref.update({active:false});
    if(subjectRole.role==='assistant'&&subjectRole.email===undefined){
      const record=await auth.getUser(uid);
      if(record.email) await ref.update({email:record.email});
    }
    await auth.updateUser(uid,{disabled:!data.active});
    if(data.active)await ref.update({active:true});
    return {ok:true};
  }
  if(data.action==='deleteStudent'&&subjectRole.role==='student'){
    await ref.update({active:false});
    const student=db.doc('students/'+uid);
    try{await auth.deleteUser(uid);}catch(error){if(error.code!=='auth/user-not-found')throw error;}
    await Promise.all(['study','reminders'].map(name=>db.recursiveDelete(student.collection(name))));
    await db.runTransaction(async tx=>{
      const profile=await tx.get(student);
      const number=profile.data()?.number;
      if(number){
        const index=db.doc('studentNumbers/'+number);
        const reservation=await tx.get(index);
        if(reservation.data()?.uid===uid)tx.delete(index);
      }
      tx.delete(student);
      tx.delete(ref);
    });
    return {ok:true};
  }
  invalid('العملية غير متاحة.');
});
const escapeXml=value=>String(value).replace(/[<>&"']/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&apos;'}[c]));
async function activeStudent(request){
  if(!request.auth?.token.email_verified) throw new HttpsError('permission-denied','سجّل دخول الطالب أولًا.');
  const uid=request.auth.uid;
  const cached=activeStudentCache.get(uid);
  if(cached&&cached.expiresAt>Date.now())return cached.profile;
  const [role,profile]=await db.getAll(db.doc('roles/'+uid),db.doc('students/'+uid));
  if(role.data()?.role!=='student'||role.data()?.active!==true||!profile.exists)
    throw new HttpsError('permission-denied','هذا الحساب لا يستطيع فتح المكتبة.');
  const profileData=profile.data();
  activeStudentCache.set(uid,{profile:profileData,expiresAt:Date.now()+60_000});
  return profileData;
}
async function watermarkName(request){
  const tokenName=text(request.auth?.token?.name,120);
  if(tokenName&&tokenName!=='طالب')return tokenName;
  const uid=request.auth.uid;
  const cached=studentWatermarkCache.get(uid);
  if(cached&&cached.expiresAt>Date.now())return cached.name;
  let name='',authUser=null;
  try{
    authUser=await auth.getUser(uid);
    name=text(authUser.displayName,120);
  }catch{}
  if(!name){
    try{name=text((await db.doc('students/'+uid).get()).data()?.fullName,120);}catch{}
  }
  if(name){
    studentWatermarkCache.set(uid,{name,expiresAt:Date.now()+10*60_000});
    if(!authUser?.displayName){try{await auth.updateUser(uid,{displayName:name});}catch{}}
    return name;
  }
  return 'طالب';
}
exports.announcements=onCall({maxInstances:5},async request=>{
  const fallback='تمت إضافة مواد وأسئلة جديدة إلى أرشيف سنوات IT.';
  // The admin editor writes the primary Firebase document. Read it first so
  // a stale edge copy cannot hide a newly saved announcement from students.
  try{
    const snap=await db.doc('siteConfig/announcement').get();
    if(snap.exists){
      const value=snap.data()||{};
      return {text:text(value.text,280)||fallback,active:value.active!==false};
    }
  }catch(error){
    console.warn('announcement primary read failed',error?.message||String(error));
  }
  const edge=await d1Public('/api/announcements');
  if(edge?.source==='d1')return {text:text(edge.text,280)||fallback,active:edge.active!==false};
  return {text:fallback,active:true};
});
const push=require('./reminder-push.cjs').reminderPush({db});
exports.reminders=onCall({maxInstances:5},async request=>{
  await activeStudent(request);
  try{return await push.action(request.auth.uid,request.data??{});}
  catch(error){
    if(typeof error.code==='number')throw new HttpsError('internal','تعذّر حفظ إعدادات التنبيهات.');
    throw new HttpsError('invalid-argument',error.message);
  }
});
exports.library=onCall({memory:'512MiB',maxInstances:5,concurrency:8},async request=>{
  try{
    const data=request.data??{};
    if(!request.auth?.token?.email_verified)throw new HttpsError('permission-denied','سجّل دخول الطالب أولًا.');
    if(data.action==='list'){
      if(libraryCatalogCache&&libraryCatalogCache.expiresAt>Date.now())return libraryCatalogCache.value;
      if(!libraryCatalogPromise)libraryCatalogPromise=(async()=>{
        const [subjects,items]=await Promise.all([
          archiveLibraryCatalog(),
          archiveDb.collection('examBatches').select('title','subject','year','term','kind','files','createdAt','views','sourceOrder').get()
        ]);
        const active=new Set(subjects.map(item=>item.id));
        const exams=items.docs.flatMap(doc=>{
            const {title,subject,year,term,kind,files,createdAt,views,sourceOrder}=doc.data();
            if(!active.has(subject))return [];
            return [{id:doc.id,title,subject,year,term,kind,count:files.length,createdAt:createdAt.toMillis(),views:views??0,sourceOrder:sourceOrder??null}];
        });
        return {exams:exams.sort((a,b)=>a.sourceOrder!==null&&b.sourceOrder!==null?
          a.sourceOrder-b.sourceOrder:a.sourceOrder===null&&b.sourceOrder!==null?-1:
          b.sourceOrder===null&&a.sourceOrder!==null?1:b.createdAt-a.createdAt),
          subjects};
      })().then(value=>{libraryCatalogCache={value,expiresAt:Date.now()+5*60_000};return value;}).finally(()=>{libraryCatalogPromise=null;});
      return await libraryCatalogPromise;
    }
    // Image delivery is intentionally isolated from the primary Firestore
    // project.  The primary project is currently at its free read limit, so
    // checking roles/students here would make an otherwise valid archive image
    // fail.  A verified Firebase token is enough for the archive library;
    // use token claims for the watermark and keep all archive reads/writes in
    // the archive project.
    const email=request.auth.token.email||'';
    const profile={fullName:await watermarkName(request),number:email.split('@')[0]||request.auth.uid};
    if(data.action!=='image'||typeof data.id!=='string'||!uuid.test(data.id)||!Number.isInteger(data.index)||data.index<0)
      invalid('اختر صورة من الامتحان.');
    const exam=await scopedExam(data.id);
    const path=exam.files[data.index];
    if(!path)throw new HttpsError('not-found','الصورة غير موجودة.');
    const [original]=await bucket().file(path).download();
    const sharp=require('sharp');
    let decoded;
    try{
      decoded=await sharp(original,{limitInputPixels:40_000_000}).rotate()
        .resize({width:1800,height:2200,fit:'inside',withoutEnlargement:true})
        .flatten({background:'#fff'}).toColourspace('srgb').raw().toBuffer({resolveWithObject:true});
    }catch{throw new HttpsError('failed-precondition','ملف الصورة تالف أو أبعاده أكبر من المسموح.');}
    const {data:scaled,info}=decoded;
    const {width,height}=info;
    const svg=Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">
  <defs><pattern id="mark" width="480" height="190" patternUnits="userSpaceOnUse" patternTransform="rotate(-25)">
  <g text-anchor="middle" font-family="Arial, DejaVu Sans, sans-serif" font-size="42" font-weight="bold" opacity=".21"
      fill="#16233a" stroke="#fff" stroke-width="1.2" paint-order="stroke">
  <text x="240" y="72" direction="rtl" font-size="${Math.min(42,Math.max(10,Math.floor(750/Array.from(profile.fullName).length)))}">${escapeXml(profile.fullName)}</text>
  <text x="240" y="119" direction="ltr">${escapeXml(profile.number)}</text></g>
  </pattern></defs><rect width="100%" height="100%" fill="url(#mark)"/></svg>`);
  const examRef=archiveDb.doc('examBatches/'+data.id);
  const seen=examRef.collection('uniqueViews').doc(request.auth.uid);
  const [marked]=await Promise.all([
    sharp(scaled,{raw:{width,height,channels:info.channels}}).composite([{input:svg}]).jpeg({quality:84}).toBuffer(),
    archiveDb.runTransaction(async tx=>{
    if((await tx.get(seen)).exists)return;
    tx.create(seen,{at:Timestamp.now()});
    tx.update(examRef,{views:FieldValue.increment(1)});
    })
  ]);
    return {type:'image/jpeg',content:marked.toString('base64')};
  }catch(error){
    if(quotaExceeded(error))throw new HttpsError('resource-exhausted','تم تجاوز حصة قراءة قاعدة البيانات اليومية. ستعود الخدمة بعد إعادة ضبط الحصة.');
    throw error;
  }
});
async function scopedExam(id){
  if(typeof id!=='string'||!uuid.test(id))invalid('اختر امتحانًا صالحًا.');
  const exam=(await archiveDb.doc('examBatches/'+id).get()).data();
  // The archive catalog is the authority for student-library availability.
  // Do not consult the primary `subjects` collection here: it is the
  // read-heavy collection that can hit the primary Firebase quota.
  if(!exam)
    throw new HttpsError('permission-denied','هذا الامتحان غير متاح لحسابك.');
  return exam;
}
const queueKinds=['requests','reports','messages','comments','summaries'];
function packed(snap){return snap.docs.map(d=>{
  const row=d.data();
  return {...row,id:d.id,createdAt:row.createdAt?.toMillis?.()??0};
});}
async function queueItem(collection,data){
  const ref=await db.collection(collection).add({...data,createdAt:Timestamp.now()});
  return {id:ref.id};
}
exports.community=onCall({memory:'256MiB',maxInstances:5},async request=>{
  const data=request.data??{}, uid=request.auth?.uid;
  if(['inbox','resolve','summaryUpload','summaryReview'].includes(data.action)){
    if(!['owner','assistant'].includes(await staffRole(request)))throw new HttpsError('permission-denied','هذه العملية لصاحب الموقع أو المساعدين.');
    if(data.action==='inbox'){
      const [items,totals]=await Promise.all([
        Promise.all(queueKinds.map(k=>db.collection(k).orderBy('createdAt','desc').limit(100).get())),
        db.collection('requestTotals').orderBy('count','desc').limit(30).get()
      ]);
      return {queues:Object.fromEntries(queueKinds.map((k,i)=>[k,packed(items[i]).map(({path,...row})=>row)])),totals:packed(totals)};
    }
    if(data.action==='summaryUpload'){
      const title=text(data.title,140),subject=text(data.subject,80),packageId=text(data.packageId,80),packageTitle=text(data.packageTitle,140);
      const subjectDoc=/^[a-zA-Z0-9_-]{1,80}$/.test(subject)&&await db.doc('subjects/'+subject).get();
      if(!title||subjectDoc?.data()?.active!==true||typeof data.file!=='string'||data.file.length>22_000_000||!/^[a-zA-Z0-9+/]+={0,2}$/.test(data.file)||packageId&&!/^[a-zA-Z0-9_-]{1,80}$/.test(packageId))
        invalid('أدخل عنوانًا واختر مادة نشطة وملف PDF حتى ١٥ ميغابايت.');
      const file=Buffer.from(data.file,'base64');
      if(file.length>15*1024*1024||file.subarray(0,5).toString()!=='%PDF-')invalid('ملف PDF غير صالح أو أكبر من ١٥ ميغابايت.');
      const ref=db.collection('summaries').doc(), path='lecture-summaries/'+ref.id+'.pdf';
      const object=bucket().file(path);
      await object.save(file,{contentType:'application/pdf',resumable:false});
      try{await ref.create({title,subject,path,packageId:packageId||null,packageTitle:packageTitle||null,status:'draft',createdAt:Timestamp.now(),author:uid});}
      catch(error){await object.delete({ignoreNotFound:true});throw error;}
      return {ok:true};
    }
    const id=text(data.id,80);
    if(!/^[a-zA-Z0-9_-]{1,80}$/.test(id))invalid('العنصر غير صالح.');
    if(data.action==='summaryReview'){
      if(!['draft','published'].includes(data.status))invalid('حالة الملخص غير صالحة.');
      await db.doc('summaries/'+id).update({status:data.status});
    }else{
      if(!['reports','messages','requests','comments'].includes(data.kind))invalid('التصنيف غير صالح.');
      const ref=db.doc(data.kind+'/'+id);
      if(data.kind==='comments')await ref.delete();
      else await ref.update({status:'resolved'});
    }
    return {ok:true};
  }
  if(data.action==='warningContact'){
    const uid=request.auth?.uid;
    if(!uid||!request.auth?.token?.email_verified)
      throw new HttpsError('permission-denied','سجّل دخول الطالب بحساب مفعّل أولًا.');
    const [roleSnap,profileSnap]=await db.getAll(db.doc('roles/'+uid),db.doc('students/'+uid));
    const roleData=roleSnap.data(), profileData=profileSnap.data();
    if(roleData?.role!=='student'||!profileSnap.exists)
      throw new HttpsError('permission-denied','هذا الطلب متاح لحسابات الطلاب فقط.');
    if(!roleData.warning)
      throw new HttpsError('failed-precondition','لا يوجد تنبيه مفتوح على هذا الحساب.');
    const fullName=text(data.fullName,120).replace(/\\s+/g,' ').trim();
    const number=text(data.number,20).replace(/[٠-٩]/g,d=>String(d.charCodeAt(0)-1632)).replace(/[۰-۹]/g,d=>String(d.charCodeAt(0)-1776)).trim();
    if(!fullName||!/^\\d{4,20}$/.test(number))
      invalid('اكتب الاسم الكامل والرقم الجامعي بشكل صحيح.');
    if(String(profileData.number||'')!==number)
      throw new HttpsError('invalid-argument','الرقم الجامعي لا يطابق هذا الحساب.');
    await db.doc('roles/'+uid).update({'warning.contactRequestedAt':Timestamp.now()});
    return queueItem('messages',{
      title:'طلب رفع القيد',
      body:'الاسم: '+fullName+'\\nالرقم الجامعي: '+number+'\\n\\nيرجى مراجعة التنبيه المرسل إلى هذا الحساب.',
      author:uid,authorName:fullName,replyEmail:profileData.email,status:'new',kind:'warning',
      warningType:roleData.warning.type
    });
  }
  const profile=await activeStudent(request);
  if(data.action==='planner'){
    const op=text(data.op,30), base=db.collection('students').doc(uid);
    const clean=(value,max)=>text(value,max);
    const rows=async name=>{
      const snap=await base.collection(name).orderBy('createdAt','desc').get();
      return snap.docs.map(doc=>({id:doc.id,...doc.data(),createdAt:doc.data().createdAt?.toMillis?.()??0}));
    };
    if(op==='list'){
      const [exams,schedules,grades,baseSnap,planSnap]=await Promise.all([rows('plannerExams'),rows('schedules'),rows('grades'),base.collection('plannerMeta').doc('gpa').get(),base.collection('plannerMeta').doc('plan').get()]);
      return {exams,schedules,grades,base:baseSnap.exists?baseSnap.data():null,plan:planSnap.exists?planSnap.data():null};
    }
    if(op==='saveExam'){
      const title=clean(data.title,120), subject=clean(data.subject,120), kind=clean(data.kind,40), location=clean(data.location,240), link=clean(data.link,300);
      const at=Number(data.at);
      if(!title||!subject||!kind||!Number.isFinite(at)||at<0||(!location&&!link))invalid('أدخل اسم الموعد والمادة والنوع ووسيلة الوصول.');
      const ref=await base.collection('plannerExams').add({title,subject,kind,at,location,link,createdAt:Timestamp.now()});
      return {id:ref.id};
    }
    if(op==='deleteExam'||op==='deleteSchedule'||op==='deleteGrade'){
      const id=clean(data.id,80); if(!/^[A-Za-z0-9_-]{1,80}$/.test(id))invalid('العنصر غير صالح.');
      const names={deleteExam:'plannerExams',deleteSchedule:'schedules',deleteGrade:'grades'};
      await base.collection(names[op]).doc(id).delete(); return {ok:true};
    }
    if(op==='saveSchedule'){
      const subject=clean(data.subject,120), section=clean(data.section,40), days=clean(data.days,100), start=clean(data.start,10), end=clean(data.end,10), location=clean(data.location,120), instructor=clean(data.instructor,120);
      if(!subject||!days||!start||!end||!location)invalid('أدخل المادة والأيام والوقت والقاعة.');
      const ref=await base.collection('schedules').add({subject,section,days,start,end,location,instructor,createdAt:Timestamp.now()});
      return {id:ref.id};
    }
    if(op==='saveGrade'){
      const id=clean(data.id,80), subject=clean(data.subject,120), code=clean(data.code,30), term=clean(data.term,60), hours=Number(data.hours), grade=Number(data.grade);
      if(!subject||!term||!Number.isInteger(hours)||hours<1||hours>20||!Number.isFinite(grade)||grade<0||grade>100)invalid('أدخل مادة وفصلًا وساعات وعلامة من 0 إلى 100.');
      const payload={subject,code,term,hours,grade,createdAt:Timestamp.now()};
      const ref=id?base.collection('grades').doc(id):base.collection('grades').doc(); await ref.set(payload,{merge:!!id});
      return {id:ref.id};
    }
    if(op==='saveBase'){
      const gpa=Number(data.gpa), hours=Number(data.hours);
      if(!Number.isFinite(gpa)||gpa<0||gpa>100||!Number.isInteger(hours)||hours<0||hours>500)invalid('أدخل المعدل التراكمي السابق من 0 إلى 100 وعدد الساعات السابقة.');
      await base.collection('plannerMeta').doc('gpa').set({gpa,hours,updatedAt:Timestamp.now()},{merge:true});
      return {ok:true};
    }
    if(op==='savePlan'){
      const major=clean(data.major,10), completed=Array.isArray(data.completed)?data.completed.map(value=>clean(value,30)).filter(Boolean).slice(0,500):[];
      if(!/^(DA|DRG|BIT|CS|CIS|CYS|CSE)$/.test(major))invalid('التخصص غير صالح.');
      await base.collection('plannerMeta').doc('plan').set({major,completed,updatedAt:Timestamp.now()},{merge:true});
      return {ok:true};
    }
    invalid('عملية الأدوات غير صالحة.');
  }
  if(data.action==='summaries'){
    const [summarySnap,subjectSnap]=await Promise.all([
      db.collection('summaries').where('status','==','published').get(),
      db.collection('subjects').where('active','==',true).get()
    ]);
    const subjectNames=new Map(subjectSnap.docs.map(doc=>[doc.id,doc.data().name||'']));
    const items=packed(summarySnap)
      .map(({id,title,subject,packageId,packageTitle,createdAt})=>({id,title,subject,packageId:packageId||'',packageTitle:packageTitle||'',subjectName:subjectNames.get(subject)||'',createdAt}))
      .filter(item=>item.subjectName)
      .sort((a,b)=>b.createdAt-a.createdAt);
    return {items};
  }
  if(data.action==='summaryFile'){
    const id=text(data.id,80);
    if(!/^[a-zA-Z0-9_-]{1,80}$/.test(id))invalid('الملخص غير صالح.');
    const row=(await db.doc('summaries/'+id).get()).data();
    if(row?.status!=='published'||!(await db.doc('subjects/'+row.subject).get()).data()?.active)
      throw new HttpsError('permission-denied','الملخص غير متاح حاليًا.');
    const [bytes]=await bucket().file(row.path).download();
    return {content:bytes.toString('base64')};
  }
  if(['discussion','comment','report'].includes(data.action)){
    const exam=await scopedExam(data.exam);
    if(!Number.isInteger(data.page)||data.page<0||data.page>=exam.files.length)invalid('اختر صفحة صالحة.');
    if(data.action==='discussion'){
      const rows=await db.collection('comments').where('scope','==',data.exam+'-'+data.page).limit(100).get();
      return {items:packed(rows).sort((a,b)=>a.createdAt-b.createdAt).map(({id,body,authorName,createdAt})=>({id,body,authorName,createdAt}))};
    }
    const body=text(data.body,1500);
    if(!body)invalid('اكتب نص الرسالة.');
    if(data.action==='comment')return queueItem('comments',{scope:data.exam+'-'+data.page,exam:data.exam,examTitle:exam.title,page:data.page,body,author:uid,authorName:profile.fullName});
    if(!['image','solution'].includes(data.kind))invalid('اختر نوع المشكلة.');
    return queueItem('reports',{exam:data.exam,examTitle:exam.title,page:data.page,kind:data.kind,body,author:uid,status:'new'});
  }
  if(data.action==='contact'){
    const title=text(data.title,120),body=text(data.body,1500);
    if(!title||!body)invalid('أدخل عنوان الرسالة ونصها.');
    return queueItem('messages',{title,body,author:uid,authorName:profile.fullName,replyEmail:profile.email,status:'new'});
  }
  if(data.action==='request'){
    const title=text(data.title,120).replace(/\s+/g,' '), year=text(data.year,4);
    if(!title||(year&&!/^(19|20)\d{2}$/.test(year)))invalid('اكتب اسم المادة وسنة صحيحة عند الحاجة.');
    const key=createHash('sha256').update(title.normalize('NFKC').toLowerCase()+'|'+year).digest('hex');
    const ref=db.doc('requests/'+createHash('sha256').update(uid+'|'+key).digest('hex'));
    const total=db.doc('requestTotals/'+key);
    await db.runTransaction(async tx=>{
      if((await tx.get(ref)).exists)throw new HttpsError('already-exists','أرسلت هذا الطلب من قبل.');
      tx.create(ref,{title,year,author:uid,status:'new',createdAt:Timestamp.now()});
      tx.set(total,{title,year,count:FieldValue.increment(1)},{merge:true});
    });
    return {ok:true};
  }
  invalid('العملية غير متاحة.');
});

// Owner-only source export. The student library intentionally returns
// watermarked images, while this route streams the original archive files
// directly from the private storage bucket into one organized ZIP.
const zipCrcTable=(()=>{
  const table=new Uint32Array(256);
  for(let n=0;n<256;n++){
    let c=n;
    for(let k=0;k<8;k++)c=(c&1)?0xedb88320^(c>>>1):c>>>1;
    table[n]=c>>>0;
  }
  return table;
})();
const zipCrc32=bytes=>{
  let crc=0xffffffff;
  for(const byte of bytes)crc=zipCrcTable[(crc^byte)&0xff]^(crc>>>8);
  return (crc^0xffffffff)>>>0;
};
const zipSafeSegment=value=>String(value??'').trim()
  .replace(/[\\/:*?"<>|]/g,'-').replace(/[\u0000-\u001f]/g,'-').replace(/\s+/g,' ')
  .replace(/^\.+|\.+$/g,'').slice(0,160)||'غير محدد';
const zipTermLabels={first:'الفصل الأول',second:'الفصل الثاني',summer:'الفصل الصيفي'};
const zipKindLabels={mid:'ميد',final:'فاينل',quiz:'كويز',makeup:'ميك أب'};
const zipSectionKey=value=>{
  const match=String(value??'').match(/\b(CIS|CS|CYS|BIT|DA|LAB)\b/i);
  return match?.[1]?.toUpperCase()||'OTHER';
};
const zipWrite=async(res,chunk)=>{
  if(res.write(chunk))return;
  await new Promise(resolve=>res.once('drain',resolve));
};
const zipDosDate=()=>{
  const now=new Date(),date=((now.getFullYear()-1980)<<9)|((now.getMonth()+1)<<5)|now.getDate();
  const time=(now.getHours()<<11)|(now.getMinutes()<<5)|Math.floor(now.getSeconds()/2);
  return {date,time};
};
const zipLocalHeader=(name,crc,size)=>{
  const nameBytes=Buffer.from(name,'utf8'),{date,time}=zipDosDate();
  const header=Buffer.alloc(30+nameBytes.length);
  header.writeUInt32LE(0x04034b50,0);header.writeUInt16LE(20,4);header.writeUInt16LE(0x800,6);
  header.writeUInt16LE(0,8);header.writeUInt16LE(time,10);header.writeUInt16LE(date,12);
  header.writeUInt32LE(crc,14);header.writeUInt32LE(size,18);header.writeUInt32LE(size,22);
  header.writeUInt16LE(nameBytes.length,26);header.writeUInt16LE(0,28);nameBytes.copy(header,30);
  return header;
};
const zipCentralHeader=(entry)=>{
  const nameBytes=Buffer.from(entry.name,'utf8'),{date,time}=zipDosDate();
  const header=Buffer.alloc(46+nameBytes.length);
  header.writeUInt32LE(0x02014b50,0);header.writeUInt16LE(20,4);header.writeUInt16LE(20,6);
  header.writeUInt16LE(0x800,8);header.writeUInt16LE(0,10);header.writeUInt16LE(time,12);header.writeUInt16LE(date,14);
  header.writeUInt32LE(entry.crc,16);header.writeUInt32LE(entry.size,20);header.writeUInt32LE(entry.size,24);
  header.writeUInt16LE(nameBytes.length,28);header.writeUInt16LE(0,30);header.writeUInt16LE(0,32);
  header.writeUInt16LE(0,34);header.writeUInt16LE(0,36);header.writeUInt32LE(0,38);header.writeUInt32LE(entry.offset,42);
  nameBytes.copy(header,46);return header;
};

exports.archiveExport=onRequest({timeoutSeconds:540,memory:'1GiB'},async(req,res)=>{
  try{
    if(req.method!=='GET')return res.status(405).json({error:'استخدم طلب GET.'});
    const match=String(req.get('authorization')||'').match(/^Bearer\s+(.+)$/i);
    if(!match)throw new Error('missing-auth');
    const decoded=await auth.verifyIdToken(match[1]);
    if(!decoded.email_verified)throw new Error('unverified');
    const role=(await db.doc('roles/'+decoded.uid).get()).data();
    if(!role?.active||!['owner','assistant'].includes(role.role))throw new Error('not-staff');

    const [batchSnap,subjectSnap]=await Promise.all([
      archiveDb.collection('examBatches').get(),
      db.collection('subjects').get()
    ]);
    const subjects=new Map(subjectSnap.docs.map(doc=>[doc.id,{id:doc.id,...doc.data()}]));
    const batches=batchSnap.docs.map(doc=>({id:doc.id,...(doc.data()||{})})).sort((a,b)=>{
      const sa=subjects.get(a.subject),sb=subjects.get(b.subject);
      const ak=zipSectionKey(sa?.section||a.section||sa?.name||a.subject),bk=zipSectionKey(sb?.section||b.section||sb?.name||b.subject);
      return (ak+'|'+(sa?.name||a.subject)).localeCompare(bk+'|'+(sb?.name||b.subject),'ar')||
        String(a.year||'').localeCompare(String(b.year||''))||String(a.term||'').localeCompare(String(b.term||''))||
        String(a.kind||'').localeCompare(String(b.kind||''))||String(a.title||'').localeCompare(String(b.title||''),'ar')||a.id.localeCompare(b.id);
    });
    const rows=[];
    for(const batch of batches){
      const subject=subjects.get(batch.subject)||{};
      const section=zipSectionKey(subject.section||batch.section||subject.name||batch.subject);
      const sectionLabel=courseSections[section]||section;
      const subjectLabel=subject.name||batch.subjectName||batch.subject||'مادة غير محددة';
      const year=batch.year||'سنة غير محددة';
      const term=zipTermLabels[batch.term]||batch.term||'فصل غير محدد';
      const kind=zipKindLabels[batch.kind]||batch.kind||'نوع غير محدد';
      const title=batch.title||'دفعة '+batch.id;
      const base=[section,subjectLabel,String(year),term,kind,title].map(zipSafeSegment).join('/');
      const files=Array.isArray(batch.files)?batch.files:[];
      files.forEach((path,index)=>rows.push({batch,section,sectionLabel,subjectLabel,year,term,kind,title,base,path,index}));
    }
    res.status(200).set({
      'Content-Type':'application/zip',
      'Content-Disposition':'attachment; filename="arshif-all-exams.zip"',
      'Cache-Control':'no-store'
    });
    const entries=[],writeEntry=async(name,bytes)=>{
      const offset=bytesWritten,crc=zipCrc32(bytes),header=zipLocalHeader(name,crc,bytes.length);
      await zipWrite(res,header);await zipWrite(res,bytes);bytesWritten+=header.length+bytes.length;
      entries.push({name,crc,size:bytes.length,offset});
    };
    let bytesWritten=0;
    const readme=Buffer.from('أرشيف امتحانات سنوات IT\n\nالترتيب: القسم / المادة / السنة / الفصل / نوع الامتحان / المجموعة.\nتم التصدير من قاعدة الأرشيف الخاصة، والملفات أصلية غير معالجة.\n','utf8');
    await writeEntry('README.txt',readme);
    const csvEscape=value=>'"'+String(value??'').replace(/"/g,'""')+'"';
    const csv=['القسم,المادة,السنة,الفصل,نوع الامتحان,عنوان المجموعة,رقم الصورة,المسار داخل الأرشيف'];
    for(const row of rows){
      const extension=String(row.path).split('.').pop().toLowerCase();
      const name=`${row.base}/${String(row.index+1).padStart(3,'0')}.${extension}`;
      csv.push([row.sectionLabel,row.subjectLabel,row.year,row.term,row.kind,row.title,row.index+1,name].map(csvEscape).join(','));
      row.archiveName=name;
    }
    console.log(JSON.stringify({archiveExportStart:true,batches:batches.length,files:rows.length}));
    await writeEntry('manifest.csv',Buffer.from('\ufeff'+csv.join('\n')+'\n','utf8'));
    // Download a small group at a time so a slow object does not hold up the
    // whole export.  Writing remains ordered, which keeps the ZIP deterministic.
    const exportBucket=bucket();
    const groupSize=8;
    for(let start=0;start<rows.length;start+=groupSize){
      const group=rows.slice(start,start+groupSize);
      const downloaded=await Promise.all(group.map(async row=>{
        const [bytes]=await exportBucket.file(row.path).download();
        return {row,bytes};
      }));
      for(const {row,bytes} of downloaded)await writeEntry(row.archiveName,bytes);
      if((start+group.length)%40===0||start+group.length===rows.length)
        console.log(JSON.stringify({archiveExportProgress:start+group.length,total:rows.length}));
    }
    const centralOffset=bytesWritten;
    for(const entry of entries){const header=zipCentralHeader(entry);await zipWrite(res,header);bytesWritten+=header.length;}
    const centralSize=bytesWritten-centralOffset,end=Buffer.alloc(22);
    end.writeUInt32LE(0x06054b50,0);end.writeUInt16LE(0,4);end.writeUInt16LE(0,6);
    end.writeUInt16LE(entries.length,8);end.writeUInt16LE(entries.length,10);end.writeUInt32LE(centralSize,12);
    end.writeUInt32LE(centralOffset,16);end.writeUInt16LE(0,20);await zipWrite(res,end);res.end();
  }catch(error){
    console.error('archive export failed',error?.message||String(error));
    if(res.headersSent)return res.destroy(error);
    const authError=['missing-auth','unverified','not-staff'].includes(error?.message);
    res.status(authError?403:500).json({error:authError?'لا تملك صلاحية تصدير الأرشيف.':'تعذّر إنشاء الأرشيف الآن.'});
  }
});



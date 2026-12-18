const express=require('express');
const path=require('node:path');
const required=['ARCHIVE_FIREBASE_CREDENTIALS','ARCHIVE_WEB_API_KEY','ARCHIVE_SUPABASE_URL','ARCHIVE_SUPABASE_KEY'];
const missing=required.filter(name=>!process.env[name]);
const localEmulators=!process.env.RENDER&&['FIREBASE_AUTH_EMULATOR_HOST','FIRESTORE_EMULATOR_HOST','FIREBASE_STORAGE_EMULATOR_HOST'].every(name=>process.env[name]);
if(missing.length&&!localEmulators)throw new Error('Missing configuration: '+missing.join(', '));
const handlers=require('./index.js');
const {getFirestore}=require('firebase-admin/firestore');
const {reminderPush}=require('./reminder-push.cjs');
const migrateArchive=require('./migrate-archive.cjs');
const app=express();
app.disable('x-powered-by');
app.set('trust proxy',1);
app.get('/healthz',(_req,res)=>res.json({ok:true}));
const parse=express.json({limit:'30mb'});
for(const name of ['accounts','management','library','community','reminders','announcements']){
  app.post('/api/'+name,parse,async(req,res,next)=>{
    try{await handlers[name](req,res);}
    catch(error){next(error);}
  });
}
app.get('/api/export-archive',async(req,res,next)=>{
  try{await handlers.archiveExport(req,res);}
  catch(error){next(error);}
});
app.post('/internal/reminders',reminderPush({db:getFirestore()}).dispatch);
const publicDir=path.join(__dirname,'../public');
// Serve the single-page app for account activation routes.
app.get(/^\/(?:first-login\/?|set-password\/?)$/,(_req,res)=>res.sendFile(path.join(publicDir,'index.html')));
app.use(express.static(publicDir,{index:false}));
app.get(/^\/(?:|register\/?|activate\/?|verify\/?|reset\/?|staff\/?|library\/?|workspace\/?)$/,(_req,res)=>res.sendFile(path.join(publicDir,'index.html')));
app.use((_req,res)=>res.sendStatus(404));
app.use((error,_req,res,_next)=>{
  if(res.headersSent)return res.end();
  const large=error.type==='entity.too.large';
  const quota=Number(error?.code)===8||/quota exceeded|resource[_ -]?exhausted/i.test(`${error?.details??''} ${error?.message??''} ${String(error)}`);
  res.status(large||quota?413:400).json({error:{status:large?'RESOURCE_EXHAUSTED':quota?'RESOURCE_EXHAUSTED':'INTERNAL',message:large?'حجم الملف أكبر من المسموح.':quota?'تم تجاوز حصة قراءة قاعدة البيانات اليومية. ستعود الخدمة بعد إعادة ضبط الحصة.':'تعذّر تنفيذ الطلب الآن.'}});
});
const server=app.listen(Number(process.env.PORT||10000),'0.0.0.0');
if(process.env.ARCHIVE_RUN_MIGRATION==='true'){
  migrateArchive().then(()=>console.log('Archive migration completed.')).catch(error=>console.error('Archive migration failed:',error));
}
process.on('SIGTERM',()=>server.close(()=>process.exit(0)));


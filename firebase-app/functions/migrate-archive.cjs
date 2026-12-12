/*
 * One-time, non-destructive migration for the archive project.
 *
 * Required environment variables:
 *   ARCHIVE_FIREBASE_CREDENTIALS             existing/primary project JSON
 *   ARCHIVE_LIBRARY_FIREBASE_CREDENTIALS     new archive project JSON (optional)
 *   ARCHIVE_LIBRARY_PROJECT_ID               new archive project ID when the
 *                                           primary service account is reused
 *
 * The script copies examBatches (including uniqueViews subcollections) and
 * imageFingerprints. It does not delete anything from the original project
 * and it deliberately leaves the existing Storage objects in place.
 */
const {initializeApp,cert}=require('firebase-admin/app');
const {getFirestore}=require('firebase-admin/firestore');
const {readFileSync}=require('node:fs');

const primaryJson=process.env.ARCHIVE_FIREBASE_CREDENTIALS;
const archiveProjectId=process.env.ARCHIVE_LIBRARY_PROJECT_ID;
let archiveJson=process.env.ARCHIVE_LIBRARY_FIREBASE_CREDENTIALS;
if(!archiveJson){
  try{archiveJson=readFileSync(
    process.env.ARCHIVE_LIBRARY_FIREBASE_CREDENTIALS_FILE||'/etc/secrets/archive-library-service-account.json',
    'utf8'
  );}catch{}
}
if(!primaryJson||(!archiveJson&&!archiveProjectId))throw new Error('Set primary credentials and either archive credentials or ARCHIVE_LIBRARY_PROJECT_ID before migrating.');

const primaryApp=initializeApp({credential:cert(JSON.parse(primaryJson))},'migration-primary');
const archiveApp=archiveJson
  ? initializeApp({credential:cert(JSON.parse(archiveJson))},'migration-archive')
  : initializeApp({credential:cert(JSON.parse(primaryJson)),projectId:archiveProjectId},'migration-archive');
const primary=getFirestore(primaryApp), archive=getFirestore(archiveApp);

async function copyCollection(name){
  const source=await primary.collection(name).get();
  let batch=archive.batch(),pending=0,total=0;
  for(const doc of source.docs){
    batch.set(archive.doc(`${name}/${doc.id}`),doc.data(),{merge:true});
    pending++; total++;
    if(pending===400){await batch.commit();batch=archive.batch();pending=0;}
    if(name==='examBatches'){
      const views=await doc.ref.collection('uniqueViews').get();
      for(const view of views.docs){
        batch.set(archive.doc(`examBatches/${doc.id}/uniqueViews/${view.id}`),view.data(),{merge:true});
        pending++; total++;
        if(pending===400){await batch.commit();batch=archive.batch();pending=0;}
      }
    }
  }
  if(pending)await batch.commit();
  console.log(`${name}: copied ${total} documents`);
}

async function main(){
  await copyCollection('examBatches');
  await copyCollection('imageFingerprints');
  console.log('Migration complete. Original documents were not deleted.');
}
module.exports=main;
if(require.main===module)main().catch(error=>{console.error(error);process.exitCode=1;});

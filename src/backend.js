import {initializeApp} from 'firebase/app';
import {getAuth,signInAnonymously,signInWithEmailAndPassword,signOut,onAuthStateChanged,setPersistence,browserSessionPersistence} from 'firebase/auth';
import {getFirestore,collection,doc,getDocFromServer,getDocsFromServer,query,orderBy,limit,startAfter,writeBatch,serverTimestamp,Bytes} from 'firebase/firestore';
let auth,db;
export async function init(config){const app=initializeApp(config);auth=getAuth(app);db=getFirestore(app);await setPersistence(auth,browserSessionPersistence);}
export function watchAuth(fn){return onAuthStateChanged(auth,fn);}
export async function isAdmin(user=auth.currentUser){if(!user||user.isAnonymous)return false;const snap=await getDocFromServer(doc(db,'admins',user.uid));return snap.exists()&&snap.data().active===true;}
export async function login(email,password){const cred=await signInWithEmailAndPassword(auth,email,password);if(!await isAdmin(cred.user)){await signOut(auth);throw Error('该账户不在管理员名单中。');}return cred.user;}
export const logout=()=>signOut(auth);
async function visitor(){if(auth.currentUser&&!auth.currentUser.isAnonymous)throw Error('请退出管理员账号后再投稿。');return auth.currentUser || (await signInAnonymously(auth)).user;}
const publicPath=k=>k==='moments'?'publicMoments':'publicLetters';
export async function list(kind,{admin=false,cursor=null,size=12}={}){
  const source=collection(db,admin?kind:publicPath(kind));
  const constraints=[orderBy('createdAt','desc')];if(cursor)constraints.push(startAfter(cursor));constraints.push(limit(size));
  const snaps=await getDocsFromServer(query(source,...constraints));
  return {items:snaps.docs.map(s=>({...s.data(),id:s.id})),cursor:snaps.docs.at(-1)||null,more:snaps.size===size};
}
export async function submit(kind,data,photos=[]){
  const user=await visitor(), ref=doc(collection(db,kind)), batch=writeBatch(db);
  const extra=kind==='moments'?{imageCount:photos.length,thumbs:photos.map(p=>Bytes.fromUint8Array(p.thumb))}:{};
  batch.set(ref,{...data,...extra,owner:user.uid,status:'pending',createdAt:serverTimestamp()});
  batch.set(doc(db,'rateLimits',user.uid),{at:serverTimestamp(),kind,postId:ref.id});
  photos.forEach((p,i)=>batch.set(doc(ref,'photos',String(i)),{image:Bytes.fromUint8Array(p.image)}));
  await batch.commit();return ref.id;
}
export async function photo(id,index){
  const snap=await getDocFromServer(doc(db,'moments',id,'photos',String(index)));
  if(!snap.exists())throw Error('照片不存在或已撤回。');return snap.data().image.toUint8Array();
}
export async function moderate(kind,post,action){
  if(!await isAdmin())throw Error('管理员身份验证失败。');
  const ref=doc(db,kind,post.id), pub=doc(db,publicPath(kind),post.id), batch=writeBatch(db);
  if(action==='delete'){
    if(kind==='moments')for(let i=0;i<9;i++)batch.delete(doc(ref,'photos',String(i)));
    batch.delete(pub);batch.delete(ref);
  }else if(action==='publish'){
    if(!post.consent)throw Error('投稿者没有授权公开。');
    if(kind==='moments')await Promise.all(Array.from({length:post.imageCount},(_,i)=>photo(post.id,i)));
    const {authorType,authorName,createdAt}=post;
    const extra=kind==='moments'?{caption:post.caption,imageCount:post.imageCount,thumbs:post.thumbs}:{title:post.title,body:post.body};
    batch.update(ref,{status:'published',reviewedAt:serverTimestamp()});
    batch.set(pub,{authorType,authorName,createdAt,...extra,publishedAt:serverTimestamp()});
  }else{
    batch.update(ref,{status:'reviewed',reviewedAt:serverTimestamp()});batch.delete(pub);
  }
  await batch.commit();
}

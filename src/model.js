export const MAX_PHOTOS = 9, MAX_IMAGE = 180*1024, MAX_THUMB = 18*1024;
export function signature(type, name='') {
  if (!['anonymous','nickname','realname'].includes(type)) throw Error('请选择署名方式。');
  name = type==='anonymous' ? '' : name.trim();
  if(type!=='anonymous' && (!name || name.length>40)) throw Error('请填写 1–40 字的署名。');
  return {authorType:type,authorName:name};
}
export const author = post => post.authorType==='anonymous' ? '匿名 Anonymous' : (post.authorName || '未署名');
export const statusName = s => ({pending:'待审核',reviewed:'已审阅',published:'已公开'})[s] || '未知';
export function dateText(t) {const d=t?.toDate?.() || (t instanceof Date?t:null); return d && !isNaN(d.getTime())?new Intl.DateTimeFormat('zh-CN',{year:'numeric',month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'}).format(d):'刚刚';}
export function validateLetter(title, body) {title=title.trim();body=body.trim();if(!body||body.length>3000||title.length>80)throw Error('来信须为 1–3000 字，标题最多 80 字。');return {title,body};}
export function validateMoment(caption,images,consent){caption=caption.trim();if(!consent)throw Error('请先确认公开授权。');if(images.length<1||images.length>MAX_PHOTOS||caption.length>1000)throw Error('请选择 1–9 张照片，配文不得超过 1000 字。');return {caption,consent:true};}
export function configured(c){return ['apiKey','authDomain','projectId','appId'].every(k=>typeof c?.[k]==='string'&&c[k].trim().length>0);}

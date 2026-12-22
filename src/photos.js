import {MAX_IMAGE,MAX_THUMB} from './model.js';
async function source(file){
  const url=URL.createObjectURL(file);
  try{const img=new Image();img.src=url;await img.decode();return img;}finally{URL.revokeObjectURL(url);}
}
async function encode(img,maxSide,maxBytes){
  const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d',{alpha:false});if(!ctx)throw Error('浏览器不支持图片处理。');
  let side=maxSide,blob;
  for(let step=0;step<8;step++){
    const scale=Math.min(1,side/Math.max(img.naturalWidth,img.naturalHeight));
    canvas.width=Math.max(1,Math.round(img.naturalWidth*scale));canvas.height=Math.max(1,Math.round(img.naturalHeight*scale));
    ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(img,0,0,canvas.width,canvas.height);
    for(const q of [.86,.72,.58,.44]){
      blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',q));
      if(blob&&blob.size<=maxBytes)return new Uint8Array(await blob.arrayBuffer());
    }side=Math.round(side*.72);
  }throw Error('照片无法压缩，请换一张较小的照片。');
}
export async function preparePhoto(file){
  if(!['image/jpeg','image/png','image/webp'].includes(file.type))throw Error('请选择 JPEG、PNG 或 WebP 图片。');
  if(file.size>20*1024*1024)throw Error('单张原图不能超过 20 MB。');
  const img=await source(file);if(!img.naturalWidth||!img.naturalHeight)throw Error('无法读取照片。');
  const image=await encode(img,1280,MAX_IMAGE),thumb=await encode(img,360,MAX_THUMB);return {image,thumb};
}

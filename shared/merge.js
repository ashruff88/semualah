/* Three-way merge for app data: base = last copy both phones agreed on, a = this phone, b = the other phone.
   Lists of records with an "id" merge record by record, so two people can add or tick items at the same time. */
(function(root){
const eq=(x,y)=>JSON.stringify(x)===JSON.stringify(y);
const isObj=x=>x&&typeof x==='object'&&!Array.isArray(x);
const isIdList=x=>Array.isArray(x)&&x.length>0&&x.every(o=>isObj(o)&&o.id!=null);
function merge3(base,a,b){
 if(eq(a,b))return a;
 if(eq(a,base))return b;
 if(eq(b,base))return a;
 if(a===undefined)return eq(b,base)?undefined:b;
 if(b===undefined)return eq(a,base)?undefined:a;
 if(isObj(a)&&isObj(b)){const o={},bs=isObj(base)?base:{};
  for(const k of new Set([...Object.keys(a),...Object.keys(b)])){
   const inA=k in a,inB=k in b,inBase=k in bs;
   if(!inA&&inBase&&eq(b[k],bs[k]))continue;      /* this phone deleted it */
   if(!inB&&inBase&&eq(a[k],bs[k]))continue;      /* the other phone deleted it */
   const v=merge3(bs[k],a[k],b[k]);if(v!==undefined)o[k]=v}
  return o}
 if((isIdList(a)||Array.isArray(a)&&!a.length)&&(isIdList(b)||Array.isArray(b)&&!b.length)&&(a.length||b.length)){
  const bm=new Map((Array.isArray(base)?base:[]).filter(isObj).map(x=>[x.id,x])),am=new Map(a.map(x=>[x.id,x])),rm=new Map(b.map(x=>[x.id,x])),out=[];
  const pick=id=>{const x=am.get(id),y=rm.get(id),z=bm.get(id);
   if(x&&y)return merge3(z,x,y);
   if(x&&!y)return z&&eq(x,z)?undefined:x;   /* deleted on the other phone, unchanged here */
   if(y&&!x)return z&&eq(y,z)?undefined:y;   /* deleted here, unchanged there */
   return undefined};
  const seen=new Set();
  for(const x of a){seen.add(x.id);const v=pick(x.id);if(v!==undefined)out.push(v)}
  for(const y of b){if(seen.has(y.id))continue;seen.add(y.id);const v=pick(y.id);if(v!==undefined)out.push(v)}
  return out}
 if(Array.isArray(a)&&Array.isArray(b)&&a.every(x=>typeof x!=='object')&&b.every(x=>typeof x!=='object')){
  /* plain lists such as stores or photo ids: union, minus what one side removed */
  const bs=new Set(Array.isArray(base)?base:[]),out=[];
  for(const x of [...a,...b]){if(out.includes(x))continue;if(bs.has(x)&&(!a.includes(x)||!b.includes(x)))continue;out.push(x)}
  return out}
 return a; /* both changed the same value: keep this phone's */
}
root.SemuaMerge={merge3,eq};
if(typeof module!=='undefined')module.exports={merge3,eq};
})(typeof window!=='undefined'?window:globalThis);

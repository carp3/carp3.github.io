import {createNava} from './nava.mjs';

const engines=new Map();
let ort,session,current,config,wasm;
async function asset(url,json=false){
  const res=await fetch(url);
  if(!res.ok)throw Error('Could not load '+url+' ('+res.status+')');
  return json?res.json():res.arrayBuffer();
}
async function compact(name){
  if(!engines.has(name)){
    wasm??=await asset('nava.wasm');
    engines.set(name,await createNava(wasm,await asset(name+'.bin')));
  }
  return engines.get(name);
}
async function prepare(name){
  if(current===name)return;
  ort??=await import('./runtime/ort.wasm.min.mjs');
  ort.env.wasm.numThreads=1;
  ort.env.wasm.wasmPaths=new URL('./runtime/',self.location.href).href;
  if(session)await session.release();
  session=current=null;
  config=await asset(name+'.json',true);
  session=await ort.InferenceSession.create(new Uint8Array(await asset(name+'.onnx')),{executionProviders:['wasm']});
  current=name;
}
const ipa={g:'ɡ','?':'ʔ',S:'ʃ',Z:'ʒ',C:'tʃ',j:'dʒ',y:'j',A:'ɑ'};
const marks={',':',','_':',','.':'.',Q:'?'};
function sentences(phones){
  const result=[];
  let line=[];
  for(const w of phones.split(/\s+/)){
    line.push(w);
    if(w==='Q'||w==='.'||line.join(' ').length>230){result.push(line);line=[]}
  }
  if(line.length)result.push(line);
  return result;
}
const ints=(arr,dims=[1,arr.length])=>new ort.Tensor('int64',BigInt64Array.from(arr,BigInt),dims);
const floats=arr=>new ort.Tensor('float32',Float32Array.from(arr),[arr.length]);
async function mini(words){
  const symbols=config.symbols, tokens=[1], stress=[0];
  function put(ch,s=0){
    const id=symbols.indexOf(ch);
    if(id<0)throw Error('Unknown sound in input');
    tokens.push(id); stress.push(s);
  }
  for(const w of words){
    if(marks[w]){put(marks[w]);continue}
    if(tokens.at(-1)>=17)put('<sp>');
    let stressed=0;
    for(const c of w){
      if(c==="'"){stressed=1;continue}
      if(c==='-')continue;
      put(ipa[c]||c,stressed); stressed=0;
    }
  }
  tokens.push(2);stress.push(0);
  const out=await session.run({tokens:ints(tokens),stress:ints(stress),voice:ints([config.voices.indexOf('mana')],[1]),
    speed:floats([.94]),pitch_shift:floats([0]),pitch_range:floats([.85])});
  return out.audio.data.slice(0,Number(out.durations.data.reduce((a,b)=>a+Number(b),0))*config.hop);
}
function piperLine(words){
  let s='';
  for(const w of words){
    if(marks[w]){s+=marks[w];continue}
    if(s)s+=' ';
    for(const c of w.replace(/^\?/,'').replaceAll('-','')){
      s+=c==="'"?'ˈ':c==='q'?'q1':ipa[c]||c;
    }
  }
  return s;
}
async function maxVoice(line){
  const m=config.phoneme_id_map, ids=[...m['^'],...m['_']];
  for(const c of line)if(m[c])ids.push(...m[c],...m['_']);
  ids.push(...m['$']);
  const out=await session.run({input:ints(ids),input_lengths:ints([ids.length],[1]),scales:floats([0,1.2,0])});
  return out.output.data;
}
async function render(name,text){
  if(name!=='mini'&&name!=='max'){
    const engine=await compact(name);
    return engine.render(text,{speed:name==='standard'?.955:.96});
  }
  const phones=(await compact('lite')).phones(text);
  if(!phones)throw Error('Enter Persian text');
  await prepare(name);
  const lines=sentences(phones), parts=[],rate=name==='mini'?24000:22050;
  if(name==='mini'){
    for(const line of lines)parts.push(await mini(line));
  }else{
    let group='';
    for(const line of lines.map(piperLine)){
      if(group&&group.length+line.length>395){parts.push(await maxVoice(group));group=''}
      group+=(group?'   ':'')+line;
    }
    if(group)parts.push(await maxVoice(group));
  }
  const gap=Math.round(rate*.15), samples=new Float32Array(parts.reduce((n,a)=>n+a.length,0)+gap*(parts.length-1));
  let offset=0;
  for(const part of parts){samples.set(part,offset);offset+=part.length+gap}
  return {samples,rate};
}
self.onmessage=async({data:{name,text}})=>{
  try{
    const audio=await render(name,text);
    self.postMessage(audio,[audio.samples.buffer]);
  }catch(e){self.postMessage({error:e.message||String(e)})}
};

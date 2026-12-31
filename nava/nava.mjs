// One instance owns one voice. Read the resulting PCM at the returned sample rate.
export async function createNava(binary,voice) {
  let api;
  const imports={wasi_snapshot_preview1:{random_get(offset,size){
    const data=new Uint8Array(api.memory.buffer,offset,size);
    for(let i=0;i<size;i+=65536)globalThis.crypto.getRandomValues(data.subarray(i,i+65536));
    return 0;
  }}};
  const {instance}=await WebAssembly.instantiate(binary,imports);
  api=instance.exports;
  api._initialize();
  const bytes=new Uint8Array(voice);
  if(bytes.length>812984) throw Error("Oversized Nava model");
  new Uint8Array(api.memory.buffer,api.voice_buffer(),bytes.length).set(bytes);
  if(!api.load_voice(bytes.length))throw Error("Invalid Nava compact model");
  function start(text,speed,pitch){
    const input=new TextEncoder().encode(text);
    if(!text.trim() || input.length>=8192 || text.includes("\0"))throw Error("Expected 1–8191 bytes of UTF-8 text");
    const buf=new Uint8Array(api.memory.buffer,api.text_buffer(),8192);
    buf.set(input);buf[input.length]=0;
    return api.start_speech(speed,pitch);
  }
  return {
    phones(text){
      start(text,1,0);
      const memory=new Uint8Array(api.memory.buffer),decoder=new TextDecoder();
      let result="",p;
      while((p=api.next_phones()))result+=decoder.decode(memory.subarray(p,memory.indexOf(0,p)))+" ";
      return result.trim();
    },
    render(text,{speed=1,pitch=0}={}){
      const rate=start(text,speed,pitch);
      const frames=[],block=new Int16Array(api.memory.buffer,api.audio_buffer(),2048);
      let count,total=0;
      while((count=api.read_audio())){
        total+=count;
        if(total>rate*180)throw Error("Please split this passage into shorter sections");
        frames.push(block.slice(0,count));
      }
      if(!total)throw Error("Enter some Persian text");
      const samples=new Float32Array(total);
      let j=0;
      for(const frame of frames)for(const value of frame)samples[j++]=value/32768;
      return {rate,samples};
    }
  };
}

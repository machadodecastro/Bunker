'use strict';
const {modelName,localModel}=require('./policy');
const BASE='http://127.0.0.1:11434';
async function request(route, body, signal, method) {
 const res=await fetch(BASE+route,{method:method||(body===undefined?'GET':'POST'),headers:{'Content-Type':'application/json'},body:body===undefined?undefined:JSON.stringify(body),signal,redirect:'error'});
 if(!res.ok) throw Error(`Ollama HTTP ${res.status}: ${(await res.text()).slice(0,500)}`); return res;
}
async function json(route,body,signal,method){const text=await (await request(route,body,signal,method)).text();return text?JSON.parse(text):{};}
async function* ndjson(chunks){let buf='';const decoder=new TextDecoder();for await(const chunk of chunks){buf+=decoder.decode(chunk,{stream:true});let i;while((i=buf.indexOf('\n'))>=0){const line=buf.slice(0,i).trim();buf=buf.slice(i+1);if(line)yield JSON.parse(line);}if(buf.length>8_000_000)throw Error('Stream record too large');}buf+=decoder.decode();if(buf.trim())yield JSON.parse(buf);}
async function stream(route,body,signal,onChunk){const res=await request(route,body,signal);let last;for await(const part of ndjson(res.body)){if(part.error)throw Error(part.error);last=part;await onChunk(part);}return last;}
async function tags(){const result=await json('/api/tags',undefined,AbortSignal.timeout(5000));return (result.models||[]).filter(m=>{try{modelName(m.name);localModel(m);return true;}catch{return false;}});}
function inferenceOptions(context){return {num_ctx:[1024,2048,4096,8192,16384,32768].includes(context)?context:2048,temperature:0.2};}
async function chat(model,messages,context,signal,onText){modelName(model);const info=await json('/api/show',{model},signal);localModel(info);if(!(await tags()).some(m=>m.name===model))throw Error('Model must be installed locally.');let answer='';const last=await stream('/api/chat',{model,messages,stream:true,options:inferenceOptions(context)},signal,p=>{const t=p.message?.content||'';answer+=t;if(answer.length>500000)throw Error('Response limit exceeded');if(t)onText(t);});if(!last?.done)throw Error('Incomplete model response');return answer;}
async function pull(model,signal,onProgress){modelName(model);const last=await stream('/api/pull',{model,stream:true},signal,onProgress);if(last?.status!=='success')throw Error('Download incomplete');return localModel(await json('/api/show',{model},signal));}
module.exports={BASE,json,ndjson,tags,chat,pull,inferenceOptions};

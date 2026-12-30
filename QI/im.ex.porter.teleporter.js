/* VECTOR IM.EX.PORTER: local EIN / AUS, HALT != ZIEL */
(function(root){'use strict';
const KEYS=['u','our','im','install','ended'];
const clone=v=>JSON.parse(JSON.stringify(v));
function createTeleporter(options={}){
 const gates={...(options.gates||{})},ports=new Map(),journal=[];let nr=0,halted=false;
 function emit(type,detail){const e={schema:'VECTOR.ELEMENT/1',nr:nr++,genesis:0,type,at:new Date().toISOString(),detail:clone(detail)};journal.push(e);return clone(e)}
 function gateStatus(){const missing=KEYS.filter(k=>gates[k]!==true);return {status:missing.length?'UNKNOWN':'PASS',missing}}
 function registerPort(name,handler){if(typeof name!=='string'||!name||name.length>128||typeof handler!=='function')throw Error('invalid PORT');if(ports.has(name))throw Error('duplicate PORT');ports.set(name,handler);emit('PORT_REGISTERED',{port:name});return()=>{ports.delete(name);emit('PORT_CLOSED',{port:name})}}
 function halt(actor,isHalt=halted){return !isHalt?'FREI':actor==='px'?'HALT_GELOEST':'AUA-BLOCKIERT'}
 function setHalt(value=true){if(typeof value!=='boolean')throw TypeError('HALT boolean');halted=value;return emit('HALT',{active:halted,ziel:false})}
 function releaseHalt(actor){const status=halt(actor);if(status==='HALT_GELOEST')halted=false;emit(status,{actor,halt:halted,ziel:false});return status}
 async function teleport({from,to,element}={}){
  if(halted)return {status:'AUA-BLOCKIERT',event:emit('AUA-BLOCKIERT',{from:from??null,to:to??null,ziel:false})};
  if(gateStatus().status!=='PASS')return {status:'UNKNOWN',reason:'GENESIS_GATE'};
  if(!ports.has(from)||!ports.has(to))return {status:'UNKNOWN',reason:'PORT_NOT_KNOWN'};
  if(!element||!Number.isSafeInteger(element.nr)||element.nr<0)return {status:'UNKNOWN',reason:'ELEMENT_INVALID'};
  let payload;try{payload=clone(element)}catch{return {status:'UNKNOWN',reason:'ELEMENT_NOT_SERIALIZABLE'}}
  const ein=emit('EIN',{from,to,elementNr:payload.nr});
  try{const ack=await ports.get(to)(clone(payload),{from,to,einNr:ein.nr});if(ack===undefined)return {status:'UNKNOWN',event:emit('UNKNOWN',{reason:'NO_ACK'})};return {status:'PASS',ack:clone(ack),event:emit('AUS',{from,to,elementNr:payload.nr,ack})}}
  catch(error){return {status:'NEIN',event:emit('AUA',{error:String(error)})}}
 }
 return Object.freeze({gateStatus,registerPort,teleport,halt,setHalt,releaseHalt,isHalted:()=>halted,events:()=>clone(journal),exportJSON:()=>JSON.stringify({schema:'VECTOR.TELEPORTER/1',events:journal},null,2),setGate:(k,v)=>{if(!KEYS.includes(k)||typeof v!=='boolean')throw TypeError('gate');gates[k]=v;return gateStatus()}})
}
const api={createTeleporter};if(typeof module==='object'&&module.exports)module.exports=api;root.VECTOR_TELEPORTER=api;
})(typeof globalThis!=='undefined'?globalThis:this);

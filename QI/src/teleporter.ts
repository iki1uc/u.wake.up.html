import "../im.ex.porter.teleporter.js";
export type Teleporter = {
 gateStatus(): {status:string;missing:string[]};
 registerPort(name:string,handler:(e:{nr:number;[key:string]:unknown})=>unknown):()=>void;
 teleport(input:{from:string;to:string;element:{nr:number;[key:string]:unknown}}):Promise<{status:string}>;
 setHalt(value?:boolean):unknown;releaseHalt(actor:string):string;
 events():unknown[];exportJSON():string;
};
declare global {var VECTOR_TELEPORTER:{createTeleporter(opts:{gates:Record<string,boolean>}):Teleporter}}
export function createTeleporter(gates:Record<string,boolean>):Teleporter {return globalThis.VECTOR_TELEPORTER.createTeleporter({gates})}

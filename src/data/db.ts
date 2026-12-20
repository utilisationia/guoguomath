const DB_NAME='guoguo-math-workbench';
export const STORES=['sessions','observations','assessments','ideas','materials','revisions','handoffs','updates','catalogs','plans','meta'] as const;
export type StoreName=typeof STORES[number];
let opening:Promise<IDBDatabase>|null=null;
export function openDb():Promise<IDBDatabase>{
 if(!opening)opening=new Promise<IDBDatabase>((resolve,reject)=>{
  const req=indexedDB.open(DB_NAME,1);
  req.onupgradeneeded=()=>{const db=req.result;for(const name of STORES)if(!db.objectStoreNames.contains(name))db.createObjectStore(name,{keyPath:'id'})};
  req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);
 }).catch(e=>{opening=null;throw e});
 return opening!;
}
export async function all<T>(store:StoreName):Promise<T[]>{const db=await openDb();return new Promise((resolve,reject)=>{const req=db.transaction(store).objectStore(store).getAll();req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error)})}
export async function one<T>(store:StoreName,id:string):Promise<T|undefined>{const db=await openDb();return new Promise((resolve,reject)=>{const req=db.transaction(store).objectStore(store).get(id);req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error)})}
export async function put<T extends{id:string}>(store:StoreName,value:T):Promise<void>{const db=await openDb();return new Promise((resolve,reject)=>{const tx=db.transaction(store,'readwrite');tx.objectStore(store).put(value);tx.oncomplete=()=>resolve();tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error)})}
export async function transact(stores:StoreName[],work:(tx:IDBTransaction)=>void):Promise<void>{const db=await openDb();return new Promise((resolve,reject)=>{const tx=db.transaction(stores,'readwrite');try{work(tx)}catch(e){tx.abort();reject(e);return}tx.oncomplete=()=>resolve();tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error)})}

export async function clearAllData():Promise<void>{await transact([...STORES],tx=>{for(const name of STORES)tx.objectStore(name).clear()})}

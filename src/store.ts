import {DatabaseSync} from 'node:sqlite';
import {createClient,type SupabaseClient} from '@supabase/supabase-js';
import {mkdirSync} from 'node:fs';
import {dirname} from 'node:path';
import type {Report} from './engine.ts';
import {createHash} from 'node:crypto';
type Lead={reportId:string;email:string;company?:string;role?:string;spend?:string;interest:string};
export class Store {
 private db?:DatabaseSync;
 private remote?:SupabaseClient;
 constructor(){
  if(process.env.SUPABASE_URL&&process.env.SUPABASE_SERVICE_ROLE_KEY) {
   this.remote=createClient(process.env.SUPABASE_URL,process.env.SUPABASE_SERVICE_ROLE_KEY,{auth:{persistSession:false}});
  }else{
   if(process.env.NODE_ENV==='production') throw new Error('Production requires Supabase credentials');
   const file=process.env.SQLITE_PATH??'data/local.sqlite'; if(file!==':memory:')mkdirSync(dirname(file),{recursive:true});
   this.db=new DatabaseSync(file);
   this.db.exec('CREATE TABLE IF NOT EXISTS reports(id TEXT PRIMARY KEY, body TEXT NOT NULL); CREATE TABLE IF NOT EXISTS leads(id INTEGER PRIMARY KEY, body TEXT NOT NULL); CREATE TABLE IF NOT EXISTS limits(key TEXT PRIMARY KEY, count INTEGER NOT NULL);');
  }
 }
 async saveReport(id:string,report:Report) {
  if(this.remote){const {error}=await this.remote.from('reports').insert({id,body:report});if(error)throw error;}
  else this.db!.prepare('INSERT INTO reports VALUES (?,?)').run(id,JSON.stringify(report));
 }
 async getReport(id:string):Promise<Report|null> {
  if(this.remote){const {data,error}=await this.remote.from('reports').select('body').eq('id',id).maybeSingle();if(error)throw error;return data?.body??null;}
  const row=this.db!.prepare('SELECT body FROM reports WHERE id=?').get(id);return row?JSON.parse(String(row.body)):null;
 }
 async saveLead(lead:Lead) {
  if(this.remote){const {error}=await this.remote.from('leads').insert({report_id:lead.reportId,email:lead.email,company:lead.company,role:lead.role,spend:lead.spend,interest:lead.interest});if(error)throw error;}
  else this.db!.prepare('INSERT INTO leads(body) VALUES (?)').run(JSON.stringify(lead));
 }
 async reserve(key:string,amount:number,cap:number):Promise<boolean>{
  if(this.remote){const {data,error}=await this.remote.rpc('reserve_limit',{p_key:key,p_amount:amount,p_cap:cap});if(error)throw error;return data===true;}
  return !!this.db!.prepare('INSERT INTO limits VALUES (?,?) ON CONFLICT(key) DO UPDATE SET count=count+excluded.count WHERE count+excluded.count<=? RETURNING count').get(key,amount,cap);
 }
 async limit(ip:string,scope:string,max:number,minutes=60){
  const hash=createHash('sha256').update(ip).digest('hex');
  const bucket=Math.floor(Date.now()/(minutes*60000));
  return this.reserve(scope+':'+bucket+':'+hash,1,max);
 }
}


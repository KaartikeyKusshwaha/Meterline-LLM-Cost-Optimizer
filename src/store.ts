import {DatabaseSync} from 'node:sqlite';
import {createClient,type SupabaseClient} from '@supabase/supabase-js';
import {mkdirSync} from 'node:fs';
import {dirname} from 'node:path';
import type {Report} from './engine.ts';
import {createHash} from 'node:crypto';
import pg from 'pg';
export class StoreUnavailable extends Error {}
export type Query=(text:string,params?:unknown[])=>Promise<Record<string,unknown>[]>;
type Lead={reportId:string;email:string;company?:string;role?:string;spend?:string;interest:string};
export class Store {
 private db?:DatabaseSync;
 private remote?:SupabaseClient;
 private pg?:Query;
 private ready?:Promise<unknown>;
 constructor(query?:Query){
  if(query){
   this.pg=query;
  }else if(process.env.SUPABASE_URL&&process.env.SUPABASE_SERVICE_ROLE_KEY) {
   this.remote=createClient(process.env.SUPABASE_URL,process.env.SUPABASE_SERVICE_ROLE_KEY,{auth:{persistSession:false}});
  }else if(process.env.DATABASE_URL){
   const pool=new pg.Pool({connectionString:process.env.DATABASE_URL,max:5});
   pool.on('error',error=>console.error('Database connection dropped',error.message));
   this.pg=async(text,params)=>(await pool.query(text,params)).rows;
  }else if(process.env.NODE_ENV!=='production'){
   const file=process.env.SQLITE_PATH??'data/local.sqlite'; if(file!==':memory:')mkdirSync(dirname(file),{recursive:true});
   this.db=new DatabaseSync(file);
   this.db.exec('CREATE TABLE IF NOT EXISTS reports(id TEXT PRIMARY KEY, body TEXT NOT NULL); CREATE TABLE IF NOT EXISTS leads(id INTEGER PRIMARY KEY, body TEXT NOT NULL); CREATE TABLE IF NOT EXISTS limits(key TEXT PRIMARY KEY, count INTEGER NOT NULL);');
  }
 }
 // Creates the tables on first use, so a new Postgres database needs no manual step.
 private async sql(text:string,params:unknown[]){
  const query=this.pg!;
  this.ready??=(async()=>{
   await query('CREATE TABLE IF NOT EXISTS reports(id uuid PRIMARY KEY, body jsonb NOT NULL, created_at timestamptz DEFAULT now())');
   await query('CREATE TABLE IF NOT EXISTS leads(id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY, report_id uuid REFERENCES reports(id), email text NOT NULL, company text, role text, spend text, interest text NOT NULL, created_at timestamptz DEFAULT now())');
   await query('CREATE TABLE IF NOT EXISTS limits(key text PRIMARY KEY, count integer NOT NULL)');
  })().catch(error=>{this.ready=undefined;throw error;});
  await this.ready;
  return query(text,params);
 }
 private local(){
  if(!this.db) throw new StoreUnavailable('No database configured');
  return this.db;
 }
 async saveReport(id:string,report:Report) {
  if(this.pg){await this.sql('INSERT INTO reports(id,body) VALUES ($1,$2::jsonb)',[id,JSON.stringify(report)]);return;}
  if(this.remote){const {error}=await this.remote.from('reports').insert({id,body:report});if(error)throw error;}
  else this.local().prepare('INSERT INTO reports VALUES (?,?)').run(id,JSON.stringify(report));
 }
 async getReport(id:string):Promise<Report|null> {
  if(this.pg){const rows=await this.sql('SELECT body FROM reports WHERE id=$1',[id]);return (rows[0]?.body as Report|undefined)??null;}
  if(this.remote){const {data,error}=await this.remote.from('reports').select('body').eq('id',id).maybeSingle();if(error)throw error;return data?.body??null;}
  const row=this.local().prepare('SELECT body FROM reports WHERE id=?').get(id);return row?JSON.parse(String(row.body)):null;
 }
 async saveLead(lead:Lead) {
  if(this.pg){await this.sql('INSERT INTO leads(report_id,email,company,role,spend,interest) VALUES ($1,$2,$3,$4,$5,$6)',[lead.reportId,lead.email,lead.company??null,lead.role??null,lead.spend??null,lead.interest]);return;}
  if(this.remote){const {error}=await this.remote.from('leads').insert({report_id:lead.reportId,email:lead.email,company:lead.company,role:lead.role,spend:lead.spend,interest:lead.interest});if(error)throw error;}
  else this.local().prepare('INSERT INTO leads(body) VALUES (?)').run(JSON.stringify(lead));
 }
 async reserve(key:string,amount:number,cap:number):Promise<boolean>{
  if(this.pg){if(amount<=0||amount>cap)return false;const rows=await this.sql('INSERT INTO limits(key,count) VALUES ($1,$2) ON CONFLICT(key) DO UPDATE SET count=limits.count+excluded.count WHERE limits.count+excluded.count<=$3 RETURNING count',[key,amount,cap]);return rows.length>0;}
  if(this.remote){const {data,error}=await this.remote.rpc('reserve_limit',{p_key:key,p_amount:amount,p_cap:cap});if(error)throw error;return data===true;}
  return !!this.local().prepare('INSERT INTO limits VALUES (?,?) ON CONFLICT(key) DO UPDATE SET count=count+excluded.count WHERE count+excluded.count<=? RETURNING count').get(key,amount,cap);
 }
 async limit(ip:string,scope:string,max:number,minutes=60){
  const hash=createHash('sha256').update(ip).digest('hex');
  const bucket=Math.floor(Date.now()/(minutes*60000));
  return this.reserve(scope+':'+bucket+':'+hash,1,max);
 }
}


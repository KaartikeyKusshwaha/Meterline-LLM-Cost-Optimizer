import {test} from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {PGlite} from '@electric-sql/pglite';
import {Store} from '../src/store.ts';
import type {Report} from '../src/engine.ts';

test('Postgres storage keeps reports and leads and enforces caps',async()=>{
 const db=new PGlite();
 const store=new Store(async(text,params)=>(await db.query<Record<string,unknown>>(text,params)).rows);
 const id=randomUUID();
 await store.saveReport(id,{annual:1200} as Report);
 assert.equal((await store.getReport(id))?.annual,1200);
 assert.equal(await store.getReport(randomUUID()),null);
 await store.saveLead({reportId:id,email:'test@example.com',interest:'report'});
 assert.equal((await db.query('SELECT email FROM leads')).rows.length,1);
 assert.equal(await store.reserve('cap',3,5),true);
 assert.equal(await store.reserve('cap',3,5),false);
 assert.equal(await store.reserve('cap',2,5),true);
 await db.close();
});

const {test, before, after} = require("node:test");
const assert = require("node:assert/strict");
const {Pool} = require("pg");
const {randomUUID} = require("node:crypto");
let pool, board;
before(async () => {
 const url = process.env.TEST_DATABASE_URL;
 if (!url || !new URL(url).pathname.endsWith("_test")) throw new Error("Set TEST_DATABASE_URL to a dedicated _test database");
 pool = new Pool({connectionString:url});
 board = (await pool.query("INSERT INTO boards (ats,slug) VALUES ('greenhouse',$1) RETURNING id",[randomUUID()])).rows[0].id;
});
after(async () => {
 if (!pool) return;
 try { if(board) { await pool.query("DELETE FROM jobs WHERE board_id=$1",[board]); await pool.query("DELETE FROM boards WHERE id=$1",[board]); } } finally { await pool.end(); }
});
const insert = (id, time) => pool.query("INSERT INTO jobs (board_id,external_id,title,url,first_seen_at) VALUES ($1,$2,'Engineer','https://example.com',$3) ON CONFLICT (board_id,external_id) DO NOTHING RETURNING id",[board,id,time]);
test("duplicate insertion preserves first_seen_at",async()=>{
 const first = new Date("2026-01-01T00:00:00Z");
 await insert("duplicate",first); await insert("duplicate",new Date());
 const r=await pool.query("SELECT first_seen_at FROM jobs WHERE board_id=$1 AND external_id='duplicate'",[board]);
 assert.equal(r.rowCount,1); assert.equal(r.rows[0].first_seen_at.toISOString(),first.toISOString());
});
test("concurrent inserts produce one winner",async()=>{
 const results=await Promise.all(Array.from({length:10},()=>insert("concurrent",new Date())));
 assert.equal(results.reduce((n,r)=>n+r.rowCount,0),1);
});
test("rollback removes uncommitted job",async()=>{
 const c=await pool.connect();
 try { await c.query("BEGIN"); await c.query("INSERT INTO jobs (board_id,external_id,title,url) VALUES ($1,'rollback','Engineer','https://example.com')",[board]); }
 finally { try { await c.query("ROLLBACK"); } finally { c.release(); } }
 assert.equal((await pool.query("SELECT id FROM jobs WHERE board_id=$1 AND external_id='rollback'",[board])).rowCount,0);
});

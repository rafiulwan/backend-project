/*
  Simple smoke test. Requires the server to be running.
  Usage: node tests/smoke.test.js
*/
require('dotenv').config();
const fetch = globalThis.fetch || require('node-fetch');

const base = 'http://localhost:3000';

async function run() {
  try {
    console.log('Registering test user...');
    await fetch(`${base}/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: 'smoketest', password: 'pass123' })
    }).catch(()=>{});

    console.log('Logging in...');
    const loginRes = await fetch(`${base}/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: 'testuser', password: 'testpass' })
    });
    const login = await loginRes.json();
    console.log('Token:', login.token ? 'RECEIVED' : 'NONE');

    if (!login.token) process.exit(2);

    console.log('Posting protected laporan...');
    const postRes = await fetch(`${base}/lapor`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${login.token}` },
      body: JSON.stringify({ nama: 'smoke', isi: 'smoke test' })
    });
    const post = await postRes.json();
    console.log('POST /lapor result:', post.status || post.error || post);
  } catch (err) {
    console.error('Smoke test failed:', err);
    process.exit(1);
  }
}

run();

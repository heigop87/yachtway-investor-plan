// Encrypts the investor page into a self-unlocking index.html. Only the encrypted file goes into git.
// Usage: PW=... node lock.mjs <plain.html>
import { readFileSync, writeFileSync } from 'node:fs'
import { webcrypto as c } from 'node:crypto'
const pw = process.env.PW, src = process.argv[2]
if (!pw || !src) throw new Error('PW=... node lock.mjs <plain.html>')
const ITER = 600000, enc = new TextEncoder()
const salt = c.getRandomValues(new Uint8Array(16)), iv = c.getRandomValues(new Uint8Array(12))
const key = async (usage) => c.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: ITER, hash: 'SHA-256' },
  await c.subtle.importKey('raw', enc.encode(pw), 'PBKDF2', false, ['deriveKey']), { name: 'AES-GCM', length: 256 }, false, [usage])
const plain = readFileSync(src)
const ct = new Uint8Array(await c.subtle.encrypt({ name: 'AES-GCM', iv }, await key('encrypt'), plain))
const back = await c.subtle.decrypt({ name: 'AES-GCM', iv }, await key('decrypt'), ct)
if (Buffer.compare(Buffer.from(back), plain)) throw new Error('round trip failed')
const b = (u) => Buffer.from(u).toString('base64')
const img = 'https://social.yachtway.com/email/vato/'
writeFileSync('index.html', `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex,nofollow"><meta name="color-scheme" content="light only"><title>YachtWay</title>
<style>@import url("https://fonts.googleapis.com/css2?family=Figtree:wght@400;600&family=Poppins:wght@600&display=swap");
body{margin:0;min-height:100vh;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:28px;background:#eff2f6;color:#1b1e27;font:16px/1.5 "Figtree",sans-serif}
form{background:#fff;border-radius:28px;padding:36px;width:min(360px,86vw);box-sizing:border-box;box-shadow:0 10px 30px rgba(39,44,57,.08)}
h1{font:600 22px "Poppins",sans-serif;letter-spacing:-.02em;margin:0 0 6px}p{margin:0 0 18px;color:#5b6272;font-size:14px}
label{display:block;font-size:13px;font-weight:600;margin-bottom:6px}
input,button{width:100%;box-sizing:border-box;font:inherit;border-radius:999px;padding:12px 18px}
input{border:1px solid #cfd5df;margin-bottom:12px}button{border:0;background:#272c39;color:#fff;font-weight:600;cursor:pointer}
#e{color:#b42318;font-size:14px;margin:12px 0 0;min-height:21px}.b{display:flex;gap:14px}</style></head><body>
<img src="${img}logo-black.png?v=3" width="170" alt="YachtWay" style="mix-blend-mode:multiply">
<form id="f"><h1>Five-year plan</h1><p>This page is confidential. Enter the password you were given.</p>
<label for="p">Password</label><input id="p" type="password" autocomplete="current-password" autofocus required>
<button>Open</button><div id="e" role="alert"></div></form>
<div class="b"><img src="${img}badge-soc2-type1.png?v=3" width="52" alt="SOC 2 Type I"><img src="${img}badge-soc2-type2.png?v=3" width="52" alt="SOC 2 Type II"><img src="${img}badge-gdpr.png?v=3" width="52" alt="GDPR"></div>
<script>
const D={s:"${b(salt)}",i:"${b(iv)}",c:"${b(ct)}"},u=s=>Uint8Array.from(atob(s),x=>x.charCodeAt(0))
f.onsubmit=async ev=>{ev.preventDefault();e.textContent="Opening";try{
const k=await crypto.subtle.deriveKey({name:"PBKDF2",salt:u(D.s),iterations:${ITER},hash:"SHA-256"},
await crypto.subtle.importKey("raw",new TextEncoder().encode(p.value),"PBKDF2",false,["deriveKey"]),{name:"AES-GCM",length:256},false,["decrypt"])
const h=new TextDecoder().decode(await crypto.subtle.decrypt({name:"AES-GCM",iv:u(D.i)},k,u(D.c)))
document.open();document.write(h);document.close()}catch(x){e.textContent="That password is not correct."}}
</script></body></html>`)
console.log('index.html', readFileSync('index.html').length, 'bytes')

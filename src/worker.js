const encoder = new TextEncoder();
const COOKIE = "__Host-ma-love-session";
const SESSION_SECONDS = 60 * 60 * 12;

function b64url(bytes) {
  let binary = ""; for (const b of new Uint8Array(bytes)) binary += String.fromCharCode(b);
  return btoa(binary).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");
}
function fromB64url(s) { return Uint8Array.from(atob(s.replace(/-/g,"+").replace(/_/g,"/")),c=>c.charCodeAt(0)); }
async function hmac(secret, message) {
  const key = await crypto.subtle.importKey("raw",encoder.encode(secret),{name:"HMAC",hash:"SHA-256"},false,["sign","verify"]);
  return new Uint8Array(await crypto.subtle.sign("HMAC",key,encoder.encode(message)));
}
async function constantTimeEqual(a,b) {
  const aa=encoder.encode(a),bb=encoder.encode(b);let diff=aa.length^bb.length;
  for(let i=0;i<Math.max(aa.length,bb.length);i++) diff |= (aa[i%Math.max(aa.length,1)]||0) ^ (bb[i%Math.max(bb.length,1)]||0);
  return diff===0;
}
async function makeToken(secret) {
  const payload=b64url(encoder.encode(JSON.stringify({exp:Math.floor(Date.now()/1000)+SESSION_SECONDS,scope:"love-world"})));
  return payload+"."+b64url(await hmac(secret,payload));
}
async function validToken(token,secret) {
  if(!token||!token.includes("."))return false;
  const [payload,sig]=token.split(".");
  try {
    const expected=b64url(await hmac(secret,payload));
    if(!(await constantTimeEqual(sig,expected)))return false;
    const data=JSON.parse(new TextDecoder().decode(fromB64url(payload)));
    return data.scope==="love-world"&&data.exp>Math.floor(Date.now()/1000);
  } catch { return false; }
}
function cookieValue(request) {
  const raw=request.headers.get("Cookie")||"";
  return raw.split(";").map(x=>x.trim()).find(x=>x.startsWith(COOKIE+"="))?.slice(COOKIE.length+1)||"";
}
function json(data,status=200,headers={}) {
  return new Response(JSON.stringify(data),{status,headers:{"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store",...headers}});
}
function setCookie(token) {
  return `${COOKIE}=${token}; Path=/; Max-Age=${SESSION_SECONDS}; HttpOnly; Secure; SameSite=Strict`;
}
function clearCookie() { return `${COOKIE}=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Strict`; }

export default {
  async fetch(request,env) {
    const url=new URL(request.url);
    if(url.pathname==="/api/unlock"&&request.method==="POST") {
      if(!env.LOVE_PASSWORD||!env.SESSION_SECRET)return json({error:"Server secrets are not configured."},503);
      let body;try{body=await request.json()}catch{return json({error:"Invalid request."},400)}
      const supplied=typeof body.password==="string"?body.password:"";
      if(!(await constantTimeEqual(supplied,env.LOVE_PASSWORD)))return json({error:"Incorrect password."},401);
      const token=await makeToken(env.SESSION_SECRET);
      return json({ok:true},200,{"Set-Cookie":setCookie(token)});
    }
    if(url.pathname==="/api/lock"&&request.method==="POST")
      return json({ok:true},200,{"Set-Cookie":clearCookie()});
    if(url.pathname==="/api/session"&&request.method==="GET")
      return json({authenticated:await validToken(cookieValue(request),env.SESSION_SECRET||"")});
    const publicFiles=new Set(["/","/login.html","/login.css","/login.js","/assets/couple-photo-placeholder.svg"]);
    const authenticated=await validToken(cookieValue(request),env.SESSION_SECRET||"");
    if(!authenticated) {
      if(url.pathname.startsWith("/api/"))return json({error:"Unauthorized."},401);
      if(publicFiles.has(url.pathname)||url.pathname.startsWith("/assets/")) {
        const assetUrl=new URL(url);assetUrl.pathname=url.pathname==="/"?"/login.html":url.pathname;
        return env.ASSETS.fetch(new Request(assetUrl,request));
      }
      const loginUrl=new URL(url);loginUrl.pathname="/login.html";
      return env.ASSETS.fetch(new Request(loginUrl,request));
    }
    if(url.pathname==="/") {const appUrl=new URL(url);appUrl.pathname="/index.html";return env.ASSETS.fetch(new Request(appUrl,request));}
    return env.ASSETS.fetch(request);
  }
};

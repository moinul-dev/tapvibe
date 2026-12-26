/* TapVibe optional cloud sync — Cloudflare Worker + KV (free tier).
   The web app works fully without this. Deploy only if you want public
   cards to resolve across devices. Bind a KV namespace named TAPVIBE_KV. */
const json=(data,status=200)=>new Response(JSON.stringify(data),{status,headers:{"Content-Type":"application/json","Access-Control-Allow-Origin":"*","Access-Control-Allow-Methods":"GET,PUT,OPTIONS","Access-Control-Allow-Headers":"Content-Type"}});
export default{
 async fetch(req,env){
  if(req.method==="OPTIONS")return json({});
  const url=new URL(req.url);
  const m=url.pathname.match(/^\/api\/cards\/([a-z0-9-]{2,40})$/);
  if(!m)return json({error:"Not found. Use /api/cards/:username"},404);
  const key="card:"+m[1];
  if(req.method==="GET"){
    const value=await env.TAPVIBE_KV.get(key);
    return value?new Response(value,{headers:{"Content-Type":"application/json","Access-Control-Allow-Origin":"*"}}):json({error:"Card not found"},404);
  }
  if(req.method==="PUT"){
    let body;try{body=await req.json()}catch(e){return json({error:"Invalid JSON"},400)}
    if(!body||typeof body.name!=="string"||!body.name.trim()||body.username!==m[1])return json({error:"A card needs a name and a matching username"},400);
    const clean={username:m[1],name:String(body.name).slice(0,80),title:String(body.title||"").slice(0,80),company:String(body.company||"").slice(0,80),location:String(body.location||"").slice(0,80),bio:String(body.bio||"").slice(0,400),phone:String(body.phone||"").slice(0,32),email:String(body.email||"").slice(0,120),website:String(body.website||"").slice(0,200),template:String(body.template||"Classic").slice(0,24)};
    await env.TAPVIBE_KV.put(key,JSON.stringify(clean));
    return json({ok:true,username:m[1]});
  }
  return json({error:"Method not allowed"},405);
 }
};

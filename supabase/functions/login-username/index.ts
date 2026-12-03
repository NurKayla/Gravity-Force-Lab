import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { corsHeaders, json } from "../_shared/cors.ts";
Deno.serve(async (req) => {
 if(req.method === "OPTIONS") return new Response("ok",{headers:corsHeaders});
 if(req.method !== "POST") return json({error:"Method not allowed"},405);
 try {
  const {username,password,role}=await req.json(); const user=String(username||"").trim().toLowerCase(); const pass=String(password||"");
  if(!/^[a-z0-9_.-]{3,30}$/.test(user)||!pass) return json({error:"Username atau kata sandi tidak valid."},400);
  if(!["teacher","student"].includes(role)) return json({error:"Jenis akun tidak valid."},400);
  const url=Deno.env.get("SUPABASE_URL")!; const service=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!; const anon=Deno.env.get("SUPABASE_ANON_KEY")!;
  const admin=createClient(url,service); const {data:profile,error:pErr}=await admin.from("profiles").select("id,username,full_name,role,class_id").eq("username",user).maybeSingle();
  if(pErr||!profile||profile.role!==role) return json({error:"Username, kata sandi, atau jenis akun tidak cocok."},401);
  const auth=createClient(url,anon); const {data:session,error}=await auth.auth.signInWithPassword({email:`${user}@accounts.gravityforcelab.invalid`,password:pass});
  if(error||!session.session) return json({error:"Username, kata sandi, atau jenis akun tidak cocok."},401);
  return json({session:{access_token:session.session.access_token,refresh_token:session.session.refresh_token},profile});
 } catch { return json({error:"Permintaan login tidak valid."},400); }
});

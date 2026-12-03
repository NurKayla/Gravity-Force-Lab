import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { corsHeaders, json } from "../_shared/cors.ts";
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);
  try {
    const { fullName, username, password, classCode } = await req.json();
    const name = String(fullName || "").trim(); const user = String(username || "").trim().toLowerCase(); const pass = String(password || ""); const code = String(classCode || "").trim();
    if (name.length < 2 || name.length > 100) return json({ error: "Nama lengkap harus 2–100 karakter." }, 400);
    if (!/^[a-z0-9_.-]{3,30}$/.test(user)) return json({ error: "Username harus 3–30 karakter: huruf, angka, titik, garis bawah, atau tanda hubung." }, 400);
    if (pass.length < 8) return json({ error: "Kata sandi minimal 8 karakter." }, 400);
    if (code.length < 4 || code.length > 32) return json({ error: "Kode kelas tidak valid." }, 400);
    const url = Deno.env.get("SUPABASE_URL")!; const service = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const admin = createClient(url, service);
    const codeHash = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(code.toUpperCase()));
    const hash = Array.from(new Uint8Array(codeHash)).map(b=>b.toString(16).padStart(2,"0")).join("");
    const { data: codeRow } = await admin.from("class_codes").select("class_id,expires_at").eq("code_hash", hash).eq("active", true).maybeSingle();
    if (!codeRow || (codeRow.expires_at && new Date(codeRow.expires_at) < new Date())) return json({ error: "Kode kelas salah atau sudah tidak aktif. Minta kode baru kepada guru." }, 400);
    const email = `${user}@accounts.gravityforcelab.invalid`;
    const { data: created, error: createError } = await admin.auth.admin.createUser({ email, password: pass, email_confirm: true, user_metadata: { username: user, full_name: name } });
    if (createError || !created.user) return json({ error: createError?.message?.includes("already been registered") ? "Username sudah digunakan." : (createError?.message || "Akun tidak dapat dibuat.") }, 400);
    const { error: profileError } = await admin.from("profiles").insert({ id: created.user.id, username: user, full_name: name, role: "student", class_id: codeRow.class_id });
    if (profileError) { await admin.auth.admin.deleteUser(created.user.id); return json({ error: profileError.message.includes("duplicate") ? "Username sudah digunakan." : "Profil siswa gagal dibuat." }, 400); }
    return json({ message: "Akun siswa berhasil dibuat. Silakan login.", username: user });
  } catch { return json({ error: "Permintaan registrasi tidak valid." }, 400); }
});

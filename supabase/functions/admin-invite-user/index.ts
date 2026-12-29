import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const defaultAllowedOrigins = [
  "https://kinerjadesa.vercel.app",
  "http://localhost:5173",
  "http://127.0.0.1:5173",
];

const subdistrictScopeRoles = new Set([
  "camat",
  "kasi_pemerintahan_kecamatan",
  "kasi_pmd_kecamatan",
  "kasi_kesra_kecamatan",
  "kasi_pelayanan_umum_kecamatan",
  "kasi_trantib_kecamatan",
  "pendamping_apbdes",
  "sekcam",
]);

const villageApparatusRoles = new Set([
  "kepala_desa",
  "sekretaris_desa",
  "kaur_keuangan",
  "kaur_perencanaan",
  "kaur_tata_usaha_dan_umum",
  "kasi_pemerintahan",
  "kasi_kesejahteraan",
  "kasi_pelayanan",
  "kepala_dusun",
]);

const validRoles = new Set([
  "admin",
  "superadmin",
  ...villageApparatusRoles,
  "bpd",
  "pkk",
  "rt",
  "kasi_pemerintahan_kecamatan",
  "kasi_pmd_kecamatan",
  "kasi_kesra_kecamatan",
  "kasi_pelayanan_umum_kecamatan",
  "sekcam",
  "camat",
  "pendamping_apbdes",
  "kasi_trantib_kecamatan",
]);

function isSubdistrictScopeRole(role: unknown): role is string {
  return typeof role === "string" && subdistrictScopeRoles.has(role);
}

function getCorsHeaders(origin: string | null): Record<string, string> | null {
  const allowedOrigins = (
    Deno.env.get("APP_ALLOWED_ORIGINS") ?? defaultAllowedOrigins.join(",")
  )
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);

  if (origin && !allowedOrigins.includes(origin)) return null;

  return {
    "Access-Control-Allow-Origin": origin ?? defaultAllowedOrigins[0],
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Content-Type": "application/json",
    "Vary": "Origin",
  };
}

function jsonResponse(
  body: Record<string, string>,
  status: number,
  headers: Record<string, string>,
) {
  return new Response(JSON.stringify(body), { status, headers });
}

Deno.serve(async (request: Request) => {
  const headers = getCorsHeaders(request.headers.get("Origin"));
  if (!headers) {
    return new Response("Origin not allowed.", { status: 403 });
  }
  if (request.method === "OPTIONS") {
    return new Response("ok", { headers });
  }
  if (request.method !== "POST") {
    return jsonResponse({ error: "Method not allowed." }, 405, headers);
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  const authorization = request.headers.get("Authorization");
  if (!supabaseUrl || !anonKey || !serviceRoleKey) {
    console.error("Required Supabase Edge Function environment variables are missing.");
    return jsonResponse({ error: "Fungsi penambahan pengguna belum dikonfigurasi." }, 500, headers);
  }
  if (!authorization?.startsWith("Bearer ")) {
    return jsonResponse({ error: "Silakan masuk dengan akun superadmin." }, 401, headers);
  }

  let input: Record<string, unknown>;
  try {
    const body: unknown = await request.json();
    if (typeof body !== "object" || body === null || Array.isArray(body)) {
      return jsonResponse({ error: "Data pengguna tidak valid." }, 400, headers);
    }
    input = body as Record<string, unknown>;
  } catch {
    return jsonResponse({ error: "Format permintaan tidak valid." }, 400, headers);
  }

  const email = typeof input.email === "string" ? input.email.trim().toLowerCase() : "";
  const fullName = typeof input.fullName === "string" ? input.fullName.trim() : "";
  const password = typeof input.password === "string" ? input.password : "";
  const bpdMemberName =
    typeof input.bpdMemberName === "string" ? input.bpdMemberName.trim() : "";
  const bpdMemberVillage =
    typeof input.bpdMemberVillage === "string" ? input.bpdMemberVillage.trim() : "";
  const aparaturMemberName =
    typeof input.aparaturMemberName === "string" ? input.aparaturMemberName.trim() : "";
  const aparaturMemberVillage =
    typeof input.aparaturMemberVillage === "string" ? input.aparaturMemberVillage.trim() : "";
  const scopeSubdistrict =
    typeof input.scopeSubdistrict === "string" ? input.scopeSubdistrict.trim() : "";
  const scopeVillage =
    typeof input.scopeVillage === "string" ? input.scopeVillage.trim() : "";
  const scopeHamlet =
    typeof input.scopeHamlet === "string" ? input.scopeHamlet.trim() : "";
  const role = typeof input.role === "string" ? input.role : "";
  if (!validRoles.has(role)) {
    return jsonResponse({ error: "Peran akun tidak valid." }, 400, headers);
  }
  const hasRegionalScope = role !== "admin" && role !== "superadmin";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) {
    return jsonResponse({ error: "Alamat email tidak valid." }, 400, headers);
  }
  if (!fullName || fullName.length > 100) {
    return jsonResponse({ error: "Nama wajib diisi dan maksimal 100 karakter." }, 400, headers);
  }
  if (password.length < 8 || password.length > 72) {
    return jsonResponse({ error: "Kata sandi wajib 8 sampai 72 karakter." }, 400, headers);
  }
  if (hasRegionalScope && (!scopeSubdistrict || scopeSubdistrict.length > 100)) {
    return jsonResponse({ error: "Kecamatan akses wilayah wajib dipilih." }, 400, headers);
  }
  if (hasRegionalScope && !isSubdistrictScopeRole(role) && (!scopeVillage || scopeVillage.length > 100)) {
    return jsonResponse({ error: "Desa akses wilayah wajib dipilih." }, 400, headers);
  }
  if (role === "kepala_dusun" && (!scopeHamlet || scopeHamlet.length > 100)) {
    return jsonResponse({ error: "Dusun wajib diisi untuk peran Kepala Dusun." }, 400, headers);
  }
  if (
    role === "bpd" &&
    (!bpdMemberName || bpdMemberName.length > 150 || !bpdMemberVillage || bpdMemberVillage.length > 100)
  ) {
    return jsonResponse({ error: "Pilih anggota BPD yang akan ditautkan ke akun ini." }, 400, headers);
  }
  if (
    villageApparatusRoles.has(role) &&
    (
      !aparaturMemberName ||
      aparaturMemberName.length > 150 ||
      !aparaturMemberVillage ||
      aparaturMemberVillage.length > 100
    )
  ) {
    return jsonResponse({ error: "Pilih aparatur yang akan ditautkan ke akun ini." }, 400, headers);
  }

  try {
    const accessToken = authorization.slice("Bearer ".length);
    const callerClient = createClient(supabaseUrl, anonKey, {
      global: { headers: { Authorization: authorization } },
      auth: { autoRefreshToken: false, persistSession: false },
    });
    const { data: callerData, error: callerError } = await callerClient.auth.getUser(accessToken);
    if (callerError || !callerData.user) {
      return jsonResponse({ error: "Sesi masuk tidak valid atau sudah berakhir." }, 401, headers);
    }

    const adminClient = createClient(supabaseUrl, serviceRoleKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });
    const { data: callerRole, error: roleLookupError } = await callerClient
      .from("user_roles")
      .select("role")
      .eq("user_id", callerData.user.id)
      .maybeSingle();
    if (roleLookupError) {
      console.error("Unable to check caller role:", roleLookupError);
      return jsonResponse(
        {
          error: `Peran akun tidak dapat diverifikasi: ${
            roleLookupError.message || "kesalahan Supabase"
          }`,
        },
        500,
        headers,
      );
    }
    if (callerRole?.role !== "superadmin") {
      return jsonResponse({ error: "Hanya superadmin yang dapat menambahkan pengguna." }, 403, headers);
    }

    if (hasRegionalScope) {
      const { data: scopeSubdistrictRow, error: scopeSubdistrictError } = await callerClient
        .from("subdistricts")
        .select("name")
        .eq("name", scopeSubdistrict)
        .eq("regency", "Tuban")
        .maybeSingle();
      if (scopeSubdistrictError) {
        console.error("Unable to verify scope subdistrict:", scopeSubdistrictError);
        return jsonResponse(
          {
            error: `Kecamatan akses wilayah tidak dapat diverifikasi: ${
              scopeSubdistrictError.message || "kesalahan Supabase"
            }`,
          },
          500,
          headers,
        );
      }
      if (!scopeSubdistrictRow) {
        return jsonResponse({ error: "Kecamatan akses wilayah tidak valid." }, 400, headers);
      }
    }

    if (hasRegionalScope && !isSubdistrictScopeRole(role)) {
      const { data: scopeVillageRow, error: scopeVillageError } = await callerClient
        .from("villages")
        .select("name")
        .eq("name", scopeVillage)
        .eq("subdistrict_name", scopeSubdistrict)
        .eq("regency", "Tuban")
        .maybeSingle();
      if (scopeVillageError) {
        console.error("Unable to verify scope village:", scopeVillageError);
        return jsonResponse(
          {
            error: `Desa akses wilayah tidak dapat diverifikasi: ${
              scopeVillageError.message || "kesalahan Supabase"
            }`,
          },
          500,
          headers,
        );
      }
      if (!scopeVillageRow) {
        return jsonResponse({ error: "Desa akses wilayah tidak valid untuk Kecamatan tersebut." }, 400, headers);
      }
    }

    if (role === "bpd") {
      const { data: assignedMember, error: assignmentLookupError } = await adminClient
        .from("user_roles")
        .select("user_id")
        .eq("role", "bpd")
        .eq("bpd_member_name", bpdMemberName)
        .eq("bpd_member_village", bpdMemberVillage)
        .maybeSingle();
      if (assignmentLookupError) {
        console.error("Unable to check BPD member assignment:", assignmentLookupError);
        return jsonResponse({ error: "Penautan anggota BPD tidak dapat diverifikasi." }, 500, headers);
      }
      if (assignedMember) {
        return jsonResponse(
          { error: "Anggota BPD tersebut sudah ditautkan ke akun lain." },
          409,
          headers,
        );
      }
    }

    if (villageApparatusRoles.has(role)) {
      const { data: assignedMember, error: assignmentLookupError } = await adminClient
        .from("user_roles")
        .select("user_id")
        .in("role", [...villageApparatusRoles])
        .eq("aparatur_member_name", aparaturMemberName)
        .eq("aparatur_member_village", aparaturMemberVillage)
        .maybeSingle();
      if (assignmentLookupError) {
        console.error("Unable to check Aparatur member assignment:", assignmentLookupError);
        return jsonResponse({ error: "Penautan aparatur tidak dapat diverifikasi." }, 500, headers);
      }
      if (assignedMember) {
        return jsonResponse(
          { error: "Aparatur tersebut sudah ditautkan ke akun lain." },
          409,
          headers,
        );
      }
    }

    const { data: createdUser, error: createError } =
      await adminClient.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
        user_metadata: { full_name: fullName },
      });
    if (createError) {
      return jsonResponse({ error: `Pengguna gagal dibuat: ${createError.message}` }, 400, headers);
    }
    if (!createdUser.user) {
      console.error("Supabase returned no user after creating the account.");
      return jsonResponse({ error: "Akun dibuat, tetapi pengguna tidak dapat dikonfirmasi." }, 500, headers);
    }

    const { error: updateRoleError } = await adminClient
      .from("user_roles")
      .upsert(
        {
          user_id: createdUser.user.id,
          role,
          bpd_member_name: role === "bpd" ? bpdMemberName : null,
          bpd_member_village: role === "bpd" ? bpdMemberVillage : null,
          aparatur_member_name: villageApparatusRoles.has(role) ? aparaturMemberName : null,
          aparatur_member_village: villageApparatusRoles.has(role) ? aparaturMemberVillage : null,
          scope_subdistrict: hasRegionalScope ? scopeSubdistrict : null,
          scope_village: hasRegionalScope && !isSubdistrictScopeRole(role) ? scopeVillage : null,
          scope_hamlet: role === "kepala_dusun" ? scopeHamlet : null,
        },
        { onConflict: "user_id" },
      );
    if (updateRoleError) {
      console.error("Account created, but role assignment failed:", updateRoleError);
      const { error: cleanupError } = await adminClient.auth.admin.deleteUser(createdUser.user.id);
      if (cleanupError) {
        console.error("Unable to delete account after role assignment failed:", cleanupError);
        return jsonResponse(
          { error: "Akun dibuat, tetapi peran gagal disimpan dan akun tidak dapat dibatalkan." },
          500,
          headers,
        );
      }
      if (updateRoleError.code === "23505") {
        return jsonResponse(
          {
            error: villageApparatusRoles.has(role)
              ? "Aparatur tersebut sudah ditautkan ke akun lain. Akun dibatalkan."
              : "Anggota BPD tersebut sudah ditautkan ke akun lain. Akun dibatalkan.",
          },
          409,
          headers,
        );
      }
      const roleErrorDetail = [
        updateRoleError.message,
        updateRoleError.code,
        updateRoleError.details,
        updateRoleError.hint,
      ].filter(Boolean).join(" | ");
      return jsonResponse(
        {
          error: roleErrorDetail
            ? `Peran akun gagal disimpan: ${roleErrorDetail}`
            : "Peran akun gagal disimpan. Akun dibatalkan; periksa user_roles di Supabase.",
        },
        500,
        headers,
      );
    }

    return jsonResponse(
      { message: `Pengguna ${email} berhasil ditambahkan dengan peran ${role}.` },
      200,
      headers,
    );
  } catch (error: unknown) {
    console.error("Unexpected error while creating user:", error);
    return jsonResponse({ error: "Terjadi kesalahan saat menambahkan pengguna." }, 500, headers);
  }
});

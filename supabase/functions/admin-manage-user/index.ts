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

const validRoles = new Set([
  "admin",
  "superadmin",
  "kepala_desa",
  "sekretaris_desa",
  "kaur_keuangan",
  "kaur_perencanaan",
  "kaur_tata_usaha_dan_umum",
  "kasi_pemerintahan",
  "kasi_kesejahteraan",
  "kasi_pelayanan",
  "kepala_dusun",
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

function isSubdistrictScopeRole(role: string): boolean {
  return subdistrictScopeRoles.has(role);
}

Deno.serve(async (request: Request) => {
  const headers = getCorsHeaders(request.headers.get("Origin"));
  if (!headers) return new Response("Origin not allowed.", { status: 403 });
  if (request.method === "OPTIONS") return new Response("ok", { headers });
  if (request.method !== "POST") {
    return jsonResponse({ error: "Method not allowed." }, 405, headers);
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  const authorization = request.headers.get("Authorization");
  if (!supabaseUrl || !anonKey || !serviceRoleKey) {
    console.error("Required Supabase Edge Function environment variables are missing.");
    return jsonResponse({ error: "Fungsi pengelolaan pengguna belum dikonfigurasi." }, 500, headers);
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

  const action = input.action;
  const userId = typeof input.userId === "string" ? input.userId : "";
  if (action !== "update" && action !== "disable" && action !== "enable") {
    return jsonResponse({ error: "Aksi pengelolaan pengguna tidak valid." }, 400, headers);
  }
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(userId)) {
    return jsonResponse({ error: "ID pengguna tidak valid." }, 400, headers);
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
      return jsonResponse({ error: "Peran akun tidak dapat diverifikasi." }, 500, headers);
    }
    if (callerRole?.role !== "superadmin") {
      return jsonResponse({ error: "Hanya superadmin yang dapat mengelola pengguna." }, 403, headers);
    }

    const { data: targetRole, error: targetRoleError } = await adminClient
      .from("user_roles")
      .select("*")
      .eq("user_id", userId)
      .maybeSingle();
    if (targetRoleError) {
      console.error("Unable to load target user's role:", targetRoleError);
      return jsonResponse({ error: "Data peran pengguna tidak dapat dimuat." }, 500, headers);
    }
    if (!targetRole) {
      return jsonResponse({ error: "Pengguna tidak ditemukan." }, 404, headers);
    }

    if (action === "disable" || action === "enable") {
      if (userId === callerData.user.id) {
        return jsonResponse({ error: "Anda tidak dapat menonaktifkan akun yang sedang digunakan." }, 400, headers);
      }
      if (action === "disable" && targetRole.role === "superadmin") {
        return jsonResponse({ error: "Akun superadmin tidak dapat dinonaktifkan." }, 400, headers);
      }
      const { error: statusError } = await adminClient.auth.admin.updateUserById(userId, {
        ban_duration: action === "disable" ? "876000h" : "none",
      });
      if (statusError) {
        console.error("Unable to update target user's login status:", statusError);
        return jsonResponse({ error: `Status akun gagal diperbarui: ${statusError.message}` }, 500, headers);
      }
      return jsonResponse({
        message: action === "disable"
          ? "Akun berhasil dinonaktifkan. Akun dapat diaktifkan kembali kapan saja."
          : "Akun berhasil diaktifkan kembali.",
      }, 200, headers);
    }

    const email = typeof input.email === "string" ? input.email.trim().toLowerCase() : "";
    const fullName = typeof input.fullName === "string" ? input.fullName.trim() : "";
    const role = typeof input.role === "string" ? input.role : "";
    const scopeSubdistrict = typeof input.scopeSubdistrict === "string"
      ? input.scopeSubdistrict.trim()
      : "";
    const scopeVillage = typeof input.scopeVillage === "string" ? input.scopeVillage.trim() : "";
    const scopeHamlet = typeof input.scopeHamlet === "string" ? input.scopeHamlet.trim() : "";
    const bpdMemberName = typeof input.bpdMemberName === "string" ? input.bpdMemberName.trim() : "";
    const bpdMemberVillage = typeof input.bpdMemberVillage === "string"
      ? input.bpdMemberVillage.trim()
      : "";
    const aparaturMemberName = typeof input.aparaturMemberName === "string"
      ? input.aparaturMemberName.trim()
      : "";
    const aparaturMemberVillage = typeof input.aparaturMemberVillage === "string"
      ? input.aparaturMemberVillage.trim()
      : "";

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) {
      return jsonResponse({ error: "Alamat email tidak valid." }, 400, headers);
    }
    if (!fullName || fullName.length > 100) {
      return jsonResponse({ error: "Nama wajib diisi dan maksimal 100 karakter." }, 400, headers);
    }
    if (!validRoles.has(role)) {
      return jsonResponse({ error: "Peran akun tidak valid." }, 400, headers);
    }
    if (targetRole.role === "superadmin" && role !== "superadmin") {
      return jsonResponse({ error: "Peran superadmin tidak dapat diturunkan dari halaman ini." }, 400, headers);
    }
    const hasRegionalScope = role !== "admin" && role !== "superadmin";
    if (hasRegionalScope && (!scopeSubdistrict || scopeSubdistrict.length > 100)) {
      return jsonResponse({ error: "Kecamatan akses wilayah wajib dipilih." }, 400, headers);
    }
    if (hasRegionalScope && !isSubdistrictScopeRole(role) && (!scopeVillage || scopeVillage.length > 100)) {
      return jsonResponse({ error: "Desa akses wilayah wajib dipilih." }, 400, headers);
    }
    if (role === "kepala_dusun" && (!scopeHamlet || scopeHamlet.length > 100)) {
      return jsonResponse({ error: "Dusun wajib diisi untuk peran Kepala Dusun." }, 400, headers);
    }
    if (role === "bpd" && (!bpdMemberName || !bpdMemberVillage)) {
      return jsonResponse({ error: "Pilih anggota BPD yang akan ditautkan ke akun ini." }, 400, headers);
    }
    if (villageApparatusRoles.has(role) && (!aparaturMemberName || !aparaturMemberVillage)) {
      return jsonResponse({ error: "Pilih aparatur yang akan ditautkan ke akun ini." }, 400, headers);
    }

    if (hasRegionalScope) {
      const { data: subdistrict, error: subdistrictError } = await callerClient
        .from("subdistricts")
        .select("name")
        .eq("name", scopeSubdistrict)
        .eq("regency", "Tuban")
        .maybeSingle();
      if (subdistrictError) {
        console.error("Unable to verify target scope subdistrict:", subdistrictError);
        return jsonResponse({ error: "Kecamatan akses wilayah tidak dapat diverifikasi." }, 500, headers);
      }
      if (!subdistrict) {
        return jsonResponse({ error: "Kecamatan akses wilayah tidak valid." }, 400, headers);
      }
    }

    if (hasRegionalScope && !isSubdistrictScopeRole(role)) {
      const { data: village, error: villageError } = await callerClient
        .from("villages")
        .select("name")
        .eq("name", scopeVillage)
        .eq("subdistrict_name", scopeSubdistrict)
        .eq("regency", "Tuban")
        .maybeSingle();
      if (villageError) {
        console.error("Unable to verify target scope village:", villageError);
        return jsonResponse({ error: "Desa akses wilayah tidak dapat diverifikasi." }, 500, headers);
      }
      if (!village) {
        return jsonResponse({ error: "Desa akses wilayah tidak valid untuk Kecamatan tersebut." }, 400, headers);
      }
    }

    if (role === "bpd" || villageApparatusRoles.has(role)) {
      const column = role === "bpd" ? "bpd_member_name" : "aparatur_member_name";
      const villageColumn = role === "bpd" ? "bpd_member_village" : "aparatur_member_village";
      const memberName = role === "bpd" ? bpdMemberName : aparaturMemberName;
      const memberVillage = role === "bpd" ? bpdMemberVillage : aparaturMemberVillage;
      let assignmentQuery = adminClient
        .from("user_roles")
        .select("user_id")
        .eq(column, memberName)
        .eq(villageColumn, memberVillage)
        .neq("user_id", userId);
      assignmentQuery = role === "bpd"
        ? assignmentQuery.eq("role", "bpd")
        : assignmentQuery.in("role", [...villageApparatusRoles]);
      const { data: assignedMember, error: assignmentError } = await assignmentQuery.maybeSingle();
      if (assignmentError) {
        console.error("Unable to verify member assignment:", assignmentError);
        return jsonResponse({ error: "Penautan anggota tidak dapat diverifikasi." }, 500, headers);
      }
      if (assignedMember) {
        return jsonResponse({
          error: role === "bpd"
            ? "Anggota BPD tersebut sudah ditautkan ke akun lain."
            : "Aparatur tersebut sudah ditautkan ke akun lain.",
        }, 409, headers);
      }
    }

    const { data: targetAuth, error: targetAuthError } =
      await adminClient.auth.admin.getUserById(userId);
    if (targetAuthError || !targetAuth.user) {
      console.error("Unable to load target auth user:", targetAuthError);
      return jsonResponse({ error: "Data akun pengguna tidak dapat dimuat." }, 500, headers);
    }
    const oldMetadata = targetAuth.user.user_metadata ?? {};
    const { error: authUpdateError } = await adminClient.auth.admin.updateUserById(userId, {
      email,
      email_confirm: true,
      user_metadata: { ...oldMetadata, full_name: fullName },
    });
    if (authUpdateError) {
      return jsonResponse({ error: `Data akun gagal diperbarui: ${authUpdateError.message}` }, 400, headers);
    }

    const { error: roleUpdateError } = await adminClient
      .from("user_roles")
      .upsert({
        user_id: userId,
        role,
        bpd_member_name: role === "bpd" ? bpdMemberName : null,
        bpd_member_village: role === "bpd" ? bpdMemberVillage : null,
        aparatur_member_name: villageApparatusRoles.has(role) ? aparaturMemberName : null,
        aparatur_member_village: villageApparatusRoles.has(role) ? aparaturMemberVillage : null,
        scope_subdistrict: hasRegionalScope ? scopeSubdistrict : null,
        scope_village: hasRegionalScope && !isSubdistrictScopeRole(role) ? scopeVillage : null,
        scope_hamlet: role === "kepala_dusun" ? scopeHamlet : null,
      }, { onConflict: "user_id" });
    if (roleUpdateError) {
      console.error("Unable to update target user's role:", roleUpdateError);
      const { error: rollbackError } = await adminClient.auth.admin.updateUserById(userId, {
        email: targetAuth.user.email ?? undefined,
        email_confirm: true,
        user_metadata: oldMetadata,
      });
      if (rollbackError) {
        console.error("Unable to restore auth user after role update failure:", rollbackError);
        return jsonResponse({
          error: "Data peran gagal disimpan dan data akun tidak berhasil dipulihkan. Periksa akun ini di Supabase.",
        }, 500, headers);
      }
      return jsonResponse({
        error: roleUpdateError.code === "23505"
          ? (role === "bpd"
            ? "Anggota BPD tersebut sudah ditautkan ke akun lain."
            : "Aparatur tersebut sudah ditautkan ke akun lain.")
          : `Peran atau wilayah gagal disimpan: ${roleUpdateError.message}`,
      }, roleUpdateError.code === "23505" ? 409 : 500, headers);
    }

    return jsonResponse({ message: `Data akun ${email} berhasil diperbarui.` }, 200, headers);
  } catch (error: unknown) {
    console.error("Unexpected error while managing user:", error);
    return jsonResponse({ error: "Terjadi kesalahan saat mengelola pengguna." }, 500, headers);
  }
});

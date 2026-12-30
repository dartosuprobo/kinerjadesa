import { createClient } from "@supabase/supabase-js";

export type Announcement = {
  id: string;
  title: string;
  body: string;
  category: string;
  published_at: string;
  is_pinned: boolean;
  image_url: string | null;
  image_path: string | null;
  attachment_url: string | null;
  attachment_path: string | null;
  attachment_name: string | null;
};

export type UserRole =
  | "admin"
  | "superadmin"
  | "kepala_desa"
  | "sekretaris_desa"
  | "kaur_keuangan"
  | "kaur_perencanaan"
  | "kaur_tata_usaha_dan_umum"
  | "kasi_pemerintahan"
  | "kasi_kesejahteraan"
  | "kasi_pelayanan"
  | "kepala_dusun"
  | "bpd"
  | "pkk"
  | "rt"
  | "kasi_pemerintahan_kecamatan"
  | "kasi_pmd_kecamatan"
  | "kasi_kesra_kecamatan"
  | "kasi_pelayanan_umum_kecamatan"
  | "sekcam"
  | "camat"
  | "pendamping_apbdes"
  | "kasi_trantib_kecamatan";

export const villageApparatusRoles = [
  "kepala_desa",
  "sekretaris_desa",
  "kaur_keuangan",
  "kaur_perencanaan",
  "kaur_tata_usaha_dan_umum",
  "kasi_pemerintahan",
  "kasi_kesejahteraan",
  "kasi_pelayanan",
  "kepala_dusun",
] as const satisfies readonly UserRole[];

const villageApparatusRoleSet: ReadonlySet<string> = new Set(villageApparatusRoles);

export function isVillageApparatusRole(
  role: string | null | undefined,
): role is (typeof villageApparatusRoles)[number] {
  return typeof role === "string" && villageApparatusRoleSet.has(role);
}

export type AssignmentStatus =
  | "pending"
  | "in_progress"
  | "submitted"
  | "revision"
  | "completed";

export type AssignableUser = {
  user_id: string;
  role: UserRole;
  display_name: string;
  email: string;
  scope_subdistrict: string | null;
  scope_village: string | null;
};

export type ManagedUser = {
  user_id: string;
  role: UserRole | null;
  display_name: string;
  email: string;
  is_active: boolean;
  scope_subdistrict: string | null;
  scope_village: string | null;
  scope_hamlet: string | null;
  bpd_member_name: string | null;
  bpd_member_village: string | null;
  aparatur_member_name: string | null;
  aparatur_member_village: string | null;
};

export type RolePermission = {
  role: UserRole;
  module: string;
  enabled: boolean;
};

export type NewAssignment = {
  assignee_id: string;
  assignee_name: string;
  title: string;
  description: string;
  assigned_at: string;
  due_date: string;
  attachment_path: string | null;
  attachment_name: string | null;
};

export type Assignment = NewAssignment & {
  id: string;
  created_by: string;
  created_by_name: string;
  created_by_role: UserRole | null;
  created_by_scope_village: string | null;
  status: AssignmentStatus;
  completion_note: string;
  completion_attachment_path: string | null;
  completion_attachment_name: string | null;
  feedback_note: string;
  created_at: string;
  updated_at: string;
  attachment_url: string | null;
  completion_attachment_url: string | null;
};

export type ApbdesaFundingSource =
  | "PAD"
  | "ADD"
  | "DDS"
  | "PBH"
  | "PBP"
  | "PDL";

export type ApbdesaFundingAmount = {
  source: ApbdesaFundingSource;
  amount: number;
};

export type ApbdesaRevenue = {
  subdistrict: string;
  village: string;
  funding_source: ApbdesaFundingSource;
  amount: number;
};

export type NewApbdesaRecord = {
  spc_number: string;
  spc_date: string;
  subdistrict: string;
  village: string;
  funding_sources: ApbdesaFundingAmount[];
  spc_path: string;
  spc_name: string;
  note: string;
};

export type ApbdesaRecord = NewApbdesaRecord & {
  id: string;
  submitted_by: string;
  created_at: string;
  spc_url: string | null;
};

export type BpdMemberProfile = {
  user_id: string;
  bpd_member_name: string;
  bpd_member_village: string;
};

export type NewBpdActivity = {
  member_name: string;
  village: string;
  activity_name: string;
  activity_date: string;
  description: string;
  document_path: string | null;
};

export type BpdActivity = NewBpdActivity & {
  id: string;
  submitted_by: string;
  created_at: string;
  document_url: string | null;
};

export type AparaturMemberProfile = {
  user_id: string;
  aparatur_member_name: string;
  aparatur_member_village: string;
};

export type NewAparaturActivity = {
  member_name: string;
  village: string;
  activity_name: string;
  activity_date: string;
  description: string;
  document_path: string | null;
};

export type AparaturActivity = NewAparaturActivity & {
  id: string;
  submitted_by: string;
  created_at: string;
  document_url: string | null;
};

export type PosyanduSpmIndicator = {
  label: string;
  readiness_status?: "Siap" | "Belum Siap";
  target?: number;
  achieved?: number;
  subject_data?: string;
  measurement_result?: string;
  activities?: string;
  follow_up?: string;
  note?: string;
  details?: Record<string, string | number | string[]>;
};

export type NewPosyanduRecord = {
  subdistrict: string;
  village: string;
  pos_name: string;
  rw: string;
  rt: string;
  male_residents: number;
  female_residents: number;
  reporting_month: string;
  ilp_status: "Aktif" | "Tidak Aktif";
  ilp_note: string;
  spm_indicators: PosyanduSpmIndicator[];
};

export type PosyanduRecord = NewPosyanduRecord & {
  id: string;
  submitted_by: string;
  created_at: string;
};

export type RtRwGender = "Laki-laki" | "Perempuan";
export type RtRwPresence = "Ada di rumah" | "Tidak di rumah";
export type RtRwHealthStatus = "Sehat" | "Sakit" | "Ibu Hamil";
export type RtRwSiagaStatus = "Ya" | "Tidak";
export type RtRwDuesStatus = "Lunas" | "Belum Lunas";

export type NewRtRwRecord = {
  subdistrict: string;
  village: string;
  hamlet: string;
  name: string;
  gender: RtRwGender;
  nik: string;
  kk_number: string;
  rt: string;
  rw: string;
  address: string;
  presence_status: RtRwPresence;
  health_status: RtRwHealthStatus;
  siaga_status: RtRwSiagaStatus;
  poskamling_duty: string;
  vehicle_duty: string;
  dues_month: string;
  dues_amount: number;
  dues_status: RtRwDuesStatus;
  latitude: number | null;
  longitude: number | null;
};

export type RtRwRecord = NewRtRwRecord & {
  id: string;
  submitted_by: string;
  created_at: string;
  updated_at: string;
};

export type NewAnnouncement = Pick<
  Announcement,
  | "title"
  | "body"
  | "category"
  | "published_at"
  | "is_pinned"
  | "image_url"
  | "image_path"
  | "attachment_url"
  | "attachment_path"
  | "attachment_name"
>;

export type VillageNews = {
  id: string;
  title: string;
  excerpt: string;
  body: string;
  category: string;
  published_at: string;
  read_time: number;
  image_url: string;
  image_path: string | null;
};

export type NewVillageNews = Pick<
  VillageNews,
  | "title"
  | "excerpt"
  | "body"
  | "category"
  | "published_at"
  | "read_time"
  | "image_url"
  | "image_path"
>;

export type VillageNewsPreview = Pick<
  VillageNews,
  "id" | "title" | "excerpt" | "category" | "published_at" | "read_time" | "image_url"
>;

export type UmkmProduct = {
  id: string;
  name: string;
  description: string;
  category: string;
  price: number;
  seller_name: string;
  seller_whatsapp: string;
  seller_address: string;
  image_url: string;
  image_path: string | null;
};

export type NewUmkmProduct = Pick<
  UmkmProduct,
  | "name"
  | "description"
  | "category"
  | "price"
  | "seller_name"
  | "seller_whatsapp"
  | "seller_address"
  | "image_url"
  | "image_path"
>;

export type UmkmProductPreview = Pick<
  UmkmProduct,
  "id" | "name" | "category" | "price" | "seller_name" | "image_url"
>;

export type PoskamlingShift = {
  id: string;
  date: string;
  shift_time: string;
  neighborhood: string;
  members: string[];
  subdistrict: string;
  village: string;
  hamlet: string;
  latitude: number | null;
  longitude: number | null;
};

export type NewPoskamlingShift = Pick<
  PoskamlingShift,
  | "date"
  | "shift_time"
  | "neighborhood"
  | "members"
  | "subdistrict"
  | "village"
  | "hamlet"
  | "latitude"
  | "longitude"
>;

export type Village = {
  id: string;
  code: string;
  name: string;
  subdistrict_id: string;
  subdistrict_name: string;
  regency: string;
};

export type Subdistrict = {
  id: string;
  code: string;
  name: string;
  regency: string;
};

export type DashboardData = {
  subdistricts: Subdistrict[];
  villages: Village[];
  announcements: Announcement[];
  news: VillageNewsPreview[];
  products: UmkmProductPreview[];
  shifts: PoskamlingShift[];
};

export type AttendanceRecord = {
  id: string;
  work_date: string;
  check_in: string;
  check_out: string | null;
};

export type AttendanceAdminRecord = AttendanceRecord & {
  aparatur_member_name: string | null;
  aparatur_member_village: string | null;
  role: (typeof villageApparatusRoles)[number];
};

export type AttendanceAction = "check_in" | "check_out";

function getLocalDateString(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabasePublishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
const hasValidSupabaseConfig =
  supabaseUrl !== undefined &&
  supabasePublishableKey !== undefined &&
  supabaseUrl.trim().length > 0 &&
  supabasePublishableKey.trim().length > 0 &&
  !supabaseUrl.includes("your-project") &&
  !supabasePublishableKey.includes("your-supabase-publishable-key");

export const supabase =
  hasValidSupabaseConfig
    ? createClient(supabaseUrl, supabasePublishableKey)
    : null;

const announcementFields = "id,title,body,category,published_at,is_pinned,image_url,image_path,attachment_url,attachment_path,attachment_name";
const announcementImageBucket = "announcement-images";
const announcementFileBucket = "announcement-files";
const villageNewsImageBucket = "village-news-images";
const villageNewsFields = "id,title,excerpt,body,category,published_at,read_time,image_url,image_path";
const umkmProductImageBucket = "umkm-product-images";
const umkmProductFields = "id,name,description,category,price,seller_name,seller_whatsapp,seller_address,image_url,image_path";
const poskamlingShiftFields =
  "id,date,shift_time,neighborhood,members,subdistrict,village,hamlet,latitude,longitude";
const bpdActivityDocumentBucket = "bpd-activity-documents";
const bpdActivityFields = "id,submitted_by,member_name,village,activity_name,activity_date,description,document_path,created_at";
const bpdActivityDocumentTypes: Record<string, string> = {
  "application/pdf": "pdf",
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};
const aparaturActivityDocumentBucket = "aparatur-activity-documents";
const aparaturActivityFields = "id,submitted_by,member_name,village,activity_name,activity_date,description,document_path,created_at";
const posyanduRecordFields =
  "id,submitted_by,subdistrict,village,pos_name,rw,rt,male_residents,female_residents,reporting_month,ilp_status,ilp_note,spm_indicators,created_at";
const assignmentAttachmentBucket = "assignment-files";
const assignmentAttachmentTypes: Record<string, string> = {
  "application/pdf": "pdf",
  "application/msword": "doc",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": "docx",
  "application/vnd.ms-excel": "xls",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": "xlsx",
  "image/jpeg": "jpg",
  "image/png": "png",
};
const apbdesaRecordFields =
  "id,submitted_by,spc_number,spc_date,subdistrict,village,funding_sources,spc_path,spc_name,note,created_at";
const apbdesaRevenueFields =
  "subdistrict,village,funding_source,amount";
const apbdesaSpcBucket = "apbdesa-spc-documents";
const announcementImageTypes: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};
const villageNewsImageTypes: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};
const umkmProductImageTypes: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

function createStorageObjectId() {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

export async function fetchUserRole(userId: string): Promise<UserRole | null> {
  if (!supabase) {
    throw new Error("Konfigurasi Supabase belum tersedia di .env.local.");
  }

  const { data, error } = await supabase
    .from("user_roles")
    .select("role")
    .eq("user_id", userId)
    .maybeSingle();
  if (error) throw error;

  if (
    data?.role === "admin" ||
    data?.role === "superadmin" ||
    data?.role === "kepala_desa" ||
    data?.role === "sekretaris_desa" ||
    data?.role === "kaur_keuangan" ||
    data?.role === "kaur_perencanaan" ||
    data?.role === "kaur_tata_usaha_dan_umum" ||
    data?.role === "kasi_pemerintahan" ||
    data?.role === "kasi_kesejahteraan" ||
    data?.role === "kasi_pelayanan" ||
    data?.role === "kepala_dusun" ||
    data?.role === "bpd" ||
    data?.role === "pkk" ||
    data?.role === "rt" ||
    data?.role === "kasi_pemerintahan_kecamatan" ||
    data?.role === "kasi_pmd_kecamatan" ||
    data?.role === "kasi_kesra_kecamatan" ||
    data?.role === "kasi_pelayanan_umum_kecamatan" ||
    data?.role === "sekcam" ||
    data?.role === "camat" ||
    data?.role === "pendamping_apbdes" ||
    data?.role === "kasi_trantib_kecamatan"
  ) {
    return data.role;
  }

  return null;
}

export async function fetchRolePermissions(
  role?: UserRole,
): Promise<RolePermission[]> {
  if (!supabase) {
    throw new Error("Konfigurasi Supabase belum tersedia di .env.local.");
  }

  let query = supabase
    .from("role_permissions")
    .select("role,module,enabled")
    .order("role", { ascending: true })
    .order("module", { ascending: true });
  if (role) query = query.eq("role", role);

  const { data, error } = await query;
  if (error) throw error;
  return data ?? [];
}

export async function setRolePermission(
  role: UserRole,
  module: string,
  enabled: boolean,
): Promise<void> {
  if (!supabase) {
    throw new Error("Konfigurasi Supabase belum tersedia di .env.local.");
  }

  const { error } = await supabase
    .from("role_permissions")
    .upsert(
      {
        role,
        module,
        enabled,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "role,module" },
    );
  if (error) throw error;
}

export async function fetchAssignableUsers(): Promise<AssignableUser[]> {
  if (!supabase) {
    throw new Error("Konfigurasi Supabase belum tersedia di .env.local.");
  }

  const { data, error } = await supabase.rpc("get_assignable_users");
  if (error) throw error;
  return data ?? [];
}

export async function fetchManagedUsers(): Promise<ManagedUser[]> {
  if (!supabase) {
    throw new Error("Konfigurasi Supabase belum tersedia di .env.local.");
  }

  const { data, error } = await supabase.rpc("get_manage_users");
  if (error) throw error;
  return data ?? [];
}

export async function fetchAssignments(): Promise<Assignment[]> {
  if (!supabase) {
    throw new Error("Konfigurasi Supabase belum tersedia di .env.local.");
  }

  const { data, error } = await supabase.rpc("get_assignments");
  if (error) throw error;

  const assignmentRows = (data ?? []) as Omit<
    Assignment,
    "attachment_url" | "completion_attachment_url"
  >[];
  return Promise.all(
    assignmentRows.map(async (assignment) => {
      let attachmentUrl: string | null = null;
      let completionAttachmentUrl: string | null = null;
      if (assignment.attachment_path) {
        const { data: attachment, error: attachmentError } = await supabase.storage
          .from(assignmentAttachmentBucket)
          .createSignedUrl(assignment.attachment_path, 600);
        if (attachmentError) throw attachmentError;
        attachmentUrl = attachment.signedUrl;
      }
      if (assignment.completion_attachment_path) {
        const { data: attachment, error: attachmentError } = await supabase.storage
          .from(assignmentAttachmentBucket)
          .createSignedUrl(assignment.completion_attachment_path, 600);
        if (attachmentError) throw attachmentError;
        completionAttachmentUrl = attachment.signedUrl;
      }
      return {
        ...assignment,
        attachment_url: attachmentUrl,
        completion_attachment_url: completionAttachmentUrl,
      };
    }),
  );
}

export async function createAssignments(assignments: NewAssignment[]): Promise<void> {
  if (!supabase) {
    throw new Error("Konfigurasi Supabase belum tersedia di .env.local.");
  }
  if (assignments.length === 0) {
    throw new Error("Pilih setidaknya satu penerima penugasan.");
  }

  const { data: userData, error: userError } = await supabase.auth.getUser();
  if (userError) throw userError;
  if (!userData.user) throw new Error("Silakan masuk untuk memberi penugasan.");

  const { error } = await supabase
    .from("assignments")
    .insert(assignments.map((assignment) => ({ ...assignment, created_by: userData.user.id })));
  if (error) throw error;
}

export async function startAssignment(id: string): Promise<void> {
  if (!supabase) {
    throw new Error("Konfigurasi Supabase belum tersedia di .env.local.");
  }
  const { error } = await supabase.rpc("start_assignment", { p_assignment_id: id });
  if (error) throw error;
}

export async function submitAssignment(
  id: string,
  completionNote: string,
  attachmentPath: string | null,
  attachmentName: string | null,
): Promise<void> {
  if (!supabase) {
    throw new Error("Konfigurasi Supabase belum tersedia di .env.local.");
  }
  const { error } = await supabase.rpc("submit_assignment", {
    p_assignment_id: id,
    p_completion_note: completionNote,
    p_completion_attachment_path: attachmentPath,
    p_completion_attachment_name: attachmentName,
  });
  if (error) throw error;
}

export async function reviewAssignment(
  id: string,
  status: "revision" | "completed",
  feedbackNote: string,
): Promise<void> {
  if (!supabase) {
    throw new Error("Konfigurasi Supabase belum tersedia di .env.local.");
  }
  const { error } = await supabase.rpc("review_assignment", {
    p_assignment_id: id,
    p_status: status,
    p_feedback_note: feedbackNote,
  });
  if (error) throw error;
}

export async function uploadAssignmentAttachment(
  file: File,
): Promise<{ path: string; name: string }> {
  if (!supabase) {
    throw new Error("Konfigurasi Supabase belum tersedia di .env.local.");
  }
  const extension = assignmentAttachmentTypes[file.type];
  if (!extension) {
    throw new Error("Lampiran harus PDF, DOC, DOCX, XLS, XLSX, JPG, atau PNG.");
  }
  if (file.size === 0 || file.size > 10 * 1024 * 1024) {
    throw new Error("Ukuran lampiran harus lebih dari 0 dan maksimal 10 MB.");
  }

  const { data: userData, error: userError } = await supabase.auth.getUser();
  if (userError) throw userError;
  if (!userData.user) throw new Error("Silakan masuk untuk mengunggah lampiran.");

  const path = `${userData.user.id}/${createStorageObjectId()}.${extension}`;
  const { error } = await supabase.storage
    .from(assignmentAttachmentBucket)
    .upload(path, file, {
      cacheControl: "3600",
      contentType: file.type,
      upsert: false,
    });
  if (error) throw error;
  return { path, name: file.name };
}

export async function deleteAssignmentAttachment(path: string): Promise<void> {
  if (!supabase) {
    throw new Error("Konfigurasi Supabase belum tersedia di .env.local.");
  }
  const { data: userData, error: userError } = await supabase.auth.getUser();
  if (userError) throw userError;
  if (!userData.user || !path.startsWith(`${userData.user.id}/`)) {
    throw new Error("Lokasi lampiran penugasan tidak valid.");
  }
  const { error } = await supabase.storage
    .from(assignmentAttachmentBucket)
    .remove([path]);
  if (error) throw error;
}

export async function fetchApbdesaRecords(): Promise<ApbdesaRecord[]> {
  if (!supabase) {
    throw new Error("Konfigurasi Supabase belum tersedia di .env.local.");
  }

  const { data, error } = await supabase
    .from("apbdesa_records")
    .select(apbdesaRecordFields)
    .order("spc_date", { ascending: false })
    .order("created_at", { ascending: false });
  if (error) throw error;

  return Promise.all(
    (data ?? []).map(async (record) => {
      const { data: document, error: documentError } = await supabase.storage
        .from(apbdesaSpcBucket)
        .createSignedUrl(record.spc_path, 600);
      if (documentError) throw documentError;
      return { ...record, spc_url: document.signedUrl };
    }),
  );
}

export async function fetchApbdesaRevenues(): Promise<ApbdesaRevenue[]> {
  if (!supabase) {
    throw new Error("Konfigurasi Supabase belum tersedia di .env.local.");
  }

  const { data, error } = await supabase
    .from("apbdesa_revenues")
    .select(apbdesaRevenueFields)
    .order("subdistrict")
    .order("village")
    .order("funding_source");
  if (error) throw error;
  return data ?? [];
}

export async function createApbdesaRecord(
  record: NewApbdesaRecord,
): Promise<void> {
  if (!supabase) {
    throw new Error("Konfigurasi Supabase belum tersedia di .env.local.");
  }

  const { data: userData, error: userError } = await supabase.auth.getUser();
  if (userError) throw userError;
  if (!userData.user) throw new Error("Silakan masuk untuk menginput APBDesa.");

  const { error } = await supabase.rpc("create_apbdesa_record", {
    p_spc_number: record.spc_number,
    p_spc_date: record.spc_date,
    p_subdistrict: record.subdistrict,
    p_village: record.village,
    p_funding_sources: record.funding_sources,
    p_spc_path: record.spc_path,
    p_spc_name: record.spc_name,
    p_note: record.note,
  });
  if (error) throw error;
}

export async function updateApbdesaRecord(
  recordId: string,
  record: NewApbdesaRecord,
): Promise<void> {
  if (!supabase) {
    throw new Error("Konfigurasi Supabase belum tersedia di .env.local.");
  }

  const { error } = await supabase.rpc("update_apbdesa_record", {
    p_record_id: recordId,
    p_spc_number: record.spc_number,
    p_spc_date: record.spc_date,
    p_subdistrict: record.subdistrict,
    p_village: record.village,
    p_funding_sources: record.funding_sources,
    p_spc_path: record.spc_path,
    p_spc_name: record.spc_name,
    p_note: record.note,
  });
  if (error) throw error;
}

export async function deleteApbdesaRecord(recordId: string): Promise<void> {
  if (!supabase) {
    throw new Error("Konfigurasi Supabase belum tersedia di .env.local.");
  }

  const { error } = await supabase.rpc("delete_apbdesa_record", {
    p_record_id: recordId,
  });
  if (error) throw error;
}

export async function saveApbdesaRevenues(
  subdistrict: string,
  village: string,
  revenues: ApbdesaRevenue[],
): Promise<void> {
  if (!supabase) {
    throw new Error("Konfigurasi Supabase belum tersedia di .env.local.");
  }

  const { data: userData, error: userError } = await supabase.auth.getUser();
  if (userError) throw userError;
  if (!userData.user) throw new Error("Silakan masuk untuk menginput pendapatan APBDesa.");

  const { error } = await supabase.rpc("save_apbdesa_revenues", {
    p_subdistrict: subdistrict,
    p_village: village,
    p_revenues: revenues,
  });
  if (error) throw error;
}

export async function deleteApbdesaRevenues(
  subdistrict: string,
  village: string,
): Promise<void> {
  if (!supabase) {
    throw new Error("Konfigurasi Supabase belum tersedia di .env.local.");
  }

  const { error } = await supabase.rpc("delete_apbdesa_revenues", {
    p_subdistrict: subdistrict,
    p_village: village,
  });
  if (error) throw error;
}

export async function uploadApbdesaSpc(
  file: File,
): Promise<{ path: string; name: string }> {
  if (!supabase) {
    throw new Error("Konfigurasi Supabase belum tersedia di .env.local.");
  }
  const allowedTypes = [
    "application/pdf",
    "image/jpeg",
    "image/png",
    "image/webp",
  ];
  if (!allowedTypes.includes(file.type)) {
    throw new Error("Upload SPC harus berupa PDF atau foto.");
  }
  if (file.size === 0 || file.size > 10 * 1024 * 1024) {
    throw new Error("Ukuran SPC harus lebih dari 0 dan maksimal 10 MB.");
  }

  const { data: userData, error: userError } = await supabase.auth.getUser();
  if (userError) throw userError;
  if (!userData.user) throw new Error("Silakan masuk untuk mengunggah SPC.");

  const extension = file.type === "application/pdf"
    ? "pdf"
    : file.type === "image/jpeg"
      ? "jpg"
      : file.type === "image/png"
        ? "png"
        : "webp";
  const path = `${userData.user.id}/${createStorageObjectId()}.${extension}`;
  const { error } = await supabase.storage
    .from(apbdesaSpcBucket)
    .upload(path, file, {
      cacheControl: "3600",
      contentType: file.type,
      upsert: false,
    });
  if (error) throw error;
  return { path, name: file.name };
}

export async function deleteApbdesaSpc(path: string): Promise<void> {
  if (!supabase) {
    throw new Error("Konfigurasi Supabase belum tersedia di .env.local.");
  }
  const { data: userData, error: userError } = await supabase.auth.getUser();
  if (userError) throw userError;
  if (!userData.user) {
    throw new Error("Lokasi SPC tidak valid.");
  }
  const { error } = await supabase.storage
    .from(apbdesaSpcBucket)
    .remove([path]);
  if (error) throw error;
}

export async function fetchBpdMemberProfile(): Promise<BpdMemberProfile> {
  if (!supabase) {
    throw new Error("Konfigurasi Supabase belum tersedia di .env.local.");
  }

  const { data: userData, error: userError } = await supabase.auth.getUser();
  if (userError) throw userError;
  if (!userData.user) throw new Error("Silakan masuk dengan akun anggota BPD.");

  const { data, error } = await supabase
    .from("user_roles")
    .select("user_id,bpd_member_name,bpd_member_village,role")
    .eq("user_id", userData.user.id)
    .maybeSingle();
  if (error) throw error;
  if (
    data?.role !== "bpd" ||
    typeof data.bpd_member_name !== "string" ||
    typeof data.bpd_member_village !== "string"
  ) {
    throw new Error("Akun ini belum ditautkan ke anggota BPD.");
  }

  return {
    user_id: data.user_id,
    bpd_member_name: data.bpd_member_name,
    bpd_member_village: data.bpd_member_village,
  };
}

export async function fetchAparaturMemberProfile(): Promise<AparaturMemberProfile> {
  if (!supabase) {
    throw new Error("Konfigurasi Supabase belum tersedia di .env.local.");
  }

  const { data: userData, error: userError } = await supabase.auth.getUser();
  if (userError) throw userError;
  if (!userData.user) throw new Error("Silakan masuk dengan akun perangkat desa.");

  const { data, error } = await supabase
    .from("user_roles")
    .select("user_id,aparatur_member_name,aparatur_member_village,role")
    .eq("user_id", userData.user.id)
    .maybeSingle();
  if (error) throw error;
  if (
    !isVillageApparatusRole(data?.role) ||
    typeof data.aparatur_member_name !== "string" ||
    typeof data.aparatur_member_village !== "string"
  ) {
    throw new Error("Akun ini belum ditautkan ke data perangkat desa.");
  }

  return {
    user_id: data.user_id,
    aparatur_member_name: data.aparatur_member_name,
    aparatur_member_village: data.aparatur_member_village,
  };
}

export async function fetchAnnouncements(): Promise<Announcement[]> {
  if (!supabase) {
    throw new Error("Konfigurasi Supabase belum tersedia di .env.local.");
  }

  const { data, error } = await supabase
    .from("announcements")
    .select(announcementFields)
    .order("published_at", { ascending: false });
  if (error) throw error;
  return data ?? [];
}

export async function fetchVillageNews(): Promise<VillageNews[]> {
  if (!supabase) {
    throw new Error("Konfigurasi Supabase belum tersedia di .env.local.");
  }

  const { data, error } = await supabase
    .from("village_news")
    .select(villageNewsFields)
    .order("published_at", { ascending: false });
  if (error) throw error;
  return data ?? [];
}

export async function createVillageNews(news: NewVillageNews): Promise<VillageNews> {
  if (!supabase) {
    throw new Error("Konfigurasi Supabase belum tersedia di .env.local.");
  }

  const { data, error } = await supabase
    .from("village_news")
    .insert({ ...news, village_id: null })
    .select(villageNewsFields)
    .single();
  if (error) throw error;
  return data;
}

export async function updateVillageNews(
  id: string,
  news: NewVillageNews,
): Promise<VillageNews> {
  if (!supabase) {
    throw new Error("Konfigurasi Supabase belum tersedia di .env.local.");
  }

  const { data, error } = await supabase
    .from("village_news")
    .update(news)
    .eq("id", id)
    .select(villageNewsFields)
    .single();
  if (error) throw error;
  return data;
}

export async function deleteVillageNews(id: string): Promise<void> {
  if (!supabase) {
    throw new Error("Konfigurasi Supabase belum tersedia di .env.local.");
  }

  const { error } = await supabase
    .from("village_news")
    .delete()
    .eq("id", id)
    .select("id")
    .single();
  if (error) throw error;
}

export async function uploadVillageNewsImage(file: File): Promise<{ path: string; url: string }> {
  if (!supabase) {
    throw new Error("Konfigurasi Supabase belum tersedia di .env.local.");
  }

  const extension = villageNewsImageTypes[file.type];
  if (!extension) {
    throw new Error("Format gambar berita harus JPG, PNG, atau WebP.");
  }
  if (file.size === 0 || file.size > 5 * 1024 * 1024) {
    throw new Error("Ukuran gambar berita harus lebih dari 0 dan maksimal 5 MB.");
  }

  const path = `news/${createStorageObjectId()}.${extension}`;
  const { error } = await supabase.storage
    .from(villageNewsImageBucket)
    .upload(path, file, {
      cacheControl: "3600",
      contentType: file.type,
      upsert: false,
    });
  if (error) throw error;

  const { data } = supabase.storage.from(villageNewsImageBucket).getPublicUrl(path);
  return { path, url: data.publicUrl };
}

export async function deleteVillageNewsImage(path: string): Promise<void> {
  if (!supabase) {
    throw new Error("Konfigurasi Supabase belum tersedia di .env.local.");
  }
  if (!path.startsWith("news/")) {
    throw new Error("Lokasi gambar berita tidak valid.");
  }

  const { error } = await supabase.storage.from(villageNewsImageBucket).remove([path]);
  if (error) throw error;
}

export async function fetchUmkmProducts(): Promise<UmkmProduct[]> {
  if (!supabase) {
    throw new Error("Konfigurasi Supabase belum tersedia di .env.local.");
  }

  const { data, error } = await supabase
    .from("umkm_products")
    .select(umkmProductFields)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data ?? [];
}

export async function createUmkmProduct(product: NewUmkmProduct): Promise<UmkmProduct> {
  if (!supabase) {
    throw new Error("Konfigurasi Supabase belum tersedia di .env.local.");
  }

  const { data, error } = await supabase
    .from("umkm_products")
    .insert({ ...product, village_id: null })
    .select(umkmProductFields)
    .single();
  if (error) throw error;
  return data;
}

export async function updateUmkmProduct(
  id: string,
  product: NewUmkmProduct,
): Promise<UmkmProduct> {
  if (!supabase) {
    throw new Error("Konfigurasi Supabase belum tersedia di .env.local.");
  }

  const { data, error } = await supabase
    .from("umkm_products")
    .update(product)
    .eq("id", id)
    .select(umkmProductFields)
    .single();
  if (error) throw error;
  return data;
}

export async function deleteUmkmProduct(id: string): Promise<void> {
  if (!supabase) {
    throw new Error("Konfigurasi Supabase belum tersedia di .env.local.");
  }

  const { error } = await supabase
    .from("umkm_products")
    .delete()
    .eq("id", id)
    .select("id")
    .single();
  if (error) throw error;
}

export async function uploadUmkmProductImage(file: File): Promise<{ path: string; url: string }> {
  if (!supabase) {
    throw new Error("Konfigurasi Supabase belum tersedia di .env.local.");
  }

  const extension = umkmProductImageTypes[file.type];
  if (!extension) {
    throw new Error("Format gambar produk harus JPG, PNG, atau WebP.");
  }
  if (file.size === 0 || file.size > 5 * 1024 * 1024) {
    throw new Error("Ukuran gambar produk harus lebih dari 0 dan maksimal 5 MB.");
  }

  const path = `products/${createStorageObjectId()}.${extension}`;
  const { error } = await supabase.storage
    .from(umkmProductImageBucket)
    .upload(path, file, {
      cacheControl: "3600",
      contentType: file.type,
      upsert: false,
    });
  if (error) throw error;

  const { data } = supabase.storage.from(umkmProductImageBucket).getPublicUrl(path);
  return { path, url: data.publicUrl };
}

export async function deleteUmkmProductImage(path: string): Promise<void> {
  if (!supabase) {
    throw new Error("Konfigurasi Supabase belum tersedia di .env.local.");
  }
  if (!path.startsWith("products/")) {
    throw new Error("Lokasi gambar produk UMKM tidak valid.");
  }

  const { error } = await supabase.storage.from(umkmProductImageBucket).remove([path]);
  if (error) throw error;
}

export function getAnnouncementImageDownloadUrl(path: string): string {
  if (!supabase) {
    throw new Error("Konfigurasi Supabase belum tersedia di .env.local.");
  }
  const { data } = supabase.storage
    .from(announcementImageBucket)
    .getPublicUrl(path, { download: true });
  return data.publicUrl;
}

export function getAnnouncementFileDownloadUrl(path: string): string {
  if (!supabase) {
    throw new Error("Konfigurasi Supabase belum tersedia di .env.local.");
  }
  const { data } = supabase.storage
    .from(announcementFileBucket)
    .getPublicUrl(path, { download: true });
  return data.publicUrl;
}

export async function createAnnouncement(
  announcement: NewAnnouncement,
): Promise<Announcement> {
  if (!supabase) {
    throw new Error("Konfigurasi Supabase belum tersedia di .env.local.");
  }

  const { data, error } = await supabase
    .from("announcements")
    .insert({ ...announcement, village_id: null })
    .select(announcementFields)
    .single();
  if (error) throw error;
  return data;
}

export async function uploadAnnouncementImage(file: File): Promise<{ path: string; url: string }> {
  if (!supabase) {
    throw new Error("Konfigurasi Supabase belum tersedia di .env.local.");
  }

  const extension = announcementImageTypes[file.type];
  if (!extension) {
    throw new Error("Format gambar harus JPG, PNG, atau WebP.");
  }
  if (file.size === 0 || file.size > 5 * 1024 * 1024) {
    throw new Error("Ukuran gambar harus lebih dari 0 dan maksimal 5 MB.");
  }

  const path = `announcements/${createStorageObjectId()}.${extension}`;
  const { error } = await supabase.storage
    .from(announcementImageBucket)
    .upload(path, file, {
      cacheControl: "3600",
      contentType: file.type,
      upsert: false,
    });
  if (error) throw error;

  const { data } = supabase.storage.from(announcementImageBucket).getPublicUrl(path);
  return { path, url: data.publicUrl };
}

export async function uploadAnnouncementFile(file: File): Promise<{ path: string; url: string }> {
  if (!supabase) {
    throw new Error("Konfigurasi Supabase belum tersedia di .env.local.");
  }
  if (file.type !== "application/pdf") {
    throw new Error("Lampiran harus berupa file PDF.");
  }
  if (file.size === 0 || file.size > 5 * 1024 * 1024) {
    throw new Error("Ukuran file PDF harus lebih dari 0 dan maksimal 5 MB.");
  }

  const path = `announcements/${createStorageObjectId()}.pdf`;
  const { error } = await supabase.storage
    .from(announcementFileBucket)
    .upload(path, file, {
      cacheControl: "3600",
      contentType: "application/pdf",
      upsert: false,
    });
  if (error) throw error;

  const { data } = supabase.storage.from(announcementFileBucket).getPublicUrl(path);
  return { path, url: data.publicUrl };
}

export async function deleteAnnouncementImage(path: string): Promise<void> {
  if (!supabase) {
    throw new Error("Konfigurasi Supabase belum tersedia di .env.local.");
  }
  if (!path.startsWith("announcements/")) {
    throw new Error("Lokasi gambar pengumuman tidak valid.");
  }

  const { error } = await supabase.storage.from(announcementImageBucket).remove([path]);
  if (error) throw error;
}

export async function deleteAnnouncementFile(path: string): Promise<void> {
  if (!supabase) {
    throw new Error("Konfigurasi Supabase belum tersedia di .env.local.");
  }
  if (!path.startsWith("announcements/")) {
    throw new Error("Lokasi lampiran pengumuman tidak valid.");
  }

  const { error } = await supabase.storage.from(announcementFileBucket).remove([path]);
  if (error) throw error;
}

export async function updateAnnouncement(
  id: string,
  announcement: NewAnnouncement,
): Promise<Announcement> {
  if (!supabase) {
    throw new Error("Konfigurasi Supabase belum tersedia di .env.local.");
  }

  const { data, error } = await supabase
    .from("announcements")
    .update(announcement)
    .eq("id", id)
    .select(announcementFields)
    .single();
  if (error) throw error;
  return data;
}

export async function deleteAnnouncement(id: string): Promise<void> {
  if (!supabase) {
    throw new Error("Konfigurasi Supabase belum tersedia di .env.local.");
  }

  const { error } = await supabase
    .from("announcements")
    .delete()
    .eq("id", id)
    .select("id")
    .single();
  if (error) throw error;
}

export async function fetchDashboardData(): Promise<DashboardData> {
  if (!supabase) {
    throw new Error("Konfigurasi Supabase belum tersedia di .env.local.");
  }

  const [subdistricts, villages] = await Promise.all([
    supabase
      .from("subdistricts")
      .select("id,code,name,regency")
      .eq("regency", "Tuban")
      .order("name", { ascending: true }),
    supabase
      .from("villages")
      .select("id,code,name,subdistrict_id,subdistrict_name,regency")
      .eq("regency", "Tuban")
      .order("name", { ascending: true }),
  ]);
  const registryError = [subdistricts, villages].find(
    (result) => result.error,
  )?.error;
  if (registryError) throw registryError;

  const villageIds = (villages.data ?? []).map((village) => village.id);

  if (villageIds.length === 0) {
    return {
      subdistricts: subdistricts.data ?? [],
      villages: villages.data ?? [],
      announcements: [],
      news: [],
      products: [],
      shifts: [],
    };
  }

  const announcementsQuery = supabase
    .from("announcements")
    .select(announcementFields)
    .or(`village_id.is.null,village_id.in.(${villageIds.join(",")})`);
  const newsQuery = supabase
    .from("village_news")
    .select("id,title,excerpt,category,published_at,read_time,image_url")
    .or(`village_id.is.null,village_id.in.(${villageIds.join(",")})`);
  const productsQuery = supabase
    .from("umkm_products")
    .select("id,name,category,price,seller_name,image_url")
    .or(`village_id.is.null,village_id.in.(${villageIds.join(",")})`);
  const shiftsQuery = supabase
    .from("poskamling_shifts")
    .select(poskamlingShiftFields)
    .or(`village_id.is.null,village_id.in.(${villageIds.join(",")})`);

  const [announcements, news, products, shifts] = await Promise.all([
    announcementsQuery.order("published_at", { ascending: false }).limit(3),
    newsQuery.order("published_at", { ascending: false }).limit(3),
    productsQuery.order("created_at", { ascending: false }).limit(3),
    shiftsQuery
      .eq("date", getLocalDateString())
      .order("shift_time", { ascending: true })
      .limit(3),
  ]);

  const queryError = [announcements, news, products, shifts].find(
    (result) => result.error,
  )?.error;
  if (queryError) throw queryError;

  return {
    subdistricts: subdistricts.data ?? [],
    villages: villages.data ?? [],
    announcements: announcements.data ?? [],
    news: news.data ?? [],
    products: products.data ?? [],
    shifts: shifts.data ?? [],
  };
}

export async function fetchAttendanceRecords(): Promise<AttendanceRecord[]> {
  if (!supabase) {
    throw new Error("Konfigurasi Supabase belum tersedia di .env.local.");
  }

  const { data, error } = await supabase
    .from("attendance_records")
    .select("id,work_date,check_in,check_out")
    .order("work_date", { ascending: false })
    .limit(14);
  if (error) throw error;
  return data ?? [];
}

export async function fetchAdminAttendanceRecords(): Promise<AttendanceAdminRecord[]> {
  if (!supabase) {
    throw new Error("Konfigurasi Supabase belum tersedia di .env.local.");
  }

  const { data, error } = await supabase.rpc("get_admin_attendance_records");
  if (error) throw error;
  return data ?? [];
}

export async function fetchPoskamlingShifts(): Promise<PoskamlingShift[]> {
  if (!supabase) {
    throw new Error("Konfigurasi Supabase belum tersedia di .env.local.");
  }

  const { data, error } = await supabase
    .from("poskamling_shifts")
    .select(poskamlingShiftFields)
    .order("date", { ascending: true })
    .order("shift_time", { ascending: true });
  if (error) throw error;
  return data ?? [];
}

export async function createPoskamlingShift(
  shift: NewPoskamlingShift,
): Promise<PoskamlingShift> {
  if (!supabase) {
    throw new Error("Konfigurasi Supabase belum tersedia di .env.local.");
  }

  const { data, error } = await supabase
    .from("poskamling_shifts")
    .insert({ ...shift, village_id: null })
    .select(poskamlingShiftFields)
    .single();
  if (error) throw error;
  return data;
}

export async function updatePoskamlingShift(
  id: string,
  shift: NewPoskamlingShift,
): Promise<PoskamlingShift> {
  if (!supabase) {
    throw new Error("Konfigurasi Supabase belum tersedia di .env.local.");
  }

  const { data, error } = await supabase
    .from("poskamling_shifts")
    .update(shift)
    .eq("id", id)
    .select(poskamlingShiftFields)
    .single();
  if (error) throw error;
  return data;
}

export async function deletePoskamlingShift(id: string): Promise<void> {
  if (!supabase) {
    throw new Error("Konfigurasi Supabase belum tersedia di .env.local.");
  }

  const { error } = await supabase
    .from("poskamling_shifts")
    .delete()
    .eq("id", id)
    .select("id")
    .single();
  if (error) throw error;
}

export async function submitAttendanceAction(action: AttendanceAction): Promise<void> {
  if (!supabase) {
    throw new Error("Konfigurasi Supabase belum tersedia di .env.local.");
  }

  const { error } = await supabase.rpc("record_attendance", {
    p_action: action,
  });
  if (error) throw error;
}

export async function uploadBpdActivityDocument(file: File): Promise<string> {
  if (!supabase) {
    throw new Error("Konfigurasi Supabase belum tersedia di .env.local.");
  }

  const extension = bpdActivityDocumentTypes[file.type];
  if (!extension) {
    throw new Error("Dokumentasi kegiatan harus berupa PDF, JPG, PNG, atau WebP.");
  }
  if (file.size === 0 || file.size > 5 * 1024 * 1024) {
    throw new Error("Ukuran dokumentasi harus lebih dari 0 dan maksimal 5 MB.");
  }

  const { data: userData, error: userError } = await supabase.auth.getUser();
  if (userError) throw userError;
  if (!userData.user) throw new Error("Silakan masuk dengan akun anggota BPD.");

  const path = `${userData.user.id}/${createStorageObjectId()}.${extension}`;
  const { error } = await supabase.storage
    .from(bpdActivityDocumentBucket)
    .upload(path, file, {
      cacheControl: "3600",
      contentType: file.type,
      upsert: false,
    });
  if (error) throw error;
  return path;
}

export async function deleteBpdActivityDocument(path: string): Promise<void> {
  if (!supabase) {
    throw new Error("Konfigurasi Supabase belum tersedia di .env.local.");
  }

  const { data: userData, error: userError } = await supabase.auth.getUser();
  if (userError) throw userError;
  if (!userData.user || !path.startsWith(`${userData.user.id}/`)) {
    throw new Error("Lokasi dokumentasi kegiatan BPD tidak valid.");
  }

  const { error } = await supabase.storage
    .from(bpdActivityDocumentBucket)
    .remove([path]);
  if (error) throw error;
}

export async function createBpdActivity(
  activity: NewBpdActivity,
): Promise<void> {
  if (!supabase) {
    throw new Error("Konfigurasi Supabase belum tersedia di .env.local.");
  }

  const { data: userData, error: userError } = await supabase.auth.getUser();
  if (userError) throw userError;
  if (!userData.user) throw new Error("Silakan masuk dengan akun anggota BPD.");

  const { error } = await supabase
    .from("bpd_activities")
    .insert({ ...activity, submitted_by: userData.user.id });
  if (error) throw error;
}

export async function fetchBpdActivities(): Promise<BpdActivity[]> {
  if (!supabase) {
    throw new Error("Konfigurasi Supabase belum tersedia di .env.local.");
  }

  const { data, error } = await supabase
    .from("bpd_activities")
    .select(bpdActivityFields)
    .order("activity_date", { ascending: false })
    .order("created_at", { ascending: false });
  if (error) throw error;

  return Promise.all(
    (data ?? []).map(async (activity) => {
      if (!activity.document_path) {
        return { ...activity, document_url: null };
      }

      const { data: document, error: documentError } = await supabase.storage
        .from(bpdActivityDocumentBucket)
        .createSignedUrl(activity.document_path, 600);
      if (documentError) throw documentError;

      return { ...activity, document_url: document.signedUrl };
    }),
  );
}

export async function uploadAparaturActivityDocument(file: File): Promise<string> {
  if (!supabase) {
    throw new Error("Konfigurasi Supabase belum tersedia di .env.local.");
  }

  const extension = bpdActivityDocumentTypes[file.type];
  if (!extension) {
    throw new Error("Dokumentasi kegiatan harus berupa PDF, JPG, PNG, atau WebP.");
  }
  if (file.size === 0 || file.size > 5 * 1024 * 1024) {
    throw new Error("Ukuran dokumentasi harus lebih dari 0 dan maksimal 5 MB.");
  }

  const { data: userData, error: userError } = await supabase.auth.getUser();
  if (userError) throw userError;
  if (!userData.user) throw new Error("Silakan masuk dengan akun perangkat desa.");

  const path = `${userData.user.id}/${createStorageObjectId()}.${extension}`;
  const { error } = await supabase.storage
    .from(aparaturActivityDocumentBucket)
    .upload(path, file, {
      cacheControl: "3600",
      contentType: file.type,
      upsert: false,
    });
  if (error) throw error;
  return path;
}

export async function deleteAparaturActivityDocument(path: string): Promise<void> {
  if (!supabase) {
    throw new Error("Konfigurasi Supabase belum tersedia di .env.local.");
  }

  const { data: userData, error: userError } = await supabase.auth.getUser();
  if (userError) throw userError;
  if (!userData.user || !path.startsWith(`${userData.user.id}/`)) {
    throw new Error("Lokasi dokumentasi kegiatan aparatur tidak valid.");
  }

  const { error } = await supabase.storage
    .from(aparaturActivityDocumentBucket)
    .remove([path]);
  if (error) throw error;
}

export async function createAparaturActivity(
  activity: NewAparaturActivity,
): Promise<void> {
  if (!supabase) {
    throw new Error("Konfigurasi Supabase belum tersedia di .env.local.");
  }

  const { data: userData, error: userError } = await supabase.auth.getUser();
  if (userError) throw userError;
  if (!userData.user) throw new Error("Silakan masuk dengan akun perangkat desa.");

  const { error } = await supabase
    .from("aparatur_activities")
    .insert({ ...activity, submitted_by: userData.user.id });
  if (error) throw error;
}

export async function fetchAparaturActivities(): Promise<AparaturActivity[]> {
  if (!supabase) {
    throw new Error("Konfigurasi Supabase belum tersedia di .env.local.");
  }

  const { data, error } = await supabase
    .from("aparatur_activities")
    .select(aparaturActivityFields)
    .order("activity_date", { ascending: false })
    .order("created_at", { ascending: false });
  if (error) throw error;

  return Promise.all(
    (data ?? []).map(async (activity) => {
      if (!activity.document_path) {
        return { ...activity, document_url: null };
      }

      const { data: document, error: documentError } = await supabase.storage
        .from(aparaturActivityDocumentBucket)
        .createSignedUrl(activity.document_path, 600);
      if (documentError) throw documentError;

      return { ...activity, document_url: document.signedUrl };
    }),
  );
}

export async function fetchPosyanduRecords(): Promise<PosyanduRecord[]> {
  if (!supabase) {
    throw new Error("Konfigurasi Supabase belum tersedia di .env.local.");
  }

  const { data, error } = await supabase
    .from("posyandu_records")
    .select(posyanduRecordFields)
    .order("reporting_month", { ascending: false })
    .order("subdistrict", { ascending: true })
    .order("village", { ascending: true });
  if (error) throw error;
  return data ?? [];
}

export async function createPosyanduRecord(
  record: NewPosyanduRecord,
): Promise<PosyanduRecord> {
  if (!supabase) {
    throw new Error("Konfigurasi Supabase belum tersedia di .env.local.");
  }

  const { data: userData, error: userError } = await supabase.auth.getUser();
  if (userError) throw userError;
  if (!userData.user) throw new Error("Silakan masuk untuk menginput data Posyandu.");

  const { data, error } = await supabase
    .from("posyandu_records")
    .insert({ ...record, submitted_by: userData.user.id })
    .select(posyanduRecordFields)
    .single();
  if (error) throw error;
  return data;
}

export async function updatePosyanduRecord(
  id: string,
  record: NewPosyanduRecord,
): Promise<PosyanduRecord> {
  if (!supabase) {
    throw new Error("Konfigurasi Supabase belum tersedia di .env.local.");
  }

  const { data, error } = await supabase
    .from("posyandu_records")
    .update(record)
    .eq("id", id)
    .select(posyanduRecordFields)
    .single();
  if (error) throw error;
  return data;
}

export async function deletePosyanduRecord(id: string): Promise<void> {
  if (!supabase) {
    throw new Error("Konfigurasi Supabase belum tersedia di .env.local.");
  }

  const { error } = await supabase
    .from("posyandu_records")
    .delete()
    .eq("id", id)
    .select("id")
    .single();
  if (error) throw error;
}

const rtRwRecordFields =
  "id,submitted_by,subdistrict,village,hamlet,name,gender,nik,kk_number,rt,rw,address,presence_status,health_status,siaga_status,poskamling_duty,vehicle_duty,dues_month,dues_amount,dues_status,latitude,longitude,created_at,updated_at";

export async function fetchRtRwRecords(): Promise<RtRwRecord[]> {
  if (!supabase) {
    throw new Error("Konfigurasi Supabase belum tersedia di .env.local.");
  }

  const { data, error } = await supabase
    .from("rt_rw_records")
    .select(rtRwRecordFields)
    .order("subdistrict", { ascending: true })
    .order("village", { ascending: true })
    .order("rw", { ascending: true })
    .order("rt", { ascending: true })
    .order("name", { ascending: true });
  if (error) throw error;
  return data ?? [];
}

export async function createRtRwRecord(
  record: NewRtRwRecord,
): Promise<RtRwRecord> {
  if (!supabase) {
    throw new Error("Konfigurasi Supabase belum tersedia di .env.local.");
  }

  const { data: userData, error: userError } = await supabase.auth.getUser();
  if (userError) throw userError;
  if (!userData.user) throw new Error("Silakan masuk untuk menginput data RT/RW.");

  const { data, error } = await supabase
    .from("rt_rw_records")
    .insert({ ...record, submitted_by: userData.user.id })
    .select(rtRwRecordFields)
    .single();
  if (error) throw error;
  return data;
}

export async function updateRtRwRecord(
  id: string,
  record: NewRtRwRecord,
): Promise<RtRwRecord> {
  if (!supabase) {
    throw new Error("Konfigurasi Supabase belum tersedia di .env.local.");
  }

  const { data, error } = await supabase
    .from("rt_rw_records")
    .update({ ...record, updated_at: new Date().toISOString() })
    .eq("id", id)
    .select(rtRwRecordFields)
    .single();
  if (error) throw error;
  return data;
}

export async function deleteRtRwRecord(id: string): Promise<void> {
  if (!supabase) {
    throw new Error("Konfigurasi Supabase belum tersedia di .env.local.");
  }

  const { error } = await supabase
    .from("rt_rw_records")
    .delete()
    .eq("id", id)
    .select("id")
    .single();
  if (error) throw error;
}

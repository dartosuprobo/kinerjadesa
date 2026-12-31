import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import * as L from "leaflet";
import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  BriefcaseBusiness,
  CalendarDays,
  Check,
  ChevronRight,
  ChevronLeft,
  CircleHelp,
  ClipboardCheck,
  Clock3,
  Download,
  FileChartColumnIncreasing,
  FileText,
  HandHeart,
  Home,
  Landmark,
  LockKeyhole,
  LogIn,
  LogOut,
  MapPin,
  MessageCircle,
  Mail,
  Menu,
  Megaphone,
  Moon,
  Search,
  Settings,
  Shield,
  ShieldCheck,
  ShoppingBag,
  Users,
  UserPlus,
  UsersRound,
  X,
} from "lucide-react";
import {
  createAparaturActivity,
  createBpdActivity,
  createAnnouncement,
  createPoskamlingShift,
  createRtRwRecord,
  createPosyanduRecord,
  createAssignments,
  createApbdesaRecord,
  createUmkmProduct,
  createVillageNews,
  deleteBpdActivityDocument,
  deleteAparaturActivityDocument,
  deleteAnnouncement,
  deletePoskamlingShift,
  deleteRtRwRecord,
  deletePosyanduRecord,
  deleteAssignmentAttachment,
  deleteApbdesaSpc,
  deleteApbdesaRecord,
  deleteApbdesaRevenues,
  deleteAnnouncementFile,
  deleteAnnouncementImage,
  deleteUmkmProduct,
  deleteUmkmProductImage,
  deleteVillageNews,
  deleteVillageNewsImage,
  fetchAttendanceRecords,
  fetchAdminAttendanceRecords,
  fetchAparaturActivities,
  fetchAparaturMemberProfile,
  fetchBpdActivities,
  fetchBpdMemberProfile,
  fetchAnnouncements,
  fetchDashboardData,
  fetchPoskamlingShifts,
  fetchRolePermissions,
  fetchRtRwRecords,
  fetchPosyanduRecords,
  fetchAssignments,
  fetchAssignableUsers,
  fetchManagedUsers,
  fetchApbdesaRecords,
  fetchApbdesaRevenues,
  saveApbdesaRevenues,
  fetchUmkmProducts,
  fetchVillageNews,
  fetchUserRole,
  getAnnouncementFileDownloadUrl,
  getAnnouncementImageDownloadUrl,
  supabase,
  submitAttendanceAction,
  uploadAparaturActivityDocument,
  uploadBpdActivityDocument,
  uploadUmkmProductImage,
  uploadVillageNewsImage,
  uploadAnnouncementFile,
  uploadAnnouncementImage,
  uploadAssignmentAttachment,
  uploadApbdesaSpc,
  updateAnnouncement,
  updateApbdesaRecord,
  updatePoskamlingShift,
  setRolePermission,
  updateRtRwRecord,
  updatePosyanduRecord,
  startAssignment,
  submitAssignment,
  reviewAssignment,
  updateUmkmProduct,
  updateVillageNews,
  isVillageApparatusRole,
  type Announcement,
  type AttendanceAction,
  type AttendanceRecord,
  type AttendanceAdminRecord,
  type AparaturActivity,
  type AparaturMemberProfile,
  type BpdActivity,
  type BpdMemberProfile,
  type DashboardData,
  type NewAnnouncement,
  type NewPoskamlingShift,
  type NewVillageNews,
  type NewUmkmProduct,
  type UserRole,
  type UmkmProduct,
  type PoskamlingShift,
  type RolePermission,
  type RtRwRecord,
  type NewRtRwRecord,
  type PosyanduRecord,
  type NewPosyanduRecord,
  type Assignment,
  type AssignableUser,
  type ManagedUser,
  type AssignmentStatus,
  type NewAssignment,
  type ApbdesaFundingSource,
  type ApbdesaRecord,
  type ApbdesaRevenue,
  type NewApbdesaRecord,
  type VillageNews,
} from "./data";
import { aparaturRecords } from "./aparaturData";
import { bpdRecords } from "./bpdData";
import { pkkPokjaRecords } from "./pkkData";
import {
  createUserImportCsvTemplate,
  createUsersCsv,
  parseUserImportCsv,
  type UserImportCsvRow,
} from "./userCsv";

const navigation = [
  { label: "Beranda", icon: Home },
  { label: "Absensi", icon: ClipboardCheck },
  { label: "Penugasan", icon: BriefcaseBusiness },
  { label: "Pengumuman", icon: Megaphone },
  { label: "Berita", icon: BookOpen },
  { label: "Aparatur", icon: Users },
  { label: "BPD", icon: Landmark },
  { label: "PKK", icon: HandHeart },
  { label: "APBDesa", icon: FileChartColumnIncreasing },
  { label: "RT / RW", icon: MapPin },
  { label: "Posyandu", icon: Activity },
  { label: "Poskamling", icon: Shield },
  { label: "UMKM", icon: ShoppingBag },
  { label: "Pengguna", icon: UserPlus },
  { label: "Pengaturan", icon: Settings },
];

const loginRequiredModules = new Set([
  "Aparatur",
  "BPD",
  "PKK",
  "APBDesa",
  "RT / RW",
  "Posyandu",
  "Poskamling",
]);

const permissionModules = navigation
  .filter(({ label }) =>
    label !== "Beranda" &&
    label !== "Pengguna" &&
    label !== "Pengaturan",
  )
  .map(({ label }) => label);

const posyanduSpmLabels = [
  "Pendidikan",
  "Kesehatan",
  "Pekerjaan Umum (Air/Sanitasi)",
  "Perumahan Rakyat",
  "Trantibumlinmas",
  "Sosial",
] as const;

const posyanduSpmDetailLabels: Record<string, string> = {
  age_3_4_total_male: "Anak usia 3-4 tahun - total laki-laki",
  age_3_4_total_female: "Anak usia 3-4 tahun - total perempuan",
  age_3_4_school_male: "Anak usia 3-4 tahun - sudah sekolah laki-laki",
  age_3_4_school_female: "Anak usia 3-4 tahun - sudah sekolah perempuan",
  age_3_4_no_school_male: "Anak usia 3-4 tahun - belum sekolah laki-laki",
  age_3_4_no_school_female: "Anak usia 3-4 tahun - belum sekolah perempuan",
  age_5_6_total_male: "Anak usia 5-6 tahun - total laki-laki",
  age_5_6_total_female: "Anak usia 5-6 tahun - total perempuan",
  age_5_6_school_male: "Anak usia 5-6 tahun - sudah sekolah laki-laki",
  age_5_6_school_female: "Anak usia 5-6 tahun - sudah sekolah perempuan",
  age_5_6_no_school_male: "Anak usia 5-6 tahun - belum sekolah laki-laki",
  age_5_6_no_school_female: "Anak usia 5-6 tahun - belum sekolah perempuan",
  age_7_12_total_male: "Anak usia 7-12 tahun - total laki-laki",
  age_7_12_total_female: "Anak usia 7-12 tahun - total perempuan",
  age_7_12_school_male: "Anak usia 7-12 tahun - sudah sekolah laki-laki",
  age_7_12_school_female: "Anak usia 7-12 tahun - sudah sekolah perempuan",
  age_7_12_no_school_male: "Anak usia 7-12 tahun - belum sekolah laki-laki",
  age_7_12_no_school_female: "Anak usia 7-12 tahun - belum sekolah perempuan",
  age_13_15_total_male: "Anak usia 13-15 tahun - total laki-laki",
  age_13_15_total_female: "Anak usia 13-15 tahun - total perempuan",
  age_13_15_school_male: "Anak usia 13-15 tahun - sudah sekolah laki-laki",
  age_13_15_school_female: "Anak usia 13-15 tahun - sudah sekolah perempuan",
  age_13_15_no_school_male: "Anak usia 13-15 tahun - belum sekolah laki-laki",
  age_13_15_no_school_female: "Anak usia 13-15 tahun - belum sekolah perempuan",
  age_16_18_total_male: "Anak usia 16-18 tahun - total laki-laki",
  age_16_18_total_female: "Anak usia 16-18 tahun - total perempuan",
  age_16_18_school_male: "Anak usia 16-18 tahun - sudah sekolah laki-laki",
  age_16_18_school_female: "Anak usia 16-18 tahun - sudah sekolah perempuan",
  age_16_18_no_school_male: "Anak usia 16-18 tahun - belum sekolah laki-laki",
  age_16_18_no_school_female: "Anak usia 16-18 tahun - belum sekolah perempuan",
  infant_0_59_total_male: "Sasaran bayi usia 0-59 bulan - laki-laki",
  infant_0_59_total_female: "Sasaran bayi usia 0-59 bulan - perempuan",
  infant_0_59_visit_male: "Berkunjung Posga bayi usia 0-59 bulan - laki-laki",
  infant_0_59_visit_female: "Berkunjung Posga bayi usia 0-59 bulan - perempuan",
  toddler_1_5_total_male: "Sasaran balita usia 1-5 tahun - laki-laki",
  toddler_1_5_total_female: "Sasaran balita usia 1-5 tahun - perempuan",
  toddler_1_5_visit_male: "Berkunjung Posga balita usia 1-5 tahun - laki-laki",
  toddler_1_5_visit_female: "Berkunjung Posga balita usia 1-5 tahun - perempuan",
  teen_10_18_total_male: "Sasaran remaja usia 10-18 tahun - laki-laki",
  teen_10_18_total_female: "Sasaran remaja usia 10-18 tahun - perempuan",
  teen_10_18_visit_male: "Berkunjung Posga remaja usia 10-18 tahun - laki-laki",
  teen_10_18_visit_female: "Berkunjung Posga remaja usia 10-18 tahun - perempuan",
  pus_total_male: "Sasaran PUS - laki-laki",
  pus_total_female: "Sasaran PUS - perempuan",
  pus_visit_male: "Berkunjung Posga PUS - laki-laki",
  pus_visit_female: "Berkunjung Posga PUS - perempuan",
  elderly_total_male: "Sasaran lansia - laki-laki",
  elderly_total_female: "Sasaran lansia - perempuan",
  elderly_visit_male: "Berkunjung Posga lansia - laki-laki",
  elderly_visit_female: "Berkunjung Posga lansia - perempuan",
  immunization_hepatitis_b_male: "Imunisasi Hepatitis B - laki-laki",
  immunization_hepatitis_b_female: "Imunisasi Hepatitis B - perempuan",
  immunization_bcg_male: "Imunisasi BCG - laki-laki",
  immunization_bcg_female: "Imunisasi BCG - perempuan",
  immunization_polio_male: "Imunisasi Polio - laki-laki",
  immunization_polio_female: "Imunisasi Polio - perempuan",
  immunization_dpt_hb_hib_male: "Imunisasi DPT-HB-Hib - laki-laki",
  immunization_dpt_hb_hib_female: "Imunisasi DPT-HB-Hib - perempuan",
  immunization_ipv_male: "Imunisasi IPV - laki-laki",
  immunization_ipv_female: "Imunisasi IPV - perempuan",
  immunization_campak_rubela_male: "Imunisasi Campak/Rubela - laki-laki",
  immunization_campak_rubela_female: "Imunisasi Campak/Rubela - perempuan",
  infant_deaths: "Jumlah kejadian kematian bayi",
  maternal_deaths: "Jumlah kematian ibu",
  toddler_2t_male: "Jumlah balita 2T - laki-laki",
  toddler_2t_female: "Jumlah balita 2T - perempuan",
  toddler_pre_stunting_male: "Jumlah balita pra-stunting - laki-laki",
  toddler_pre_stunting_female: "Jumlah balita pra-stunting - perempuan",
  toddler_stunting_male: "Jumlah balita stunting - laki-laki",
  toddler_stunting_female: "Jumlah balita stunting - perempuan",
  pregnant_high_risk: "Jumlah ibu hamil risiko tinggi",
  measured_visit_male: "Jumlah kunjungan sasaran terukur - laki-laki",
  measured_visit_female: "Jumlah kunjungan sasaran terukur - perempuan",
  hypertension_visit_male: "Jumlah kunjungan sasaran terukur >140/90 mmHg - laki-laki",
  hypertension_visit_female: "Jumlah kunjungan sasaran terukur >140/90 mmHg - perempuan",
  houses_in_area: "Jumlah rumah dalam wilayah",
  households_in_area: "Jumlah KK yang tinggal dalam wilayah",
  households_without_healthy_toilet: "Jumlah KK yang tidak mengakses jamban sehat",
  street_lights: "Jumlah PJU di wilayah",
  cctv: "Jumlah CCTV yang sudah terpasang",
  drainage_status: "Drainase berpotensi menimbulkan masalah kesehatan",
  disaster_potentials: "Potensi bencana",
  uninhabitable_houses: "Jumlah rumah tidak layak huni",
  waste_segregation_houses: "Jumlah rumah telah melakukan pemilahan sampah",
  rutilahu_houses: "Jumlah rumah telah mendapatkan bantuan RUTILAHU",
  houses_inspected: "Jumlah rumah diperiksa",
  houses_with_larvae: "Jumlah rumah ditemukan jentik",
  abj: "Angka Bebas Jentik (ABJ)",
  bank_waste_status: "Bank sampah",
  disturbing_cases: "Jumlah kasus mengganggu ketenteraman dan ketertiban",
  theft_cases: "Jumlah kasus pencurian",
  social_conflict_cases: "Jumlah kasus konflik sosial",
  p4cn_socialization: "Sosialisasi P4CN",
  fire_socialization: "Sosialisasi pencegahan dan penanganan kebakaran",
  smoking_area: "Tempat khusus merokok di ruangan terbuka",
  odgj_male: "ODGJ laki-laki",
  odgj_female: "ODGJ perempuan",
  disability_male: "Disabilitas laki-laki",
  disability_female: "Disabilitas perempuan",
  umkm_total: "Jumlah UMKM di wilayah",
  umkm_nib: "Jumlah UMKM yang ber-NIB",
  social_fund_status: "Dana sosial dikelola dari dan untuk masyarakat",
};

function getPosyanduDetailValue(
  indicator: PosyanduRecord["spm_indicators"][number] | undefined,
  key: string,
) {
  return String(indicator?.details?.[key] ?? "");
}

function getPosyanduDetailArray(
  indicator: PosyanduRecord["spm_indicators"][number] | undefined,
  key: string,
) {
  const value = indicator?.details?.[key];
  return Array.isArray(value) ? value : [];
}

function getPosyanduSpmStatus(indicator: PosyanduRecord["spm_indicators"][number]) {
  return indicator.readiness_status ??
    ((indicator.achieved ?? 0) > 0 ? "Siap" : "Belum Siap");
}

function getPosyanduSpmClassification(readyCount: number) {
  const classifications = [
    "Nihil",
    "Dasar",
    "Berkembang",
    "Multi",
    "Maju",
    "Mandiri",
    "Paripurna",
  ];
  return classifications[readyCount] ?? "Nihil";
}

const moduleDescriptions: Record<string, string> = {
  Absensi: "Pantau kehadiran aparatur dan isi presensi harian.",
  Penugasan: "Berikan tugas, kirim hasil, dan lakukan tindak lanjut revisi atau selesai.",
  Pengumuman: "Informasi terbaru dan agenda penting untuk seluruh warga.",
  Berita: "Cerita, kabar, dan kegiatan terbaru dari wilayah Tuban.",
  Pengguna: "Tambah pengguna dan tetapkan peran akun.",
  Aparatur: "Kenali perangkat desa dan temukan layanan yang dibutuhkan.",
  BPD: "Informasi lembaga dan kegiatan Badan Permusyawaratan Desa.",
  PKK: "Program pemberdayaan keluarga dan kegiatan PKK desa.",
  APBDesa: "Transparansi anggaran dan realisasi pembangunan desa.",
  "RT / RW": "Data wilayah, pengurus, dan layanan lingkungan warga.",
  Posyandu: "Input dan pantau layanan ILP serta 6 SPM per Pos Posyandu.",
  Poskamling: "Jadwal ronda malam dan informasi keamanan lingkungan.",
  UMKM: "Temukan produk lokal dan dukung usaha warga desa.",
};

const emptyDashboardData: DashboardData = {
  subdistricts: [],
  villages: [],
  announcements: [],
  news: [],
  products: [],
  shifts: [],
};

type AuthUser = {
  id: string;
  email?: string;
  user_metadata?: {
    full_name?: unknown;
  };
};

function formatDate(value: string) {
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(`${value}T00:00:00`));
}

function formatMonth(value: string) {
  return new Intl.DateTimeFormat("id-ID", {
    month: "long",
    year: "numeric",
  }).format(new Date(`${value}T00:00:00`));
}

function formatRupiah(value: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value);
}

function normalizeIndonesianWhatsapp(value: string) {
  const digits = value.replace(/\D/g, "");
  const international = digits.startsWith("62")
    ? digits
    : digits.startsWith("0")
      ? `62${digits.slice(1)}`
      : digits.startsWith("8")
        ? `62${digits}`
        : "";
  return /^62\d{8,13}$/.test(international) ? international : null;
}

function getErrorMessage(error: unknown) {
  if (error instanceof Error) return error.message;

  if (typeof error === "object" && error !== null && "message" in error) {
    const message = typeof error.message === "string" ? error.message : "";
    const code = "code" in error && typeof error.code === "string" ? error.code : "";
    const hint = "hint" in error && typeof error.hint === "string" ? error.hint : "";

    if (code === "42501") {
      return `Izin akses belum diberikan. ${hint || message}`;
    }
    if (code === "PGRST205") {
      return `Tabel Supabase belum ditemukan. Jalankan supabase/schema.sql di SQL Editor. ${message}`;
    }
    return [message, hint].filter(Boolean).join(" ");
  }

  return "Supabase mengembalikan kesalahan tanpa rincian.";
}

async function getFunctionErrorMessage(error: unknown) {
  if (typeof error === "object" && error !== null && "context" in error && error.context instanceof Response) {
    const responseBody: unknown = await error.context.clone().json().catch(() => null);
    if (
      typeof responseBody === "object" &&
      responseBody !== null &&
      "error" in responseBody &&
      typeof responseBody.error === "string"
    ) {
      return responseBody.error;
    }
  }
  return getErrorMessage(error);
}

function downloadCsvFile(filename: string, content: string) {
  const blob = new Blob([`\uFEFF${content}`], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 0);
}

function isUserRole(value: string): value is UserRole {
  return (
    value === "admin" ||
    value === "superadmin" ||
    value === "kepala_desa" ||
    value === "sekretaris_desa" ||
    value === "kaur_keuangan" ||
    value === "kaur_perencanaan" ||
    value === "kaur_tata_usaha_dan_umum" ||
    value === "kasi_pemerintahan" ||
    value === "kasi_kesejahteraan" ||
    value === "kasi_pelayanan" ||
    value === "kepala_dusun" ||
    value === "bpd" ||
    value === "pkk" ||
    value === "rt" ||
    value === "kasi_pemerintahan_kecamatan" ||
    value === "kasi_pmd_kecamatan" ||
    value === "kasi_kesra_kecamatan" ||
    value === "kasi_pelayanan_umum_kecamatan" ||
    value === "sekcam" ||
    value === "camat" ||
    value === "pendamping_apbdes" ||
    value === "kasi_trantib_kecamatan"
  );
}

const roleLabels: Record<UserRole, string> = {
  admin: "Admin",
  superadmin: "Superadmin",
  kepala_desa: "Kepala Desa",
  sekretaris_desa: "Sekretaris Desa",
  kaur_keuangan: "Kaur Keuangan",
  kaur_perencanaan: "Kaur Perencanaan",
  kaur_tata_usaha_dan_umum: "Kaur Tata Usaha dan Umum",
  kasi_pemerintahan: "Kasi Pemerintahan",
  kasi_kesejahteraan: "Kasi Kesejahteraan",
  kasi_pelayanan: "Kasi Pelayanan",
  kepala_dusun: "Kepala Dusun",
  bpd: "Anggota BPD",
  pkk: "PKK",
  rt: "RT",
  kasi_pemerintahan_kecamatan: "Kasi Pemerintahan Kecamatan",
  kasi_pmd_kecamatan: "Kasi PMD Kecamatan",
  kasi_kesra_kecamatan: "Kasi Kesra Kecamatan",
  kasi_pelayanan_umum_kecamatan: "Kasi Pelayanan Umum Kecamatan",
  sekcam: "Sekcam",
  camat: "Camat",
  pendamping_apbdes: "Pendamping APBDes",
  kasi_trantib_kecamatan: "Kasi Trantib Kecamatan",
};

const roleOptions = Object.entries(roleLabels).map(([value, label]) => ({
  value: value as UserRole,
  label,
}));

const subdistrictScopeRoles: readonly UserRole[] = [
  "camat",
  "kasi_pemerintahan_kecamatan",
  "kasi_pmd_kecamatan",
  "kasi_kesra_kecamatan",
  "kasi_pelayanan_umum_kecamatan",
  "kasi_trantib_kecamatan",
  "pendamping_apbdes",
  "sekcam",
];

function isSubdistrictScopeRole(role: UserRole | null) {
  return role !== null && subdistrictScopeRoles.includes(role);
}

function requiresRegionalScope(role: UserRole) {
  return role !== "admin" && role !== "superadmin";
}

function App() {
  const [activeModule, setActiveModule] = useState("Beranda");
  const [data, setData] = useState<DashboardData>(emptyDashboardData);
  const [loading, setLoading] = useState(true);
  const [dataError, setDataError] = useState("");
  const [accessError, setAccessError] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [authUser, setAuthUser] = useState<AuthUser | null>(null);
  const [authRole, setAuthRole] = useState<UserRole | null>(null);
  const [rolePermissions, setRolePermissions] = useState<Record<string, boolean>>({});
  const [loginOpen, setLoginOpen] = useState(false);
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginMessage, setLoginMessage] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    setDataError("");
    fetchDashboardData()
      .then((result) => {
        if (active) setData(result);
      })
      .catch((error: unknown) => {
        if (!active) return;
        setDataError(`Data Supabase gagal dimuat: ${getErrorMessage(error)}`);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!supabase) return;

    const { data: authListener } = supabase.auth.onAuthStateChange((_event, session) => {
      setAuthUser(
        session?.user
          ? {
              id: session.user.id,
              email: session.user.email,
              user_metadata: session.user.user_metadata,
            }
          : null,
      );
    });

    return () => {
      authListener.subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    let active = true;
    if (!authUser) {
      setAuthRole(null);
      setRolePermissions({});
      setAccessError("");
      return () => {
        active = false;
      };
    }

    setAuthRole(null);
    setRolePermissions({});
    fetchUserRole(authUser.id)
      .then(async (role) => {
        if (active) {
          setAuthRole(role);
          setAccessError("");
        }
        if (!role) {
          if (active) setRolePermissions({});
          return;
        }
        try {
          const permissions = await fetchRolePermissions(role);
          if (active) {
            setRolePermissions(
              Object.fromEntries(
                permissions.map((permission) => [
                  permission.module,
                  permission.enabled,
                ]),
              ),
            );
          }
        } catch (error: unknown) {
          if (active) {
            setRolePermissions({});
            setAccessError(`Hak akses gagal dimuat: ${getErrorMessage(error)}`);
          }
        }
      })
      .catch((error: unknown) => {
        if (active) {
          setAuthRole(null);
          setRolePermissions({});
          setAccessError(`Peran akun gagal dimuat: ${getErrorMessage(error)}`);
        }
      });

    return () => {
      active = false;
    };
  }, [authUser?.id]);

  function chooseModule(label: string) {
    if (
      label !== "Beranda" &&
      label !== "Pengguna" &&
      label !== "Pengaturan" &&
      label !== "Absensi" &&
      rolePermissions[label] === false
    ) {
      return;
    }
    setActiveModule(label);
    setMobileMenuOpen(false);
  }

  const visibleNavigation = navigation.filter(({ label }) => {
    if (label === "Pengguna" || label === "Pengaturan") {
      return authRole === "superadmin";
    }
    if (label === "Absensi") {
      return true;
    }
    return label === "Beranda" || rolePermissions[label] !== false;
  });

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!supabase) {
      setLoginMessage("Login belum tersedia karena konfigurasi Supabase belum diatur.");
      return;
    }

    const formData = new FormData(event.currentTarget);
    const email = String(formData.get("email") ?? "").trim();
    const password = String(formData.get("password") ?? "");
    setLoginLoading(true);
    setLoginMessage("");
    try {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) {
        setLoginMessage(`Gagal masuk: ${error.message}`);
        return;
      }

      setLoginOpen(false);
    } catch (error: unknown) {
      setLoginMessage(`Gagal masuk: ${getErrorMessage(error)}`);
    } finally {
      setLoginLoading(false);
    }
  }

  async function handleLogout() {
    if (!supabase) return;
    try {
      const { error } = await supabase.auth.signOut();
      if (error) setDataError(`Gagal keluar: ${error.message}`);
    } catch (error: unknown) {
      setDataError(`Gagal keluar: ${getErrorMessage(error)}`);
    }
  }

  const accountFullName =
    typeof authUser?.user_metadata?.full_name === "string"
      ? authUser.user_metadata.full_name.trim()
      : "";
  const accountDisplayName = accountFullName || authUser?.email?.split("@")[0] || "Pengguna";
  const accountInitials = accountDisplayName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0))
    .join("")
    .toLocaleUpperCase("id-ID");

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileMenuOpen ? "sidebar-open" : ""}`}>
        <div className="brand">
          <div className="brand-mark">
            <Landmark size={21} strokeWidth={2.2} />
          </div>
          <div>
            <div className="brand-name">Kinerja<span>Desa</span></div>
            <div className="brand-caption">KABUPATEN TUBAN</div>
          </div>
          <button
            className="icon-button sidebar-close"
            aria-label="Tutup menu"
            onClick={() => setMobileMenuOpen(false)}
          >
            <X size={19} />
          </button>
        </div>

        <div className="nav-heading">MENU UTAMA</div>
        <nav className="side-nav" aria-label="Menu utama">
          {visibleNavigation
            .map(({ label, icon: Icon }) => (
            <button
              className={`nav-item ${activeModule === label ? "active" : ""}`}
              key={label}
              onClick={() => chooseModule(label)}
            >
              <Icon size={18} strokeWidth={1.9} />
              <span>{label}</span>
            </button>
            ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="help-card">
            <div className="help-icon"><CircleHelp size={17} /></div>
            <div>
              <strong>Butuh bantuan?</strong>
              <span>Hubungi admin desa</span>
            </div>
            <ChevronRight size={16} className="help-arrow" />
          </div>
        </div>
      </aside>

      {mobileMenuOpen && (
        <button
          className="sidebar-scrim"
          aria-label="Tutup navigasi"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      <main className="main-area">
        <header className="topbar">
          <div className="topbar-left">
            <button
              className="icon-button mobile-menu-button"
              aria-label="Buka menu"
              onClick={() => setMobileMenuOpen(true)}
            >
              <Menu size={21} />
            </button>
            <div className="breadcrumb">
              <span>Kabupaten Tuban</span>
              <ChevronRight size={15} />
              <strong>{activeModule}</strong>
            </div>
          </div>
          {authUser ? (
            <div className="topbar-actions">
              <div className="topbar-account" aria-label="Identitas akun">
                <span className="topbar-account-avatar" aria-hidden="true">{accountInitials}</span>
                <span className="topbar-account-copy">
                  <strong title={accountDisplayName}>{accountDisplayName}</strong>
                  <small title={authRole ? roleLabels[authRole] : authUser.email}>
                    {authRole ? roleLabels[authRole] : authUser.email || "Akun aktif"}
                  </small>
                </span>
              </div>
              <button className="login-button logged-in" onClick={handleLogout}>
                <LogOut size={15} />
                <span>Keluar</span>
              </button>
            </div>
          ) : (
            <button
              className="login-button"
              onClick={() => {
                setLoginMessage("");
                setLoginOpen(true);
              }}
            >
              <LogIn size={15} />
              <span>Masuk</span>
            </button>
          )}
        </header>

        <div className="page-content">
          {(dataError || accessError) && (
            <div className="data-alert" role="alert">
              <span>{dataError || accessError}</span>
              <button onClick={() => { setDataError(""); setAccessError(""); }} aria-label="Tutup pesan"><X size={16} /></button>
            </div>
          )}
          {!authUser && loginRequiredModules.has(activeModule) ? (
            <LoginRequiredModule
              module={activeModule}
              onLogin={() => {
                setLoginMessage("");
                setLoginOpen(true);
              }}
            />
          ) : activeModule === "Beranda" ? (
            <Dashboard
              data={data}
              loading={loading}
              visibleModules={visibleNavigation.map(({ label }) => label)}
              onChooseModule={chooseModule}
            />
          ) : activeModule === "Pengumuman" ? (
            <AnnouncementManager
              canManage={authRole === "admin" || authRole === "superadmin"}
              onBack={() => chooseModule("Beranda")}
            />
          ) : activeModule === "Berita" ? (
            <NewsManager
              canManage={authRole === "admin" || authRole === "superadmin"}
              onBack={() => chooseModule("Beranda")}
            />
          ) : activeModule === "Pengguna" && authRole === "superadmin" ? (
            <UserManagement data={data} onBack={() => chooseModule("Beranda")} />
          ) : activeModule === "Pengaturan" && authRole === "superadmin" ? (
            <RoleAccessSettings
              currentRole={authRole}
              onPermissionChanged={(role, module, enabled) => {
                if (role === authRole) {
                  setRolePermissions((current) => ({
                    ...current,
                    [module]: enabled,
                  }));
                }
              }}
              onBack={() => chooseModule("Beranda")}
            />
          ) : activeModule === "UMKM" ? (
            <UmkmManager
              canManage={authRole === "admin" || authRole === "superadmin"}
              onBack={() => chooseModule("Beranda")}
            />
          ) : activeModule === "Poskamling" ? (
            <PoskamlingManager
              canManage={authRole === "admin" || authRole === "superadmin"}
              onBack={() => chooseModule("Beranda")}
            />
          ) : activeModule === "RT / RW" ? (
            <RtRwManager
              canManage={authRole === "admin" || authRole === "superadmin"}
              onBack={() => chooseModule("Beranda")}
            />
          ) : activeModule === "Posyandu" ? (
            <PosyanduManager
              canManage={authRole === "admin" || authRole === "superadmin"}
              data={data}
              onBack={() => chooseModule("Beranda")}
            />
          ) : activeModule === "Penugasan" ? (
            <AssignmentManager
              authRole={authRole}
              userId={authUser?.id ?? null}
              onLogin={() => {
                setLoginMessage("");
                setLoginOpen(true);
              }}
              onBack={() => chooseModule("Beranda")}
            />
          ) : activeModule === "APBDesa" ? (
            <ApbdesaManager
              canManage={authRole === "admin" || authRole === "superadmin"}
              data={data}
              onBack={() => chooseModule("Beranda")}
            />
          ) : activeModule === "Absensi" ? (
            <AttendanceManager
              user={authUser}
              authRole={authRole}
              onLogin={() => {
                setLoginMessage("");
                setLoginOpen(true);
              }}
            />
          ) : activeModule === "Aparatur" ? (
            <AparaturDirectory
              authRole={authRole}
              userId={authUser?.id ?? null}
              onLogin={() => {
                setLoginMessage("");
                setLoginOpen(true);
              }}
            />
          ) : activeModule === "BPD" ? (
            <BpdDirectory
              authRole={authRole}
              userId={authUser?.id ?? null}
              onLogin={() => {
                setLoginMessage("");
                setLoginOpen(true);
              }}
            />
          ) : activeModule === "PKK" ? (
            <PkkModule onBack={() => chooseModule("Beranda")} />
          ) : activeModule === "Profil" ? (
            <ProfileView
              user={authUser}
              onLogin={() => {
                setLoginMessage("");
                setLoginOpen(true);
              }}
            />
          ) : (
            <ModuleView module={activeModule} onBack={() => chooseModule("Beranda")} />
          )}
          <footer className="page-footer">
            <span>© {new Date().getFullYear()} Kinerja Desa · Kabupaten Tuban</span>
            <span className="footer-status">
              <span />
              {dataError ? "Koneksi Supabase bermasalah" : supabase ? "Data Supabase" : "Supabase belum dikonfigurasi"}
            </span>
          </footer>
        </div>
      </main>

      <nav className="mobile-bottom-nav" aria-label="Navigasi bawah">
        {[
          { label: "Beranda", icon: Home },
          { label: "Absensi", icon: ClipboardCheck },
          { label: "Penugasan", icon: BriefcaseBusiness },
          { label: "Pengumuman", icon: BookOpen },
          { label: "Profil", icon: Users },
        ].filter(({ label }) =>
          label === "Beranda" ||
          label === "Profil" ||
          label === "Absensi" ||
          rolePermissions[label] !== false,
        ).map(({ label, icon: Icon }) => {
          const selected =
            (label === "Beranda" && activeModule === "Beranda") ||
            (label === "Absensi" &&
              activeModule === "Absensi") ||
            (label === "Penugasan" &&
              activeModule === "Penugasan") ||
            (label === "Pengumuman" &&
              activeModule === "Pengumuman") ||
            (label === "Profil" && activeModule === "Profil");
          return (
            <button
              className={`bottom-nav-item ${selected ? "active" : ""}`}
              key={label}
              onClick={() => {
                if (label === "Beranda") chooseModule("Beranda");
                else if (label === "Absensi") chooseModule("Absensi");
                else if (label === "Penugasan") chooseModule("Penugasan");
                else if (label === "Pengumuman") chooseModule("Pengumuman");
                else chooseModule("Profil");
              }}
            >
              <Icon size={20} strokeWidth={selected ? 2.2 : 1.8} />
              <span>{label}</span>
            </button>
          );
        })}
      </nav>

      {loginOpen && (
        <div className="login-backdrop">
          <section className="login-dialog" role="dialog" aria-modal="true" aria-labelledby="login-title">
            <button
              className="icon-button login-close"
              aria-label="Tutup form masuk"
              onClick={() => setLoginOpen(false)}
            >
              <X size={18} />
            </button>
            <div className="login-mark"><LockKeyhole size={21} /></div>
            <span className="login-eyebrow">KINERJA DESA · KABUPATEN TUBAN</span>
            <h2 id="login-title">Selamat datang</h2>
            <p>Masuk untuk melanjutkan ke layanan desa.</p>
            <form onSubmit={handleLogin}>
              <label>
                <span>Email</span>
                <span className="login-input-wrap"><Mail size={16} /><input type="email" name="email" autoComplete="username" placeholder="nama@email.com" required /></span>
              </label>
              <label>
                <span>Kata sandi</span>
                <span className="login-input-wrap"><LockKeyhole size={16} /><input type="password" name="password" autoComplete="current-password" placeholder="Masukkan kata sandi" required /></span>
              </label>
              {loginMessage && <div className="login-message" role="alert">{loginMessage}</div>}
              {!supabase && <div className="login-message" role="status">Login memerlukan konfigurasi Supabase.</div>}
              <button className="login-submit" type="submit" disabled={loginLoading || !supabase}>
                {loginLoading ? "Memproses..." : "Masuk"}
                {!loginLoading && <ArrowRight size={16} />}
              </button>
            </form>
          </section>
        </div>
      )}
    </div>
  );
}

function LoginRequiredModule({
  module,
  onLogin,
}: {
  module: string;
  onLogin: () => void;
}) {
  return (
    <div className="module-page">
      <div className="module-breadcrumb">
        <span>Beranda</span><ChevronRight size={14} /><strong>{module}</strong>
      </div>
      <section className="module-welcome attendance-welcome">
        <div className="module-welcome-copy">
          <span className="section-eyebrow">AKSES MODUL</span>
          <h1>{module}</h1>
          <p>Masuk diperlukan untuk mengakses fitur ini.</p>
        </div>
        <div className="module-art"><span><LockKeyhole size={34} strokeWidth={1.6} /></span><i /><i /><i /></div>
      </section>
      <div className="assignment-login" role="status">
        <LockKeyhole size={22} />
        <h2>Masuk diperlukan</h2>
        <p>Silakan masuk terlebih dahulu untuk mengakses fitur {module}.</p>
        <button type="button" onClick={onLogin}>Masuk <ArrowRight size={15} /></button>
      </div>
    </div>
  );
}

function getJakartaDateString() {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());
  const year = parts.find((part) => part.type === "year")?.value;
  const month = parts.find((part) => part.type === "month")?.value;
  const day = parts.find((part) => part.type === "day")?.value;
  return `${year}-${month}-${day}`;
}

function ProfileView({
  user,
  onLogin,
}: {
  user: AuthUser | null;
  onLogin: () => void;
}) {
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [messageIsError, setMessageIsError] = useState(false);

  async function handlePasswordChange(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!supabase) {
      setMessage("Konfigurasi Supabase belum tersedia.");
      setMessageIsError(true);
      return;
    }

    const form = event.currentTarget;
    const formData = new FormData(form);
    const password = String(formData.get("password") ?? "");
    const passwordConfirmation = String(formData.get("password_confirmation") ?? "");

    if (password.length < 8 || password.length > 72) {
      setMessage("Kata sandi baru wajib 8 sampai 72 karakter.");
      setMessageIsError(true);
      return;
    }
    if (password !== passwordConfirmation) {
      setMessage("Konfirmasi kata sandi baru tidak sama.");
      setMessageIsError(true);
      return;
    }

    setSaving(true);
    setMessage("");
    try {
      const { error } = await supabase.auth.updateUser({ password });
      if (error) throw error;
      form.reset();
      setMessage("Kata sandi berhasil diperbarui.");
      setMessageIsError(false);
    } catch (error: unknown) {
      setMessage(`Kata sandi gagal diperbarui: ${getErrorMessage(error)}`);
      setMessageIsError(true);
    } finally {
      setSaving(false);
    }
  }

  const fullName =
    typeof user?.user_metadata?.full_name === "string"
      ? user.user_metadata.full_name.trim()
      : "";
  const displayName = fullName || user?.email || "Pengguna";

  return (
    <div className="module-page profile-page">
      <div className="module-breadcrumb">
        <span>Beranda</span><ChevronRight size={14} /><strong>Profil</strong>
      </div>
      <section className="module-welcome profile-welcome">
        <div className="module-welcome-copy">
          <span className="section-eyebrow">AKUN PENGGUNA</span>
          <h1>Profil Saya</h1>
          <p>Kelola informasi akun dan kata sandi login Anda.</p>
        </div>
        <div className="module-art"><span><Users size={34} strokeWidth={1.6} /></span><i /><i /><i /></div>
      </section>

      {!user ? (
        <section className="profile-login-panel">
          <span className="attendance-icon"><ShieldCheck size={23} /></span>
          <h2>Masuk untuk membuka profil</h2>
          <p>Informasi akun dan ganti kata sandi hanya tersedia setelah login.</p>
          <button className="attendance-primary-button" type="button" onClick={onLogin}>
            Masuk <ArrowRight size={15} />
          </button>
        </section>
      ) : (
        <>
          <section className="section-block profile-account-card">
            <span className="profile-avatar" aria-hidden="true">
              {displayName.split(/\s+/).slice(0, 2).map((part) => part.charAt(0)).join("")}
            </span>
            <div>
              <span className="section-eyebrow">USERNAME LOGIN</span>
              <h2>{displayName}</h2>
              {user.email && <p>{user.email}</p>}
            </div>
          </section>

          <section className="announcement-editor profile-password-panel">
            <div className="announcement-editor-heading">
              <span className="module-info-icon"><LockKeyhole size={17} /></span>
              <div>
                <h2>Ganti kata sandi</h2>
                <p>Gunakan kata sandi baru minimal 8 karakter.</p>
              </div>
            </div>
            <form className="announcement-form" onSubmit={handlePasswordChange}>
              <label className="announcement-field">
                <span>Kata sandi baru</span>
                <input
                  name="password"
                  type="password"
                  minLength={8}
                  maxLength={72}
                  autoComplete="new-password"
                  placeholder="Minimal 8 karakter"
                  required
                />
              </label>
              <label className="announcement-field">
                <span>Konfirmasi kata sandi baru</span>
                <input
                  name="password_confirmation"
                  type="password"
                  minLength={8}
                  maxLength={72}
                  autoComplete="new-password"
                  placeholder="Ulangi kata sandi baru"
                  required
                />
              </label>
              {message && (
                <div className={messageIsError ? "login-message" : "announcement-success"} role={messageIsError ? "alert" : "status"}>
                  {message}
                </div>
              )}
              <button className="announcement-submit" type="submit" disabled={saving}>
                {saving ? "Memperbarui..." : "Ganti kata sandi"}
                {!saving && <ArrowRight size={16} />}
              </button>
            </form>
          </section>
        </>
      )}
    </div>
  );
}

function formatAttendanceDate(value: string) {
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Jakarta",
  }).format(new Date(`${value}T00:00:00+07:00`));
}

function formatAttendanceTime(value: string | null) {
  if (!value) return "—";
  return new Intl.DateTimeFormat("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Jakarta",
  }).format(new Date(value));
}

function AttendanceManager({
  user,
  authRole,
  onLogin,
}: {
  user: { id: string; email?: string } | null;
  authRole: UserRole | null;
  onLogin: () => void;
}) {
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [adminRecords, setAdminRecords] = useState<AttendanceAdminRecord[]>([]);
  const [loading, setLoading] = useState(Boolean(user));
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [messageIsError, setMessageIsError] = useState(false);

  useEffect(() => {
    if (!user || !supabase) {
      setLoading(false);
      setRecords([]);
      setAdminRecords([]);
      return;
    }

    let active = true;
    setLoading(true);
    setMessage("");
    const canRecordAttendance = isVillageApparatusRole(authRole);
    const isAdmin = authRole === "admin" || authRole === "superadmin";
    Promise.all([
      canRecordAttendance ? fetchAttendanceRecords() : Promise.resolve([]),
      isAdmin ? fetchAdminAttendanceRecords() : Promise.resolve([]),
    ])
      .then(([attendance, allAttendance]) => {
        if (!active) return;
        setRecords(attendance);
        setAdminRecords(allAttendance);
      })
      .catch((error: unknown) => {
        if (active) {
          setMessage(`Data absensi gagal dimuat: ${getErrorMessage(error)}`);
          setMessageIsError(true);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [user?.id, authRole]);

  async function verifyAndRecord(action: AttendanceAction) {
    if (!supabase || !isVillageApparatusRole(authRole)) return;
    setBusy(true);
    setMessage("");
    try {
      await submitAttendanceAction(action);
      const attendance = await fetchAttendanceRecords();
      setRecords(attendance);
      setAdminRecords([]);
      setMessage(action === "check_in" ? "Check-in berhasil dicatat." : "Check-out berhasil dicatat.");
      setMessageIsError(false);
    } catch (error: unknown) {
      setMessage(`Absensi gagal: ${getErrorMessage(error)}`);
      setMessageIsError(true);
    } finally {
      setBusy(false);
    }
  }

  const todayRecord = records.find((record) => record.work_date === getJakartaDateString());
  const nextAction: AttendanceAction | null = !todayRecord
    ? "check_in"
    : todayRecord.check_out
      ? null
      : "check_out";

  return (
    <div className="module-page attendance-page">
      <div className="module-breadcrumb">
        <span>Beranda</span><ChevronRight size={14} /><strong>Absensi</strong>
      </div>
      <section className="module-welcome attendance-welcome">
        <div className="module-welcome-copy">
          <span className="section-eyebrow">KEHADIRAN APARATUR DESA</span>
          <h1>Absensi Harian</h1>
          <p>Catat kehadiran aparatur harian tanpa merekam lokasi.</p>
          <div className="module-date"><CalendarDays size={15} /> {formatAttendanceDate(getJakartaDateString())}</div>
        </div>
        <div className="module-art"><span><ClipboardCheck size={34} strokeWidth={1.6} /></span><i /><i /><i /></div>
      </section>

      {!user ? (
        <section className="attendance-panel attendance-login-panel">
          <span className="attendance-icon"><ShieldCheck size={23} /></span>
          <h2>Masuk diperlukan</h2>
          <p>Silakan masuk dengan akun perangkat desa untuk mencatat kehadiran.</p>
          <button className="attendance-primary-button" onClick={onLogin}>
            Masuk <ArrowRight size={15} />
          </button>
        </section>
      ) : isVillageApparatusRole(authRole) ? (
        <>
          <div className="attendance-main-grid">
            <section className="attendance-panel attendance-today-panel">
              <div className="attendance-panel-heading">
                <div>
                  <span className="section-eyebrow">STATUS HARI INI</span>
                  <h2>{todayRecord ? (todayRecord.check_out ? "Absensi selesai" : "Sedang bertugas") : "Belum check-in"}</h2>
                </div>
                <span className={`attendance-status ${todayRecord ? "attendance-status-active" : ""}`}>
                  {todayRecord ? (todayRecord.check_out ? "LENGKAP" : "AKTIF") : "BELUM HADIR"}
                </span>
              </div>
              <div className="attendance-times">
                <div><span>Check-in</span><strong>{formatAttendanceTime(todayRecord?.check_in ?? null)}</strong></div>
                <div><span>Check-out</span><strong>{formatAttendanceTime(todayRecord?.check_out ?? null)}</strong></div>
              </div>
              {message && (
                <div className={`attendance-feedback ${messageIsError ? "attendance-feedback-error" : ""}`} role={messageIsError ? "alert" : "status"}>
                  {message}
                </div>
              )}
            </section>

            <section className="attendance-panel attendance-verify-panel">
              <div className="attendance-verify-heading">
                <span className="attendance-icon"><ShieldCheck size={22} /></span>
                <div>
                  <h2>Konfirmasi kehadiran</h2>
                  <p>Catat kehadiran menggunakan akun dengan role perangkat desa.</p>
                </div>
              </div>
              <p className="attendance-privacy-note">
                Absensi hanya mencatat waktu check-in dan check-out, tanpa koordinat atau data lokasi.
              </p>
              <button
                className="attendance-primary-button"
                disabled={busy || loading || !nextAction}
                onClick={() => nextAction && verifyAndRecord(nextAction)}
              >
                {busy ? "Mencatat..." : nextAction === "check_in" ? "Check-in" : nextAction === "check_out" ? "Check-out" : "Absensi hari ini lengkap"}
                {!busy && nextAction && <ArrowRight size={15} />}
              </button>
            </section>
          </div>

          <section className="attendance-panel attendance-history-panel">
            <div className="attendance-panel-heading">
              <div><span className="section-eyebrow">RIWAYAT PRIBADI</span><h2>Catatan kehadiran</h2></div>
              {loading && <span className="attendance-loading">Memuat...</span>}
            </div>
            {records.length === 0 && !loading ? (
              <p className="attendance-empty">Belum ada catatan kehadiran.</p>
            ) : (
              <div className="attendance-record-list">
                {records.map((record) => (
                  <div className="attendance-record" key={record.id}>
                    <span className="attendance-record-date"><CalendarDays size={15} />{formatAttendanceDate(record.work_date)}</span>
                    <span><small>Masuk</small><strong>{formatAttendanceTime(record.check_in)}</strong></span>
                    <span><small>Pulang</small><strong>{formatAttendanceTime(record.check_out)}</strong></span>
                  </div>
                ))}
              </div>
            )}
          </section>
        </>
      ) : authRole === "admin" || authRole === "superadmin" ? (
        <section className="attendance-panel attendance-admin-panel">
          <div className="attendance-panel-heading">
            <div>
              <span className="section-eyebrow">AKSES ADMIN</span>
              <h2>Riwayat absensi aparatur</h2>
            </div>
            {loading && <span className="attendance-loading">Memuat...</span>}
          </div>
          {message && (
            <div className={`attendance-feedback ${messageIsError ? "attendance-feedback-error" : ""}`} role={messageIsError ? "alert" : "status"}>
              {message}
            </div>
          )}
          {adminRecords.length === 0 && !loading ? (
            <p className="attendance-empty">Belum ada catatan absensi aparatur.</p>
          ) : (
            <div className="attendance-admin-list">
              {adminRecords.map((record) => (
                <article className="attendance-admin-record" key={record.id}>
                  <div>
                    <strong>{record.aparatur_member_name || "Nama belum diatur"}</strong>
                    <span>{roleLabels[record.role]}{record.aparatur_member_village ? ` · Desa ${record.aparatur_member_village}` : ""}</span>
                    <span>{formatAttendanceDate(record.work_date)}</span>
                  </div>
                  <span><small>Check-in</small><strong>{formatAttendanceTime(record.check_in)}</strong></span>
                  <span><small>Check-out</small><strong>{formatAttendanceTime(record.check_out)}</strong></span>
                </article>
              ))}
            </div>
          )}
        </section>
      ) : (
        <section className="attendance-panel attendance-login-panel">
          <span className="attendance-icon"><ShieldCheck size={23} /></span>
          <h2>Akses khusus aparatur</h2>
          <p>Akun Anda tidak memiliki akses untuk mencatat atau melihat absensi aparatur.</p>
        </section>
      )}
    </div>
  );
}

function Dashboard({
  data,
  loading,
  visibleModules,
  onChooseModule,
}: {
  data: DashboardData;
  loading: boolean;
  visibleModules: string[];
  onChooseModule: (module: string) => void;
}) {
  const pinnedNotice = data.announcements.find((item) => item.is_pinned) ?? data.announcements[0];
  const [selectedAnnouncement, setSelectedAnnouncement] = useState<Announcement | null>(null);
  const currentDate = new Date();
  const weekdayLabel = new Intl.DateTimeFormat("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(currentDate).toLocaleUpperCase("id-ID");

  return (
    <div className="dashboard">
      <section className="welcome-row">
        <div>
          <div className="eyebrow"><span className="eyebrow-line" /> {weekdayLabel}</div>
          <h1>Kinerja Desa Kabupaten Tuban <span className="wave">✦</span></h1>
          <p>Informasi dan layanan publik Kabupaten Tuban.</p>
        </div>
      </section>

      <BannerSlider onChooseModule={onChooseModule} />

      <section className="section-block main-menu-section">
        <SectionHeading eyebrow="KINERJA DESA KABUPATEN TUBAN" title="Menu utama" />
        <div className="quick-menu-grid">
          {navigation.slice(1).filter(({ label }) =>
            label !== "Pengguna" && visibleModules.includes(label),
          ).map(({ label, icon: Icon }, index) => (
            <button className="quick-menu-item" key={label} onClick={() => onChooseModule(label)}>
              <span className={`quick-icon quick-icon-${index % 8}`}><Icon size={22} strokeWidth={1.9} /></span>
              <span>{label}</span>
            </button>
          ))}
        </div>
      </section>

      <div className="content-grid">
        <section className="section-block announcement-card" id="pengumuman">
          <SectionHeading
            eyebrow="INFO TERBARU"
            title="Pengumuman"
            action="Semua pengumuman"
            onAction={() => onChooseModule("Pengumuman")}
          />
          {loading && <div className="loading-line">Memuat informasi...</div>}
          <div className="announcement-list">
            {data.announcements.slice(0, 3).map((item, index) => (
              <article
                className="announcement-item announcement-open"
                key={item.id}
                role="button"
                tabIndex={0}
                aria-label={`Buka pengumuman: ${item.title}`}
                onClick={() => setSelectedAnnouncement(item)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    setSelectedAnnouncement(item);
                  }
                }}
              >
                <div className={`announcement-date ${index === 0 ? "date-highlight" : ""}`}>
                  <strong>{new Date(`${item.published_at}T00:00:00`).getDate()}</strong>
                  <span>{new Intl.DateTimeFormat("id-ID", { month: "short" }).format(new Date(`${item.published_at}T00:00:00`))}</span>
                </div>
                {item.image_url && <img className="announcement-image" src={item.image_url} alt="" loading="lazy" />}
                <div className="announcement-copy">
                  <div className="announcement-meta"><span className="category-dot" />{item.category}{item.is_pinned && <span className="pinned-tag">PENTING</span>}</div>
                  <h3>{item.title}</h3>
                  <p>{item.body}</p>
                </div>
                <ChevronRight size={17} className="announcement-chevron" />
              </article>
            ))}
            {!loading && data.announcements.length === 0 && <EmptyState label="Belum ada pengumuman terbaru." />}
          </div>
          {pinnedNotice && <div className="announcement-foot"><span><ShieldCheck size={14} /> Informasi resmi Kabupaten Tuban</span><span>Terakhir diperbarui hari ini</span></div>}
        </section>

        <section className="section-block news-card" id="berita">
          <SectionHeading
            eyebrow="CERITA DARI DESA"
            title="Berita terbaru"
            action="Semua berita"
            onAction={() => onChooseModule("Berita")}
          />
          <div className="news-list">
            {data.news.slice(0, 3).map((item, index) => (
              <article
                className="news-item news-home-open"
                key={item.id}
                role="button"
                tabIndex={0}
                aria-label={`Buka berita: ${item.title}`}
                onClick={() => onChooseModule("Berita")}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    onChooseModule("Berita");
                  }
                }}
              >
                {item.image_url && <img src={item.image_url} alt="" className={`news-image news-image-${index}`} loading="lazy" />}
                <div className="news-copy">
                  <span className="news-category">{item.category}</span>
                  <h3>{item.title}</h3>
                  <div className="news-meta">{formatDate(item.published_at)} <span>·</span> {item.read_time} menit baca</div>
                </div>
                <ArrowUpRight size={15} className="news-arrow" />
              </article>
            ))}
            {!loading && data.news.length === 0 && <EmptyState label="Belum ada berita terbaru." />}
          </div>
        </section>
      </div>

      <section className="section-block umkm-section" id="umkm">
        <SectionHeading
          eyebrow="DARI WARGA, UNTUK KITA"
          title="Produk UMKM pilihan"
          action="Semua produk"
          onAction={() => onChooseModule("UMKM")}
        />
        <div className="product-grid">
          {data.products.slice(0, 3).map((product, index) => (
            <article className="product-card" key={product.id}>
              <div className="product-image-wrap">
                {product.image_url ? (
                  <img className={`product-image product-image-${index}`} src={product.image_url} alt={product.name} loading="lazy" />
                ) : (
                  <div className="product-image-placeholder"><ShoppingBag size={24} /></div>
                )}
                <span className="product-category">{product.category}</span>
              </div>
              <div className="product-info">
                <div className="product-seller"><span className="seller-dot" /> {product.seller_name}</div>
                <h3>{product.name}</h3>
                <div className="product-bottom"><strong>{formatRupiah(product.price)}</strong><button onClick={() => onChooseModule("UMKM")} aria-label={`Lihat detail ${product.name}`}><ArrowRight size={16} /></button></div>
              </div>
            </article>
          ))}
          {!loading && data.products.length === 0 && <EmptyState label="Belum ada produk UMKM." />}
        </div>
      </section>

      <section className="shift-banner" id="poskamling">
        <div className="shift-main">
          <div className="shift-icon"><Moon size={21} /></div>
          <div>
            <span className="shift-eyebrow"><span /> JADWAL MALAM INI</span>
            <h2>Piket Poskamling</h2>
            <p>Terima kasih sudah menjaga lingkungan tetap aman.</p>
          </div>
        </div>
        <div className="shift-schedule">
          {data.shifts.slice(0, 3).map((shift, index) => (
            <div className="shift-slot" key={shift.id}>
              <div className="shift-slot-time"><Clock3 size={14} /> {shift.shift_time}</div>
              <strong>{shift.neighborhood}</strong>
              <span>{shift.subdistrict} · Desa {shift.village} · Dusun {shift.hamlet}</span>
              <span>{shift.members.join(" · ")}</span>
              {index === 0 && <span className="shift-live">SEDANG BERJALAN</span>}
            </div>
          ))}
          {!loading && data.shifts.length === 0 && <div className="shift-empty">Belum ada jadwal piket malam ini.</div>}
        </div>
        <button
          className="shift-arrow"
          aria-label="Lihat jadwal piket"
          onClick={() => onChooseModule("Poskamling")}
        >
          <ArrowRight size={18} />
        </button>
      </section>

      <AnnouncementDetailDialog
        announcement={selectedAnnouncement}
        onClose={() => setSelectedAnnouncement(null)}
      />
    </div>
  );
}

function AnnouncementDetailDialog({
  announcement,
  onClose,
}: {
  announcement: Announcement | null;
  onClose: () => void;
}) {
  useEffect(() => {
    if (!announcement) return;

    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }

    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [announcement, onClose]);

  if (!announcement) return null;

  return (
    <div
      className="announcement-detail-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        className="announcement-detail-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="announcement-detail-title"
      >
        <button
          className="icon-button announcement-detail-close"
          type="button"
          aria-label="Tutup pengumuman"
          onClick={onClose}
        >
          <X size={19} />
        </button>
        <div className="announcement-detail-meta">
          <span className="announcement-detail-category">{announcement.category}</span>
          <span>{formatDate(announcement.published_at)}</span>
          {announcement.is_pinned && <span className="pinned-tag">PENTING</span>}
        </div>
        <h2 id="announcement-detail-title">{announcement.title}</h2>
        <p className="announcement-detail-body">{announcement.body}</p>
        {announcement.image_url && (
          <div className="announcement-detail-media">
            <img src={announcement.image_url} alt={announcement.title} />
            <a
              className="announcement-download"
              href={announcement.image_path
                ? getAnnouncementImageDownloadUrl(announcement.image_path)
                : announcement.image_url}
              download
              target="_blank"
              rel="noopener noreferrer"
            >
              <Download size={15} /> Unduh gambar
            </a>
          </div>
        )}
        {announcement.attachment_url && (
          <a
            className="announcement-download"
            href={announcement.attachment_path
              ? getAnnouncementFileDownloadUrl(announcement.attachment_path)
              : announcement.attachment_url}
            download={announcement.attachment_name || true}
            target="_blank"
            rel="noopener noreferrer"
          >
            <FileText size={15} />
            Unduh {announcement.attachment_name || "lampiran PDF"}
          </a>
        )}
      </section>
    </div>
  );
}

const bannerSlides = [
  {
    eyebrow: "LAYANAN KABUPATEN TUBAN",
    title: "Layanan desa, lebih mudah diakses",
    description: "Jelajahi berbagai layanan publik untuk seluruh warga Tuban.",
    action: "Jelajahi layanan",
    module: "Absensi",
    icon: Landmark,
  },
  {
    eyebrow: "KABAR DAN INFORMASI",
    title: "Informasi penting dari desa",
    description: "Ikuti pengumuman dan cerita terbaru dari wilayah sekitar.",
    action: "Baca pengumuman",
    module: "Pengumuman",
    icon: Megaphone,
  },
  {
    eyebrow: "DUKUNG USAHA LOKAL",
    title: "Produk lokal, kebanggaan Tuban",
    description: "Temukan produk UMKM dan dukung usaha warga desa.",
    action: "Lihat produk UMKM",
    module: "UMKM",
    icon: ShoppingBag,
  },
];

function BannerSlider({ onChooseModule }: { onChooseModule: (module: string) => void }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const activeSlide = bannerSlides[activeIndex];
  const Icon = activeSlide.icon;

  useEffect(() => {
    const timer = window.setInterval(() => {
      setActiveIndex((current) => (current + 1) % bannerSlides.length);
    }, 6000);
    return () => window.clearInterval(timer);
  }, []);

  function showSlide(index: number) {
    setActiveIndex((index + bannerSlides.length) % bannerSlides.length);
  }

  return (
    <section className={`banner-slider banner-slide-${activeIndex}`} aria-label="Banner informasi">
      <div className="banner-copy">
        <span className="banner-eyebrow"><span />{activeSlide.eyebrow}</span>
        <h2>{activeSlide.title}</h2>
        <p>{activeSlide.description}</p>
        <button className="banner-action" onClick={() => onChooseModule(activeSlide.module)}>
          {activeSlide.action}<ArrowRight size={15} />
        </button>
      </div>
      <div className="banner-art" aria-hidden="true">
        <div className="banner-orbit banner-orbit-one" />
        <div className="banner-orbit banner-orbit-two" />
        <div className="banner-art-icon"><Icon size={48} strokeWidth={1.5} /></div>
        <span className="banner-art-spark">✦</span>
      </div>
      <div className="banner-controls">
        <button aria-label="Banner sebelumnya" onClick={() => showSlide(activeIndex - 1)}><ChevronLeft size={15} /></button>
        <div className="banner-dots">
          {bannerSlides.map((slide, index) => (
            <button
              aria-label={`Tampilkan banner ${index + 1}: ${slide.title}`}
              aria-current={index === activeIndex}
              className={index === activeIndex ? "active" : ""}
              key={slide.title}
              onClick={() => showSlide(index)}
            />
          ))}
        </div>
        <button aria-label="Banner berikutnya" onClick={() => showSlide(activeIndex + 1)}><ChevronRight size={15} /></button>
      </div>
    </section>
  );
}

function SectionHeading({
  eyebrow,
  title,
  action,
  onAction,
}: {
  eyebrow: string;
  title: string;
  action?: string;
  onAction?: () => void;
}) {
  return (
    <div className="section-heading">
      <div><span className="section-eyebrow">{eyebrow}</span><h2>{title}</h2></div>
      {action && <button className="text-action" onClick={onAction}>{action}<ArrowRight size={15} /></button>}
    </div>
  );
}

function EmptyState({ label }: { label: string }) {
  return <div className="empty-state"><FileText size={18} /><span>{label}</span></div>;
}

function AnnouncementManager({
  canManage,
  onBack,
}: {
  canManage: boolean;
  onBack: () => void;
}) {
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [editingAnnouncement, setEditingAnnouncement] = useState<Announcement | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Announcement | null>(null);
  const [selectedAnnouncement, setSelectedAnnouncement] = useState<Announcement | null>(null);
  const today = new Date();
  const todayInputValue = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, "0"),
    String(today.getDate()).padStart(2, "0"),
  ].join("-");

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetchAnnouncements()
      .then((items) => {
        if (active) setAnnouncements(items);
      })
      .catch((error: unknown) => {
        if (active) setErrorMessage(`Pengumuman gagal dimuat: ${getErrorMessage(error)}`);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [refreshKey]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);
    const announcement: NewAnnouncement = {
      title: String(formData.get("title") ?? "").trim(),
      category: String(formData.get("category") ?? ""),
      body: String(formData.get("body") ?? "").trim(),
      published_at: String(formData.get("published_at") ?? ""),
      is_pinned: formData.get("is_pinned") === "on",
      image_url: editingAnnouncement?.image_url ?? null,
      image_path: editingAnnouncement?.image_path ?? null,
      attachment_url: editingAnnouncement?.attachment_url ?? null,
      attachment_path: editingAnnouncement?.attachment_path ?? null,
      attachment_name: editingAnnouncement?.attachment_name ?? null,
    };
    const imageValue = formData.get("image");
    const imageFile = imageValue instanceof File && imageValue.size > 0 ? imageValue : null;
    const attachmentValue = formData.get("attachment");
    const attachmentFile = attachmentValue instanceof File && attachmentValue.size > 0 ? attachmentValue : null;
    const removeCurrentImage = formData.get("remove_image") === "on";
    const removeCurrentAttachment = formData.get("remove_attachment") === "on";

    if (!announcement.title || !announcement.body) {
      setErrorMessage("Judul dan isi pengumuman wajib diisi.");
      return;
    }

    setSaving(true);
    setErrorMessage("");
    setSuccessMessage("");
    let uploadedImage: { path: string; url: string } | null = null;
    let uploadedAttachment: { path: string; url: string } | null = null;
    let announcementSaved = false;
    try {
      if (imageFile) {
        uploadedImage = await uploadAnnouncementImage(imageFile);
        announcement.image_path = uploadedImage.path;
        announcement.image_url = uploadedImage.url;
      } else if (removeCurrentImage) {
        announcement.image_path = null;
        announcement.image_url = null;
      }
      if (attachmentFile) {
        uploadedAttachment = await uploadAnnouncementFile(attachmentFile);
        announcement.attachment_path = uploadedAttachment.path;
        announcement.attachment_url = uploadedAttachment.url;
        announcement.attachment_name = attachmentFile.name;
      } else if (removeCurrentAttachment) {
        announcement.attachment_path = null;
        announcement.attachment_url = null;
        announcement.attachment_name = null;
      }

      if (editingAnnouncement) {
        await updateAnnouncement(editingAnnouncement.id, announcement);
      } else {
        await createAnnouncement(announcement);
      }
      announcementSaved = true;

      const oldImagePath = editingAnnouncement?.image_path;
      const cleanupWarnings: string[] = [];
      if (oldImagePath && oldImagePath !== announcement.image_path) {
        try {
          await deleteAnnouncementImage(oldImagePath);
        } catch (error: unknown) {
          cleanupWarnings.push(`gambar lama: ${getErrorMessage(error)}`);
        }
      }
      const oldAttachmentPath = editingAnnouncement?.attachment_path;
      if (oldAttachmentPath && oldAttachmentPath !== announcement.attachment_path) {
        try {
          await deleteAnnouncementFile(oldAttachmentPath);
        } catch (error: unknown) {
          cleanupWarnings.push(`lampiran lama: ${getErrorMessage(error)}`);
        }
      }
      if (cleanupWarnings.length > 0) {
        setErrorMessage(`Pengumuman tersimpan, tetapi ${cleanupWarnings.join(" dan ")} gagal dihapus.`);
      }

      form.reset();
      setEditingAnnouncement(null);
      setRefreshKey((current) => current + 1);
      setSuccessMessage(editingAnnouncement ? "Pengumuman berhasil diperbarui." : "Pengumuman berhasil diterbitkan.");
    } catch (error: unknown) {
      let message = `Pengumuman gagal disimpan: ${getErrorMessage(error)}`;
      if (uploadedImage && !announcementSaved) {
        try {
          await deleteAnnouncementImage(uploadedImage.path);
        } catch (cleanupError: unknown) {
          message += ` Gambar yang terunggah gagal dibersihkan: ${getErrorMessage(cleanupError)}`;
        }
      }
      if (uploadedAttachment && !announcementSaved) {
        try {
          await deleteAnnouncementFile(uploadedAttachment.path);
        } catch (cleanupError: unknown) {
          message += ` Lampiran yang terunggah gagal dibersihkan: ${getErrorMessage(cleanupError)}`;
        }
      }
      setErrorMessage(message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    setSaving(true);
    setErrorMessage("");
    setSuccessMessage("");
    try {
      await deleteAnnouncement(deleteTarget.id);
      const deleted = deleteTarget;
      if (editingAnnouncement?.id === deleteTarget.id) setEditingAnnouncement(null);
      setDeleteTarget(null);
      setRefreshKey((current) => current + 1);
      setSuccessMessage("Pengumuman berhasil dihapus.");
      const cleanupWarnings: string[] = [];
      if (deleted.image_path) {
        try {
          await deleteAnnouncementImage(deleted.image_path);
        } catch (error: unknown) {
          cleanupWarnings.push(`gambar: ${getErrorMessage(error)}`);
        }
      }
      if (deleted.attachment_path) {
        try {
          await deleteAnnouncementFile(deleted.attachment_path);
        } catch (error: unknown) {
          cleanupWarnings.push(`lampiran: ${getErrorMessage(error)}`);
        }
      }
      if (cleanupWarnings.length > 0) {
        setErrorMessage(`Pengumuman terhapus, tetapi ${cleanupWarnings.join(" dan ")} gagal dibersihkan.`);
      }
    } catch (error: unknown) {
      setErrorMessage(`Pengumuman gagal dihapus: ${getErrorMessage(error)}`);
      setDeleteTarget(null);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="announcement-manager">
      <div className="module-breadcrumb"><button onClick={onBack}>Beranda</button><ChevronRight size={14} /><strong>Pengumuman</strong></div>
      <section className="module-welcome">
        <div className="module-welcome-copy">
          <span className="section-eyebrow">INFORMASI RESMI</span>
          <h1>Pengumuman</h1>
          <p>Informasi dan agenda terbaru untuk warga Kabupaten Tuban.</p>
        </div>
        <div className="module-art"><span><Megaphone size={34} strokeWidth={1.6} /></span><i /><i /><i /></div>
      </section>

      {canManage ? (
        <section className="announcement-editor">
          <div className="announcement-editor-heading">
            <span className="module-info-icon"><Megaphone size={17} /></span>
            <div><h2>Tulis pengumuman</h2><p>Pengumuman ini akan ditampilkan kepada warga Kabupaten Tuban.</p></div>
          </div>
          <form className="announcement-form" key={editingAnnouncement?.id ?? "new"} onSubmit={handleSubmit}>
            <label className="announcement-field">
              <span>Judul</span>
              <input name="title" type="text" maxLength={150} defaultValue={editingAnnouncement?.title ?? ""} placeholder="Contoh: Jadwal pelayanan kantor desa" required />
            </label>
            <div className="announcement-fields-row">
              <label className="announcement-field">
                <span>Kategori</span>
                <select name="category" defaultValue={editingAnnouncement?.category ?? "Informasi"}>
                  <option>Informasi</option>
                  <option>Kegiatan</option>
                  <option>Pelayanan</option>
                  <option>Keamanan</option>
                </select>
              </label>
              <label className="announcement-field">
                <span>Tanggal terbit</span>
                <input name="published_at" type="date" defaultValue={editingAnnouncement?.published_at ?? todayInputValue} required />
              </label>
            </div>
            <label className="announcement-field">
              <span>Isi pengumuman</span>
              <textarea name="body" rows={4} defaultValue={editingAnnouncement?.body ?? ""} placeholder="Tuliskan informasi yang perlu diketahui warga..." required />
            </label>
            <label className="announcement-field">
              <span>Gambar (opsional)</span>
              <input name="image" type="file" accept="image/jpeg,image/png,image/webp" />
              <small className="announcement-hint">JPG, PNG, atau WebP · maksimal 5 MB</small>
            </label>
            {editingAnnouncement?.image_url && (
              <div className="announcement-image-preview">
                <img src={editingAnnouncement.image_url} alt="Gambar pengumuman saat ini" />
                <span>Gambar saat ini</span>
              </div>
            )}
            {editingAnnouncement?.image_url && (
              <label className="announcement-pin">
                <input name="remove_image" type="checkbox" />
                <span>Hapus gambar saat ini</span>
              </label>
            )}
            <label className="announcement-field">
              <span>Lampiran dokumen PDF (opsional)</span>
              <input name="attachment" type="file" accept=".pdf,application/pdf" />
              <small className="announcement-hint">PDF · maksimal 5 MB</small>
            </label>
            {editingAnnouncement?.attachment_url && (
              <div className="announcement-current-attachment">
                <a className="announcement-attachment" href={editingAnnouncement.attachment_url} target="_blank" rel="noopener noreferrer">
                  <FileText size={14} />{editingAnnouncement.attachment_name || "Buka lampiran PDF"}
                </a>
                <span>Lampiran saat ini</span>
              </div>
            )}
            {editingAnnouncement?.attachment_url && (
              <label className="announcement-pin">
                <input name="remove_attachment" type="checkbox" />
                <span>Hapus lampiran saat ini</span>
              </label>
            )}
            <label className="announcement-pin">
              <input name="is_pinned" type="checkbox" defaultChecked={editingAnnouncement?.is_pinned ?? false} />
              <span>Tandai sebagai pengumuman penting</span>
            </label>
            {errorMessage && <div className="login-message" role="alert">{errorMessage}</div>}
            {successMessage && <div className="announcement-success" role="status">{successMessage}</div>}
            <div className="announcement-form-actions">
              {editingAnnouncement && (
                <button
                  className="announcement-cancel-edit"
                  type="button"
                  onClick={() => {
                    setEditingAnnouncement(null);
                    setErrorMessage("");
                    setSuccessMessage("");
                  }}
                >
                  Batal mengubah
                </button>
              )}
              <button className="announcement-submit" type="submit" disabled={saving}>
                {saving ? "Menyimpan..." : editingAnnouncement ? "Simpan perubahan" : "Terbitkan pengumuman"}
                {!saving && <ArrowRight size={16} />}
              </button>
            </div>
          </form>
        </section>
      ) : (
        <div className="announcement-readonly"><ShieldCheck size={17} /><span>Masuk dengan akun admin untuk mengisi pengumuman.</span></div>
      )}

      <section className="section-block announcement-history">
        <SectionHeading eyebrow="INFORMASI TERBARU" title="Daftar pengumuman" />
        {loading && <div className="loading-line">Memuat pengumuman...</div>}
        <div className="announcement-list">
          {announcements.map((item, index) => (
            <article className="announcement-item" key={item.id}>
              <button
                className="announcement-item-open"
                type="button"
                aria-label={`Buka pengumuman: ${item.title}`}
                onClick={() => setSelectedAnnouncement(item)}
              >
                <div className={`announcement-date ${index === 0 ? "date-highlight" : ""}`}>
                  <strong>{new Date(`${item.published_at}T00:00:00`).getDate()}</strong>
                  <span>{new Intl.DateTimeFormat("id-ID", { month: "short" }).format(new Date(`${item.published_at}T00:00:00`))}</span>
                </div>
                {item.image_url && <img className="announcement-image" src={item.image_url} alt="" loading="lazy" />}
                <div className="announcement-copy">
                  <div className="announcement-meta"><span className="category-dot" />{item.category}{item.is_pinned && <span className="pinned-tag">PENTING</span>}</div>
                  <h3>{item.title}</h3>
                  <p>{item.body}</p>
                </div>
                <ChevronRight size={17} className="announcement-chevron" />
              </button>
              {item.attachment_url && (
                <a
                  className="announcement-attachment"
                  href={item.attachment_path
                    ? getAnnouncementFileDownloadUrl(item.attachment_path)
                    : item.attachment_url}
                  download={item.attachment_name || true}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <FileText size={13} />{item.attachment_name || "Unduh lampiran"}
                </a>
              )}
              {canManage && (
                <div className="announcement-item-actions">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingAnnouncement(item);
                      setErrorMessage("");
                      setSuccessMessage("");
                    }}
                  >
                    Ubah
                  </button>
                  <button type="button" className="danger" onClick={() => setDeleteTarget(item)}>
                    Hapus
                  </button>
                </div>
              )}
            </article>
          ))}
          {!loading && announcements.length === 0 && <EmptyState label="Belum ada pengumuman." />}
        </div>
      </section>

      <AnnouncementDetailDialog
        announcement={selectedAnnouncement}
        onClose={() => setSelectedAnnouncement(null)}
      />

      {deleteTarget && (
        <div className="announcement-confirm" role="alertdialog" aria-labelledby="delete-announcement-title">
          <div>
            <h2 id="delete-announcement-title">Hapus pengumuman?</h2>
            <p>“{deleteTarget.title}” akan dihapus dan tidak dapat dipulihkan.</p>
          </div>
          <div className="announcement-confirm-actions">
            <button type="button" onClick={() => setDeleteTarget(null)} disabled={saving}>Batal</button>
            <button type="button" className="danger" onClick={handleDelete} disabled={saving}>
              {saving ? "Menghapus..." : "Hapus"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function RoleAccessSettings({
  currentRole,
  onPermissionChanged,
  onBack,
}: {
  currentRole: UserRole;
  onPermissionChanged: (
    role: UserRole,
    module: string,
    enabled: boolean,
  ) => void;
  onBack: () => void;
}) {
  const [permissions, setPermissions] = useState<RolePermission[]>([]);
  const [selectedRole, setSelectedRole] = useState<UserRole>("kepala_desa");
  const [loading, setLoading] = useState(true);
  const [savingModule, setSavingModule] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    setErrorMessage("");
    fetchRolePermissions()
      .then((items) => {
        if (active) setPermissions(items);
      })
      .catch((error: unknown) => {
        if (active) {
          setErrorMessage(`Hak akses gagal dimuat: ${getErrorMessage(error)}`);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  function isModuleEnabled(module: string) {
    return (
      permissions.find(
        (permission) =>
          permission.role === selectedRole && permission.module === module,
      )?.enabled ?? true
    );
  }

  async function handleToggle(module: string) {
    const enabled = !isModuleEnabled(module);
    setSavingModule(module);
    setErrorMessage("");
    setSuccessMessage("");
    try {
      await setRolePermission(selectedRole, module, enabled);
      if (selectedRole === currentRole) {
        onPermissionChanged(selectedRole, module, enabled);
      }
      setPermissions((current) => {
        const existing = current.find(
          (permission) =>
            permission.role === selectedRole && permission.module === module,
        );
        if (existing) {
          return current.map((permission) =>
            permission.role === selectedRole && permission.module === module
              ? { ...permission, enabled }
              : permission,
          );
        }
        return [...current, { role: selectedRole, module, enabled }];
      });
      setSuccessMessage(
        `Hak akses ${module} untuk ${roleLabels[selectedRole]} berhasil diperbarui.`,
      );
    } catch (error: unknown) {
      setErrorMessage(`Hak akses gagal disimpan: ${getErrorMessage(error)}`);
    } finally {
      setSavingModule("");
    }
  }

  return (
    <div className="announcement-manager role-access-page">
      <div className="module-breadcrumb">
        <button type="button" onClick={onBack}>Beranda</button>
        <ChevronRight size={14} />
        <strong>Pengaturan</strong>
      </div>
      <section className="module-welcome role-access-welcome">
        <div className="module-welcome-copy">
          <span className="section-eyebrow">PENGATURAN HAK AKSES</span>
          <h1>Hak Akses Peran</h1>
          <p>Aktifkan atau nonaktifkan akses sidebar untuk setiap peran pengguna.</p>
        </div>
        <div className="module-art"><span><Settings size={34} strokeWidth={1.6} /></span><i /><i /><i /></div>
      </section>

      <section className="announcement-editor role-access-editor">
        <div className="announcement-editor-heading">
          <span className="module-info-icon"><ShieldCheck size={17} /></span>
          <div>
            <h2>Pengaturan akses sidebar</h2>
            <p>Pilih peran, lalu gunakan tombol Aktif atau Tidak Aktif pada setiap menu.</p>
          </div>
        </div>
        <label className="announcement-field role-access-role">
          <span>Peran pengguna</span>
          <select
            value={selectedRole}
            onChange={(event) => {
              if (isUserRole(event.target.value)) setSelectedRole(event.target.value);
            }}
          >
            {roleOptions.map(({ value, label }) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        </label>

        {errorMessage && <div className="login-message" role="alert">{errorMessage}</div>}
        {successMessage && <div className="role-access-success" role="status">{successMessage}</div>}
        {loading ? (
          <div className="loading-line">Memuat hak akses...</div>
        ) : (
          <div className="role-access-grid">
            {permissionModules.map((module) => {
              const enabled = isModuleEnabled(module);
              return (
                <article className="role-access-card" key={module}>
                  <div>
                    <strong>{module}</strong>
                    <span>{enabled ? "Akses aktif" : "Akses tidak aktif"}</span>
                  </div>
                  <button
                    type="button"
                    className={`role-access-toggle ${enabled ? "active" : ""}`}
                    aria-pressed={enabled}
                    disabled={savingModule === module}
                    onClick={() => handleToggle(module)}
                  >
                    <span />
                    {savingModule === module ? "Menimpan..." : enabled ? "Aktif" : "Tidak Aktif"}
                  </button>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

type UserImportPreviewRow = UserImportCsvRow & {
  resolvedRole: UserRole | null;
  errors: string[];
  mappedSubdistrict: string | null;
  mappedVillage: string | null;
  bpdMember: (typeof bpdRecords)[number] | null;
  aparaturMember: (typeof aparaturRecords)[number] | null;
};

function normalizeMemberLookupValue(value: string) {
  return value
    .normalize("NFKC")
    .replace(/[\u200B-\u200D\uFEFF]/g, "")
    .replace(/[‘’‛]/g, "'")
    .replace(/\s+/g, " ")
    .trim()
    .toLocaleLowerCase("id-ID");
}

function findAparaturMember(name: string, village: string) {
  const normalizedName = normalizeMemberLookupValue(name);
  const normalizedVillage = normalizeMemberLookupValue(village);
  if (!normalizedName || !normalizedVillage) return null;

  return aparaturRecords.find(
    (member) =>
      normalizeMemberLookupValue(member.name) === normalizedName &&
      normalizeMemberLookupValue(member.village) === normalizedVillage,
  ) ?? null;
}

function aparaturPositionForRole(role: UserRole) {
  const positions: Partial<Record<UserRole, string>> = {
    kepala_desa: "Kepala Desa",
    sekretaris_desa: "Sekretaris Desa",
    kaur_keuangan: "Kaur Keuangan",
    kaur_perencanaan: "Kaur Perencanaan",
    kaur_tata_usaha_dan_umum: "Kaur Tata Usaha dan Umum",
    kasi_pemerintahan: "Kasi Pemerintahan",
    kasi_kesejahteraan: "Kasi Kesejahteraan",
    kasi_pelayanan: "Kasi Pelayanan",
  };
  return positions[role] ?? null;
}

function getScopedAparaturRecords(
  subdistrict: string,
  village: string,
  role: UserRole | null,
) {
  if (!role) return [];
  const position = aparaturPositionForRole(role);
  if (!position) {
    return aparaturRecords
      .map((member, index) => ({ member, index }))
      .filter(({ member }) =>
        (!subdistrict || normalizeMemberLookupValue(member.subdistrict) === normalizeMemberLookupValue(subdistrict)) &&
        (!village || normalizeMemberLookupValue(member.village) === normalizeMemberLookupValue(village)),
      );
  }

  return aparaturRecords
    .map((member, index) => ({ member, index }))
    .filter(({ member }) =>
      normalizeMemberLookupValue(member.position) === normalizeMemberLookupValue(position) &&
      (!subdistrict || normalizeMemberLookupValue(member.subdistrict) === normalizeMemberLookupValue(subdistrict)) &&
      (!village || normalizeMemberLookupValue(member.village) === normalizeMemberLookupValue(village)),
    );
}

function prepareUserImportPreview(
  rows: UserImportCsvRow[],
  users: ManagedUser[],
  data: DashboardData,
): UserImportPreviewRow[] {
  const existingEmails = new Set(users.map((user) => user.email.trim().toLowerCase()));
  const seenEmails = new Set<string>();

  return rows.map((row) => {
    const errors: string[] = [];
    const fullName = row.full_name.trim();
    const email = row.email.trim().toLowerCase();
    const normalizedRole = row.role.trim().toLocaleLowerCase("id-ID");
    const resolvedRole = isUserRole(normalizedRole)
      ? normalizedRole
      : roleOptions.find((option) => option.label.toLocaleLowerCase("id-ID") === normalizedRole)?.value ?? null;
    let mappedSubdistrict: string | null = null;
    let mappedVillage: string | null = null;
    let bpdMember: (typeof bpdRecords)[number] | null = null;
    let aparaturMember: (typeof aparaturRecords)[number] | null = null;

    if (!fullName) errors.push("Nama wajib diisi.");
    if (fullName.length > 100) errors.push("Nama melebihi 100 karakter.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) {
      errors.push("Email tidak valid.");
    }
    if (existingEmails.has(email)) errors.push("Email sudah digunakan akun lain.");
    if (seenEmails.has(email)) errors.push("Email berulang di dalam file.");
    if (email) seenEmails.add(email);
    if (!resolvedRole) errors.push(`Peran "${row.role}" tidak dikenal.`);

    if (resolvedRole && requiresRegionalScope(resolvedRole)) {
      const subdistrict = data.subdistricts.find(
        (item) => item.name.toLocaleLowerCase("id-ID") === row.scope_subdistrict.toLocaleLowerCase("id-ID"),
      );
      if (!subdistrict) {
        errors.push("Kecamatan tidak ditemukan.");
      } else {
        mappedSubdistrict = subdistrict.name;
      }

      if (!isSubdistrictScopeRole(resolvedRole)) {
        const village = data.villages.find(
          (item) =>
            item.name.toLocaleLowerCase("id-ID") === row.scope_village.toLocaleLowerCase("id-ID") &&
            item.subdistrict_name.toLocaleLowerCase("id-ID") === row.scope_subdistrict.toLocaleLowerCase("id-ID"),
        );
        if (!village) {
          errors.push("Desa tidak ditemukan di Kecamatan tersebut.");
        } else {
          mappedVillage = village.name;
        }
      }
    }

    if (resolvedRole === "kepala_dusun" && (!row.scope_hamlet || row.scope_hamlet.length > 100)) {
      errors.push("Dusun wajib diisi dan maksimal 100 karakter.");
    }
    if (resolvedRole === "bpd") {
      bpdMember = bpdRecords.find(
        (member) =>
          normalizeMemberLookupValue(member.name) === normalizeMemberLookupValue(row.bpd_member_name) &&
          normalizeMemberLookupValue(member.village) === normalizeMemberLookupValue(row.bpd_member_village),
      ) ?? null;
      if (!bpdMember) errors.push("Pasangan nama dan desa anggota BPD tidak ditemukan.");
    }
    if (resolvedRole && isVillageApparatusRole(resolvedRole)) {
      const hasApparatusPair = row.aparatur_member_name || row.aparatur_member_village;
      aparaturMember = hasApparatusPair
        ? findAparaturMember(row.aparatur_member_name, row.aparatur_member_village)
        : findAparaturMember(fullName, row.scope_village);
      if (!aparaturMember) {
        errors.push(
          "Pasangan nama dan desa aparatur tidak ditemukan. Periksa kolom aparatur_member_name dan aparatur_member_village.",
        );
      }
    }

    return {
      ...row,
      full_name: fullName,
      email,
      resolvedRole,
      errors,
      mappedSubdistrict,
      mappedVillage,
      bpdMember,
      aparaturMember,
    };
  });
}

function UserManagement({
  data,
  onBack,
}: {
  data: DashboardData;
  onBack: () => void;
}) {
  const [saving, setSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [inviteRole, setInviteRole] = useState<UserRole>("kepala_desa");
  const [scopeSubdistrict, setScopeSubdistrict] = useState("");
  const [scopeVillage, setScopeVillage] = useState("");
  const [inviteAparaturMemberIndex, setInviteAparaturMemberIndex] = useState("");
  const [users, setUsers] = useState<ManagedUser[]>([]);
  const [usersLoading, setUsersLoading] = useState(true);
  const [usersError, setUsersError] = useState("");
  const [usersMessage, setUsersMessage] = useState("");
  const [usersRefreshKey, setUsersRefreshKey] = useState(0);
  const [editingUser, setEditingUser] = useState<ManagedUser | null>(null);
  const [editSaving, setEditSaving] = useState(false);
  const [editRole, setEditRole] = useState<UserRole | null>(null);
  const [editScopeSubdistrict, setEditScopeSubdistrict] = useState("");
  const [editScopeVillage, setEditScopeVillage] = useState("");
  const [editBpdMemberIndex, setEditBpdMemberIndex] = useState("");
  const [editAparaturMemberIndex, setEditAparaturMemberIndex] = useState("");
  const [statusTarget, setStatusTarget] = useState<ManagedUser | null>(null);
  const [userActionId, setUserActionId] = useState("");
  const [usersPage, setUsersPage] = useState(1);
  const [usersSearch, setUsersSearch] = useState("");
  const [usersRoleFilter, setUsersRoleFilter] = useState<"all" | "no_role" | UserRole>("all");
  const [usersStatusFilter, setUsersStatusFilter] = useState<"all" | "active" | "inactive">("all");
  const [usersSubdistrictFilter, setUsersSubdistrictFilter] = useState("");
  const [usersVillageFilter, setUsersVillageFilter] = useState("");
  const usersPerPage = 10;
  const importFileInputRef = useRef<HTMLInputElement>(null);
  const [importPreview, setImportPreview] = useState<UserImportPreviewRow[] | null>(null);
  const [importPassword, setImportPassword] = useState("");
  const [importBusy, setImportBusy] = useState(false);
  const [importError, setImportError] = useState("");
  const normalizedUserSearch = usersSearch.trim().toLocaleLowerCase("id-ID");
  const filteredUsers = users.filter((user) => {
    const searchableScope = [
      user.scope_subdistrict,
      user.scope_village,
      user.scope_hamlet,
      user.bpd_member_name,
      user.bpd_member_village,
      user.aparatur_member_name,
      user.aparatur_member_village,
    ].filter(Boolean).join(" ").toLocaleLowerCase("id-ID");
    const matchesSearch =
      !normalizedUserSearch ||
      [user.display_name, user.email, user.role ? roleLabels[user.role] : "belum memiliki role", searchableScope]
        .join(" ")
        .toLocaleLowerCase("id-ID")
        .includes(normalizedUserSearch);
    const matchesRole =
      usersRoleFilter === "all" ||
      (usersRoleFilter === "no_role" ? user.role === null : user.role === usersRoleFilter);
    const matchesStatus =
      usersStatusFilter === "all" ||
      (usersStatusFilter === "active" ? user.is_active : !user.is_active);
    const matchesSubdistrict =
      !usersSubdistrictFilter ||
      normalizeMemberLookupValue(user.scope_subdistrict ?? "") === normalizeMemberLookupValue(usersSubdistrictFilter);
    const matchesVillage =
      !usersVillageFilter ||
      normalizeMemberLookupValue(user.scope_village ?? "") === normalizeMemberLookupValue(usersVillageFilter);
    return matchesSearch && matchesRole && matchesStatus && matchesSubdistrict && matchesVillage;
  });
  const usersPageCount = Math.ceil(filteredUsers.length / usersPerPage);
  const currentUsersPage = Math.min(usersPage, Math.max(usersPageCount, 1));
  const visibleUsers = filteredUsers.slice(
    (currentUsersPage - 1) * usersPerPage,
    currentUsersPage * usersPerPage,
  );
  const filteredScopeVillages = data.villages.filter(
    (village) => village.subdistrict_name === scopeSubdistrict,
  );
  const filteredEditScopeVillages = data.villages.filter(
    (village) => village.subdistrict_name === editScopeSubdistrict,
  );
  const filteredUserVillages = data.villages.filter(
    (village) => village.subdistrict_name === usersSubdistrictFilter,
  );
  const filteredInviteAparatur = getScopedAparaturRecords(
    scopeSubdistrict,
    scopeVillage,
    inviteRole,
  );
  const filteredEditAparatur = getScopedAparaturRecords(
    editScopeSubdistrict,
    editScopeVillage,
    editRole,
  );

  useEffect(() => {
    let active = true;
    setUsersLoading(true);
    setUsersError("");
    fetchManagedUsers()
      .then((items) => {
        if (active) setUsers(items);
      })
      .catch((error: unknown) => {
        if (active) {
          setUsersError(`Daftar pengguna gagal dimuat: ${getErrorMessage(error)}`);
        }
      })
      .finally(() => {
        if (active) setUsersLoading(false);
      });

    return () => {
      active = false;
    };
  }, [usersRefreshKey]);

  useEffect(() => {
    setUsersPage(1);
  }, [
    usersSearch,
    usersRoleFilter,
    usersStatusFilter,
    usersSubdistrictFilter,
    usersVillageFilter,
  ]);

  function handleExportUsers() {
    const date = new Date().toISOString().slice(0, 10);
    const usersWithApparatusMembers = filteredUsers.map((user) => {
      if (
        !isVillageApparatusRole(user.role) ||
        user.aparatur_member_name?.trim() ||
        user.aparatur_member_village?.trim()
      ) {
        return user;
      }

      const member = findAparaturMember(user.display_name, user.scope_village ?? "");
      return member
        ? {
            ...user,
            aparatur_member_name: member.name,
            aparatur_member_village: member.village,
          }
        : user;
    });
    downloadCsvFile(`daftar-pengguna-${date}.csv`, createUsersCsv(usersWithApparatusMembers));
  }

  function handleDownloadImportTemplate() {
    downloadCsvFile("template-impor-pengguna.csv", createUserImportCsvTemplate());
  }

  async function handleImportFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    setImportError("");
    setUsersMessage("");
    setImportPassword("");
    setImportPreview(null);
    if (!file.name.toLowerCase().endsWith(".csv")) {
      setImportError("Pilih file berformat CSV.");
      return;
    }

    try {
      const rows = parseUserImportCsv(await file.text());
      if (rows.length === 0) throw new Error("File CSV belum berisi data pengguna.");
      setImportPreview(prepareUserImportPreview(rows, users, data));
    } catch (error: unknown) {
      setImportError(`File impor gagal dibaca: ${getErrorMessage(error)}`);
    }
  }

  async function handleImportUsers(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!supabase || !importPreview || importBusy) return;
    if (importPassword.length < 8 || importPassword.length > 72) {
      setImportError("Password awal harus terdiri dari 8 sampai 72 karakter.");
      return;
    }

    const validRows = importPreview.filter((row) => row.errors.length === 0);
    if (validRows.length === 0) {
      setImportError("Tidak ada baris valid yang dapat diimpor.");
      return;
    }

    setImportBusy(true);
    setImportError("");
    setUsersMessage("");
    const failures = importPreview
      .filter((row) => row.errors.length > 0)
      .map((row) => `Baris ${row.rowNumber}: ${row.errors.join(" ")}`);
    let createdCount = 0;

    for (const row of validRows) {
      if (!row.resolvedRole) continue;
      try {
        const { data: response, error } = await supabase.functions.invoke("admin-invite-user", {
          body: {
            email: row.email,
            fullName: row.full_name,
            password: importPassword,
            role: row.resolvedRole,
            scopeSubdistrict: row.mappedSubdistrict,
            scopeVillage: row.mappedVillage,
            scopeHamlet: row.resolvedRole === "kepala_dusun" ? row.scope_hamlet : null,
            bpdMemberName: row.bpdMember?.name ?? null,
            bpdMemberVillage: row.bpdMember?.village ?? null,
            aparaturMemberName: row.aparaturMember?.name ?? null,
            aparaturMemberVillage: row.aparaturMember?.village ?? null,
          },
        });
        if (error) throw error;
        if (typeof response?.message !== "string") {
          throw new Error("Fungsi penambahan pengguna tidak mengembalikan konfirmasi.");
        }
        createdCount += 1;
      } catch (error: unknown) {
        failures.push(`Baris ${row.rowNumber}: ${await getFunctionErrorMessage(error)}`);
      }
    }

    setImportBusy(false);
    setImportPreview(null);
    setImportPassword("");
    if (createdCount > 0) {
      setUsersMessage(`${createdCount} akun berhasil ditambahkan.`);
      setUsersRefreshKey((current) => current + 1);
    }
    setImportError(
      failures.length > 0
        ? `Baris yang dilewati atau gagal:\n${failures.join("\n")}`
        : "",
    );
    if (createdCount === 0 && failures.length === 0) {
      setImportError("Tidak ada akun baru yang berhasil ditambahkan.");
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!supabase) {
      setErrorMessage("Konfigurasi Supabase belum tersedia.");
      return;
    }

    const form = event.currentTarget;
    const formData = new FormData(form);
    const email = String(formData.get("email") ?? "").trim();
    const fullName = String(formData.get("full_name") ?? "").trim();
    const password = String(formData.get("password") ?? "");
    const passwordConfirmation = String(formData.get("password_confirmation") ?? "");
    const roleValue = String(formData.get("role") ?? "");
    if (!isUserRole(roleValue)) {
      setErrorMessage("Peran akun tidak valid.");
      return;
    }
    const role: UserRole = roleValue;
    const scopeHamlet = String(formData.get("scope_hamlet") ?? "").trim();
    const subdistrictOnly = isSubdistrictScopeRole(role);
    const hasRegionalScope = requiresRegionalScope(role);
    if (hasRegionalScope && (!scopeSubdistrict || (!subdistrictOnly && !scopeVillage))) {
      setErrorMessage(
        subdistrictOnly
          ? "Pilih Kecamatan untuk akses wilayah akun."
          : "Pilih Kecamatan dan Desa untuk akses wilayah akun.",
      );
      return;
    }
    if (role === "kepala_dusun" && !scopeHamlet) {
      setErrorMessage("Dusun wajib diisi untuk peran Kepala Dusun.");
      return;
    }
    if (password.length < 8 || password.length > 72) {
      setErrorMessage("Kata sandi wajib 8 sampai 72 karakter.");
      return;
    }
    if (password !== passwordConfirmation) {
      setErrorMessage("Konfirmasi kata sandi tidak sama.");
      return;
    }
    let bpdMember: (typeof bpdRecords)[number] | null = null;
    let aparaturMember: (typeof aparaturRecords)[number] | null = null;
    if (role === "bpd") {
      const memberIndexValue = String(formData.get("bpd_member_index") ?? "");
      const memberIndex = Number(memberIndexValue);
      if (
        !memberIndexValue ||
        !Number.isInteger(memberIndex) ||
        memberIndex < 0 ||
        !bpdRecords[memberIndex]
      ) {
        setErrorMessage("Pilih anggota BPD yang akan ditautkan ke akun ini.");
        return;
      }
      bpdMember = bpdRecords[memberIndex];
    }
    if (isVillageApparatusRole(role)) {
      const memberIndexValue = String(formData.get("aparatur_member_index") ?? "");
      const memberIndex = Number(memberIndexValue);
      if (
        !memberIndexValue ||
        !Number.isInteger(memberIndex) ||
        memberIndex < 0 ||
        !aparaturRecords[memberIndex]
      ) {
        setErrorMessage("Pilih aparatur yang akan ditautkan ke akun ini.");
        return;
      }
      aparaturMember = aparaturRecords[memberIndex];
    }

    setSaving(true);
    setErrorMessage("");
    setSuccessMessage("");
    try {
      const { data, error } = await supabase.functions.invoke("admin-invite-user", {
        body: {
          email,
          fullName,
          password,
          role,
          scopeSubdistrict: hasRegionalScope ? scopeSubdistrict : null,
          scopeVillage: hasRegionalScope && !subdistrictOnly ? scopeVillage : null,
          scopeHamlet: role === "kepala_dusun" ? scopeHamlet : null,
          bpdMemberName: bpdMember?.name ?? null,
          bpdMemberVillage: bpdMember?.village ?? null,
          aparaturMemberName: aparaturMember?.name ?? null,
          aparaturMemberVillage: aparaturMember?.village ?? null,
        },
      });
      if (error) throw error;

      const response = data as { message?: unknown } | null;
      if (typeof response?.message !== "string") {
        throw new Error("Fungsi penambahan pengguna tidak mengembalikan konfirmasi.");
      }

      setSuccessMessage(response.message);
      form.reset();
      setInviteRole("kepala_desa");
      setScopeSubdistrict("");
      setScopeVillage("");
      setUsersRefreshKey((current) => current + 1);
    } catch (error: unknown) {
      let message = getErrorMessage(error);
      if (typeof error === "object" && error !== null && "context" in error && error.context instanceof Response) {
        const responseBody: unknown = await error.context.clone().json().catch(() => null);
        if (
          typeof responseBody === "object" &&
          responseBody !== null &&
          "error" in responseBody &&
          typeof responseBody.error === "string"
        ) {
          message = responseBody.error;
        }
      }
      setErrorMessage(`Pengguna gagal ditambahkan: ${message}`);
    } finally {
      setSaving(false);
    }
  }

  function startEditingUser(user: ManagedUser) {
    setEditingUser(user);
    setEditRole(user.role);
    setEditScopeSubdistrict(user.scope_subdistrict ?? "");
    setEditScopeVillage(user.scope_village ?? "");
    const bpdMemberIndex = bpdRecords.findIndex(
      (member) => member.name === user.bpd_member_name && member.village === user.bpd_member_village,
    );
    const aparaturMemberIndex = aparaturRecords.findIndex(
      (member) => member.name === user.aparatur_member_name && member.village === user.aparatur_member_village,
    );
    setEditBpdMemberIndex(bpdMemberIndex >= 0 ? String(bpdMemberIndex) : "");
    setEditAparaturMemberIndex(aparaturMemberIndex >= 0 ? String(aparaturMemberIndex) : "");
    setUsersError("");
  }

  async function handleUpdateUser(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!supabase || !editingUser) {
      setUsersError("Konfigurasi Supabase belum tersedia.");
      return;
    }

    const formData = new FormData(event.currentTarget);
    const fullName = String(formData.get("edit_full_name") ?? "").trim();
    const email = String(formData.get("edit_email") ?? "").trim();
    const roleValue = String(formData.get("edit_role") ?? "");
    const scopeHamlet = String(formData.get("edit_scope_hamlet") ?? "").trim();
    if (!isUserRole(roleValue)) {
      setUsersError("Peran akun tidak valid.");
      return;
    }
    const role = roleValue;
    const subdistrictOnly = isSubdistrictScopeRole(role);
    const hasRegionalScope = requiresRegionalScope(role);
    if (!fullName || !email) {
      setUsersError("Nama dan email wajib diisi.");
      return;
    }
    if (hasRegionalScope && (!editScopeSubdistrict || (!subdistrictOnly && !editScopeVillage))) {
      setUsersError(
        subdistrictOnly
          ? "Pilih Kecamatan untuk akses wilayah akun."
          : "Pilih Kecamatan dan Desa untuk akses wilayah akun.",
      );
      return;
    }
    if (role === "kepala_dusun" && !scopeHamlet) {
      setUsersError("Dusun wajib diisi untuk peran Kepala Dusun.");
      return;
    }

    const bpdMember = role === "bpd" ? bpdRecords[Number(editBpdMemberIndex)] : null;
    const aparaturMember = isVillageApparatusRole(role)
      ? aparaturRecords[Number(editAparaturMemberIndex)]
      : null;
    if (role === "bpd" && !bpdMember) {
      setUsersError("Pilih anggota BPD yang akan ditautkan ke akun ini.");
      return;
    }
    if (isVillageApparatusRole(role) && !aparaturMember) {
      setUsersError("Pilih aparatur yang akan ditautkan ke akun ini.");
      return;
    }

    setEditSaving(true);
    setUsersError("");
    setUsersMessage("");
    try {
      const { data: response, error } = await supabase.functions.invoke("admin-manage-user", {
        body: {
          action: "update",
          userId: editingUser.user_id,
          email,
          fullName,
          role,
          scopeSubdistrict: hasRegionalScope ? editScopeSubdistrict : null,
          scopeVillage: hasRegionalScope && !subdistrictOnly ? editScopeVillage : null,
          scopeHamlet: role === "kepala_dusun" ? scopeHamlet : null,
          bpdMemberName: bpdMember?.name ?? null,
          bpdMemberVillage: bpdMember?.village ?? null,
          aparaturMemberName: aparaturMember?.name ?? null,
          aparaturMemberVillage: aparaturMember?.village ?? null,
        },
      });
      if (error) throw error;
      if (typeof response?.message !== "string") {
        throw new Error("Fungsi pengelolaan pengguna tidak mengembalikan konfirmasi.");
      }
      setUsersMessage(response.message);
      setEditingUser(null);
      setUsersRefreshKey((current) => current + 1);
    } catch (error: unknown) {
      let message = getErrorMessage(error);
      if (typeof error === "object" && error !== null && "context" in error && error.context instanceof Response) {
        const responseBody: unknown = await error.context.clone().json().catch(() => null);
        if (
          typeof responseBody === "object" &&
          responseBody !== null &&
          "error" in responseBody &&
          typeof responseBody.error === "string"
        ) {
          message = responseBody.error;
        }
      }
      setUsersError(`Perubahan pengguna gagal disimpan: ${message}`);
    } finally {
      setEditSaving(false);
    }
  }

  async function changeUserStatus(user: ManagedUser, action: "disable" | "enable") {
    if (!supabase) {
      setUsersError("Konfigurasi Supabase belum tersedia.");
      return;
    }
    setUserActionId(user.user_id);
    setUsersError("");
    setUsersMessage("");
    try {
      const { data: response, error } = await supabase.functions.invoke("admin-manage-user", {
        body: { action, userId: user.user_id },
      });
      if (error) throw error;
      if (typeof response?.message !== "string") {
        throw new Error("Fungsi pengelolaan pengguna tidak mengembalikan konfirmasi.");
      }
      setUsersMessage(response.message);
      setStatusTarget(null);
      setUsersRefreshKey((current) => current + 1);
    } catch (error: unknown) {
      let message = getErrorMessage(error);
      if (typeof error === "object" && error !== null && "context" in error && error.context instanceof Response) {
        const responseBody: unknown = await error.context.clone().json().catch(() => null);
        if (
          typeof responseBody === "object" &&
          responseBody !== null &&
          "error" in responseBody &&
          typeof responseBody.error === "string"
        ) {
          message = responseBody.error;
        }
      }
      setUsersError(`Status pengguna gagal diperbarui: ${message}`);
    } finally {
      setUserActionId("");
    }
  }

  return (
    <div className="announcement-manager user-manager">
      <div className="module-breadcrumb"><button onClick={onBack}>Beranda</button><ChevronRight size={14} /><strong>Pengguna</strong></div>
      <section className="module-welcome">
        <div className="module-welcome-copy">
          <span className="section-eyebrow">AKSES ADMINISTRATOR</span>
          <h1>Kelola Pengguna</h1>
          <p>Tambah akun baru dan tentukan perannya di portal Kinerja Desa.</p>
        </div>
        <div className="module-art"><span><UserPlus size={34} strokeWidth={1.6} /></span><i /><i /><i /></div>
      </section>

      <section className="announcement-editor">
        <div className="announcement-editor-heading">
          <span className="module-info-icon"><UserPlus size={17} /></span>
          <div><h2>Tambah pengguna</h2><p>Akun dibuat langsung dan dapat masuk dengan kata sandi awal yang ditentukan.</p></div>
        </div>
        <form className="announcement-form" onSubmit={handleSubmit}>
          <label className="announcement-field">
            <span>Nama</span>
            <input name="full_name" type="text" maxLength={100} placeholder="Nama pengguna" required />
          </label>
          <label className="announcement-field">
            <span>Email</span>
            <input name="email" type="email" maxLength={254} autoComplete="email" placeholder="nama@email.com" required />
          </label>
          <div className="announcement-fields-row">
            <label className="announcement-field">
              <span>Kata sandi awal</span>
              <input name="password" type="password" minLength={8} maxLength={72} autoComplete="new-password" placeholder="Minimal 8 karakter" required />
            </label>
            <label className="announcement-field">
              <span>Konfirmasi kata sandi</span>
              <input name="password_confirmation" type="password" minLength={8} maxLength={72} autoComplete="new-password" placeholder="Ulangi kata sandi" required />
            </label>
          </div>
          <label className="announcement-field">
            <span>Peran akun</span>
            <select
              name="role"
              value={inviteRole}
              onChange={(event) => {
                if (isUserRole(event.target.value)) {
                  setInviteRole(event.target.value);
                  setInviteAparaturMemberIndex("");
                  if (requiresRegionalScope(event.target.value)) {
                    if (isSubdistrictScopeRole(event.target.value)) setScopeVillage("");
                  } else {
                    setScopeSubdistrict("");
                    setScopeVillage("");
                  }
                }
              }}
            >
              {roleOptions.map(({ value, label }) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
          </label>
          {requiresRegionalScope(inviteRole) && (
            <div className={`announcement-fields-row ${isSubdistrictScopeRole(inviteRole) ? "scope-fields-single" : ""}`}>
              <label className="announcement-field">
                <span>Kecamatan</span>
                <select
                  name="scope_subdistrict"
                  value={scopeSubdistrict}
                  onChange={(event) => {
                    setScopeSubdistrict(event.target.value);
                    setScopeVillage("");
                    setInviteAparaturMemberIndex("");
                  }}
                  required
                >
                  <option value="">Pilih Kecamatan</option>
                  {data.subdistricts.map((subdistrict) => (
                    <option key={subdistrict.id} value={subdistrict.name}>
                      {subdistrict.name}
                    </option>
                  ))}
                </select>
              </label>
              {!isSubdistrictScopeRole(inviteRole) && (
                <label className="announcement-field">
                  <span>Desa</span>
                  <select
                    name="scope_village"
                    value={scopeVillage}
                    onChange={(event) => {
                      setScopeVillage(event.target.value);
                      setInviteAparaturMemberIndex("");
                    }}
                    required
                  >
                    <option value="">Pilih Desa</option>
                    {filteredScopeVillages.map((village) => (
                      <option key={village.id} value={village.name}>
                        {village.name}
                      </option>
                    ))}
                  </select>
                </label>
              )}
            </div>
          )}
          {inviteRole === "kepala_dusun" && (
            <label className="announcement-field">
              <span>Dusun</span>
              <input
                name="scope_hamlet"
                type="text"
                maxLength={100}
                placeholder="Nama dusun"
                required
              />
              <small className="announcement-hint">Dusun wajib ditentukan untuk peran Kepala Dusun.</small>
            </label>
          )}
          {inviteRole === "bpd" && (
            <label className="announcement-field">
              <span>Anggota BPD</span>
              <select name="bpd_member_index" defaultValue="" required>
                <option value="" disabled>Pilih anggota BPD</option>
                {bpdRecords.map((member, index) => (
                  <option key={`${member.village}-${member.name}-${index}`} value={index}>
                    {member.name} · Desa {member.village} · {member.position}
                  </option>
                ))}
              </select>
              <small className="announcement-hint">Akun ini akan tertaut ke satu anggota BPD.</small>
            </label>
          )}
          {isVillageApparatusRole(inviteRole) && (
            <label className="announcement-field">
              <span>Aparatur</span>
              <select
                name="aparatur_member_index"
                value={inviteAparaturMemberIndex}
                onChange={(event) => setInviteAparaturMemberIndex(event.target.value)}
                required
              >
                <option value="" disabled>Pilih aparatur</option>
                {filteredInviteAparatur.map(({ member, index }) => (
                  <option key={`${member.village}-${member.name}-${index}`} value={index}>
                    {member.name} · Desa {member.village} · {member.position}
                  </option>
                ))}
              </select>
              <small className="announcement-hint">
                {filteredInviteAparatur.length > 0
                  ? `Akun ini akan tertaut ke satu aparatur ${scopeVillage || "di wilayah dipilih"} yang sesuai peran.`
                  : "Tidak ada aparatur yang cocok. Periksa peran, Kecamatan, dan Desa."}
              </small>
            </label>
          )}
          {!supabase && <div className="login-message" role="alert">Konfigurasi Supabase belum tersedia.</div>}
          {errorMessage && <div className="login-message" role="alert">{errorMessage}</div>}
          {successMessage && <div className="announcement-success" role="status">{successMessage}</div>}
          <button className="announcement-submit" type="submit" disabled={saving || !supabase}>
            {saving ? "Menambahkan..." : "Tambah pengguna"}
            {!saving && <ArrowRight size={16} />}
          </button>
        </form>
        <p className="user-manager-note"><ShieldCheck size={15} /> Hanya superadmin yang dapat membuka halaman ini. Penetapan peran juga diverifikasi di server.</p>
      </section>

      <section className="section-block managed-users-section">
        <div className="section-heading">
          <div>
            <span className="section-eyebrow">AKUN TERDAFTAR</span>
            <h2>Daftar pengguna</h2>
          </div>
          <div className="managed-users-tools">
            <input
              ref={importFileInputRef}
              className="visually-hidden"
              type="file"
              accept=".csv,text/csv"
              aria-label="Pilih file CSV pengguna"
              onChange={(event) => void handleImportFileChange(event)}
            />
            <button
              type="button"
              className="managed-users-refresh"
              onClick={() => importFileInputRef.current?.click()}
              disabled={importBusy || usersLoading}
            >
              Impor CSV
            </button>
            <button
              type="button"
              className="managed-users-refresh"
              onClick={handleDownloadImportTemplate}
            >
              Template
            </button>
            <button
              type="button"
              className="managed-users-refresh"
              onClick={handleExportUsers}
              disabled={usersLoading || filteredUsers.length === 0}
            >
              Ekspor CSV
            </button>
            <button
              type="button"
              className="managed-users-refresh"
              onClick={() => setUsersRefreshKey((current) => current + 1)}
              disabled={usersLoading || importBusy}
            >
              {usersLoading ? "Memuat..." : "Muat ulang"}
            </button>
          </div>
        </div>
        <div className="managed-users-filter">
          <label className="managed-users-search">
            <Search size={15} />
            <input
              type="search"
              value={usersSearch}
              onChange={(event) => setUsersSearch(event.target.value)}
              placeholder="Cari nama, email, peran, atau wilayah"
              aria-label="Cari pengguna"
            />
          </label>
          <label>
            <span>Kecamatan</span>
            <select
              value={usersSubdistrictFilter}
              onChange={(event) => {
                setUsersSubdistrictFilter(event.target.value);
                setUsersVillageFilter("");
              }}
            >
              <option value="">Semua kecamatan</option>
              {data.subdistricts.map((subdistrict) => (
                <option key={subdistrict.id} value={subdistrict.name}>
                  {subdistrict.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            <span>Desa</span>
            <select
              value={usersVillageFilter}
              onChange={(event) => setUsersVillageFilter(event.target.value)}
              disabled={!usersSubdistrictFilter}
            >
              <option value="">
                {usersSubdistrictFilter ? "Semua desa" : "Pilih kecamatan"}
              </option>
              {filteredUserVillages.map((village) => (
                <option key={village.id} value={village.name}>
                  {village.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            <span>Peran</span>
            <select
              value={usersRoleFilter}
              onChange={(event) => setUsersRoleFilter(event.target.value as "all" | "no_role" | UserRole)}
            >
              <option value="all">Semua peran</option>
              <option value="no_role">Belum memiliki role</option>
              {roleOptions.map(({ value, label }) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
          </label>
          <label>
            <span>Status</span>
            <select
              value={usersStatusFilter}
              onChange={(event) => setUsersStatusFilter(event.target.value as "all" | "active" | "inactive")}
            >
              <option value="all">Semua status</option>
              <option value="active">Aktif</option>
              <option value="inactive">Nonaktif</option>
            </select>
          </label>
          {(usersSearch || usersRoleFilter !== "all" || usersStatusFilter !== "all" || usersSubdistrictFilter || usersVillageFilter) && (
            <button
              type="button"
              className="managed-users-filter-reset"
              onClick={() => {
                setUsersSearch("");
                setUsersRoleFilter("all");
                setUsersStatusFilter("all");
                setUsersSubdistrictFilter("");
                setUsersVillageFilter("");
              }}
            >
              <X size={14} />
              Reset
            </button>
          )}
        </div>
        {usersError && <div className="login-message" role="alert">{usersError}</div>}
        {usersMessage && <div className="announcement-success" role="status">{usersMessage}</div>}
        {importError && <div className="login-message user-import-errors" role="alert">{importError}</div>}
        {importPreview && (
          <section className="user-import-panel" aria-labelledby="user-import-title">
            <div className="section-heading">
              <div>
                <h3 id="user-import-title">Pratinjau impor pengguna</h3>
                <p>
                  {importPreview.filter((row) => row.errors.length === 0).length} dari {importPreview.length} baris siap dibuat.
                  Baris bermasalah akan dilewati.
                </p>
              </div>
              <button
                type="button"
                className="managed-users-refresh"
                onClick={() => {
                  setImportPreview(null);
                  setImportPassword("");
                  setImportError("");
                }}
                disabled={importBusy}
              >
                Batal
              </button>
            </div>
            <div className="user-import-preview">
              {importPreview.map((row) => (
                <article
                  className={`user-import-row ${row.errors.length > 0 ? "has-errors" : ""}`}
                  key={row.rowNumber}
                >
                  <div>
                    <strong>Baris {row.rowNumber} · {row.full_name || "Nama belum diisi"}</strong>
                    <span>{row.email || "Email belum diisi"} · {row.resolvedRole ? roleLabels[row.resolvedRole] : row.role || "Peran belum diisi"}</span>
                  </div>
                  {row.errors.length > 0 && <p>{row.errors.join(" ")}</p>}
                </article>
              ))}
            </div>
            <form className="user-import-form" onSubmit={handleImportUsers}>
              <label className="announcement-field">
                <span>Password awal bersama</span>
                <input
                  type="password"
                  autoComplete="new-password"
                  minLength={8}
                  maxLength={72}
                  value={importPassword}
                  onChange={(event) => setImportPassword(event.target.value)}
                  placeholder="8–72 karakter"
                  required
                />
                <small className="announcement-hint">Password yang sama dipakai untuk semua akun yang berhasil dibuat. Minta pengguna menggantinya setelah masuk.</small>
              </label>
              <div className="announcement-form-actions">
                <button
                  className="announcement-submit"
                  type="submit"
                  disabled={
                    importBusy ||
                    !supabase ||
                    importPassword.length < 8 ||
                    importPassword.length > 72 ||
                    !importPreview.some((row) => row.errors.length === 0)
                  }
                >
                  {importBusy
                    ? "Mengimpor..."
                    : `Impor ${importPreview.filter((row) => row.errors.length === 0).length} akun`}
                </button>
                <button
                  className="announcement-cancel-edit"
                  type="button"
                  onClick={() => {
                    setImportPreview(null);
                    setImportPassword("");
                    setImportError("");
                  }}
                  disabled={importBusy}
                >
                  Tutup
                </button>
              </div>
            </form>
          </section>
        )}
        {usersLoading ? (
          <div className="loading-line">Memuat daftar pengguna...</div>
        ) : users.length === 0 && !usersError ? (
          <EmptyState label="Belum ada akun pengguna terdaftar." />
        ) : filteredUsers.length === 0 ? (
          <EmptyState label="Tidak ada pengguna yang cocok dengan filter." />
        ) : (
          <div className="managed-users-list">
            {visibleUsers.map((user) => (
              <article className="managed-user-card" key={user.user_id}>
                <div className="managed-user-identity">
                  <span className="managed-user-avatar"><UsersRound size={17} /></span>
                  <div>
                    <strong>{user.display_name}</strong>
                    <span>{user.email}</span>
                  </div>
                </div>
                <span className="managed-user-role">
                  {user.role ? roleLabels[user.role] : "Belum memiliki role"}
                </span>
                <span className={`managed-user-status ${user.is_active ? "is-active" : "is-inactive"}`}>
                  {user.is_active ? "Aktif" : "Nonaktif"}
                </span>
                <span className="managed-user-scope">
                  {user.role === "superadmin" || user.role === "admin"
                    ? "Seluruh wilayah"
                    : [
                        user.scope_subdistrict,
                        user.scope_village,
                        user.scope_hamlet,
                      ].filter(Boolean).join(" · ") || "Wilayah belum diatur"}
                </span>
                <div className="managed-user-actions">
                  <button type="button" onClick={() => startEditingUser(user)} disabled={!!userActionId}>
                    Ubah
                  </button>
                  <button
                    type="button"
                    className={user.is_active ? "danger" : ""}
                    onClick={() => user.is_active
                      ? setStatusTarget(user)
                      : void changeUserStatus(user, "enable")}
                    disabled={!!userActionId}
                  >
                    {userActionId === user.user_id
                      ? "Memproses..."
                      : user.is_active ? "Nonaktifkan" : "Aktifkan"}
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
        {!usersLoading && filteredUsers.length > usersPerPage && (
          <div className="aparatur-pagination managed-users-pagination">
            <span>
              Menampilkan {(currentUsersPage - 1) * usersPerPage + 1}-
              {Math.min(currentUsersPage * usersPerPage, filteredUsers.length)} dari {filteredUsers.length} pengguna
              {" · "}Halaman {currentUsersPage} dari {usersPageCount}
            </span>
            <div>
              <button
                type="button"
                aria-label="Halaman pengguna sebelumnya"
                disabled={currentUsersPage === 1}
                onClick={() => setUsersPage(currentUsersPage - 1)}
              >
                <ChevronLeft size={16} />
              </button>
              <button
                type="button"
                aria-label="Halaman pengguna berikutnya"
                disabled={currentUsersPage === usersPageCount}
                onClick={() => setUsersPage(currentUsersPage + 1)}
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
        {editingUser && (
          <form className="announcement-form managed-user-edit-form" onSubmit={handleUpdateUser}>
            <div className="section-heading">
              <div>
                <span className="section-eyebrow">UBAH AKUN</span>
                <h2>{editingUser.display_name}</h2>
              </div>
              <button type="button" className="managed-users-refresh" onClick={() => setEditingUser(null)}>
                Batal
              </button>
            </div>
            <div className="announcement-fields-row">
              <label className="announcement-field">
                <span>Nama</span>
                <input name="edit_full_name" type="text" maxLength={100} defaultValue={editingUser.display_name} required />
              </label>
              <label className="announcement-field">
                <span>Email</span>
                <input name="edit_email" type="email" maxLength={254} defaultValue={editingUser.email} required />
              </label>
            </div>
            <label className="announcement-field">
              <span>Peran akun</span>
              <select
                name="edit_role"
                value={editRole ?? ""}
                onChange={(event) => {
                  if (isUserRole(event.target.value)) {
                    setEditRole(event.target.value);
                    setEditAparaturMemberIndex("");
                    if (requiresRegionalScope(event.target.value)) {
                      if (isSubdistrictScopeRole(event.target.value)) setEditScopeVillage("");
                    } else {
                      setEditScopeSubdistrict("");
                      setEditScopeVillage("");
                    }
                  }
                }}
              >
                {!editRole && <option value="">Pilih peran akun</option>}
                {roleOptions.map(({ value, label }) => (
                  <option key={value} value={value}>{label}</option>
                ))}
              </select>
            </label>
            {editRole && requiresRegionalScope(editRole) && (
              <div className={`announcement-fields-row ${isSubdistrictScopeRole(editRole) ? "scope-fields-single" : ""}`}>
                <label className="announcement-field">
                  <span>Kecamatan</span>
                  <select
                    value={editScopeSubdistrict}
                    onChange={(event) => {
                      setEditScopeSubdistrict(event.target.value);
                      setEditScopeVillage("");
                      setEditAparaturMemberIndex("");
                    }}
                    required
                  >
                    <option value="">Pilih Kecamatan</option>
                    {data.subdistricts.map((subdistrict) => (
                      <option key={subdistrict.id} value={subdistrict.name}>{subdistrict.name}</option>
                    ))}
                  </select>
                </label>
                {!isSubdistrictScopeRole(editRole) && (
                  <label className="announcement-field">
                    <span>Desa</span>
                    <select
                      value={editScopeVillage}
                      onChange={(event) => {
                        setEditScopeVillage(event.target.value);
                        setEditAparaturMemberIndex("");
                      }}
                      required
                    >
                      <option value="">Pilih Desa</option>
                      {filteredEditScopeVillages.map((village) => (
                        <option key={village.id} value={village.name}>{village.name}</option>
                      ))}
                    </select>
                  </label>
                )}
              </div>
            )}
            {editRole === "kepala_dusun" && (
              <label className="announcement-field">
                <span>Dusun</span>
                <input
                  name="edit_scope_hamlet"
                  type="text"
                  maxLength={100}
                  defaultValue={editingUser.scope_hamlet ?? ""}
                  required
                />
              </label>
            )}
            {editRole === "bpd" && (
              <label className="announcement-field">
                <span>Anggota BPD</span>
                <select value={editBpdMemberIndex} onChange={(event) => setEditBpdMemberIndex(event.target.value)} required>
                  <option value="">Pilih anggota BPD</option>
                  {bpdRecords.map((member, index) => (
                    <option key={`${member.village}-${member.name}-${index}`} value={index}>
                      {member.name} · Desa {member.village} · {member.position}
                    </option>
                  ))}
                </select>
              </label>
            )}
            {isVillageApparatusRole(editRole) && (
              <label className="announcement-field">
                <span>Aparatur</span>
                <select value={editAparaturMemberIndex} onChange={(event) => setEditAparaturMemberIndex(event.target.value)} required>
                  <option value="">Pilih aparatur</option>
                  {filteredEditAparatur.map(({ member, index }) => (
                    <option key={`${member.village}-${member.name}-${index}`} value={index}>
                      {member.name} · Desa {member.village} · {member.position}
                    </option>
                  ))}
                </select>
                {filteredEditAparatur.length === 0 && (
                  <small className="announcement-hint">Tidak ada aparatur yang cocok. Periksa peran, Kecamatan, dan Desa.</small>
                )}
              </label>
            )}
            <button className="announcement-submit" type="submit" disabled={editSaving}>
              {editSaving ? "Menyimpan..." : "Simpan perubahan"}
              {!editSaving && <ArrowRight size={16} />}
            </button>
          </form>
        )}
        {statusTarget && (
          <div className="announcement-confirm" role="alertdialog" aria-labelledby="disable-user-title">
            <div>
              <h2 id="disable-user-title">Nonaktifkan akun?</h2>
              <p>Akun {statusTarget.display_name} tidak dapat masuk hingga diaktifkan kembali.</p>
            </div>
            <div className="announcement-confirm-actions">
              <button type="button" onClick={() => setStatusTarget(null)} disabled={!!userActionId}>Batal</button>
              <button
                type="button"
                className="danger"
                onClick={() => void changeUserStatus(statusTarget, "disable")}
                disabled={!!userActionId}
              >
                {userActionId ? "Memproses..." : "Nonaktifkan"}
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}

function NewsManager({
  canManage,
  onBack,
}: {
  canManage: boolean;
  onBack: () => void;
}) {
  const [news, setNews] = useState<VillageNews[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [editingNews, setEditingNews] = useState<VillageNews | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<VillageNews | null>(null);
  const [selectedNews, setSelectedNews] = useState<VillageNews | null>(null);
  const today = new Date();
  const todayInputValue = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, "0"),
    String(today.getDate()).padStart(2, "0"),
  ].join("-");

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetchVillageNews()
      .then((items) => {
        if (active) setNews(items);
      })
      .catch((error: unknown) => {
        if (active) setErrorMessage(`Berita gagal dimuat: ${getErrorMessage(error)}`);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [refreshKey]);

  useEffect(() => {
    if (!selectedNews) return;

    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setSelectedNews(null);
    }

    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [selectedNews]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);
    const body = String(formData.get("body") ?? "").trim();
    const wordCount = body.split(/\s+/).filter(Boolean).length;
    const newsItem: NewVillageNews = {
      title: String(formData.get("title") ?? "").trim(),
      excerpt: String(formData.get("excerpt") ?? "").trim(),
      body,
      category: String(formData.get("category") ?? ""),
      published_at: String(formData.get("published_at") ?? ""),
      read_time: Math.max(1, Math.ceil(wordCount / 200)),
      image_url: editingNews?.image_url ?? "",
      image_path: editingNews?.image_path ?? null,
    };
    const imageValue = formData.get("image");
    const imageFile = imageValue instanceof File && imageValue.size > 0 ? imageValue : null;
    const removeCurrentImage = formData.get("remove_image") === "on";

    if (!newsItem.title || !newsItem.excerpt || !newsItem.body) {
      setErrorMessage("Judul, ringkasan, dan isi berita wajib diisi.");
      return;
    }

    setSaving(true);
    setErrorMessage("");
    setSuccessMessage("");
    let uploadedImage: { path: string; url: string } | null = null;
    let newsSaved = false;
    const wasEditing = Boolean(editingNews);
    try {
      if (imageFile) {
        uploadedImage = await uploadVillageNewsImage(imageFile);
        newsItem.image_path = uploadedImage.path;
        newsItem.image_url = uploadedImage.url;
      } else if (removeCurrentImage) {
        newsItem.image_path = null;
        newsItem.image_url = "";
      }

      if (editingNews) {
        await updateVillageNews(editingNews.id, newsItem);
      } else {
        await createVillageNews(newsItem);
      }
      newsSaved = true;

      const oldImagePath = editingNews?.image_path;
      if (oldImagePath && oldImagePath !== newsItem.image_path) {
        try {
          await deleteVillageNewsImage(oldImagePath);
        } catch (error: unknown) {
          setErrorMessage(`Berita tersimpan, tetapi gambar lama gagal dihapus: ${getErrorMessage(error)}`);
        }
      }

      form.reset();
      setEditingNews(null);
      setRefreshKey((current) => current + 1);
      setSuccessMessage(wasEditing ? "Berita berhasil diperbarui." : "Berita berhasil diterbitkan.");
    } catch (error: unknown) {
      let message = `Berita gagal disimpan: ${getErrorMessage(error)}`;
      if (uploadedImage && !newsSaved) {
        try {
          await deleteVillageNewsImage(uploadedImage.path);
        } catch (cleanupError: unknown) {
          message += ` Gambar yang terunggah gagal dibersihkan: ${getErrorMessage(cleanupError)}`;
        }
      }
      setErrorMessage(message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    setSaving(true);
    setErrorMessage("");
    setSuccessMessage("");
    try {
      const deleted = deleteTarget;
      await deleteVillageNews(deleted.id);
      setDeleteTarget(null);
      if (editingNews?.id === deleted.id) setEditingNews(null);
      if (selectedNews?.id === deleted.id) setSelectedNews(null);
      setRefreshKey((current) => current + 1);
      setSuccessMessage("Berita berhasil dihapus.");
      if (deleted.image_path) {
        try {
          await deleteVillageNewsImage(deleted.image_path);
        } catch (error: unknown) {
          setErrorMessage(`Berita terhapus, tetapi gambar gagal dibersihkan: ${getErrorMessage(error)}`);
        }
      }
    } catch (error: unknown) {
      setErrorMessage(`Berita gagal dihapus: ${getErrorMessage(error)}`);
      setDeleteTarget(null);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="announcement-manager news-manager">
      <div className="module-breadcrumb"><button onClick={onBack}>Beranda</button><ChevronRight size={14} /><strong>Berita</strong></div>
      <section className="module-welcome">
        <div className="module-welcome-copy">
          <span className="section-eyebrow">KABAR TERKINI</span>
          <h1>Berita Desa</h1>
          <p>Kegiatan, program, dan cerita terbaru dari desa-desa di Kabupaten Tuban.</p>
        </div>
        <div className="module-art"><span><BookOpen size={34} strokeWidth={1.6} /></span><i /><i /><i /></div>
      </section>

      {canManage ? (
        <section className="announcement-editor">
          <div className="announcement-editor-heading">
            <span className="module-info-icon"><BookOpen size={17} /></span>
            <div><h2>{editingNews ? "Ubah berita" : "Tulis berita"}</h2><p>Berita yang diterbitkan dapat dibaca oleh warga.</p></div>
          </div>
          <form className="announcement-form" key={editingNews?.id ?? "new-news"} onSubmit={handleSubmit}>
            <label className="announcement-field">
              <span>Judul</span>
              <input name="title" type="text" maxLength={180} defaultValue={editingNews?.title ?? ""} placeholder="Contoh: Desa menggelar kerja bakti bersama" required />
            </label>
            <div className="announcement-fields-row">
              <label className="announcement-field">
                <span>Kategori</span>
                <select name="category" defaultValue={editingNews?.category ?? "Kegiatan"}>
                  <option>Kegiatan</option>
                  <option>Pembangunan</option>
                  <option>Pelayanan</option>
                  <option>UMKM</option>
                  <option>Sosial</option>
                  <option>Lingkungan</option>
                </select>
              </label>
              <label className="announcement-field">
                <span>Tanggal terbit</span>
                <input name="published_at" type="date" defaultValue={editingNews?.published_at ?? todayInputValue} required />
              </label>
            </div>
            <label className="announcement-field">
              <span>Ringkasan</span>
              <textarea name="excerpt" rows={3} maxLength={300} defaultValue={editingNews?.excerpt ?? ""} placeholder="Ringkas isi berita dalam beberapa kalimat..." required />
            </label>
            <label className="announcement-field">
              <span>Isi berita</span>
              <textarea name="body" rows={8} maxLength={30000} defaultValue={editingNews?.body ?? ""} placeholder="Tuliskan berita selengkapnya..." required />
            </label>
            <label className="announcement-field">
              <span>Gambar berita (opsional)</span>
              <input name="image" type="file" accept="image/jpeg,image/png,image/webp" />
              <small className="announcement-hint">JPG, PNG, atau WebP · maksimal 5 MB</small>
            </label>
            {editingNews?.image_url && (
              <div className="announcement-image-preview">
                <img src={editingNews.image_url} alt="Gambar berita saat ini" />
                <span>Gambar saat ini</span>
              </div>
            )}
            {editingNews?.image_url && (
              <label className="announcement-pin">
                <input name="remove_image" type="checkbox" />
                <span>Hapus gambar saat ini</span>
              </label>
            )}
            {successMessage && <div className="announcement-success" role="status">{successMessage}</div>}
            <div className="announcement-form-actions">
              {editingNews && (
                <button
                  className="announcement-cancel-edit"
                  type="button"
                  onClick={() => {
                    setEditingNews(null);
                    setErrorMessage("");
                    setSuccessMessage("");
                  }}
                >
                  Batal mengubah
                </button>
              )}
              <button className="announcement-submit" type="submit" disabled={saving}>
                {saving ? "Menyimpan..." : editingNews ? "Simpan perubahan" : "Terbitkan berita"}
                {!saving && <ArrowRight size={16} />}
              </button>
            </div>
          </form>
        </section>
      ) : (
        <div className="announcement-readonly"><ShieldCheck size={17} /><span>Admin dan superadmin dapat menerbitkan berita.</span></div>
      )}

      {errorMessage && <div className="login-message" role="alert">{errorMessage}</div>}
      <section className="section-block announcement-history">
        <SectionHeading eyebrow="KABAR TERBARU" title="Semua berita" />
        {loading && <div className="loading-line">Memuat berita...</div>}
        <div className="news-list news-record-list">
          {news.map((item) => (
            <div className="news-item news-record" key={item.id}>
              <button className="news-record-open" type="button" onClick={() => setSelectedNews(item)}>
                {item.image_url ? (
                  <img src={item.image_url} alt="" className="news-image" loading="lazy" />
                ) : (
                  <span className="news-image news-image-placeholder"><BookOpen size={20} /></span>
                )}
                <span className="news-copy">
                  <span className="news-category">{item.category}</span>
                  <strong className="news-record-title">{item.title}</strong>
                  <span className="news-record-excerpt">{item.excerpt}</span>
                  <span className="news-meta">{formatDate(item.published_at)} <span>·</span> {item.read_time} menit baca</span>
                </span>
                <ArrowUpRight size={16} className="news-arrow" />
              </button>
              {canManage && (
                <div className="announcement-item-actions">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingNews(item);
                      setErrorMessage("");
                      setSuccessMessage("");
                    }}
                  >
                    Ubah
                  </button>
                  <button type="button" className="danger" onClick={() => setDeleteTarget(item)}>
                    Hapus
                  </button>
                </div>
              )}
            </div>
          ))}
          {!loading && !errorMessage && news.length === 0 && <EmptyState label="Belum ada berita." />}
        </div>
      </section>

      {deleteTarget && (
        <div className="announcement-confirm" role="alertdialog" aria-labelledby="delete-news-title">
          <div>
            <h2 id="delete-news-title">Hapus berita?</h2>
            <p>“{deleteTarget.title}” akan dihapus dan tidak dapat dipulihkan.</p>
          </div>
          <div className="announcement-confirm-actions">
            <button type="button" onClick={() => setDeleteTarget(null)} disabled={saving}>Batal</button>
            <button type="button" className="danger" onClick={handleDelete} disabled={saving}>
              {saving ? "Menghapus..." : "Hapus"}
            </button>
          </div>
        </div>
      )}

      {selectedNews && (
        <div
          className="announcement-detail-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setSelectedNews(null);
          }}
        >
          <section className="announcement-detail-dialog" role="dialog" aria-modal="true" aria-labelledby="news-detail-title">
            <button
              className="icon-button announcement-detail-close"
              type="button"
              aria-label="Tutup berita"
              onClick={() => setSelectedNews(null)}
            >
              <X size={19} />
            </button>
            <div className="announcement-detail-meta">
              <span className="announcement-detail-category">{selectedNews.category}</span>
              <span>{formatDate(selectedNews.published_at)}</span>
              <span>{selectedNews.read_time} menit baca</span>
            </div>
            <h2 id="news-detail-title">{selectedNews.title}</h2>
            {selectedNews.image_url && (
              <div className="announcement-detail-media">
                <img src={selectedNews.image_url} alt={selectedNews.title} />
              </div>
            )}
            <p className="announcement-detail-body">{selectedNews.body || selectedNews.excerpt}</p>
          </section>
        </div>
      )}
    </div>
  );
}

function UmkmManager({
  canManage,
  onBack,
}: {
  canManage: boolean;
  onBack: () => void;
}) {
  const [products, setProducts] = useState<UmkmProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [editingProduct, setEditingProduct] = useState<UmkmProduct | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<UmkmProduct | null>(null);
  const [selectedProduct, setSelectedProduct] = useState<UmkmProduct | null>(null);
  const categories = ["Makanan & Minuman", "Kerajinan", "Pertanian", "Fashion", "Jasa", "Lainnya"];

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetchUmkmProducts()
      .then((items) => {
        if (active) setProducts(items);
      })
      .catch((error: unknown) => {
        if (active) setErrorMessage(`Produk UMKM gagal dimuat: ${getErrorMessage(error)}`);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [refreshKey]);

  useEffect(() => {
    if (!selectedProduct) return;

    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setSelectedProduct(null);
    }

    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [selectedProduct]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);
    const price = Number(formData.get("price"));
    if (!Number.isSafeInteger(price) || price < 0) {
      setErrorMessage("Harga harus berupa bilangan bulat nol atau lebih.");
      return;
    }
    const sellerWhatsapp = normalizeIndonesianWhatsapp(
      String(formData.get("seller_whatsapp") ?? ""),
    );
    if (!sellerWhatsapp) {
      setErrorMessage("Masukkan nomor WhatsApp Indonesia yang valid, misalnya 081234567890.");
      return;
    }

    const product: NewUmkmProduct = {
      name: String(formData.get("name") ?? "").trim(),
      description: String(formData.get("description") ?? "").trim(),
      category: String(formData.get("category") ?? ""),
      price,
      seller_name: String(formData.get("seller_name") ?? "").trim(),
      seller_whatsapp: sellerWhatsapp,
      seller_address: String(formData.get("seller_address") ?? "").trim(),
      image_url: editingProduct?.image_url ?? "",
      image_path: editingProduct?.image_path ?? null,
    };
    const imageValue = formData.get("image");
    const imageFile = imageValue instanceof File && imageValue.size > 0 ? imageValue : null;
    const removeCurrentImage = formData.get("remove_image") === "on";

    if (!product.name || !product.category || !product.seller_name) {
      setErrorMessage("Nama produk, kategori, dan nama usaha wajib diisi.");
      return;
    }

    setSaving(true);
    setErrorMessage("");
    setSuccessMessage("");
    let uploadedImage: { path: string; url: string } | null = null;
    let productSaved = false;
    const wasEditing = Boolean(editingProduct);
    try {
      if (imageFile) {
        uploadedImage = await uploadUmkmProductImage(imageFile);
        product.image_path = uploadedImage.path;
        product.image_url = uploadedImage.url;
      } else if (removeCurrentImage) {
        product.image_path = null;
        product.image_url = "";
      }

      if (editingProduct) {
        await updateUmkmProduct(editingProduct.id, product);
      } else {
        await createUmkmProduct(product);
      }
      productSaved = true;

      const oldImagePath = editingProduct?.image_path;
      if (oldImagePath && oldImagePath !== product.image_path) {
        try {
          await deleteUmkmProductImage(oldImagePath);
        } catch (error: unknown) {
          setErrorMessage(`Produk tersimpan, tetapi gambar lama gagal dihapus: ${getErrorMessage(error)}`);
        }
      }

      form.reset();
      setEditingProduct(null);
      setRefreshKey((current) => current + 1);
      setSuccessMessage(wasEditing ? "Produk UMKM berhasil diperbarui." : "Produk UMKM berhasil ditambahkan.");
    } catch (error: unknown) {
      let message = `Produk UMKM gagal disimpan: ${getErrorMessage(error)}`;
      if (uploadedImage && !productSaved) {
        try {
          await deleteUmkmProductImage(uploadedImage.path);
        } catch (cleanupError: unknown) {
          message += ` Gambar yang terunggah gagal dibersihkan: ${getErrorMessage(cleanupError)}`;
        }
      }
      setErrorMessage(message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    setSaving(true);
    setErrorMessage("");
    setSuccessMessage("");
    try {
      const deleted = deleteTarget;
      await deleteUmkmProduct(deleted.id);
      setDeleteTarget(null);
      if (editingProduct?.id === deleted.id) setEditingProduct(null);
      if (selectedProduct?.id === deleted.id) setSelectedProduct(null);
      setRefreshKey((current) => current + 1);
      setSuccessMessage("Produk UMKM berhasil dihapus.");
      if (deleted.image_path) {
        try {
          await deleteUmkmProductImage(deleted.image_path);
        } catch (error: unknown) {
          setErrorMessage(`Produk terhapus, tetapi gambar gagal dibersihkan: ${getErrorMessage(error)}`);
        }
      }
    } catch (error: unknown) {
      setErrorMessage(`Produk UMKM gagal dihapus: ${getErrorMessage(error)}`);
      setDeleteTarget(null);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="announcement-manager umkm-manager">
      <div className="module-breadcrumb"><button onClick={onBack}>Beranda</button><ChevronRight size={14} /><strong>UMKM</strong></div>
      <section className="module-welcome">
        <div className="module-welcome-copy">
          <span className="section-eyebrow">DARI WARGA, UNTUK KITA</span>
          <h1>Produk UMKM Tuban</h1>
          <p>Jelajahi produk lokal dan dukung usaha warga desa.</p>
        </div>
        <div className="module-art"><span><ShoppingBag size={34} strokeWidth={1.6} /></span><i /><i /><i /></div>
      </section>

      {canManage ? (
        <section className="announcement-editor">
          <div className="announcement-editor-heading">
            <span className="module-info-icon"><ShoppingBag size={17} /></span>
            <div><h2>{editingProduct ? "Ubah produk" : "Tambah produk"}</h2><p>Produk yang diterbitkan dapat dilihat oleh warga.</p></div>
          </div>
          <form className="announcement-form" key={editingProduct?.id ?? "new-product"} onSubmit={handleSubmit}>
            <label className="announcement-field">
              <span>Nama produk</span>
              <input name="name" type="text" maxLength={150} defaultValue={editingProduct?.name ?? ""} placeholder="Contoh: Keripik singkong khas Tuban" required />
            </label>
            <div className="announcement-fields-row">
              <label className="announcement-field">
                <span>Kategori</span>
                <select name="category" defaultValue={editingProduct?.category ?? categories[0]}>
                  {editingProduct?.category && !categories.includes(editingProduct.category) && (
                    <option value={editingProduct.category}>{editingProduct.category}</option>
                  )}
                  {categories.map((category) => <option key={category}>{category}</option>)}
                </select>
              </label>
              <label className="announcement-field">
                <span>Harga (rupiah)</span>
                <input name="price" type="number" min="0" step="1" defaultValue={editingProduct?.price ?? ""} placeholder="25000" required />
              </label>
            </div>
            <label className="announcement-field">
              <span>Nama usaha / penjual</span>
              <input name="seller_name" type="text" maxLength={150} defaultValue={editingProduct?.seller_name ?? ""} placeholder="Nama UMKM atau pemilik usaha" required />
            </label>
            <label className="announcement-field">
              <span>Nomor WhatsApp</span>
              <input
                name="seller_whatsapp"
                type="tel"
                inputMode="tel"
                maxLength={20}
                defaultValue={editingProduct?.seller_whatsapp ? `+${editingProduct.seller_whatsapp}` : ""}
                placeholder="081234567890"
                required
              />
              <small className="announcement-hint">Gunakan nomor aktif WhatsApp Indonesia.</small>
            </label>
            <label className="announcement-field">
              <span>Alamat usaha (opsional)</span>
              <textarea name="seller_address" rows={2} maxLength={500} defaultValue={editingProduct?.seller_address ?? ""} placeholder="Alamat toko atau lokasi usaha..." />
            </label>
            <label className="announcement-field">
              <span>Deskripsi produk (opsional)</span>
              <textarea name="description" rows={5} maxLength={3000} defaultValue={editingProduct?.description ?? ""} placeholder="Ceritakan produk, bahan, ukuran, atau keunggulannya..." />
            </label>
            <label className="announcement-field">
              <span>Foto produk (opsional)</span>
              <input name="image" type="file" accept="image/jpeg,image/png,image/webp" />
              <small className="announcement-hint">JPG, PNG, atau WebP · maksimal 5 MB</small>
            </label>
            {editingProduct?.image_url && (
              <div className="announcement-image-preview">
                <img src={editingProduct.image_url} alt="Foto produk saat ini" />
                <span>Foto saat ini</span>
              </div>
            )}
            {editingProduct?.image_url && (
              <label className="announcement-pin">
                <input name="remove_image" type="checkbox" />
                <span>Hapus foto saat ini</span>
              </label>
            )}
            {successMessage && <div className="announcement-success" role="status">{successMessage}</div>}
            <div className="announcement-form-actions">
              {editingProduct && (
                <button
                  className="announcement-cancel-edit"
                  type="button"
                  onClick={() => {
                    setEditingProduct(null);
                    setErrorMessage("");
                    setSuccessMessage("");
                  }}
                >
                  Batal mengubah
                </button>
              )}
              <button className="announcement-submit" type="submit" disabled={saving}>
                {saving ? "Menyimpan..." : editingProduct ? "Simpan perubahan" : "Tambah produk"}
                {!saving && <ArrowRight size={16} />}
              </button>
            </div>
          </form>
        </section>
      ) : (
        <div className="announcement-readonly"><ShieldCheck size={17} /><span>Admin dan superadmin dapat mengelola produk UMKM.</span></div>
      )}

      {errorMessage && <div className="login-message" role="alert">{errorMessage}</div>}
      <section className="section-block umkm-section product-manager-list">
        <SectionHeading eyebrow="KATALOG PRODUK" title="Semua produk UMKM" />
        {loading && <div className="loading-line">Memuat produk UMKM...</div>}
        <div className="umkm-catalog-grid">
          {products.map((product) => (
            <article className="product-card umkm-catalog-card" key={product.id}>
              <button className="umkm-product-open" type="button" onClick={() => setSelectedProduct(product)}>
                <div className="product-image-wrap">
                  {product.image_url ? (
                    <img className="product-image" src={product.image_url} alt={product.name} loading="lazy" />
                  ) : (
                    <div className="product-image-placeholder"><ShoppingBag size={28} /></div>
                  )}
                  <span className="product-category">{product.category}</span>
                </div>
                <div className="product-info">
                  <div className="product-seller"><span className="seller-dot" /> {product.seller_name}</div>
                  <h3>{product.name}</h3>
                  <div className="product-bottom"><strong>{formatRupiah(product.price)}</strong><span className="umkm-open-label">Detail <ArrowRight size={14} /></span></div>
                </div>
              </button>
              {canManage && (
                <div className="announcement-item-actions umkm-product-actions">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingProduct(product);
                      setErrorMessage("");
                      setSuccessMessage("");
                    }}
                  >
                    Ubah
                  </button>
                  <button type="button" className="danger" onClick={() => setDeleteTarget(product)}>
                    Hapus
                  </button>
                </div>
              )}
            </article>
          ))}
          {!loading && !errorMessage && products.length === 0 && <EmptyState label="Belum ada produk UMKM." />}
        </div>
      </section>

      {deleteTarget && (
        <div className="announcement-confirm" role="alertdialog" aria-labelledby="delete-product-title">
          <div>
            <h2 id="delete-product-title">Hapus produk?</h2>
            <p>“{deleteTarget.name}” akan dihapus dan tidak dapat dipulihkan.</p>
          </div>
          <div className="announcement-confirm-actions">
            <button type="button" onClick={() => setDeleteTarget(null)} disabled={saving}>Batal</button>
            <button type="button" className="danger" onClick={handleDelete} disabled={saving}>
              {saving ? "Menghapus..." : "Hapus"}
            </button>
          </div>
        </div>
      )}

      {selectedProduct && (
        <div
          className="announcement-detail-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setSelectedProduct(null);
          }}
        >
          <section className="announcement-detail-dialog" role="dialog" aria-modal="true" aria-labelledby="umkm-detail-title">
            <button
              className="icon-button announcement-detail-close"
              type="button"
              aria-label="Tutup detail produk"
              onClick={() => setSelectedProduct(null)}
            >
              <X size={19} />
            </button>
            <div className="announcement-detail-meta">
              <span className="announcement-detail-category">{selectedProduct.category}</span>
              <span>{selectedProduct.seller_name}</span>
            </div>
            <h2 id="umkm-detail-title">{selectedProduct.name}</h2>
            <div className="umkm-detail-price">{formatRupiah(selectedProduct.price)}</div>
            {selectedProduct.image_url && (
              <div className="announcement-detail-media">
                <img src={selectedProduct.image_url} alt={selectedProduct.name} />
              </div>
            )}
            <p className="announcement-detail-body">
              {selectedProduct.description || "Hubungi penjual untuk mengetahui keterangan produk lebih lanjut."}
            </p>
            <div className="umkm-detail-contact">
              {selectedProduct.seller_address && (
                <div className="umkm-detail-address">
                  <MapPin size={16} />
                  <span>{selectedProduct.seller_address}</span>
                </div>
              )}
              {selectedProduct.seller_whatsapp ? (
                <a
                  className="umkm-whatsapp-button"
                  href={`https://wa.me/${selectedProduct.seller_whatsapp}?text=${encodeURIComponent(`Halo, saya tertarik dengan produk ${selectedProduct.name}.`)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <MessageCircle size={16} /> Hubungi penjual via WhatsApp
                </a>
              ) : (
                <p className="umkm-whatsapp-missing">Penjual belum mengisi nomor WhatsApp.</p>
              )}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}

function AparaturDirectory({
  authRole,
  userId,
  onLogin,
}: {
  authRole: UserRole | null;
  userId: string | null;
  onLogin: () => void;
}) {
  const [query, setQuery] = useState("");
  const [selectedVillage, setSelectedVillage] = useState("");
  const [selectedPosition, setSelectedPosition] = useState("");
  const [page, setPage] = useState(1);
  const pageSize = 12;
  const villages = Array.from(new Set(aparaturRecords.map((record) => record.village)))
    .sort((left, right) => left.localeCompare(right, "id"));
  const positions = Array.from(new Set(aparaturRecords.map((record) => record.position)))
    .sort((left, right) => left.localeCompare(right, "id"));
  const normalizedQuery = query.trim().toLocaleLowerCase("id-ID");
  const filteredRecords = aparaturRecords.filter((record) => {
    const matchesQuery =
      !normalizedQuery ||
      [record.name, record.position, record.village]
        .some((value) => value.toLocaleLowerCase("id-ID").includes(normalizedQuery));
    return (
      matchesQuery &&
      (!selectedVillage || record.village === selectedVillage) &&
      (!selectedPosition || record.position === selectedPosition)
    );
  });
  const pageCount = Math.ceil(filteredRecords.length / pageSize);
  const currentPage = Math.min(page, Math.max(pageCount, 1));
  const visibleRecords = filteredRecords.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize,
  );

  return (
    <div className="module-page aparatur-page">
      <div className="module-breadcrumb"><span>Beranda</span><ChevronRight size={14} /><strong>Aparatur</strong></div>
      <section className="module-welcome aparatur-welcome">
        <div className="module-welcome-copy">
          <span className="section-eyebrow">DIREKTORI PERANGKAT DESA</span>
          <h1>Aparatur Kecamatan Senori</h1>
          <p>Temukan perangkat desa berdasarkan nama, jabatan, atau wilayah.</p>
          <div className="module-date"><UsersRound size={15} /> Data aparatur dari 12 desa</div>
        </div>
        <div className="module-art"><span><Users size={34} strokeWidth={1.6} /></span><i /><i /><i /></div>
      </section>

      <div className="aparatur-stats">
        <article className="aparatur-stat-card">
          <span className="aparatur-stat-icon"><UsersRound size={17} /></span>
          <div><strong>{aparaturRecords.length}</strong><span>Aparatur</span></div>
        </article>
        <article className="aparatur-stat-card">
          <span className="aparatur-stat-icon aparatur-stat-green"><MapPin size={17} /></span>
          <div><strong>{villages.length}</strong><span>Desa</span></div>
        </article>
        <article className="aparatur-stat-card">
          <span className="aparatur-stat-icon aparatur-stat-amber"><BriefcaseBusiness size={17} /></span>
          <div><strong>{positions.length}</strong><span>Jenis jabatan</span></div>
        </article>
      </div>

      <section className="section-block aparatur-directory">
        <div className="section-heading">
          <div>
            <span className="section-eyebrow">DATA PERANGKAT DESA</span>
            <h2>Direktori aparatur</h2>
          </div>
          <span className="aparatur-result-count">{filteredRecords.length} orang</span>
        </div>

        <div className="aparatur-controls">
          <label className="aparatur-search">
            <Search size={16} />
            <input
              type="search"
              aria-label="Cari nama, jabatan, atau desa"
              placeholder="Cari nama, jabatan, atau desa"
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setPage(1);
              }}
            />
          </label>
          <select
            aria-label="Filter berdasarkan desa"
            value={selectedVillage}
            onChange={(event) => {
              setSelectedVillage(event.target.value);
              setPage(1);
            }}
          >
            <option value="">Semua desa</option>
            {villages.map((village) => <option key={village} value={village}>{village}</option>)}
          </select>
          <select
            aria-label="Filter berdasarkan jabatan"
            value={selectedPosition}
            onChange={(event) => {
              setSelectedPosition(event.target.value);
              setPage(1);
            }}
          >
            <option value="">Semua jabatan</option>
            {positions.map((position) => <option key={position} value={position}>{position}</option>)}
          </select>
        </div>

        {visibleRecords.length > 0 ? (
          <div className="aparatur-list-grid">
            {visibleRecords.map((record, index) => (
              <article className="aparatur-card" key={`${record.village}-${record.name}-${index}`}>
                <span className="aparatur-avatar" aria-hidden="true">
                  {record.name.split(/\s+/).slice(0, 2).map((part) => part.charAt(0)).join("")}
                </span>
                <div className="aparatur-card-copy">
                  <h3>{record.name}</h3>
                  <span className="aparatur-position">{record.position}</span>
                  <span className="aparatur-location"><MapPin size={13} /> Desa {record.village}</span>
                  {record.education && (
                    <span className="aparatur-education">Pendidikan: {record.education}</span>
                  )}
                </div>
              </article>
            ))}
          </div>
        ) : (
          <EmptyState label="Aparatur tidak ditemukan. Coba ubah kata kunci atau filter." />
        )}

        <div className="aparatur-privacy-note">
          Direktori hanya menampilkan informasi profil dan jabatan. Data identitas, rekening, jaminan sosial, dan kontak tidak ditampilkan.
        </div>
        {filteredRecords.length > 0 && (
          <div className="aparatur-pagination">
            <span>Halaman {currentPage} dari {pageCount}</span>
            <div>
              <button
                type="button"
                aria-label="Halaman sebelumnya"
                disabled={currentPage === 1}
                onClick={() => setPage(currentPage - 1)}
              >
                <ChevronLeft size={16} />
              </button>
              <button
                type="button"
                aria-label="Halaman berikutnya"
                disabled={currentPage === pageCount}
                onClick={() => setPage(currentPage + 1)}
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </section>

      {isVillageApparatusRole(authRole) && userId ? (
        <AparaturActivityEntry userId={userId} />
      ) : authRole === "admin" || authRole === "superadmin" ? (
        <AparaturActivityReview />
      ) : (
        <div className="announcement-readonly bpd-access-note">
          <ShieldCheck size={17} />
          <span>
            {userId
              ? "Input kegiatan hanya tersedia untuk akun dengan role perangkat desa. Hubungi superadmin untuk mendapatkan akses."
              : "Masuk dengan akun ber-role perangkat desa untuk menginput kegiatan kinerja."}
          </span>
          {!userId && <button className="announcement-submit" type="button" onClick={onLogin}>Masuk</button>}
        </div>
      )}
    </div>
  );
}

function AparaturActivityEntry({ userId }: { userId: string }) {
  const [profile, setProfile] = useState<AparaturMemberProfile | null>(null);
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [messageIsError, setMessageIsError] = useState(false);

  useEffect(() => {
    let active = true;
    setLoadingProfile(true);
    fetchAparaturMemberProfile()
      .then((result) => {
        if (active) setProfile(result);
      })
      .catch((error: unknown) => {
        if (active) {
          setMessage(`Profil aparatur gagal dimuat: ${getErrorMessage(error)}`);
          setMessageIsError(true);
        }
      })
      .finally(() => {
        if (active) setLoadingProfile(false);
      });

    return () => {
      active = false;
    };
  }, [userId]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!profile) return;

    const form = event.currentTarget;
    const formData = new FormData(form);
    const selectedDocument = formData.get("document");
    const documentFile = selectedDocument instanceof File && selectedDocument.size > 0
      ? selectedDocument
      : null;
    let documentPath: string | null = null;
    let activitySaved = false;
    setSaving(true);
    setMessage("");

    try {
      if (documentFile) {
        documentPath = await uploadAparaturActivityDocument(documentFile);
      }
      await createAparaturActivity({
        member_name: profile.aparatur_member_name,
        village: profile.aparatur_member_village,
        activity_name: String(formData.get("activity_name") ?? "").trim(),
        activity_date: String(formData.get("activity_date") ?? ""),
        description: String(formData.get("description") ?? "").trim(),
        document_path: documentPath,
      });
      activitySaved = true;
      form.reset();
      setMessage("Kegiatan kinerja berhasil dikirim dan hanya dapat dilihat admin.");
      setMessageIsError(false);
    } catch (error: unknown) {
      let errorMessage = `Kegiatan gagal dikirim: ${getErrorMessage(error)}`;
      if (documentPath && !activitySaved) {
        try {
          await deleteAparaturActivityDocument(documentPath);
        } catch (cleanupError: unknown) {
          errorMessage += ` Dokumentasi yang terunggah gagal dibersihkan: ${getErrorMessage(cleanupError)}`;
        }
      }
      setMessage(errorMessage);
      setMessageIsError(true);
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="announcement-editor bpd-activity-panel">
      <div className="announcement-editor-heading">
        <span className="module-info-icon"><BriefcaseBusiness size={17} /></span>
        <div>
          <h2>Input kegiatan kinerja aparatur</h2>
          <p>Kegiatan dikirim kepada admin dan tidak ditampilkan kepada publik.</p>
        </div>
      </div>
      {loadingProfile ? (
        <div className="loading-line">Memuat profil aparatur...</div>
      ) : profile ? (
        <form className="announcement-form" onSubmit={handleSubmit}>
          <div className="bpd-submitter">
            <strong>{profile.aparatur_member_name}</strong>
            <span>Desa {profile.aparatur_member_village}</span>
          </div>
          <label className="announcement-field">
            <span>Nama kegiatan</span>
            <input name="activity_name" type="text" maxLength={150} placeholder="Contoh: Pelaksanaan pelayanan desa" required />
          </label>
          <label className="announcement-field">
            <span>Tanggal kegiatan</span>
            <input name="activity_date" type="date" defaultValue={getJakartaDateString()} required />
          </label>
          <label className="announcement-field">
            <span>Uraian kegiatan</span>
            <textarea name="description" rows={4} maxLength={3000} placeholder="Tuliskan ringkasan kegiatan dan hasilnya..." required />
          </label>
          <label className="announcement-field">
            <span>Dokumentasi (opsional)</span>
            <input name="document" type="file" accept="application/pdf,image/jpeg,image/png,image/webp" />
            <small className="announcement-hint">PDF, JPG, PNG, atau WebP · maksimal 5 MB</small>
          </label>
          {message && (
            <div className={messageIsError ? "login-message" : "announcement-success"} role={messageIsError ? "alert" : "status"}>
              {message}
            </div>
          )}
          <button className="announcement-submit" type="submit" disabled={saving || !supabase}>
            {saving ? "Mengirim kegiatan..." : "Kirim kegiatan"}
            {!saving && <ArrowRight size={16} />}
          </button>
        </form>
      ) : (
        <div className="login-message" role="alert">
          {message || "Profil akun ini belum ditautkan ke aparatur."}
        </div>
      )}
    </section>
  );
}

function AparaturActivityReview() {
  const [activities, setActivities] = useState<AparaturActivity[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setErrorMessage("");
    fetchAparaturActivities()
      .then((records) => {
        if (active) setActivities(records);
      })
      .catch((error: unknown) => {
        if (active) setErrorMessage(`Laporan kegiatan aparatur gagal dimuat: ${getErrorMessage(error)}`);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [refreshKey]);

  return (
    <section className="section-block bpd-activity-panel">
      <div className="section-heading">
        <div>
          <span className="section-eyebrow">AKSES ADMIN</span>
          <h2>Laporan kegiatan kinerja aparatur</h2>
        </div>
        <button
          className="text-action"
          type="button"
          onClick={() => setRefreshKey((current) => current + 1)}
          disabled={loading}
        >
          Muat ulang
        </button>
      </div>
      {errorMessage && <div className="login-message" role="alert">{errorMessage}</div>}
      {loading ? (
        <div className="loading-line">Memuat laporan kegiatan...</div>
      ) : activities.length > 0 ? (
        <div className="bpd-activity-list">
          {activities.map((activity) => (
            <article className="bpd-activity-card" key={activity.id}>
              <div className="bpd-activity-meta">
                <span>{formatDate(activity.activity_date)}</span>
                <span>Desa {activity.village}</span>
              </div>
              <h3>{activity.activity_name}</h3>
              <strong className="bpd-activity-member">{activity.member_name}</strong>
              <p>{activity.description}</p>
              {activity.document_url && (
                <a className="announcement-attachment" href={activity.document_url} target="_blank" rel="noopener noreferrer">
                  <FileText size={14} /> Lihat dokumentasi
                </a>
              )}
            </article>
          ))}
        </div>
      ) : (
        <EmptyState label="Belum ada laporan kegiatan kinerja aparatur." />
      )}
    </section>
  );
}

function BpdDirectory({
  authRole,
  userId,
  onLogin,
}: {
  authRole: UserRole | null;
  userId: string | null;
  onLogin: () => void;
}) {
  const [query, setQuery] = useState("");
  const [selectedVillage, setSelectedVillage] = useState("");
  const [selectedPosition, setSelectedPosition] = useState("");
  const [page, setPage] = useState(1);
  const pageSize = 12;
  const villages = Array.from(new Set(bpdRecords.map((record) => record.village)))
    .sort((left, right) => left.localeCompare(right, "id"));
  const positions = Array.from(new Set(bpdRecords.map((record) => record.position)))
    .sort((left, right) => left.localeCompare(right, "id"));
  const normalizedQuery = query.trim().toLocaleLowerCase("id-ID");
  const filteredRecords = bpdRecords.filter((record) => {
    const matchesQuery =
      !normalizedQuery ||
      [record.name, record.position, record.village]
        .some((value) => value.toLocaleLowerCase("id-ID").includes(normalizedQuery));
    return (
      matchesQuery &&
      (!selectedVillage || record.village === selectedVillage) &&
      (!selectedPosition || record.position === selectedPosition)
    );
  });
  const pageCount = Math.ceil(filteredRecords.length / pageSize);
  const currentPage = Math.min(page, Math.max(pageCount, 1));
  const visibleRecords = filteredRecords.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize,
  );

  return (
    <div className="module-page aparatur-page bpd-page">
      <div className="module-breadcrumb"><span>Beranda</span><ChevronRight size={14} /><strong>BPD</strong></div>
      <section className="module-welcome aparatur-welcome">
        <div className="module-welcome-copy">
          <span className="section-eyebrow">DIREKTORI BADAN PERMUSYAWARATAN DESA</span>
          <h1>Anggota BPD Kecamatan Senori</h1>
          <p>Temukan anggota BPD berdasarkan nama, jabatan, atau desa.</p>
          <div className="module-date"><Landmark size={15} /> Data anggota BPD dari {villages.length} desa</div>
        </div>
        <div className="module-art"><span><Landmark size={34} strokeWidth={1.6} /></span><i /><i /><i /></div>
      </section>

      <div className="aparatur-stats">
        <article className="aparatur-stat-card">
          <span className="aparatur-stat-icon"><UsersRound size={17} /></span>
          <div><strong>{bpdRecords.length}</strong><span>Anggota BPD</span></div>
        </article>
        <article className="aparatur-stat-card">
          <span className="aparatur-stat-icon aparatur-stat-green"><MapPin size={17} /></span>
          <div><strong>{villages.length}</strong><span>Desa</span></div>
        </article>
        <article className="aparatur-stat-card">
          <span className="aparatur-stat-icon aparatur-stat-amber"><BriefcaseBusiness size={17} /></span>
          <div><strong>{positions.length}</strong><span>Jenis jabatan</span></div>
        </article>
      </div>

      <section className="section-block aparatur-directory">
        <div className="section-heading">
          <div>
            <span className="section-eyebrow">DATA ANGGOTA BPD</span>
            <h2>Direktori BPD</h2>
          </div>
          <span className="aparatur-result-count">{filteredRecords.length} orang</span>
        </div>

        <div className="aparatur-controls">
          <label className="aparatur-search">
            <Search size={16} />
            <input
              type="search"
              aria-label="Cari nama, jabatan, atau desa"
              placeholder="Cari nama, jabatan, atau desa"
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setPage(1);
              }}
            />
          </label>
          <select
            aria-label="Filter berdasarkan desa"
            value={selectedVillage}
            onChange={(event) => {
              setSelectedVillage(event.target.value);
              setPage(1);
            }}
          >
            <option value="">Semua desa</option>
            {villages.map((village) => <option key={village} value={village}>{village}</option>)}
          </select>
          <select
            aria-label="Filter berdasarkan jabatan"
            value={selectedPosition}
            onChange={(event) => {
              setSelectedPosition(event.target.value);
              setPage(1);
            }}
          >
            <option value="">Semua jabatan</option>
            {positions.map((position) => <option key={position} value={position}>{position}</option>)}
          </select>
        </div>

        {visibleRecords.length > 0 ? (
          <div className="aparatur-list-grid">
            {visibleRecords.map((record, index) => (
              <article className="aparatur-card" key={`${record.village}-${record.name}-${index}`}>
                <span className="aparatur-avatar" aria-hidden="true">
                  {record.name.split(/\s+/).slice(0, 2).map((part) => part.charAt(0)).join("")}
                </span>
                <div className="aparatur-card-copy">
                  <h3>{record.name}</h3>
                  <span className="aparatur-position">{record.position}</span>
                  <span className="aparatur-location"><MapPin size={13} /> Desa {record.village}</span>
                  {record.education && (
                    <span className="aparatur-education">Pendidikan: {record.education}</span>
                  )}
                  <div className="bpd-details">
                    <span className="bpd-status">{record.status}</span>
                    {record.period && <span className="bpd-period">Periode {record.period}</span>}
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <EmptyState label="Anggota BPD tidak ditemukan. Coba ubah kata kunci atau filter." />
        )}

        <div className="aparatur-privacy-note">
          Direktori hanya menampilkan nama, desa, jabatan, pendidikan, dan masa bakti. Nomor identitas, kontak, rekening, serta informasi jaminan sosial tidak ditampilkan.
        </div>
        {filteredRecords.length > 0 && (
          <div className="aparatur-pagination">
            <span>Halaman {currentPage} dari {pageCount}</span>
            <div>
              <button
                type="button"
                aria-label="Halaman sebelumnya"
                disabled={currentPage === 1}
                onClick={() => setPage(currentPage - 1)}
              >
                <ChevronLeft size={16} />
              </button>
              <button
                type="button"
                aria-label="Halaman berikutnya"
                disabled={currentPage === pageCount}
                onClick={() => setPage(currentPage + 1)}
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </section>

      {authRole === "bpd" && userId ? (
        <BpdActivityEntry userId={userId} />
      ) : authRole === "admin" || authRole === "superadmin" ? (
        <BpdActivityReview />
      ) : (
        <div className="announcement-readonly bpd-access-note">
          <ShieldCheck size={17} />
          <span>
            {userId
              ? "Input kegiatan hanya tersedia untuk akun anggota BPD. Hubungi superadmin untuk mendapatkan akses."
              : "Masuk dengan akun anggota BPD untuk menginput kegiatan kinerja."}
          </span>
          {!userId && <button className="announcement-submit" type="button" onClick={onLogin}>Masuk</button>}
        </div>
      )}
    </div>
  );
}

function BpdActivityEntry({ userId }: { userId: string }) {
  const [profile, setProfile] = useState<BpdMemberProfile | null>(null);
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [messageIsError, setMessageIsError] = useState(false);

  useEffect(() => {
    let active = true;
    setLoadingProfile(true);
    fetchBpdMemberProfile()
      .then((result) => {
        if (active) setProfile(result);
      })
      .catch((error: unknown) => {
        if (active) {
          setMessage(`Profil anggota BPD gagal dimuat: ${getErrorMessage(error)}`);
          setMessageIsError(true);
        }
      })
      .finally(() => {
        if (active) setLoadingProfile(false);
      });

    return () => {
      active = false;
    };
  }, [userId]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!profile) return;

    const form = event.currentTarget;
    const formData = new FormData(form);
    const selectedDocument = formData.get("document");
    const documentFile = selectedDocument instanceof File && selectedDocument.size > 0
      ? selectedDocument
      : null;
    let documentPath: string | null = null;
    let activitySaved = false;
    setSaving(true);
    setMessage("");

    try {
      if (documentFile) {
        documentPath = await uploadBpdActivityDocument(documentFile);
      }
      await createBpdActivity({
        member_name: profile.bpd_member_name,
        village: profile.bpd_member_village,
        activity_name: String(formData.get("activity_name") ?? "").trim(),
        activity_date: String(formData.get("activity_date") ?? ""),
        description: String(formData.get("description") ?? "").trim(),
        document_path: documentPath,
      });
      activitySaved = true;
      form.reset();
      setMessage("Kegiatan kinerja berhasil dikirim dan hanya dapat dilihat admin.");
      setMessageIsError(false);
    } catch (error: unknown) {
      let errorMessage = `Kegiatan gagal dikirim: ${getErrorMessage(error)}`;
      if (documentPath && !activitySaved) {
        try {
          await deleteBpdActivityDocument(documentPath);
        } catch (cleanupError: unknown) {
          errorMessage += ` Dokumentasi yang terunggah gagal dibersihkan: ${getErrorMessage(cleanupError)}`;
        }
      }
      setMessage(errorMessage);
      setMessageIsError(true);
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="announcement-editor bpd-activity-panel">
      <div className="announcement-editor-heading">
        <span className="module-info-icon"><BriefcaseBusiness size={17} /></span>
        <div>
          <h2>Input kegiatan kinerja</h2>
          <p>Kegiatan dikirim kepada admin dan tidak ditampilkan kepada publik.</p>
        </div>
      </div>
      {loadingProfile ? (
        <div className="loading-line">Memuat profil anggota BPD...</div>
      ) : profile ? (
        <form className="announcement-form" onSubmit={handleSubmit}>
          <div className="bpd-submitter">
            <strong>{profile.bpd_member_name}</strong>
            <span>Desa {profile.bpd_member_village}</span>
          </div>
          <label className="announcement-field">
            <span>Nama kegiatan</span>
            <input name="activity_name" type="text" maxLength={150} placeholder="Contoh: Musyawarah desa" required />
          </label>
          <label className="announcement-field">
            <span>Tanggal kegiatan</span>
            <input name="activity_date" type="date" defaultValue={getJakartaDateString()} required />
          </label>
          <label className="announcement-field">
            <span>Uraian kegiatan</span>
            <textarea name="description" rows={4} maxLength={3000} placeholder="Tuliskan ringkasan kegiatan dan hasilnya..." required />
          </label>
          <label className="announcement-field">
            <span>Dokumentasi (opsional)</span>
            <input name="document" type="file" accept="application/pdf,image/jpeg,image/png,image/webp" />
            <small className="announcement-hint">PDF, JPG, PNG, atau WebP · maksimal 5 MB</small>
          </label>
          {message && (
            <div className={messageIsError ? "login-message" : "announcement-success"} role={messageIsError ? "alert" : "status"}>
              {message}
            </div>
          )}
          <button className="announcement-submit" type="submit" disabled={saving || !supabase}>
            {saving ? "Mengirim kegiatan..." : "Kirim kegiatan"}
            {!saving && <ArrowRight size={16} />}
          </button>
        </form>
      ) : (
        <div className="login-message" role="alert">
          {message || "Profil akun ini belum ditautkan ke anggota BPD."}
        </div>
      )}
    </section>
  );
}

function BpdActivityReview() {
  const [activities, setActivities] = useState<BpdActivity[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setErrorMessage("");
    fetchBpdActivities()
      .then((records) => {
        if (active) setActivities(records);
      })
      .catch((error: unknown) => {
        if (active) setErrorMessage(`Laporan kegiatan BPD gagal dimuat: ${getErrorMessage(error)}`);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [refreshKey]);

  return (
    <section className="section-block bpd-activity-panel">
      <div className="section-heading">
        <div>
          <span className="section-eyebrow">AKSES ADMIN</span>
          <h2>Laporan kegiatan kinerja BPD</h2>
        </div>
        <button
          className="text-action"
          type="button"
          onClick={() => setRefreshKey((current) => current + 1)}
          disabled={loading}
        >
          Muat ulang
        </button>
      </div>
      {errorMessage && <div className="login-message" role="alert">{errorMessage}</div>}
      {loading ? (
        <div className="loading-line">Memuat laporan kegiatan...</div>
      ) : activities.length > 0 ? (
        <div className="bpd-activity-list">
          {activities.map((activity) => (
            <article className="bpd-activity-card" key={activity.id}>
              <div className="bpd-activity-meta">
                <span>{formatDate(activity.activity_date)}</span>
                <span>Desa {activity.village}</span>
              </div>
              <h3>{activity.activity_name}</h3>
              <strong className="bpd-activity-member">{activity.member_name}</strong>
              <p>{activity.description}</p>
              {activity.document_url && (
                <a className="announcement-attachment" href={activity.document_url} target="_blank" rel="noopener noreferrer">
                  <FileText size={14} /> Lihat dokumentasi
                </a>
              )}
            </article>
          ))}
        </div>
      ) : (
        <EmptyState label="Belum ada laporan kegiatan kinerja BPD." />
      )}
    </section>
  );
}

const defaultPoskamlingPosition: [number, number] = [-7.0147571, 111.7246206];

function PoskamlingLocationMap({
  position,
  onPositionChange,
  label,
  readOnly = false,
}: {
  position: [number, number];
  onPositionChange?: (position: [number, number]) => void;
  label?: string;
  readOnly?: boolean;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markerRef = useRef<L.Marker | null>(null);
  const positionChangeRef = useRef(onPositionChange);

  useEffect(() => {
    positionChangeRef.current = onPositionChange;
  }, [onPositionChange]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const map = L.map(container, {
      scrollWheelZoom: false,
      zoomControl: true,
    }).setView(position, 15);
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap",
      maxZoom: 19,
    }).addTo(map);

    const marker = L.marker(position, {
      icon: L.divIcon({
        className: "poskamling-map-marker",
        html: "<span></span>",
        iconSize: [28, 28],
        iconAnchor: [14, 28],
      }),
      title: label || "Lokasi Poskamling",
    }).addTo(map);

    mapRef.current = map;
    markerRef.current = marker;

    if (!readOnly) {
      map.on("click", (event) => {
        positionChangeRef.current?.([event.latlng.lat, event.latlng.lng]);
      });
    }

    window.requestAnimationFrame(() => map.invalidateSize());

    return () => {
      map.off();
      map.remove();
      mapRef.current = null;
      markerRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!mapRef.current || !markerRef.current) return;
    mapRef.current.setView(position, mapRef.current.getZoom(), { animate: false });
    markerRef.current.setLatLng(position);
  }, [position]);

  return (
    <div
      ref={containerRef}
      className="poskamling-map"
      role="img"
      aria-label={label || "Peta lokasi Poskamling"}
    />
  );
}

function PoskamlingManager({
  canManage,
  onBack,
}: {
  canManage: boolean;
  onBack: () => void;
}) {
  const [shifts, setShifts] = useState<PoskamlingShift[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [editingShift, setEditingShift] = useState<PoskamlingShift | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<PoskamlingShift | null>(null);
  const [selectedDate, setSelectedDate] = useState("");
  const [latitude, setLatitude] = useState("");
  const [longitude, setLongitude] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    setErrorMessage("");
    fetchPoskamlingShifts()
      .then((items) => {
        if (active) setShifts(items);
      })
      .catch((error: unknown) => {
        if (active) setErrorMessage(`Jadwal Poskamling gagal dimuat: ${getErrorMessage(error)}`);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [refreshKey]);

  useEffect(() => {
    setLatitude(editingShift?.latitude?.toString() ?? "");
    setLongitude(editingShift?.longitude?.toString() ?? "");
  }, [editingShift]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);
    const members = String(formData.get("members") ?? "")
      .split(/[,\n]+/)
      .map((member) => member.trim())
      .filter(Boolean);
    const latitudeValue = String(formData.get("latitude") ?? "").trim();
    const longitudeValue = String(formData.get("longitude") ?? "").trim();
    const parsedLatitude = Number(latitudeValue);
    const parsedLongitude = Number(longitudeValue);
    const shift: NewPoskamlingShift = {
      date: String(formData.get("date") ?? ""),
      shift_time: String(formData.get("shift_time") ?? "").trim(),
      neighborhood: String(formData.get("neighborhood") ?? "").trim(),
      members,
      subdistrict: String(formData.get("subdistrict") ?? "").trim(),
      village: String(formData.get("village") ?? "").trim(),
      hamlet: String(formData.get("hamlet") ?? "").trim(),
      latitude: parsedLatitude,
      longitude: parsedLongitude,
    };

    if (
      !shift.date ||
      !shift.shift_time ||
      !shift.neighborhood ||
      !shift.subdistrict ||
      !shift.village ||
      !shift.hamlet ||
      members.length === 0 ||
      !latitudeValue ||
      !longitudeValue ||
      !Number.isFinite(parsedLatitude) ||
      !Number.isFinite(parsedLongitude) ||
      parsedLatitude < -90 ||
      parsedLatitude > 90 ||
      parsedLongitude < -180 ||
      parsedLongitude > 180
    ) {
      setErrorMessage("Tanggal, jam, wilayah, Kecamatan, Desa, Dusun, anggota, dan koordinat wajib diisi.");
      return;
    }

    setSaving(true);
    setErrorMessage("");
    setSuccessMessage("");
    try {
      if (editingShift) {
        await updatePoskamlingShift(editingShift.id, shift);
      } else {
        await createPoskamlingShift(shift);
      }
      form.reset();
      setLatitude("");
      setLongitude("");
      setEditingShift(null);
      setRefreshKey((current) => current + 1);
      setSuccessMessage(editingShift ? "Jadwal Poskamling berhasil diperbarui." : "Jadwal Poskamling berhasil ditambahkan.");
    } catch (error: unknown) {
      setErrorMessage(`Jadwal Poskamling gagal disimpan: ${getErrorMessage(error)}`);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    setSaving(true);
    setErrorMessage("");
    setSuccessMessage("");
    try {
      const deleted = deleteTarget;
      await deletePoskamlingShift(deleted.id);
      setDeleteTarget(null);
      if (editingShift?.id === deleted.id) setEditingShift(null);
      setRefreshKey((current) => current + 1);
      setSuccessMessage("Jadwal Poskamling berhasil dihapus.");
    } catch (error: unknown) {
      setErrorMessage(`Jadwal Poskamling gagal dihapus: ${getErrorMessage(error)}`);
      setDeleteTarget(null);
    } finally {
      setSaving(false);
    }
  }

  const visibleShifts = selectedDate
    ? shifts.filter((shift) => shift.date === selectedDate)
    : shifts;
  const parsedLatitude = Number(latitude);
  const parsedLongitude = Number(longitude);
  const mapPosition: [number, number] =
    Number.isFinite(parsedLatitude) &&
    Number.isFinite(parsedLongitude) &&
    parsedLatitude >= -90 &&
    parsedLatitude <= 90 &&
    parsedLongitude >= -180 &&
    parsedLongitude <= 180
      ? [parsedLatitude, parsedLongitude]
      : defaultPoskamlingPosition;

  function handleMapPositionChange(position: [number, number]) {
    setLatitude(position[0].toFixed(6));
    setLongitude(position[1].toFixed(6));
  }

  return (
    <div className="announcement-manager poskamling-page">
      <div className="module-breadcrumb">
        <button type="button" onClick={onBack}>Beranda</button>
        <ChevronRight size={14} />
        <strong>Poskamling</strong>
      </div>
      <section className="module-welcome poskamling-welcome">
        <div className="module-welcome-copy">
          <span className="section-eyebrow">JADWAL KEAMANAN LINGKUNGAN</span>
          <h1>Poskamling Kecamatan Senori</h1>
          <p>Jadwal piket ronda malam dan petugas keamanan lingkungan.</p>
          <div className="module-date"><Moon size={15} /> Jadwal resmi warga dan perangkat desa</div>
        </div>
        <div className="module-art"><span><Shield size={34} strokeWidth={1.6} /></span><i /><i /><i /></div>
      </section>

      {canManage ? (
        <section className="announcement-editor">
          <div className="announcement-editor-heading">
            <span className="module-info-icon"><Shield size={17} /></span>
            <div>
              <h2>{editingShift ? "Ubah jadwal piket" : "Tambah jadwal piket"}</h2>
              <p>Jadwal yang disimpan akan tampil kepada pengunjung.</p>
            </div>
          </div>
          <form
            className="announcement-form"
            key={editingShift?.id ?? "new"}
            onSubmit={handleSubmit}
          >
            <div className="announcement-fields-row">
              <label className="announcement-field">
                <span>Tanggal piket</span>
                <input
                  name="date"
                  type="date"
                  defaultValue={editingShift?.date ?? getJakartaDateString()}
                  required
                />
              </label>
              <label className="announcement-field">
                <span>Jam piket</span>
                <input
                  name="shift_time"
                  type="text"
                  maxLength={50}
                  defaultValue={editingShift?.shift_time ?? ""}
                  placeholder="Contoh: 20.00 - 22.00"
                  required
                />
              </label>
            </div>
            <label className="announcement-field">
              <span>Wilayah / RT / RW</span>
              <input
                name="neighborhood"
                type="text"
                maxLength={100}
                defaultValue={editingShift?.neighborhood ?? ""}
                placeholder="Contoh: RT 01 RW 02"
                required
              />
            </label>
            <div className="announcement-fields-row">
              <label className="announcement-field">
                <span>Kecamatan</span>
                <input
                  name="subdistrict"
                  type="text"
                  maxLength={100}
                  defaultValue={editingShift?.subdistrict ?? "Senori"}
                  required
                />
              </label>
              <label className="announcement-field">
                <span>Desa</span>
                <input
                  name="village"
                  type="text"
                  maxLength={100}
                  defaultValue={editingShift?.village ?? ""}
                  placeholder="Contoh: Medalem"
                  required
                />
              </label>
            </div>
            <label className="announcement-field">
              <span>Dusun</span>
              <input
                name="hamlet"
                type="text"
                maxLength={100}
                defaultValue={editingShift?.hamlet ?? ""}
                placeholder="Contoh: Soko"
                required
              />
            </label>
            <label className="announcement-field">
              <span>Nama petugas</span>
              <textarea
                name="members"
                rows={3}
                defaultValue={editingShift?.members.join(", ") ?? ""}
                placeholder="Pisahkan nama dengan koma atau baris baru"
                required
              />
              <small className="announcement-hint">Contoh: Ahmad, Budi, Candra</small>
            </label>
            <div className="announcement-fields-row">
              <label className="announcement-field">
                <span>Latitude</span>
                <input
                  name="latitude"
                  type="number"
                  min="-90"
                  max="90"
                  step="any"
                  value={latitude}
                  onChange={(event) => setLatitude(event.target.value)}
                  placeholder="-6.900000"
                  required
                />
              </label>
              <label className="announcement-field">
                <span>Longitude</span>
                <input
                  name="longitude"
                  type="number"
                  min="-180"
                  max="180"
                  step="any"
                  value={longitude}
                  onChange={(event) => setLongitude(event.target.value)}
                  placeholder="111.900000"
                  required
                />
              </label>
            </div>
            <div className="poskamling-map-instruction">
              <span>Klik peta untuk memilih lokasi Poskamling.</span>
              <PoskamlingLocationMap
                position={mapPosition}
                onPositionChange={handleMapPositionChange}
                label="Pilih lokasi Poskamling"
              />
            </div>
            {errorMessage && <div className="login-message" role="alert">{errorMessage}</div>}
            {successMessage && <div className="announcement-success" role="status">{successMessage}</div>}
            <div className="announcement-form-actions">
              {editingShift && (
                <button
                  className="announcement-cancel-edit"
                  type="button"
                  onClick={() => {
                    setEditingShift(null);
                    setErrorMessage("");
                    setSuccessMessage("");
                  }}
                >
                  Batal mengubah
                </button>
              )}
              <button className="announcement-submit" type="submit" disabled={saving}>
                {saving ? "Menyimpan..." : editingShift ? "Simpan perubahan" : "Tambah jadwal"}
                {!saving && <ArrowRight size={16} />}
              </button>
            </div>
          </form>
        </section>
      ) : (
        <div className="announcement-readonly">
          <ShieldCheck size={17} />
          <span>Masuk dengan akun admin untuk mengelola jadwal Poskamling.</span>
        </div>
      )}

      <section className="section-block poskamling-directory">
        <div className="section-heading">
          <div>
            <span className="section-eyebrow">JADWAL PIKET</span>
            <h2>Daftar jadwal Poskamling</h2>
          </div>
          <span className="aparatur-result-count">{visibleShifts.length} jadwal</span>
        </div>
        <label className="poskamling-date-filter">
          <span>Filter tanggal</span>
          <input
            type="date"
            value={selectedDate}
            onChange={(event) => setSelectedDate(event.target.value)}
          />
          {selectedDate && (
            <button type="button" onClick={() => setSelectedDate("")}>Tampilkan semua</button>
          )}
        </label>

        {errorMessage && !canManage && (
          <div className="login-message" role="alert">{errorMessage}</div>
        )}
        {loading ? (
          <div className="loading-line">Memuat jadwal Poskamling...</div>
        ) : visibleShifts.length > 0 ? (
          <div className="poskamling-list">
            {visibleShifts.map((shift) => (
              <article className="poskamling-card" key={shift.id}>
                <div className="poskamling-date">
                  <strong>{new Date(`${shift.date}T00:00:00`).getDate()}</strong>
                  <span>{new Intl.DateTimeFormat("id-ID", { month: "short" }).format(new Date(`${shift.date}T00:00:00`))}</span>
                </div>
                <div className="poskamling-card-copy">
                  <div className="poskamling-card-meta">
                    <span><Clock3 size={13} /> {shift.shift_time}</span>
                    <span><MapPin size={13} /> {shift.neighborhood}</span>
                    <span>{shift.subdistrict} · Desa {shift.village} · Dusun {shift.hamlet}</span>
                  </div>
                  <h3>{shift.members.join(" · ")}</h3>
                  <p>{formatDate(shift.date)}</p>
                  {shift.latitude !== null && shift.longitude !== null && (
                    <PoskamlingLocationMap
                      position={[shift.latitude, shift.longitude]}
                      label={`Lokasi Poskamling ${shift.neighborhood}, Desa ${shift.village}`}
                      readOnly
                    />
                  )}
                </div>
                {canManage && (
                  <div className="announcement-item-actions">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingShift(shift);
                        setErrorMessage("");
                        setSuccessMessage("");
                      }}
                    >
                      Ubah
                    </button>
                    <button type="button" className="danger" onClick={() => setDeleteTarget(shift)}>
                      Hapus
                    </button>
                  </div>
                )}
              </article>
            ))}
          </div>
        ) : (
          <EmptyState label="Belum ada jadwal Poskamling untuk tanggal ini." />
        )}
      </section>

      {deleteTarget && (
        <div className="announcement-confirm" role="alertdialog" aria-labelledby="delete-poskamling-title">
          <div>
            <h2 id="delete-poskamling-title">Hapus jadwal Poskamling?</h2>
            <p>Jadwal {deleteTarget.neighborhood} pada {formatDate(deleteTarget.date)} akan dihapus.</p>
          </div>
          <div className="announcement-confirm-actions">
            <button type="button" onClick={() => setDeleteTarget(null)} disabled={saving}>Batal</button>
            <button type="button" className="danger" onClick={handleDelete} disabled={saving}>
              {saving ? "Menghapus..." : "Hapus"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function RtRwLocationMap({
  records,
  position,
  onPositionChange,
  readOnly = false,
}: {
  records: RtRwRecord[];
  position: [number, number] | null;
  onPositionChange?: (position: [number, number]) => void;
  readOnly?: boolean;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markerRef = useRef<L.Marker | null>(null);
  const recordMarkersRef = useRef<L.Marker[]>([]);
  const positionChangeRef = useRef(onPositionChange);

  useEffect(() => {
    positionChangeRef.current = onPositionChange;
  }, [onPositionChange]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const map = L.map(container, {
      scrollWheelZoom: false,
      zoomControl: true,
    }).setView(position ?? defaultPoskamlingPosition, position ? 15 : 13);
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap",
      maxZoom: 19,
    }).addTo(map);

    if (position) {
      markerRef.current = L.marker(position, {
        icon: L.divIcon({
          className: "rt-rw-map-marker",
          html: "<span></span>",
          iconSize: [28, 28],
          iconAnchor: [14, 28],
        }),
        title: "Lokasi data RT/RW",
      }).addTo(map);
    }

    mapRef.current = map;
    if (!readOnly) {
      map.on("click", (event) => {
        positionChangeRef.current?.([event.latlng.lat, event.latlng.lng]);
      });
    }
    window.requestAnimationFrame(() => map.invalidateSize());

    return () => {
      map.off();
      map.remove();
      mapRef.current = null;
      markerRef.current = null;
      recordMarkersRef.current = [];
    };
  }, []);

  useEffect(() => {
    if (!mapRef.current) return;
    recordMarkersRef.current.forEach((marker) => marker.remove());
    recordMarkersRef.current = records
      .filter((record) => record.latitude !== null && record.longitude !== null)
      .map((record) =>
        L.marker([record.latitude as number, record.longitude as number], {
          icon: L.divIcon({
            className: "rt-rw-map-marker rt-rw-map-marker-record",
            html: "<span></span>",
            iconSize: [24, 24],
            iconAnchor: [12, 24],
          }),
          title: `${record.name} - RT ${record.rt} RW ${record.rw}`,
        })
          .addTo(mapRef.current as L.Map)
          .bindTooltip(
            `${record.name}<br>RT ${record.rt} / RW ${record.rw}<br>Siaga: ${record.siaga_status}`,
            { direction: "top" },
          ),
      );
  }, [records]);

  useEffect(() => {
    if (!mapRef.current) return;
    if (!position) {
      markerRef.current?.remove();
      markerRef.current = null;
      return;
    }
    if (!markerRef.current) {
      markerRef.current = L.marker(position, {
        icon: L.divIcon({
          className: "rt-rw-map-marker",
          html: "<span></span>",
          iconSize: [28, 28],
          iconAnchor: [14, 28],
        }),
        title: "Lokasi data RT/RW",
      }).addTo(mapRef.current);
    }
    mapRef.current.setView(position, mapRef.current.getZoom(), { animate: false });
    markerRef.current.setLatLng(position);
  }, [position]);

  return (
    <div
      ref={containerRef}
      className="poskamling-map rt-rw-map"
      role="img"
      aria-label="Peta lokasi data RT/RW"
    />
  );
}

function RtRwManager({
  canManage,
  onBack,
}: {
  canManage: boolean;
  onBack: () => void;
}) {
  const [records, setRecords] = useState<RtRwRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [editingRecord, setEditingRecord] = useState<RtRwRecord | null>(null);
  const [latitude, setLatitude] = useState("");
  const [longitude, setLongitude] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    setErrorMessage("");
    fetchRtRwRecords()
      .then((items) => {
        if (active) setRecords(items);
      })
      .catch((error: unknown) => {
        if (active) setErrorMessage(`Data RT/RW gagal dimuat: ${getErrorMessage(error)}`);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [refreshKey]);

  function handleEdit(record: RtRwRecord) {
    setEditingRecord(record);
    setLatitude(record.latitude?.toString() ?? "");
    setLongitude(record.longitude?.toString() ?? "");
    setErrorMessage("");
    setSuccessMessage("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handleCancelEdit() {
    setEditingRecord(null);
    setLatitude("");
    setLongitude("");
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);
    const nik = String(formData.get("nik") ?? "").trim();
    const kkNumber = String(formData.get("kk_number") ?? "").trim();
    const month = String(formData.get("dues_month") ?? "").trim();
    const parsedLatitude = latitude.trim() ? Number(latitude) : null;
    const parsedLongitude = longitude.trim() ? Number(longitude) : null;

    if (!/^\d{16}$/.test(nik) || !/^\d{16}$/.test(kkNumber)) {
      setErrorMessage("NIK dan No. KK harus terdiri dari 16 digit.");
      return;
    }
    if (
      (parsedLatitude === null) !== (parsedLongitude === null) ||
      (parsedLatitude !== null &&
        (!Number.isFinite(parsedLatitude) ||
          parsedLatitude < -90 ||
          parsedLatitude > 90 ||
          parsedLongitude === null ||
          !Number.isFinite(parsedLongitude) ||
          parsedLongitude < -180 ||
          parsedLongitude > 180))
    ) {
      setErrorMessage("Koordinat lokasi harus berupa lintang dan bujur yang valid.");
      return;
    }

    const record: NewRtRwRecord = {
      subdistrict: String(formData.get("subdistrict") ?? "").trim(),
      village: String(formData.get("village") ?? "").trim(),
      hamlet: String(formData.get("hamlet") ?? "").trim(),
      name: String(formData.get("name") ?? "").trim(),
      gender: String(formData.get("gender") ?? "") as NewRtRwRecord["gender"],
      nik,
      kk_number: kkNumber,
      rt: String(formData.get("rt") ?? "").trim(),
      rw: String(formData.get("rw") ?? "").trim(),
      address: String(formData.get("address") ?? "").trim(),
      presence_status: String(formData.get("presence_status") ?? "") as NewRtRwRecord["presence_status"],
      health_status: String(formData.get("health_status") ?? "") as NewRtRwRecord["health_status"],
      siaga_status: String(formData.get("siaga_status") ?? "") as NewRtRwRecord["siaga_status"],
      poskamling_duty: String(formData.get("poskamling_duty") ?? "").trim(),
      vehicle_duty: String(formData.get("vehicle_duty") ?? "").trim(),
      dues_month: `${month}-01`,
      dues_amount: Number(formData.get("dues_amount") ?? 0),
      dues_status: String(formData.get("dues_status") ?? "") as NewRtRwRecord["dues_status"],
      latitude: parsedLatitude,
      longitude: parsedLongitude,
    };

    if (
      !record.subdistrict ||
      !record.village ||
      !record.hamlet ||
      !record.name ||
      !record.gender ||
      !record.rt ||
      !record.rw ||
      !record.address ||
      !record.presence_status ||
      !record.health_status ||
      !record.siaga_status ||
      !month ||
      !record.dues_status ||
      !Number.isFinite(record.dues_amount) ||
      record.dues_amount < 0
    ) {
      setErrorMessage("Semua field wajib dan iuran harus bernilai valid.");
      return;
    }

    setSaving(true);
    setErrorMessage("");
    setSuccessMessage("");
    try {
      if (editingRecord) {
        await updateRtRwRecord(editingRecord.id, record);
      } else {
        await createRtRwRecord(record);
      }
      form.reset();
      setEditingRecord(null);
      setLatitude("");
      setLongitude("");
      setRefreshKey((current) => current + 1);
      setSuccessMessage(editingRecord ? "Data RT/RW berhasil diperbarui." : "Data RT/RW berhasil ditambahkan.");
    } catch (error: unknown) {
      setErrorMessage(`Data RT/RW gagal disimpan: ${getErrorMessage(error)}`);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(record: RtRwRecord) {
    if (!window.confirm(`Hapus data ${record.name}?`)) return;
    setSaving(true);
    setErrorMessage("");
    setSuccessMessage("");
    try {
      await deleteRtRwRecord(record.id);
      if (editingRecord?.id === record.id) handleCancelEdit();
      setRefreshKey((current) => current + 1);
      setSuccessMessage("Data RT/RW berhasil dihapus.");
    } catch (error: unknown) {
      setErrorMessage(`Data RT/RW gagal dihapus: ${getErrorMessage(error)}`);
    } finally {
      setSaving(false);
    }
  }

  const parsedLatitude = latitude ? Number(latitude) : null;
  const parsedLongitude = longitude ? Number(longitude) : null;
  const mapPosition =
    parsedLatitude !== null &&
    parsedLongitude !== null &&
    Number.isFinite(parsedLatitude) &&
    Number.isFinite(parsedLongitude)
      ? ([parsedLatitude, parsedLongitude] as [number, number])
      : null;
  const siagaRecords = records.filter((record) => record.siaga_status === "Ya");
  const healthAttention = records.filter(
    (record) => record.health_status === "Sakit" || record.health_status === "Ibu Hamil",
  );
  const unpaidRecords = records.filter((record) => record.dues_status === "Belum Lunas");

  return (
    <div className="module-page rt-rw-page">
      <div className="module-breadcrumb">
        <button type="button" onClick={onBack}>Beranda</button>
        <ChevronRight size={14} />
        <strong>RT / RW</strong>
      </div>
      <section className="module-welcome rt-rw-welcome">
        <div className="module-welcome-copy">
          <span className="section-eyebrow">DATA WARGA & KESELAMATAN</span>
          <h1>RT / RW Desa</h1>
          <p>Data warga, monitoring siaga, jadwal piket, iuran RT, dan lokasi lingkungan.</p>
          <div className="module-date"><MapPin size={15} /> Pemantauan lingkungan berbasis lokasi</div>
        </div>
        <div className="module-art"><span><MapPin size={34} strokeWidth={1.6} /></span><i /><i /><i /></div>
      </section>

      {canManage && (
        <section className="announcement-editor rt-rw-editor">
          <div className="announcement-editor-heading">
            <span className="module-info-icon"><Users size={17} /></span>
            <div>
              <h2>{editingRecord ? "Ubah data RT/RW" : "Tambah data RT/RW"}</h2>
              <p>Lengkapi identitas warga dan status kesiagaan lingkungan.</p>
            </div>
          </div>
          <form
            className="announcement-form"
            key={editingRecord?.id ?? "new-rt-rw"}
            onSubmit={handleSubmit}
          >
            <div className="rt-rw-form-section">
              <h3>Identitas Data RT</h3>
              <div className="announcement-fields-row">
                <label className="announcement-field"><span>Kecamatan</span><input name="subdistrict" defaultValue={editingRecord?.subdistrict ?? "Senori"} required /></label>
                <label className="announcement-field"><span>Desa</span><input name="village" defaultValue={editingRecord?.village ?? ""} required /></label>
              </div>
              <div className="announcement-fields-row">
                <label className="announcement-field"><span>Dusun</span><input name="hamlet" defaultValue={editingRecord?.hamlet ?? ""} required /></label>
                <label className="announcement-field"><span>Nama</span><input name="name" defaultValue={editingRecord?.name ?? ""} required /></label>
              </div>
              <div className="announcement-fields-row">
                <label className="announcement-field"><span>Jenis Kelamin</span><select name="gender" defaultValue={editingRecord?.gender ?? ""} required><option value="" disabled>Pilih</option><option>Laki-laki</option><option>Perempuan</option></select></label>
                <label className="announcement-field"><span>NIK</span><input name="nik" inputMode="numeric" maxLength={16} defaultValue={editingRecord?.nik ?? ""} required /></label>
              </div>
              <div className="announcement-fields-row">
                <label className="announcement-field"><span>No. KK</span><input name="kk_number" inputMode="numeric" maxLength={16} defaultValue={editingRecord?.kk_number ?? ""} required /></label>
                <label className="announcement-field"><span>RT</span><input name="rt" defaultValue={editingRecord?.rt ?? ""} required /></label>
              </div>
              <div className="announcement-fields-row">
                <label className="announcement-field"><span>RW</span><input name="rw" defaultValue={editingRecord?.rw ?? ""} required /></label>
                <label className="announcement-field"><span>Keberadaan</span><select name="presence_status" defaultValue={editingRecord?.presence_status ?? ""} required><option value="" disabled>Pilih</option><option>Ada di rumah</option><option>Tidak di rumah</option></select></label>
              </div>
              <label className="announcement-field"><span>Alamat Lengkap</span><textarea name="address" rows={3} defaultValue={editingRecord?.address ?? ""} required /></label>
            </div>

            <div className="rt-rw-form-section">
              <h3>Status Kesehatan & Siaga</h3>
              <div className="announcement-fields-row">
                <label className="announcement-field"><span>Status Kesehatan</span><select name="health_status" defaultValue={editingRecord?.health_status ?? ""} required><option value="" disabled>Pilih</option><option>Sehat</option><option>Sakit</option><option>Ibu Hamil</option></select></label>
                <label className="announcement-field"><span>Status Siaga</span><select name="siaga_status" defaultValue={editingRecord?.siaga_status ?? ""} required><option value="" disabled>Pilih</option><option>Ya</option><option>Tidak</option></select></label>
              </div>
            </div>

            <div className="rt-rw-form-section">
              <h3>Piket & Iuran RT</h3>
              <div className="announcement-fields-row">
                <label className="announcement-field"><span>Piket Poskamling</span><input name="poskamling_duty" defaultValue={editingRecord?.poskamling_duty ?? ""} placeholder="Contoh: Senin 20.00-22.00" /></label>
                <label className="announcement-field"><span>Piket Kendaraan Siaga</span><input name="vehicle_duty" defaultValue={editingRecord?.vehicle_duty ?? ""} placeholder="Contoh: Mobil siaga - Selasa" /></label>
              </div>
              <div className="announcement-fields-row">
                <label className="announcement-field"><span>Bulan Iuran</span><input name="dues_month" type="month" defaultValue={editingRecord?.dues_month?.slice(0, 7) ?? getJakartaDateString().slice(0, 7)} required /></label>
                <label className="announcement-field"><span>Jumlah Iuran</span><input name="dues_amount" type="number" min="0" defaultValue={editingRecord?.dues_amount ?? 0} required /></label>
              </div>
              <label className="announcement-field"><span>Status Iuran</span><select name="dues_status" defaultValue={editingRecord?.dues_status ?? "Belum Lunas"} required><option>Lunas</option><option>Belum Lunas</option></select></label>
            </div>

            <div className="rt-rw-form-section">
              <h3>Peta Lokasi</h3>
              <p className="rt-rw-map-help">Klik pada peta untuk memilih lokasi rumah warga.</p>
              <RtRwLocationMap
                records={[]}
                position={mapPosition}
                onPositionChange={(position) => {
                  setLatitude(position[0].toFixed(6));
                  setLongitude(position[1].toFixed(6));
                }}
              />
              <div className="announcement-fields-row">
                <label className="announcement-field"><span>Lintang</span><input value={latitude} onChange={(event) => setLatitude(event.target.value)} inputMode="decimal" placeholder="-7.014757" /></label>
                <label className="announcement-field"><span>Bujur</span><input value={longitude} onChange={(event) => setLongitude(event.target.value)} inputMode="decimal" placeholder="111.724621" /></label>
              </div>
            </div>

            {errorMessage && <div className="login-message" role="alert">{errorMessage}</div>}
            {successMessage && <div className="rt-rw-success" role="status">{successMessage}</div>}
            <div className="announcement-form-actions">
              {editingRecord && <button type="button" className="secondary-button" onClick={handleCancelEdit}>Batal</button>}
              <button type="submit" className="primary-button" disabled={saving}>{saving ? "Menimpan..." : editingRecord ? "Simpan Perubahan" : "Tambah Data"}</button>
            </div>
          </form>
        </section>
      )}

      <section className="rt-rw-summary-grid">
        <article className="rt-rw-stat-card">
          <span className="rt-rw-stat-icon"><Users size={19} /></span>
          <div><span>Total Data RT</span><strong>{records.length}</strong><small>Warga terdaftar</small></div>
        </article>
        <article className="rt-rw-stat-card rt-rw-stat-siaga">
          <span className="rt-rw-stat-icon"><ShieldCheck size={19} /></span>
          <div><span>Siaga Aktif</span><strong>{siagaRecords.length}</strong><small>Status siaga Ya</small></div>
        </article>
        <article className="rt-rw-stat-card rt-rw-stat-health">
          <span className="rt-rw-stat-icon"><Activity size={19} /></span>
          <div><span>Perhatian Kesehatan</span><strong>{healthAttention.length}</strong><small>Sakit / Ibu Hamil</small></div>
        </article>
        <article className="rt-rw-stat-card rt-rw-stat-dues">
          <span className="rt-rw-stat-icon"><FileChartColumnIncreasing size={19} /></span>
          <div><span>Iuran Belum Lunas</span><strong>{unpaidRecords.length}</strong><small>Perlu tindak lanjut</small></div>
        </article>
      </section>

      <section className="rt-rw-emergency">
        <div><span className="section-eyebrow">TOMBOL DARURAT</span><h2>Hubungi ketua RT setempat</h2><p>Untuk kondisi darurat, segera hubungi ketua RT setempat.</p></div>
        <a href="#rt-rw-records" className="rt-rw-emergency-button">Lihat Data RT</a>
      </section>

      <section className="section-block rt-rw-monitoring">
        <SectionHeading eyebrow="MONITORING STATUS SIAGA" title="Kondisi warga dan kesiagaan" />
        {loading ? <div className="loading-line">Memuat data RT/RW...</div> : records.length === 0 ? <EmptyState label="Belum ada data RT/RW." /> : (
          <div className="rt-rw-status-grid">
            {records.map((record) => (
              <article className="rt-rw-status-card" key={record.id}>
                <div><strong>{record.name}</strong><span>RT {record.rt} / RW {record.rw} · {record.hamlet}</span></div>
                <div className="rt-rw-badges">
                  <span className={`rt-rw-badge ${record.siaga_status === "Ya" ? "siaga" : ""}`}>Siaga {record.siaga_status}</span>
                  <span className={`rt-rw-badge ${record.health_status !== "Sehat" ? "attention" : ""}`}>{record.health_status}</span>
                  <span className="rt-rw-badge">{record.presence_status}</span>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <div className="rt-rw-two-column">
        <section className="section-block">
          <SectionHeading eyebrow="PIKET POSKAMLING" title="Jadwal ronda lingkungan" />
          <div className="rt-rw-duty-list">
            {records.filter((record) => record.poskamling_duty).map((record) => (
              <article key={record.id}><Shield size={17} /><div><strong>{record.name}</strong><span>{record.poskamling_duty}</span><small>RT {record.rt} RW {record.rw}</small></div></article>
            ))}
            {!loading && records.every((record) => !record.poskamling_duty) && <EmptyState label="Belum ada jadwal piket poskamling." />}
          </div>
        </section>
        <section className="section-block">
          <SectionHeading eyebrow="PIKET KENDARAAN SIAGA" title="Petugas kendaraan" />
          <div className="rt-rw-duty-list">
            {records.filter((record) => record.vehicle_duty).map((record) => (
              <article key={record.id}><ShieldCheck size={17} /><div><strong>{record.name}</strong><span>{record.vehicle_duty}</span><small>RT {record.rt} RW {record.rw}</small></div></article>
            ))}
            {!loading && records.every((record) => !record.vehicle_duty) && <EmptyState label="Belum ada jadwal kendaraan siaga." />}
          </div>
        </section>
      </div>

      <section className="section-block rt-rw-dues">
        <SectionHeading eyebrow="IURAN RT" title="Status pembayaran iuran" />
        {records.length > 0 ? (
          <div className="rt-rw-table-wrap">
            <table><thead><tr><th>Nama</th><th>RT/RW</th><th>Bulan</th><th>Jumlah</th><th>Status</th></tr></thead><tbody>
              {records.map((record) => (
                <tr key={record.id}><td>{record.name}</td><td>RT {record.rt} / RW {record.rw}</td><td>{formatDate(record.dues_month)}</td><td>{formatRupiah(record.dues_amount)}</td><td><span className={`rt-rw-badge ${record.dues_status === "Lunas" ? "siaga" : "attention"}`}>{record.dues_status}</span></td></tr>
              ))}
            </tbody></table>
          </div>
        ) : <EmptyState label="Belum ada data iuran RT." />}
      </section>

      <section className="section-block rt-rw-map-section">
        <SectionHeading eyebrow="PETA LOKASI DATA RT" title="Sebaran lokasi warga" />
        <RtRwLocationMap records={records} position={null} readOnly />
      </section>

      <section className="section-block rt-rw-records" id="rt-rw-records">
        <SectionHeading eyebrow="DATA RT/RW" title="Daftar data warga" />
        {loading ? <div className="loading-line">Memuat data...</div> : records.length === 0 ? <EmptyState label="Belum ada data RT/RW." /> : (
          <div className="rt-rw-record-list">
            {records.map((record) => (
              <article className="rt-rw-record-card" key={record.id}>
                <div><strong>{record.name}</strong><span>RT {record.rt} / RW {record.rw} · {record.hamlet}</span><small>{record.address}</small></div>
                <div className="rt-rw-record-meta"><span>NIK {record.nik}</span><span>KK {record.kk_number}</span><span>{record.gender}</span></div>
                {canManage && <div className="rt-rw-record-actions"><button type="button" onClick={() => handleEdit(record)}>Ubah</button><button type="button" onClick={() => handleDelete(record)} disabled={saving}>Hapus</button></div>}
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

function PosyanduManager({
  canManage,
  data,
  onBack,
}: {
  canManage: boolean;
  data: DashboardData;
  onBack: () => void;
}) {
  const [records, setRecords] = useState<PosyanduRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [editingRecord, setEditingRecord] = useState<PosyanduRecord | null>(null);
  const [selectedSubdistrict, setSelectedSubdistrict] = useState("");
  const [selectedVillage, setSelectedVillage] = useState("");
  const [abjInspected, setAbjInspected] = useState(0);
  const [abjLarvae, setAbjLarvae] = useState(0);
  const [recapPosyandu, setRecapPosyandu] = useState("");
  const [recapMonth, setRecapMonth] = useState("");
  const [recapYear, setRecapYear] = useState("");
  const currentMonth = [
    new Date().getFullYear(),
    String(new Date().getMonth() + 1).padStart(2, "0"),
  ].join("-");
  const filteredVillages = data.villages.filter(
    (village) => village.subdistrict_name === selectedSubdistrict,
  );

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetchPosyanduRecords()
      .then((items) => {
        if (active) setRecords(items);
      })
      .catch((error: unknown) => {
        if (active) setErrorMessage(`Data Posyandu gagal dimuat: ${getErrorMessage(error)}`);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [refreshKey]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);
    const reportingMonth = String(formData.get("reporting_month") ?? "");
    const spmIndicators = Array.from({ length: 6 }, (_, index) => {
      const details: Record<string, string | number | string[]> = {};
      const detailNumber = (key: string) =>
        Number(formData.get(`spm_detail_${index}_${key}`));

      if (index === 0) {
        [
          "age_3_4",
          "age_5_6",
          "age_7_12",
          "age_13_15",
          "age_16_18",
        ].forEach((prefix) => {
          details[`${prefix}_total_male`] = detailNumber(`${prefix}_total_male`);
          details[`${prefix}_total_female`] = detailNumber(`${prefix}_total_female`);
          details[`${prefix}_school_male`] = detailNumber(`${prefix}_school_male`);
          details[`${prefix}_school_female`] = detailNumber(`${prefix}_school_female`);
          details[`${prefix}_no_school_male`] = detailNumber(`${prefix}_no_school_male`);
          details[`${prefix}_no_school_female`] = detailNumber(`${prefix}_no_school_female`);
        });
      } else if (index === 1) {
        [
          "infant_0_59",
          "toddler_1_5",
          "teen_10_18",
          "pus",
          "elderly",
        ].forEach((prefix) => {
          details[`${prefix}_total_male`] = detailNumber(`${prefix}_total_male`);
          details[`${prefix}_total_female`] = detailNumber(`${prefix}_total_female`);
          details[`${prefix}_visit_male`] = detailNumber(`${prefix}_visit_male`);
          details[`${prefix}_visit_female`] = detailNumber(`${prefix}_visit_female`);
        });
        [
          "hepatitis_b",
          "bcg",
          "polio",
          "dpt_hb_hib",
          "ipv",
          "campak_rubela",
        ].forEach((prefix) => {
          details[`immunization_${prefix}_male`] =
            detailNumber(`immunization_${prefix}_male`);
          details[`immunization_${prefix}_female`] =
            detailNumber(`immunization_${prefix}_female`);
        });
        [
          "infant_deaths",
          "maternal_deaths",
          "toddler_2t_male",
          "toddler_2t_female",
          "toddler_pre_stunting_male",
          "toddler_pre_stunting_female",
          "toddler_stunting_male",
          "toddler_stunting_female",
          "pregnant_high_risk",
          "measured_visit_male",
          "measured_visit_female",
          "hypertension_visit_male",
          "hypertension_visit_female",
        ].forEach((key) => {
          details[key] = detailNumber(key);
        });
      } else if (index === 2) {
        details.houses_in_area = Number(formData.get("spm_detail_2_houses_in_area"));
        details.households_in_area = Number(formData.get("spm_detail_2_households_in_area"));
        details.households_without_healthy_toilet = Number(
          formData.get("spm_detail_2_households_without_healthy_toilet"),
        );
        details.street_lights = Number(formData.get("spm_detail_2_street_lights"));
        details.cctv = Number(formData.get("spm_detail_2_cctv"));
        details.drainage_status = String(formData.get("spm_detail_2_drainage_status") ?? "");
        details.disaster_potentials = formData
          .getAll("spm_detail_2_disaster_potentials")
          .map(String);
      } else if (index === 3) {
        details.uninhabitable_houses = Number(formData.get("spm_detail_3_uninhabitable_houses"));
        details.waste_segregation_houses = Number(
          formData.get("spm_detail_3_waste_segregation_houses"),
        );
        details.rutilahu_houses = Number(formData.get("spm_detail_3_rutilahu_houses"));
        details.houses_inspected = abjInspected;
        details.houses_with_larvae = abjLarvae;
        details.abj = abjInspected > 0
          ? Math.max(0, Math.min(100, Math.round((1 - abjLarvae / abjInspected) * 100)))
          : 0;
        details.bank_waste_status = String(formData.get("spm_detail_3_bank_waste_status") ?? "");
      } else if (index === 4) {
        details.disturbing_cases = Number(formData.get("spm_detail_4_disturbing_cases"));
        details.theft_cases = Number(formData.get("spm_detail_4_theft_cases"));
        details.social_conflict_cases = Number(formData.get("spm_detail_4_social_conflict_cases"));
        details.p4cn_socialization = String(formData.get("spm_detail_4_p4cn_socialization") ?? "");
        details.fire_socialization = String(formData.get("spm_detail_4_fire_socialization") ?? "");
        details.smoking_area = String(formData.get("spm_detail_4_smoking_area") ?? "");
      } else if (index === 5) {
        details.odgj_male = Number(formData.get("spm_detail_5_odgj_male"));
        details.odgj_female = Number(formData.get("spm_detail_5_odgj_female"));
        details.disability_male = Number(formData.get("spm_detail_5_disability_male"));
        details.disability_female = Number(formData.get("spm_detail_5_disability_female"));
        details.umkm_total = Number(formData.get("spm_detail_5_umkm_total"));
        details.umkm_nib = Number(formData.get("spm_detail_5_umkm_nib"));
        details.social_fund_status = String(formData.get("spm_detail_5_social_fund_status") ?? "");
      }

      return {
        label: posyanduSpmLabels[index],
        readiness_status: String(formData.get(`spm_status_${index}`) ?? "") === "Siap"
          ? "Siap" as const
          : "Belum Siap" as const,
        target: 1,
        achieved: String(formData.get(`spm_status_${index}`) ?? "") === "Siap" ? 1 : 0,
        subject_data: String(formData.get(`spm_subject_data_${index}`) ?? "").trim(),
        measurement_result: String(formData.get(`spm_measurement_result_${index}`) ?? "").trim(),
        activities: String(formData.get(`spm_activities_${index}`) ?? "").trim(),
        follow_up: String(formData.get(`spm_follow_up_${index}`) ?? "").trim(),
        note: String(formData.get(`spm_note_${index}`) ?? "").trim(),
        details,
      };
    });

    if (
      !selectedSubdistrict ||
      !selectedVillage ||
      !reportingMonth ||
      spmIndicators.some(
        (indicator) =>
          !indicator.label ||
          !indicator.readiness_status ||
          Object.values(indicator.details ?? {}).some(
            (value) => typeof value === "number" && !Number.isFinite(value),
          ),
      )
    ) {
      setErrorMessage("Lengkapi Kecamatan, Desa, periode, dan seluruh detail indikator 6 SPM.");
      return;
    }

    const record: NewPosyanduRecord = {
      subdistrict: selectedSubdistrict,
      village: selectedVillage,
      pos_name: String(formData.get("pos_name") ?? "").trim(),
      rw: String(formData.get("rw") ?? "").trim(),
      rt: String(formData.get("rt") ?? "").trim(),
      male_residents: Number(formData.get("male_residents")),
      female_residents: Number(formData.get("female_residents")),
      reporting_month: `${reportingMonth}-01`,
      ilp_status: String(formData.get("ilp_status") ?? "") === "Tidak Aktif"
        ? "Tidak Aktif"
        : "Aktif",
      ilp_note: String(formData.get("ilp_note") ?? "").trim(),
      spm_indicators: spmIndicators,
    };

    if (
      !record.pos_name ||
      !record.rw ||
      !record.rt ||
      !Number.isFinite(record.male_residents) ||
      !Number.isFinite(record.female_residents) ||
      record.male_residents < 0 ||
      record.female_residents < 0
    ) {
      setErrorMessage("Nama Pos, RW, RT, dan jumlah penduduk wajib diisi.");
      return;
    }

    setSaving(true);
    setErrorMessage("");
    setSuccessMessage("");
    try {
      if (editingRecord) {
        await updatePosyanduRecord(editingRecord.id, record);
      } else {
        await createPosyanduRecord(record);
      }
      form.reset();
      setEditingRecord(null);
      setSelectedSubdistrict("Senori");
      setSelectedVillage("");
      setAbjInspected(0);
      setAbjLarvae(0);
      setRefreshKey((current) => current + 1);
      setSuccessMessage(editingRecord ? "Data Posyandu berhasil diperbarui." : "Data Posyandu berhasil disimpan.");
    } catch (error: unknown) {
      setErrorMessage(`Data Posyandu gagal disimpan: ${getErrorMessage(error)}`);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(record: PosyanduRecord) {
    if (!window.confirm(`Hapus data ${record.pos_name} periode ${formatMonth(record.reporting_month)}?`)) {
      return;
    }

    setSaving(true);
    setErrorMessage("");
    setSuccessMessage("");
    try {
      await deletePosyanduRecord(record.id);
      setRefreshKey((current) => current + 1);
      setSuccessMessage("Data Posyandu berhasil dihapus.");
    } catch (error: unknown) {
      setErrorMessage(`Data Posyandu gagal dihapus: ${getErrorMessage(error)}`);
    } finally {
      setSaving(false);
    }
  }

  function beginEdit(record: PosyanduRecord) {
    setEditingRecord(record);
    setSelectedSubdistrict(record.subdistrict);
    setSelectedVillage(record.village);
    setAbjInspected(Number(record.spm_indicators[3]?.details?.houses_inspected ?? 0));
    setAbjLarvae(Number(record.spm_indicators[3]?.details?.houses_with_larvae ?? 0));
    setErrorMessage("");
    setSuccessMessage("");
  }

  function cancelEdit() {
    setEditingRecord(null);
    setSelectedSubdistrict("Senori");
    setSelectedVillage("");
    setAbjInspected(0);
    setAbjLarvae(0);
  }

  function renderDetailedSpmFields(
    index: number,
    indicator: PosyanduRecord["spm_indicators"][number] | undefined,
  ) {
    const detail = (key: string) => getPosyanduDetailValue(indicator, key);
    const detailArray = (key: string) => getPosyanduDetailArray(indicator, key);
    const numberField = (key: string, label: string, name: string) => (
      <label className="announcement-field" key={key}>
        <span>{label}</span>
        <input
          name={`spm_detail_${index}_${name}`}
          type="number"
          min="0"
          step="1"
          defaultValue={detail(key)}
          required
        />
      </label>
    );

    if (index === 0) {
      const ageGroups = [
        ["anak usia 3-4 tahun", "age_3_4"],
        ["anak usia 5-6 tahun", "age_5_6"],
        ["anak usia 7-12 tahun", "age_7_12"],
        ["anak usia 13-15 tahun", "age_13_15"],
        ["anak usia 16-18 tahun", "age_16_18"],
      ] as const;
      return (
        <div className="posyandu-spm-detail-grid">
          {ageGroups.map(([title, prefix]) => (
            <fieldset className="posyandu-spm-detail-group posyandu-spm-detail-full" key={prefix}>
              <legend>{title}</legend>
              <div className="posyandu-spm-detail-subgrid">
                {numberField(`${prefix}_total_male`, "Total laki-laki", `${prefix}_total_male`)}
                {numberField(`${prefix}_total_female`, "Total perempuan", `${prefix}_total_female`)}
                {numberField(`${prefix}_school_male`, "Sudah sekolah - laki-laki", `${prefix}_school_male`)}
                {numberField(`${prefix}_school_female`, "Sudah sekolah - perempuan", `${prefix}_school_female`)}
                {numberField(`${prefix}_no_school_male`, "Belum sekolah - laki-laki", `${prefix}_no_school_male`)}
                {numberField(`${prefix}_no_school_female`, "Belum sekolah - perempuan", `${prefix}_no_school_female`)}
              </div>
            </fieldset>
          ))}
          <div className="posyandu-spm-detail-note posyandu-spm-detail-full">
            Jumlah anak belum sekolah dihitung otomatis dari total anak dikurangi anak yang sudah mengikuti pendidikan.
          </div>
        </div>
      );
    }

    if (index === 1) {
      const targetGroups = [
        ["Sasaran bayi usia 0-59 bulan", "infant_0_59"],
        ["Sasaran balita usia 1-5 tahun", "toddler_1_5"],
        ["Sasaran remaja usia 10-18 tahun", "teen_10_18"],
        ["Sasaran PUS", "pus"],
        ["Sasaran lansia", "elderly"],
      ] as const;
      const immunizations = [
        ["Hepatitis B", "hepatitis_b"],
        ["BCG", "bcg"],
        ["Polio", "polio"],
        ["DPT-HB-Hib", "dpt_hb_hib"],
        ["IPV", "ipv"],
        ["Campak / Rubela", "campak_rubela"],
      ] as const;
      return (
        <div className="posyandu-spm-detail-grid">
          {targetGroups.map(([title, prefix]) => (
            <fieldset className="posyandu-spm-detail-group posyandu-spm-detail-full" key={prefix}>
              <legend>{title}</legend>
              <div className="posyandu-spm-detail-subgrid">
                {numberField(`${prefix}_total_male`, "Jumlah sasaran - laki-laki", `${prefix}_total_male`)}
                {numberField(`${prefix}_total_female`, "Jumlah sasaran - perempuan", `${prefix}_total_female`)}
                {numberField(`${prefix}_visit_male`, "Berkunjung Posga - laki-laki", `${prefix}_visit_male`)}
                {numberField(`${prefix}_visit_female`, "Berkunjung Posga - perempuan", `${prefix}_visit_female`)}
              </div>
            </fieldset>
          ))}
          <div className="posyandu-spm-detail-note posyandu-spm-detail-full">
            Isi jumlah sasaran dan jumlah yang berkunjung pada kegiatan Posga untuk setiap sasaran.
          </div>
          <fieldset className="posyandu-spm-detail-group posyandu-spm-detail-full">
            <legend>Jumlah imunisasi yang dilakukan</legend>
            <div className="posyandu-spm-detail-subgrid">
              {immunizations.map(([title, prefix]) => (
                <div className="posyandu-spm-detail-immunization" key={prefix}>
                  <strong>{title}</strong>
                  {numberField(
                    `immunization_${prefix}_male`,
                    "Jumlah laki-laki",
                    `immunization_${prefix}_male`,
                  )}
                  {numberField(
                    `immunization_${prefix}_female`,
                    "Jumlah perempuan",
                    `immunization_${prefix}_female`,
                  )}
                </div>
              ))}
            </div>
          </fieldset>
          <fieldset className="posyandu-spm-detail-group posyandu-spm-detail-full">
            <legend>Kejadian dan kondisi kesehatan</legend>
            <div className="posyandu-spm-detail-subgrid">
              {numberField("infant_deaths", "Jumlah kejadian kematian bayi", "infant_deaths")}
              {numberField("maternal_deaths", "Jumlah kematian ibu", "maternal_deaths")}
              {numberField("toddler_2t_male", "Jumlah balita 2T - laki-laki", "toddler_2t_male")}
              {numberField("toddler_2t_female", "Jumlah balita 2T - perempuan", "toddler_2t_female")}
              {numberField(
                "toddler_pre_stunting_male",
                "Jumlah balita pra-stunting - laki-laki",
                "toddler_pre_stunting_male",
              )}
              {numberField(
                "toddler_pre_stunting_female",
                "Jumlah balita pra-stunting - perempuan",
                "toddler_pre_stunting_female",
              )}
              {numberField(
                "toddler_stunting_male",
                "Jumlah balita stunting - laki-laki",
                "toddler_stunting_male",
              )}
              {numberField(
                "toddler_stunting_female",
                "Jumlah balita stunting - perempuan",
                "toddler_stunting_female",
              )}
              {numberField(
                "pregnant_high_risk",
                "Jumlah ibu hamil risiko tinggi",
                "pregnant_high_risk",
              )}
              {numberField(
                "measured_visit_male",
                "Jumlah kunjungan sasaran terukur - laki-laki",
                "measured_visit_male",
              )}
              {numberField(
                "measured_visit_female",
                "Jumlah kunjungan sasaran terukur - perempuan",
                "measured_visit_female",
              )}
              {numberField(
                "hypertension_visit_male",
                "Jumlah kunjungan sasaran terukur >140/90 mmHg - laki-laki",
                "hypertension_visit_male",
              )}
              {numberField(
                "hypertension_visit_female",
                "Jumlah kunjungan sasaran terukur >140/90 mmHg - perempuan",
                "hypertension_visit_female",
              )}
            </div>
          </fieldset>
        </div>
      );
    }

    if (index === 2) {
      return (
        <div className="posyandu-spm-detail-grid">
          {numberField("houses_in_area", "Jumlah rumah dalam wilayah", "houses_in_area")}
          {numberField("households_in_area", "Jumlah KK yang tinggal dalam wilayah", "households_in_area")}
          {numberField(
            "households_without_healthy_toilet",
            "Jumlah KK yang tidak mengakses jamban sehat",
            "households_without_healthy_toilet",
          )}
          {numberField("street_lights", "Jumlah PJU di wilayah", "street_lights")}
          {numberField("cctv", "Jumlah CCTV yang sudah terpasang", "cctv")}
          <label className="announcement-field posyandu-spm-detail-full">
            <span>Apakah drainase berpotensi menimbulkan masalah kesehatan?</span>
            <select name="spm_detail_2_drainage_status" defaultValue={detail("drainage_status") || "Ya"}>
              <option>Ya</option>
              <option>Tidak</option>
            </select>
          </label>
          <fieldset className="posyandu-spm-checkboxes posyandu-spm-detail-full">
            <legend>Potensi bencana yang mungkin timbul (pilih satu atau lebih)</legend>
            {[
              "Banjir",
              "Tanah longsor",
              "Gempa bumi",
              "Angin kencang / puting beliung",
              "Kekeringan",
              "Kebakaran",
              "Banjir rob / gelombang pasang",
              "Lainnya",
              "Tidak ada",
            ].map((option) => (
              <label key={option}>
                <input
                  type="checkbox"
                  name="spm_detail_2_disaster_potentials"
                  value={option}
                  defaultChecked={detailArray("disaster_potentials").includes(option)}
                />
                <span>{option}</span>
              </label>
            ))}
          </fieldset>
        </div>
      );
    }

    if (index === 3) {
      return (
        <div className="posyandu-spm-detail-grid">
          {numberField(
            "uninhabitable_houses",
            "Jumlah rumah tidak layak huni di wilayah",
            "uninhabitable_houses",
          )}
          {numberField(
            "waste_segregation_houses",
            "Jumlah rumah yang telah melakukan pemilahan sampah",
            "waste_segregation_houses",
          )}
          {numberField(
            "rutilahu_houses",
            "Jumlah rumah yang telah mendapatkan bantuan RUTILAHU",
            "rutilahu_houses",
          )}
          <label className="announcement-field">
            <span>Jumlah rumah diperiksa</span>
            <input
              name="spm_detail_3_houses_inspected"
              type="number"
              min="0"
              step="1"
              value={abjInspected}
              onChange={(event) => setAbjInspected(Number(event.target.value))}
              required
            />
          </label>
          <label className="announcement-field">
            <span>Jumlah rumah ditemukan jentik</span>
            <input
              name="spm_detail_3_houses_with_larvae"
              type="number"
              min="0"
              step="1"
              value={abjLarvae}
              onChange={(event) => setAbjLarvae(Number(event.target.value))}
              required
            />
          </label>
          <div className="posyandu-abj-result posyandu-spm-detail-full">
            <span>Angka Bebas Jentik (ABJ)</span>
            <strong>
              {abjInspected > 0
                ? Math.max(0, Math.min(100, Math.round((1 - abjLarvae / abjInspected) * 100)))
                : 0}%
            </strong>
          </div>
          <label className="announcement-field posyandu-spm-detail-full">
            <span>Apakah ada bank sampah?</span>
            <select name="spm_detail_3_bank_waste_status" defaultValue={detail("bank_waste_status") || "Ya"}>
              <option>Ya</option>
              <option>Tidak</option>
            </select>
          </label>
        </div>
      );
    }

    if (index === 4) {
      return (
        <div className="posyandu-spm-detail-grid">
          {numberField(
            "disturbing_cases",
            "Jumlah kasus yang mengganggu ketenteraman dan ketertiban",
            "disturbing_cases",
          )}
          {numberField("theft_cases", "Jumlah kasus pencurian", "theft_cases")}
          {numberField("social_conflict_cases", "Jumlah kasus konflik sosial", "social_conflict_cases")}
          {["p4cn_socialization", "fire_socialization", "smoking_area"].map((key, questionIndex) => (
            <label className="announcement-field posyandu-spm-detail-full" key={key}>
              <span>
                {questionIndex === 0
                  ? "Adakah sosialisasi P4CN (Pencegahan, Pemberantasan, Penyalahgunaan, dan Peredaran Gelap Narkotika)?"
                  : questionIndex === 1
                    ? "Adakah sosialisasi pencegahan dan penanganan kebakaran?"
                    : "Apakah terdapat tempat khusus untuk merokok di ruangan terbuka?"}
              </span>
              <select
                name={`spm_detail_4_${key}`}
                defaultValue={detail(key) || "Ya"}
              >
                <option>Ya</option>
                <option>Tidak</option>
              </select>
            </label>
          ))}
        </div>
      );
    }

    return (
      <div className="posyandu-spm-detail-grid">
        {numberField("odgj_male", "ODGJ laki-laki", "odgj_male")}
        {numberField("odgj_female", "ODGJ perempuan", "odgj_female")}
        {numberField("disability_male", "Disabilitas laki-laki", "disability_male")}
        {numberField("disability_female", "Disabilitas perempuan", "disability_female")}
        {numberField("umkm_total", "Jumlah UMKM di wilayah", "umkm_total")}
        {numberField("umkm_nib", "Jumlah UMKM yang ber-NIB", "umkm_nib")}
        <label className="announcement-field posyandu-spm-detail-full">
          <span>Adakah dana sosial yang dikelola dari dan untuk masyarakat?</span>
          <select name="spm_detail_5_social_fund_status" defaultValue={detail("social_fund_status") || "Ya"}>
            <option>Ya</option>
            <option>Tidak</option>
          </select>
        </label>
      </div>
    );
  }

  const recapPosyanduOptions = Array.from(
    new Set(records.map((record) => record.pos_name)),
  ).sort((left, right) => left.localeCompare(right, "id"));
  const recapYearOptions = Array.from(
    new Set(records.map((record) => record.reporting_month.slice(0, 4))),
  ).sort((left, right) => right.localeCompare(left));
  const filteredRecapRecords = records.filter((record) => {
    const period = record.reporting_month.slice(0, 7);
    return (
      (!recapPosyandu || record.pos_name === recapPosyandu) &&
      (!recapMonth || period.slice(5, 7) === recapMonth) &&
      (!recapYear || period.slice(0, 4) === recapYear)
    );
  });

  function downloadRecap() {
    if (filteredRecapRecords.length === 0) {
      setErrorMessage("Tidak ada data rekap sesuai filter.");
      return;
    }

    const headers = [
      "Kecamatan",
      "Desa",
      "Posyandu",
      "RW",
      "RT",
      "Periode",
      "Laki-laki",
      "Perempuan",
      "ILP",
      ...posyanduSpmLabels,
    ];
    const rows = filteredRecapRecords.map((record) => [
      record.subdistrict,
      record.village,
      record.pos_name,
      record.rw,
      record.rt,
      record.reporting_month.slice(0, 7),
      record.male_residents,
      record.female_residents,
      record.ilp_status,
      ...record.spm_indicators.map((indicator) => getPosyanduSpmStatus(indicator)),
    ]);
    const csv = [headers, ...rows]
      .map((row) => row.map((value) => `"${String(value ?? "").replace(/"/g, '""')}"`).join(","))
      .join("\r\n");
    const url = URL.createObjectURL(new Blob(["\ufeff", csv], { type: "text/csv;charset=utf-8;" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `rekap-posyandu-${recapYear || "semua"}-${recapMonth || "semua"}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    setErrorMessage("");
    setSuccessMessage("Rekap Posyandu berhasil diunduh.");
  }

  return (
    <div className="module-page">
      <div className="module-breadcrumb">
        <button onClick={onBack}>Beranda</button><ChevronRight size={14} /><strong>Posyandu</strong>
      </div>
      <section className="module-welcome posyandu-welcome">
        <div className="module-welcome-copy">
          <span className="section-eyebrow">DATA LAYANAN KESEHATAN</span>
          <h1>Posyandu ILP &amp; 6 SPM</h1>
          <p>Input data layanan ILP dan enam Standar Pelayanan Minimum untuk setiap Pos Posyandu.</p>
          <div className="module-date"><CalendarDays size={15} /> Data per periode bulan</div>
        </div>
        <div className="module-art"><span><Activity size={34} strokeWidth={1.6} /></span><i /><i /><i /></div>
      </section>

      {canManage && (
        <section className="announcement-editor posyandu-editor">
          <div className="announcement-editor-heading">
            <span className="module-info-icon"><ClipboardCheck size={17} /></span>
            <div>
              <h2>{editingRecord ? "Perbarui data Posyandu" : "Input data Posyandu"}</h2>
              <p>Pilih Kecamatan, Desa, serta Pos Posyandu yang dilaporkan.</p>
            </div>
          </div>
          <form
            className="announcement-form"
            key={editingRecord?.id ?? "new-posyandu"}
            onSubmit={handleSubmit}
          >
            <div className="posyandu-location-grid">
              <label className="announcement-field">
                <span>Kecamatan</span>
                <select
                  value={selectedSubdistrict}
                  onChange={(event) => {
                    setSelectedSubdistrict(event.target.value);
                    setSelectedVillage("");
                  }}
                  required
                >
                  <option value="">Pilih Kecamatan</option>
                  {data.subdistricts.map((subdistrict) => (
                    <option value={subdistrict.name} key={subdistrict.id}>{subdistrict.name}</option>
                  ))}
                </select>
              </label>
              <label className="announcement-field">
                <span>Desa</span>
                <select
                  value={selectedVillage}
                  onChange={(event) => setSelectedVillage(event.target.value)}
                  disabled={!selectedSubdistrict}
                  required
                >
                  <option value="">Pilih Desa</option>
                  {filteredVillages.map((village) => (
                    <option value={village.name} key={village.id}>{village.name}</option>
                  ))}
                </select>
              </label>
              <label className="announcement-field">
                <span>Pos Posyandu</span>
                <input
                  name="pos_name"
                  type="text"
                  maxLength={120}
                  defaultValue={editingRecord?.pos_name ?? ""}
                  placeholder="Contoh: Posyandu Mawar RW 01"
                  required
                />
              </label>
              <label className="announcement-field">
                <span>RW</span>
                <input
                  name="rw"
                  type="text"
                  maxLength={20}
                  defaultValue={editingRecord?.rw ?? ""}
                  placeholder="Contoh: 01"
                  required
                />
              </label>
              <label className="announcement-field">
                <span>RT</span>
                <input
                  name="rt"
                  type="text"
                  maxLength={20}
                  defaultValue={editingRecord?.rt ?? ""}
                  placeholder="Contoh: 02"
                  required
                />
              </label>
              <label className="announcement-field">
                <span>Periode laporan</span>
                <input
                  name="reporting_month"
                  type="month"
                  defaultValue={editingRecord?.reporting_month.slice(0, 7) ?? currentMonth}
                  required
                />
              </label>
            </div>

            <div className="posyandu-section-heading">
              <span>Data demografi wilayah</span>
              <small>Jumlah penduduk laki-laki dan perempuan pada wilayah laporan.</small>
            </div>
            <div className="posyandu-demography-grid">
              <label className="announcement-field">
                <span>Jumlah penduduk laki-laki</span>
                <input
                  name="male_residents"
                  type="number"
                  min="0"
                  step="1"
                  defaultValue={editingRecord?.male_residents ?? 0}
                  required
                />
              </label>
              <label className="announcement-field">
                <span>Jumlah penduduk perempuan</span>
                <input
                  name="female_residents"
                  type="number"
                  min="0"
                  step="1"
                  defaultValue={editingRecord?.female_residents ?? 0}
                  required
                />
              </label>
            </div>

            <div className="posyandu-section-heading">
              <span>ILP - Integrasi Layanan Primer</span>
              <small>Isi status pelaksanaan dan catatan ringkas.</small>
            </div>
            <div className="posyandu-ilp-grid">
              <label className="announcement-field">
                <span>Status ILP</span>
                <select name="ilp_status" defaultValue={editingRecord?.ilp_status ?? "Aktif"}>
                  <option>Aktif</option>
                  <option>Tidak Aktif</option>
                </select>
              </label>
              <label className="announcement-field">
                <span>Catatan ILP</span>
                <textarea
                  name="ilp_note"
                  rows={3}
                  maxLength={1500}
                  defaultValue={editingRecord?.ilp_note ?? ""}
                  placeholder="Contoh: Kegiatan ILP dilaksanakan rutin setiap bulan."
                />
              </label>
            </div>

            <div className="posyandu-section-heading">
              <span>6 Bidang SPM Kemendagri</span>
              <small>Isi status kesiapan dan data operasional untuk masing-masing bidang SPM.</small>
            </div>
            <div className="posyandu-spm-list">
              {Array.from({ length: 6 }, (_, index) => {
                const indicator = editingRecord?.spm_indicators[index];
                return (
                  <div className="posyandu-spm-row" key={index}>
                    <span className="posyandu-spm-number">{index + 1}</span>
                    <div className="posyandu-spm-field-label">
                      <span>Bidang SPM {index + 1}</span>
                      <strong>{posyanduSpmLabels[index]}</strong>
                    </div>
                    <label className="announcement-field posyandu-spm-status">
                      <span>Status kesiapan</span>
                      <select
                        name={`spm_status_${index}`}
                        defaultValue={
                          indicator
                            ? getPosyanduSpmStatus(indicator)
                            : "Belum Siap"
                        }
                      >
                        <option>Siap</option>
                        <option>Belum Siap</option>
                      </select>
                    </label>
                    {renderDetailedSpmFields(index, indicator)}
                    <label className="announcement-field posyandu-spm-wide">
                      <span>Kegiatan yang telah dilaksanakan</span>
                      <textarea
                        name={`spm_activities_${index}`}
                        rows={2}
                        maxLength={1000}
                        defaultValue={indicator?.activities ?? ""}
                        placeholder="Contoh: penyuluhan, kunjungan, pemeriksaan, atau kegiatan lapangan..."
                      />
                    </label>
                    <label className="announcement-field posyandu-spm-wide">
                      <span>Tindak lanjut</span>
                      <textarea
                        name={`spm_follow_up_${index}`}
                        rows={2}
                        maxLength={1000}
                        defaultValue={indicator?.follow_up ?? ""}
                        placeholder="Contoh: rujuk ke Puskesmas, kunjungan ulang, edukasi keluarga..."
                      />
                    </label>
                    <label className="announcement-field posyandu-spm-wide">
                      <span>Catatan indikator</span>
                      <textarea
                        name={`spm_note_${index}`}
                        rows={2}
                        maxLength={1000}
                        defaultValue={indicator?.note ?? ""}
                        placeholder="Contoh: kendala pelayanan, kondisi khusus, atau informasi tambahan..."
                      />
                    </label>
                  </div>
                );
              })}
            </div>

            {errorMessage && <div className="login-message" role="alert">{errorMessage}</div>}
            {successMessage && <div className="announcement-success" role="status">{successMessage}</div>}
            <div className="announcement-form-actions">
              {editingRecord && (
                <button className="announcement-secondary" type="button" onClick={cancelEdit} disabled={saving}>
                  Batal
                </button>
              )}
              <button className="announcement-submit" type="submit" disabled={saving || !supabase}>
                {saving ? "Menyimpan..." : editingRecord ? "Perbarui data" : "Simpan data"}
                {!saving && <ArrowRight size={16} />}
              </button>
            </div>
          </form>
        </section>
      )}

      <section className="section-block posyandu-records">
        <div className="section-heading">
          <div>
            <span className="section-eyebrow">DATA TERKUMPUL</span>
            <h2>Rekap Posyandu</h2>
          </div>
          <div className="posyandu-recap-actions">
            <button
              className="text-action"
              type="button"
              onClick={() => setRefreshKey((current) => current + 1)}
              disabled={loading}
            >
              Muat ulang
            </button>
            <button
              className="posyandu-download"
              type="button"
              onClick={downloadRecap}
              disabled={loading}
            >
              <Download size={14} /> Unduh ringkasan
            </button>
          </div>
        </div>
        <div className="posyandu-recap-controls">
          <label className="announcement-field">
            <span>Nama Posyandu</span>
            <select value={recapPosyandu} onChange={(event) => setRecapPosyandu(event.target.value)}>
              <option value="">Semua Posyandu</option>
              {recapPosyanduOptions.map((name) => (
                <option value={name} key={name}>{name}</option>
              ))}
            </select>
          </label>
          <label className="announcement-field">
            <span>Bulan</span>
            <select value={recapMonth} onChange={(event) => setRecapMonth(event.target.value)}>
              <option value="">Semua Bulan</option>
              {Array.from({ length: 12 }, (_, index) => (
                <option value={String(index + 1).padStart(2, "0")} key={index}>
                  {new Intl.DateTimeFormat("id-ID", { month: "long" }).format(new Date(2026, index, 1))}
                </option>
              ))}
            </select>
          </label>
          <label className="announcement-field">
            <span>Tahun</span>
            <select value={recapYear} onChange={(event) => setRecapYear(event.target.value)}>
              <option value="">Semua Tahun</option>
              {recapYearOptions.map((year) => (
                <option value={year} key={year}>{year}</option>
              ))}
            </select>
          </label>
        </div>
        {!canManage && errorMessage && <div className="login-message" role="alert">{errorMessage}</div>}
        {loading ? (
          <div className="loading-line">Memuat data Posyandu...</div>
        ) : filteredRecapRecords.length > 0 ? (
          <div className="posyandu-record-list">
            <div className="posyandu-recap-table-wrap">
              <table className="posyandu-recap-table">
                <thead>
                  <tr>
                    <th>Posyandu</th>
                    <th>Periode</th>
                    <th>RW / RT</th>
                    <th>ILP</th>
                    {posyanduSpmLabels.map((label) => <th key={label}>{label}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {filteredRecapRecords.map((record) => (
                    <tr key={record.id}>
                      <td>{record.pos_name}<small>{record.village}</small></td>
                      <td>{formatMonth(record.reporting_month)}</td>
                      <td>{record.rw} / {record.rt}</td>
                      <td>{record.ilp_status}</td>
                      {record.spm_indicators.map((indicator, index) => (
                        <td key={`${record.id}-${index}`}>
                          <span className={getPosyanduSpmStatus(indicator) === "Siap" ? "ready" : ""}>
                            {getPosyanduSpmStatus(indicator)}
                          </span>
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {filteredRecapRecords.map((record) => (
              <article className="posyandu-record-card" key={record.id}>
                <div className="posyandu-record-heading">
                  <div>
                    <span>{record.subdistrict} · Desa {record.village}</span>
                    <h3>{record.pos_name}</h3>
                    <small>{formatMonth(record.reporting_month)}</small>
                    <small>RW {record.rw} / RT {record.rt}</small>
                  </div>
                  <span className={`posyandu-status ${record.ilp_status === "Aktif" ? "active" : ""}`}>
                    ILP {record.ilp_status}
                  </span>
                </div>
                {record.ilp_note && <p className="posyandu-ilp-note">{record.ilp_note}</p>}
                <div className="posyandu-spm-grid">
                  {record.spm_indicators.map((indicator, index) => {
                    const status = getPosyanduSpmStatus(indicator);
                    return (
                      <div className="posyandu-spm-summary" key={`${record.id}-${index}`}>
                        <span>{indicator.label}</span>
                        <strong className={status === "Siap" ? "ready" : ""}>{status}</strong>
                        {indicator.subject_data && (
                          <p><b>Data sasaran:</b> {indicator.subject_data}</p>
                        )}
                        {indicator.measurement_result && (
                          <p><b>Hasil ukur:</b> {indicator.measurement_result}</p>
                        )}
                        {indicator.details && Object.entries(indicator.details).map(([key, value]) => (
                          <p key={`${record.id}-${index}-${key}`}>
                            <b>{posyanduSpmDetailLabels[key] ?? key}:</b>{" "}
                            {Array.isArray(value)
                              ? value.join(", ")
                              : key === "abj"
                                ? `${value}%`
                                : String(value)}
                          </p>
                        ))}
                        {indicator.activities && (
                          <p><b>Kegiatan:</b> {indicator.activities}</p>
                        )}
                        {indicator.follow_up && (
                          <p><b>Tindak lanjut:</b> {indicator.follow_up}</p>
                        )}
                        {indicator.note && (
                          <p><b>Catatan:</b> {indicator.note}</p>
                        )}
                      </div>
                    );
                  })}
                </div>
                <div className="posyandu-spm-classification">
                  <span>
                    Kesiapan: {
                      record.spm_indicators.filter(
                        (indicator) => getPosyanduSpmStatus(indicator) === "Siap",
                      ).length
                    } dari 6 bidang SPM
                  </span>
                  <strong>
                    {getPosyanduSpmClassification(
                      record.spm_indicators.filter(
                        (indicator) => getPosyanduSpmStatus(indicator) === "Siap",
                      ).length,
                    )}
                  </strong>
                </div>
                {canManage && (
                  <div className="posyandu-record-actions">
                    <button type="button" onClick={() => beginEdit(record)} disabled={saving}>Edit</button>
                    <button type="button" onClick={() => handleDelete(record)} disabled={saving}>Hapus</button>
                  </div>
                )}
              </article>
            ))}
          </div>
        ) : (
          <EmptyState label="Belum ada data ILP dan 6 SPM Posyandu." />
        )}
      </section>

      <button className="pkk-back-button" type="button" onClick={onBack}>
        Kembali ke beranda <ArrowRight size={15} />
      </button>
    </div>
  );
}

const assignmentStatusLabels: Record<AssignmentStatus, string> = {
  pending: "Menunggu",
  in_progress: "Sedang dikerjakan",
  submitted: "Menunggu peninjauan",
  revision: "Perlu revisi",
  completed: "Selesai",
};

const assignmentRoleLabels = roleLabels;
const assignmentManagerRoles: readonly UserRole[] = [
  "admin",
  "superadmin",
  "kepala_desa",
  "sekretaris_desa",
  "camat",
  "sekcam",
  "kasi_pemerintahan_kecamatan",
  "kasi_pmd_kecamatan",
  "kasi_kesra_kecamatan",
  "kasi_pelayanan_umum_kecamatan",
  "kasi_trantib_kecamatan",
];
const assignmentRecipientExclusions: Partial<Record<UserRole, readonly UserRole[]>> = {
  kepala_desa: ["kepala_desa"],
  sekretaris_desa: ["kepala_desa"],
  camat: ["camat"],
  sekcam: ["camat"],
  kasi_pemerintahan_kecamatan: ["camat"],
  kasi_pmd_kecamatan: ["camat"],
  kasi_kesra_kecamatan: ["camat"],
  kasi_pelayanan_umum_kecamatan: ["camat"],
  kasi_trantib_kecamatan: ["camat"],
};

function canAssignToRoleByHierarchy(creatorRole: UserRole | null, recipientRole: UserRole) {
  return !creatorRole || !assignmentRecipientExclusions[creatorRole]?.includes(recipientRole);
}

function AssignmentManager({
  authRole,
  userId,
  onLogin,
  onBack,
}: {
  authRole: UserRole | null;
  userId: string | null;
  onLogin: () => void;
  onBack: () => void;
}) {
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [assignableUsers, setAssignableUsers] = useState<AssignableUser[]>([]);
  const [selectedAssigneeIds, setSelectedAssigneeIds] = useState<string[]>([]);
  const [assigneeSearch, setAssigneeSearch] = useState("");
  const [assignableUsersLoading, setAssignableUsersLoading] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [completionTarget, setCompletionTarget] = useState<Assignment | null>(null);
  const [reviewTarget, setReviewTarget] = useState<Assignment | null>(null);
  const [reviewStatus, setReviewStatus] = useState<"revision" | "completed">("completed");
  const canCreate = authRole !== null && assignmentManagerRoles.includes(authRole);
  const hierarchyAssignableUsers = assignableUsers.filter((user) =>
    canAssignToRoleByHierarchy(authRole, user.role),
  );
  const filteredAssignableUsers = hierarchyAssignableUsers.filter((user) =>
    [
      user.display_name,
      user.email,
      assignmentRoleLabels[user.role],
      user.scope_subdistrict,
      user.scope_village,
    ]
      .filter(Boolean)
      .join(" ")
      .toLocaleLowerCase("id-ID")
      .includes(assigneeSearch.trim().toLocaleLowerCase("id-ID")),
  );
  const allVisibleAssigneesSelected =
    filteredAssignableUsers.length > 0 &&
    filteredAssignableUsers.every((user) => selectedAssigneeIds.includes(user.user_id));

  useEffect(() => {
    let active = true;
    if (!userId) {
      setLoading(false);
      return () => {
        active = false;
      };
    }

    setLoading(true);
    fetchAssignments()
      .then((items) => {
        if (active) setAssignments(items);
      })
      .catch((error: unknown) => {
        if (active) setErrorMessage(`Penugasan gagal dimuat: ${getErrorMessage(error)}`);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [refreshKey, userId]);

  useEffect(() => {
    if (!canCreate) return;
    let active = true;
    setAssignableUsersLoading(true);
    fetchAssignableUsers()
      .then((users) => {
        if (active) setAssignableUsers(users);
      })
      .catch((error: unknown) => {
        if (active) setErrorMessage(`Daftar penerima tugas gagal dimuat: ${getErrorMessage(error)}`);
      })
      .finally(() => {
        if (active) setAssignableUsersLoading(false);
      });
    return () => {
      active = false;
    };
  }, [canCreate]);

  async function handleCreate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);
    const assignees = hierarchyAssignableUsers.filter((user) =>
      selectedAssigneeIds.includes(user.user_id),
    );
    const assignedAt = String(formData.get("assigned_at") ?? "");
    const dueDate = String(formData.get("due_date") ?? "");
    const title = String(formData.get("title") ?? "").trim();
    const description = String(formData.get("description") ?? "").trim();
    const attachmentValue = formData.get("attachment");
    const attachmentFile =
      attachmentValue instanceof File && attachmentValue.size > 0
        ? attachmentValue
        : null;

    if (assignees.length === 0 || !assignedAt || !dueDate || !title || !description) {
      setErrorMessage("Lengkapi penerima, tanggal, judul, dan uraian penugasan.");
      return;
    }
    if (dueDate < assignedAt) {
      setErrorMessage("Tanggal selesai tidak boleh lebih awal dari tanggal penugasan.");
      return;
    }

    setSaving(true);
    setErrorMessage("");
    setSuccessMessage("");
    let uploadedAttachment: { path: string; name: string } | null = null;
    let saved = false;
    try {
      if (attachmentFile) {
        uploadedAttachment = await uploadAssignmentAttachment(attachmentFile);
      }
      const newAssignments: NewAssignment[] = assignees.map((assignee) => ({
        assignee_id: assignee.user_id,
        assignee_name: assignee.display_name,
        title,
        description,
        assigned_at: assignedAt,
        due_date: dueDate,
        attachment_path: uploadedAttachment?.path ?? null,
        attachment_name: uploadedAttachment?.name ?? null,
      }));
      await createAssignments(newAssignments);
      saved = true;
      form.reset();
      setSelectedAssigneeIds([]);
      setAssigneeSearch("");
      setRefreshKey((current) => current + 1);
      setSuccessMessage(
        assignees.length === 1
          ? "Penugasan berhasil dikirim kepada 1 penerima."
          : `Penugasan berhasil dikirim kepada ${assignees.length} penerima.`,
      );
    } catch (error: unknown) {
      let message = `Penugasan gagal dibuat: ${getErrorMessage(error)}`;
      if (uploadedAttachment && !saved) {
        try {
          await deleteAssignmentAttachment(uploadedAttachment.path);
        } catch (cleanupError: unknown) {
          message += ` Lampiran gagal dibersihkan: ${getErrorMessage(cleanupError)}`;
        }
      }
      setErrorMessage(message);
    } finally {
      setSaving(false);
    }
  }

  async function handleStart(assignment: Assignment) {
    setSaving(true);
    setErrorMessage("");
    setSuccessMessage("");
    try {
      await startAssignment(assignment.id);
      setRefreshKey((current) => current + 1);
      setSuccessMessage("Penugasan telah dimulai.");
    } catch (error: unknown) {
      setErrorMessage(`Penugasan gagal dimulai: ${getErrorMessage(error)}`);
    } finally {
      setSaving(false);
    }
  }

  async function handleCompletion(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!completionTarget) return;
    const form = event.currentTarget;
    const formData = new FormData(form);
    const completionNote = String(formData.get("completion_note") ?? "").trim();
    const attachmentValue = formData.get("completion_attachment");
    const attachmentFile =
      attachmentValue instanceof File && attachmentValue.size > 0
        ? attachmentValue
        : null;
    if (!completionNote) {
      setErrorMessage("Uraian hasil penugasan wajib diisi.");
      return;
    }

    setSaving(true);
    setErrorMessage("");
    setSuccessMessage("");
    let uploadedAttachment: { path: string; name: string } | null = null;
    let saved = false;
    try {
      if (attachmentFile) {
        uploadedAttachment = await uploadAssignmentAttachment(attachmentFile);
      }
      await submitAssignment(
        completionTarget.id,
        completionNote,
        uploadedAttachment?.path ?? null,
        uploadedAttachment?.name ?? null,
      );
      saved = true;
      setCompletionTarget(null);
      setRefreshKey((current) => current + 1);
      setSuccessMessage("Hasil penugasan dikirim untuk ditinjau.");
    } catch (error: unknown) {
      let message = `Hasil penugasan gagal dikirim: ${getErrorMessage(error)}`;
      if (uploadedAttachment && !saved) {
        try {
          await deleteAssignmentAttachment(uploadedAttachment.path);
        } catch (cleanupError: unknown) {
          message += ` Lampiran gagal dibersihkan: ${getErrorMessage(cleanupError)}`;
        }
      }
      setErrorMessage(message);
    } finally {
      setSaving(false);
    }
  }

  async function handleReview(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!reviewTarget) return;
    const form = event.currentTarget;
    const formData = new FormData(form);
    const feedbackNote = String(formData.get("feedback_note") ?? "").trim();
    if (reviewStatus === "revision" && !feedbackNote) {
      setErrorMessage("Uraian revisi wajib diisi.");
      return;
    }

    setSaving(true);
    setErrorMessage("");
    setSuccessMessage("");
    try {
      await reviewAssignment(reviewTarget.id, reviewStatus, feedbackNote);
      setReviewTarget(null);
      setRefreshKey((current) => current + 1);
      setSuccessMessage(
        reviewStatus === "completed"
          ? "Penugasan ditandai selesai."
          : "Revisi dikirim kepada pelaksana.",
      );
    } catch (error: unknown) {
      setErrorMessage(`Peninjauan gagal disimpan: ${getErrorMessage(error)}`);
    } finally {
      setSaving(false);
    }
  }

  if (!userId) {
    return (
      <div className="module-page">
        <div className="module-breadcrumb"><button onClick={onBack}>Beranda</button><ChevronRight size={14} /><strong>Penugasan</strong></div>
        <section className="module-welcome assignment-welcome">
          <div className="module-welcome-copy">
            <span className="section-eyebrow">PENUGASAN DESA</span>
            <h1>Penugasan</h1>
            <p>Masuk untuk melihat tugas, mengirim hasil, dan meninjau umpan balik.</p>
          </div>
          <div className="module-art"><span><BriefcaseBusiness size={34} strokeWidth={1.6} /></span><i /><i /><i /></div>
        </section>
        <div className="assignment-login">
          <LockKeyhole size={22} />
          <h2>Masuk diperlukan</h2>
          <p>Silakan masuk untuk mengakses penugasan akun Anda.</p>
          <button type="button" onClick={onLogin}>Masuk <ArrowRight size={15} /></button>
        </div>
      </div>
    );
  }

  return (
    <div className="module-page">
      <div className="module-breadcrumb"><button onClick={onBack}>Beranda</button><ChevronRight size={14} /><strong>Penugasan</strong></div>
      <section className="module-welcome assignment-welcome">
        <div className="module-welcome-copy">
          <span className="section-eyebrow">PENUGASAN DESA</span>
          <h1>Penugasan</h1>
          <p>Berikan tugas, pantau progres, kirim hasil, dan lakukan tindak lanjut revisi atau selesai.</p>
          <div className="module-date"><CalendarDays size={15} /> Peran: {authRole ? assignmentRoleLabels[authRole] : "Belum ditentukan"}</div>
        </div>
        <div className="module-art"><span><BriefcaseBusiness size={34} strokeWidth={1.6} /></span><i /><i /><i /></div>
      </section>

      {canCreate && (
        <section className="announcement-editor assignment-editor">
          <div className="announcement-editor-heading">
            <span className="module-info-icon"><BriefcaseBusiness size={17} /></span>
            <div><h2>Buat penugasan</h2><p>Pilih satu atau beberapa penerima; setiap penerima mendapat penugasan tersendiri.</p></div>
          </div>
          <form className="announcement-form" onSubmit={handleCreate}>
            <div className="assignment-form-grid">
              <div className="announcement-field assignment-assignees-field">
                <span>Penerima tugas (pilih satu atau lebih)</span>
                <input
                  type="search"
                  value={assigneeSearch}
                  onChange={(event) => setAssigneeSearch(event.target.value)}
                  placeholder="Cari nama, peran, atau desa"
                  aria-label="Cari penerima tugas"
                />
                <div className="assignment-assignee-toolbar">
                  <small>{selectedAssigneeIds.length} dipilih</small>
                  {filteredAssignableUsers.length > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        const visibleIds = filteredAssignableUsers.map((user) => user.user_id);
                        setSelectedAssigneeIds((selected) =>
                          allVisibleAssigneesSelected
                            ? selected.filter((id) => !visibleIds.includes(id))
                            : [...new Set([...selected, ...visibleIds])],
                        );
                      }}
                    >
                      {allVisibleAssigneesSelected ? "Batal pilih yang tampil" : "Pilih semua yang tampil"}
                    </button>
                  )}
                </div>
                <div className="assignment-assignee-list" role="group" aria-label="Pilih penerima penugasan">
                  {assignableUsersLoading ? (
                    <small className="assignment-assignee-empty">Memuat daftar penerima...</small>
                  ) : assignableUsers.length === 0 ? (
                    <small className="assignment-assignee-empty">Tidak ada penerima yang sesuai dengan wilayah akun Anda.</small>
                  ) : filteredAssignableUsers.length === 0 ? (
                    <small className="assignment-assignee-empty">Tidak ada penerima yang cocok dengan pencarian.</small>
                  ) : filteredAssignableUsers.map((user) => (
                    <label className="assignment-assignee-option" key={user.user_id}>
                      <input
                        type="checkbox"
                        checked={selectedAssigneeIds.includes(user.user_id)}
                        onChange={(event) => {
                          setSelectedAssigneeIds((selected) =>
                            event.target.checked
                              ? [...new Set([...selected, user.user_id])]
                              : selected.filter((id) => id !== user.user_id),
                          );
                        }}
                      />
                      <span>
                        <strong>{user.display_name}</strong>
                        <small>
                          {[
                            assignmentRoleLabels[user.role],
                            user.scope_village ? `Desa ${user.scope_village}` : null,
                            user.scope_subdistrict ? `Kecamatan ${user.scope_subdistrict}` : null,
                          ].filter(Boolean).join(" · ")}
                        </small>
                        <small>{user.email}</small>
                      </span>
                    </label>
                  ))}
                </div>
              </div>
              <label className="announcement-field">
                <span>Judul penugasan</span>
                <input name="title" type="text" maxLength={150} placeholder="Contoh: Penyusunan laporan bulanan" required />
              </label>
              <label className="announcement-field">
                <span>Tanggal penugasan</span>
                <input name="assigned_at" type="date" defaultValue={getJakartaDateString()} required />
              </label>
              <label className="announcement-field">
                <span>Tanggal selesai</span>
                <input name="due_date" type="date" defaultValue={getJakartaDateString()} required />
              </label>
            </div>
            <label className="announcement-field">
              <span>Uraian penugasan</span>
              <textarea name="description" rows={4} maxLength={3000} placeholder="Tuliskan tugas, hasil yang diharapkan, dan informasi penting..." required />
            </label>
            <label className="announcement-field">
              <span>Berkas lampiran (opsional)</span>
              <input name="attachment" type="file" accept=".pdf,.doc,.docx,.xls,.xlsx,.jpg,.jpeg,.png" />
              <small className="announcement-hint">PDF, DOC, DOCX, XLS, XLSX, JPG, atau PNG · maksimal 10 MB</small>
            </label>
            {errorMessage && <div className="login-message" role="alert">{errorMessage}</div>}
            {successMessage && <div className="announcement-success" role="status">{successMessage}</div>}
            <button className="announcement-submit" type="submit" disabled={saving || !supabase}>
              {saving ? "Mengirim..." : "Kirim penugasan"}
              {!saving && <ArrowRight size={16} />}
            </button>
          </form>
        </section>
      )}

      <section className="section-block assignment-list-panel">
        <div className="section-heading">
          <div><span className="section-eyebrow">DAFTAR TUGAS</span><h2>Penugasan saya</h2></div>
          <button className="text-action" type="button" onClick={() => setRefreshKey((current) => current + 1)} disabled={loading}>
            Muat ulang
          </button>
        </div>
        {errorMessage && <div className="login-message" role="alert">{errorMessage}</div>}
        {successMessage && <div className="announcement-success" role="status">{successMessage}</div>}
        {loading ? (
          <div className="loading-line">Memuat penugasan...</div>
        ) : assignments.length > 0 ? (
          <div className="assignment-table-section">
            <div
              className="assignment-table-wrap"
              tabIndex={0}
              aria-label="Daftar penugasan. Geser secara horizontal untuk melihat semua kolom."
            >
              <table className="assignment-table" aria-label="Daftar penugasan">
                <thead>
                  <tr>
                    <th scope="col">Status</th>
                    <th scope="col">Tugas</th>
                    <th scope="col">Penerima</th>
                    <th scope="col">Pemberi tugas</th>
                    <th scope="col">Jadwal</th>
                    <th scope="col">Hasil &amp; tindak lanjut</th>
                  </tr>
                </thead>
                <tbody>
                  {assignments.map((assignment) => {
                  const isAssignee = assignment.assignee_id === userId;
                  const isCreator = assignment.created_by === userId;
                  return (
                    <tr key={assignment.id}>
                      <td>
                        <span className={`assignment-status ${assignment.status}`}>
                          {assignmentStatusLabels[assignment.status]}
                        </span>
                      </td>
                      <td className="assignment-task-cell">
                        <strong className="assignment-table-primary">{assignment.title}</strong>
                        <p className="assignment-description">{assignment.description}</p>
                        {assignment.attachment_url && (
                          <a className="announcement-attachment" href={assignment.attachment_url} target="_blank" rel="noopener noreferrer">
                            <FileText size={14} /> {assignment.attachment_name || "Buka lampiran"}
                          </a>
                        )}
                      </td>
                      <td>
                        <span className="assignment-table-primary">{assignment.assignee_name}</span>
                      </td>
                      <td>
                        <strong className="assignment-table-primary">{assignment.created_by_name}</strong>
                        <small className="assignment-table-meta">
                          {[assignment.created_by_role ? assignmentRoleLabels[assignment.created_by_role] : null,
                            assignment.created_by_scope_village ? `Desa ${assignment.created_by_scope_village}` : null]
                            .filter(Boolean)
                            .join(" · ") || "Wilayah belum diatur"}
                        </small>
                      </td>
                      <td className="assignment-schedule-cell">
                        <span>Mulai {formatDate(assignment.assigned_at)}</span>
                        <span>Tenggat {formatDate(assignment.due_date)}</span>
                      </td>
                      <td className="assignment-followup-cell">
                        {assignment.completion_note && (
                          <div className="assignment-feedback-box">
                            <strong>Hasil pelaksana</strong>
                            <p>{assignment.completion_note}</p>
                            {assignment.completion_attachment_url && (
                              <a className="announcement-attachment" href={assignment.completion_attachment_url} target="_blank" rel="noopener noreferrer">
                                <FileText size={14} /> {assignment.completion_attachment_name || "Buka hasil"}
                              </a>
                            )}
                          </div>
                        )}
                        {assignment.feedback_note && (
                          <div className={`assignment-feedback-box ${assignment.status === "revision" ? "revision" : ""}`}>
                            <strong>{assignment.status === "revision" ? "Catatan revisi" : "Umpan balik pemberi tugas"}</strong>
                            <p>{assignment.feedback_note}</p>
                          </div>
                        )}
                        {isAssignee && assignment.status === "pending" && (
                          <button className="assignment-action" type="button" onClick={() => handleStart(assignment)} disabled={saving}>
                            Mulai mengerjakan <ArrowRight size={14} />
                          </button>
                        )}
                        {isAssignee && (assignment.status === "in_progress" || assignment.status === "revision") && (
                          <button className="assignment-action" type="button" onClick={() => setCompletionTarget(assignment)} disabled={saving}>
                            {assignment.status === "revision" ? "Kirim revisi" : "Kirim hasil"} <ArrowRight size={14} />
                          </button>
                        )}
                        {isCreator && assignment.status === "submitted" && (
                          <div className="assignment-review-actions">
                            <button type="button" onClick={() => { setReviewTarget(assignment); setReviewStatus("revision"); }} disabled={saving}>
                              Minta revisi
                            </button>
                            <button type="button" className="complete" onClick={() => { setReviewTarget(assignment); setReviewStatus("completed"); }} disabled={saving}>
                              Tandai selesai
                            </button>
                          </div>
                        )}
                        {completionTarget?.id === assignment.id && (
                          <form className="assignment-inline-form" onSubmit={handleCompletion}>
                            <label className="announcement-field">
                              <span>Uraian hasil penugasan</span>
                              <textarea name="completion_note" rows={4} maxLength={3000} placeholder="Tuliskan hasil, kesimpulan, atau perubahan yang telah dilakukan..." required />
                            </label>
                            <label className="announcement-field">
                              <span>Berkas hasil (opsional)</span>
                              <input name="completion_attachment" type="file" accept=".pdf,.doc,.docx,.xls,.xlsx,.jpg,.jpeg,.png" />
                            </label>
                            <div className="assignment-inline-actions">
                              <button type="button" onClick={() => setCompletionTarget(null)} disabled={saving}>Batal</button>
                              <button type="submit" disabled={saving}>{saving ? "Mengirim..." : "Kirim hasil"}</button>
                            </div>
                          </form>
                        )}
                        {reviewTarget?.id === assignment.id && (
                          <form className="assignment-inline-form" onSubmit={handleReview}>
                            <label className="announcement-field">
                              <span>{reviewStatus === "revision" ? "Uraian revisi" : "Umpan balik penyelesaian"}</span>
                              <textarea name="feedback_note" rows={3} maxLength={1500} placeholder={reviewStatus === "revision" ? "Tuliskan bagian yang perlu diperbaiki..." : "Tuliskan kesimpulan atau catatan penyelesaian..."} required={reviewStatus === "revision"} />
                            </label>
                            <div className="assignment-inline-actions">
                              <button type="button" onClick={() => setReviewTarget(null)} disabled={saving}>Batal</button>
                              <button type="submit" disabled={saving}>
                                {saving ? "Menyimpan..." : reviewStatus === "revision" ? "Kirim revisi" : "Tandai selesai"}
                              </button>
                            </div>
                          </form>
                        )}
                      </td>
                    </tr>
                  );
                  })}
                </tbody>
              </table>
            </div>
            <small className="assignment-table-hint">Geser tabel ke samping untuk melihat semua kolom.</small>
          </div>
        ) : (
          <EmptyState label="Belum ada penugasan untuk akun ini." />
        )}
      </section>
    </div>
  );
}

const apbdesaFundingSources: ApbdesaFundingSource[] = [
  "PAD",
  "ADD",
  "DDS",
  "PBH",
  "PBP",
  "PDL",
];

const emptyApbdesaFundingAmounts: Record<ApbdesaFundingSource, number> = {
  PAD: 0,
  ADD: 0,
  DDS: 0,
  PBH: 0,
  PBP: 0,
  PDL: 0,
};

function getApbdesaRevenueAmounts(
  revenues: ApbdesaRevenue[],
  subdistrict: string,
  village: string,
) {
  const amounts = { ...emptyApbdesaFundingAmounts };
  revenues
    .filter(
      (item) =>
        item.subdistrict === subdistrict &&
        item.village === village,
    )
    .forEach((item) => {
      amounts[item.funding_source] = item.amount;
    });
  return amounts;
}

function getExistingApbdesaPayout(
  records: ApbdesaRecord[],
  subdistrict: string,
  village: string,
  source: ApbdesaFundingSource,
  excludeRecordId?: string,
) {
  return records
    .filter(
      (record) =>
        record.id !== excludeRecordId &&
        record.subdistrict === subdistrict &&
        record.village === village,
    )
    .flatMap((record) => record.funding_sources)
    .filter((item) => item.source === source)
    .reduce((total, item) => total + item.amount, 0);
}

function getApbdesaTotalAmount(record: ApbdesaRecord) {
  return record.funding_sources.reduce((total, item) => total + item.amount, 0);
}

function getApbdesaAuditIssues(
  record: ApbdesaRecord,
  records: ApbdesaRecord[],
) {
  const issues: string[] = [];
  if (
    record.funding_sources.length === 0 ||
    record.funding_sources.some(
      (item) =>
        !apbdesaFundingSources.includes(item.source) ||
        !Number.isFinite(item.amount) ||
        item.amount <= 0,
    )
  ) {
    issues.push("Sumber dana dan jumlah pencairan harus valid.");
  }
  if (!record.spc_url) {
    issues.push("SPC belum tersedia.");
  }
  if (record.spc_date > getJakartaDateString()) {
    issues.push("Tanggal SPC berada di masa depan.");
  }
  const duplicateCount = records.filter(
    (item) =>
      item.spc_number.trim().toLocaleLowerCase("id-ID") ===
        record.spc_number.trim().toLocaleLowerCase("id-ID") &&
      item.subdistrict === record.subdistrict &&
      item.village === record.village,
  ).length;
  if (duplicateCount > 1) {
    issues.push("Nomor SPC duplikat pada Kecamatan dan Desa yang sama.");
  }
  return issues;
}

function ApbdesaManager({
  canManage,
  data,
  onBack,
}: {
  canManage: boolean;
  data: DashboardData;
  onBack: () => void;
}) {
  const [records, setRecords] = useState<ApbdesaRecord[]>([]);
  const [revenues, setRevenues] = useState<ApbdesaRevenue[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savingRevenue, setSavingRevenue] = useState(false);
  const [editingRecord, setEditingRecord] = useState<ApbdesaRecord | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [selectedSubdistrict, setSelectedSubdistrict] = useState("Senori");
  const [selectedVillage, setSelectedVillage] = useState("");
  const [filterSubdistrict, setFilterSubdistrict] = useState("Senori");
  const [filterVillage, setFilterVillage] = useState("");
  const [filterSource, setFilterSource] = useState("");
  const [fundingAmounts, setFundingAmounts] = useState<Record<ApbdesaFundingSource, number>>(
    { ...emptyApbdesaFundingAmounts },
  );
  const [revenueAmounts, setRevenueAmounts] = useState<Record<ApbdesaFundingSource, number>>(
    { ...emptyApbdesaFundingAmounts },
  );
  const [revenueSubdistrict, setRevenueSubdistrict] = useState("Senori");
  const [revenueVillage, setRevenueVillage] = useState("");
  const [spcRevenueAmounts, setSpcRevenueAmounts] = useState<Record<ApbdesaFundingSource, number>>(
    { ...emptyApbdesaFundingAmounts },
  );
  const filteredVillages = data.villages.filter(
    (village) => village.subdistrict_name === selectedSubdistrict,
  );
  const filterVillages = data.villages.filter(
    (village) => village.subdistrict_name === filterSubdistrict,
  );
  const revenueVillages = data.villages.filter(
    (village) => village.subdistrict_name === revenueSubdistrict,
  );

  useEffect(() => {
    let active = true;
    setLoading(true);
    Promise.all([fetchApbdesaRecords(), fetchApbdesaRevenues()])
      .then(([items, revenueItems]) => {
        if (active) {
          setRecords(items);
          setRevenues(revenueItems);
        }
      })
      .catch((error: unknown) => {
        if (active) setErrorMessage(`Data APBDesa gagal dimuat: ${getErrorMessage(error)}`);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [refreshKey]);

  useEffect(() => {
    setSpcRevenueAmounts(
      getApbdesaRevenueAmounts(
        revenues,
        selectedSubdistrict,
        selectedVillage,
      ),
    );
  }, [revenues, selectedSubdistrict, selectedVillage]);

  useEffect(() => {
    setRevenueAmounts(
      getApbdesaRevenueAmounts(
        revenues,
        revenueSubdistrict,
        revenueVillage,
      ),
    );
  }, [revenues, revenueSubdistrict, revenueVillage]);

  async function handleRevenueSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);
    const revenueRecords: ApbdesaRevenue[] = apbdesaFundingSources.map((source) => ({
      subdistrict: revenueSubdistrict,
      village: revenueVillage,
      funding_source: source,
      amount: Number(formData.get(`revenue_amount_${source}`) ?? 0),
    }));

    if (
      !revenueSubdistrict ||
      !revenueVillage ||
      revenueRecords.some((item) => !Number.isFinite(item.amount) || item.amount < 0)
    ) {
      setErrorMessage("Lengkapi Kecamatan, Desa, dan pendapatan setiap sumber dana.");
      return;
    }

    setSavingRevenue(true);
    setErrorMessage("");
    setSuccessMessage("");
    try {
      await saveApbdesaRevenues(
        revenueSubdistrict,
        revenueVillage,
        revenueRecords,
      );
      setRefreshKey((current) => current + 1);
      setSuccessMessage("Pendapatan desa per sumber dana berhasil disimpan.");
    } catch (error: unknown) {
      setErrorMessage(`Pendapatan desa gagal disimpan: ${getErrorMessage(error)}`);
    } finally {
      setSavingRevenue(false);
    }
  }

  async function handleRevenueDelete() {
    if (
      !revenueSubdistrict ||
      !revenueVillage ||
      !window.confirm(
        `Hapus pendapatan desa ${revenueVillage} untuk semua sumber dana?`,
      )
    ) {
      return;
    }

    setSavingRevenue(true);
    setErrorMessage("");
    setSuccessMessage("");
    try {
      await deleteApbdesaRevenues(revenueSubdistrict, revenueVillage);
      setRefreshKey((current) => current + 1);
      setRevenueAmounts({ ...emptyApbdesaFundingAmounts });
      setSuccessMessage("Pendapatan desa berhasil dihapus.");
    } catch (error: unknown) {
      setErrorMessage(`Pendapatan desa gagal dihapus: ${getErrorMessage(error)}`);
    } finally {
      setSavingRevenue(false);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);
    const spcNumber = String(formData.get("spc_number") ?? "").trim();
    const spcDate = String(formData.get("spc_date") ?? "");
    const note = String(formData.get("note") ?? "").trim();
    const fileValue = formData.get("spc_file");
    const spcFile = fileValue instanceof File && fileValue.size > 0 ? fileValue : null;
    const funding_sources = apbdesaFundingSources
      .map((source) => ({
        source,
        amount: Number(formData.get(`funding_amount_${source}`) ?? 0),
      }))
      .filter((item) => item.amount > 0);
    const hasInvalidAmount = apbdesaFundingSources.some((source) => {
      const amount = Number(formData.get(`funding_amount_${source}`) ?? 0);
      return !Number.isFinite(amount) || amount < 0;
    });

    if (
      !selectedSubdistrict ||
      !selectedVillage ||
      !spcNumber ||
      !spcDate ||
      hasInvalidAmount ||
      funding_sources.length === 0 ||
      (!editingRecord && !spcFile)
    ) {
      setErrorMessage("Lengkapi nomor SPC, tanggal, Kecamatan, Desa, minimal satu sumber dana, dan upload SPC.");
      return;
    }
    if (spcDate > getJakartaDateString()) {
      setErrorMessage("Tanggal SPC tidak boleh berada di masa depan.");
      return;
    }
    const exceedingSource = funding_sources.find((item) => {
      const existingPayout = getExistingApbdesaPayout(
        records,
        selectedSubdistrict,
        selectedVillage,
        item.source,
        editingRecord?.id,
      );
      const revenueAmount = spcRevenueAmounts[item.source];
      return existingPayout + item.amount > revenueAmount;
    });
    if (exceedingSource) {
      setErrorMessage(
        `Pencairan ${exceedingSource.source} melebihi pendapatan desa untuk sumber dana tersebut.`,
      );
      return;
    }
    const duplicate = records.some(
      (record) =>
        record.id !== editingRecord?.id &&
        record.spc_number.trim().toLocaleLowerCase("id-ID") ===
          spcNumber.toLocaleLowerCase("id-ID") &&
        record.subdistrict === selectedSubdistrict &&
        record.village === selectedVillage,
    );
    if (duplicate) {
      setErrorMessage("Nomor SPC sudah digunakan pada Kecamatan dan Desa yang sama.");
      return;
    }

    setSaving(true);
    setErrorMessage("");
    setSuccessMessage("");
    let uploadedSpc: { path: string; name: string } | null = null;
    let saved = false;
    try {
      if (spcFile) {
        uploadedSpc = await uploadApbdesaSpc(spcFile);
      }
      const record: NewApbdesaRecord = {
        spc_number: spcNumber,
        spc_date: spcDate,
        subdistrict: selectedSubdistrict,
        village: selectedVillage,
        funding_sources,
        spc_path: uploadedSpc?.path ?? editingRecord?.spc_path ?? "",
        spc_name: uploadedSpc?.name ?? editingRecord?.spc_name ?? "",
        note,
      };
      if (editingRecord) {
        await updateApbdesaRecord(editingRecord.id, record);
      } else {
        await createApbdesaRecord(record);
      }
      saved = true;
      form.reset();
      setEditingRecord(null);
      setSelectedSubdistrict("Senori");
      setSelectedVillage("");
      setFundingAmounts({ ...emptyApbdesaFundingAmounts });
      if (editingRecord && uploadedSpc) {
        await deleteApbdesaSpc(editingRecord.spc_path);
      }
      setRefreshKey((current) => current + 1);
      setSuccessMessage("Data APBDesa dan SPC berhasil disimpan.");
    } catch (error: unknown) {
      let message = `Data APBDesa gagal disimpan: ${getErrorMessage(error)}`;
      if (uploadedSpc && !saved) {
        try {
          await deleteApbdesaSpc(uploadedSpc.path);
        } catch (cleanupError: unknown) {
          message += ` SPC gagal dibersihkan: ${getErrorMessage(cleanupError)}`;
        }
      }
      setErrorMessage(message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteRecord(record: ApbdesaRecord) {
    if (
      !window.confirm(
        `Hapus SPC ${record.spc_number} dan dokumen terkait?`,
      )
    ) {
      return;
    }

    setSaving(true);
    setErrorMessage("");
    setSuccessMessage("");
    try {
      await deleteApbdesaRecord(record.id);
      await deleteApbdesaSpc(record.spc_path);
      setRefreshKey((current) => current + 1);
      setSuccessMessage("Data APBDesa dan SPC berhasil dihapus.");
    } catch (error: unknown) {
      setErrorMessage(`Data APBDesa gagal dihapus: ${getErrorMessage(error)}`);
    } finally {
      setSaving(false);
    }
  }

  function startEditingRecord(record: ApbdesaRecord) {
    setEditingRecord(record);
    setSelectedSubdistrict(record.subdistrict);
    setSelectedVillage(record.village);
    setFundingAmounts(
      apbdesaFundingSources.reduce(
        (amounts, source) => ({
          ...amounts,
          [source]:
            record.funding_sources.find((item) => item.source === source)?.amount ?? 0,
        }),
        { ...emptyApbdesaFundingAmounts },
      ),
    );
    setErrorMessage("");
    setSuccessMessage("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function cancelEditingRecord() {
    setEditingRecord(null);
    setSelectedSubdistrict("Senori");
    setSelectedVillage("");
    setFundingAmounts({ ...emptyApbdesaFundingAmounts });
  }

  const filteredRecords = records.filter((record) => (
    (!filterSubdistrict || record.subdistrict === filterSubdistrict) &&
    (!filterVillage || record.village === filterVillage) &&
    (!filterSource || record.funding_sources.some((item) => item.source === filterSource))
  ));
  const villageTotals = Array.from(
    filteredRecords.reduce((totals, record) => {
      const key = `${record.subdistrict}|${record.village}`;
      const current = totals.get(key) ?? {
        key,
        subdistrict: record.subdistrict,
        village: record.village,
        amount: 0,
      };
      current.amount += getApbdesaTotalAmount(record);
      totals.set(key, current);
      return totals;
    }, new Map<string, {
      key: string;
      subdistrict: string;
      village: string;
      amount: number;
    }>()),
    ([, item]) => item,
  ).sort((first, second) => second.amount - first.amount);
  const chartMaximum = Math.max(...villageTotals.map((item) => item.amount), 1);
  const totalAmount = filteredRecords.reduce(
    (total, record) => total + getApbdesaTotalAmount(record),
    0,
  );
  const fundingTotal = apbdesaFundingSources.reduce(
    (total, source) => total + fundingAmounts[source],
    0,
  );
  const auditVerified = filteredRecords.filter(
    (record) => getApbdesaAuditIssues(record, records).length === 0,
  ).length;
  const auditReview = filteredRecords.length - auditVerified;

  return (
    <div className="module-page">
      <div className="module-breadcrumb"><button onClick={onBack}>Beranda</button><ChevronRight size={14} /><strong>APBDesa</strong></div>
      <section className="module-welcome apbdesa-welcome">
        <div className="module-welcome-copy">
          <span className="section-eyebrow">TRANSPARANSI & AUDIT KEUANGAN</span>
          <h1>APBDesa</h1>
          <p>Input Surat Pengantar Camat, pantau sumber dana, pencairan, dan kontrol audit keuangan desa.</p>
          <div className="module-date"><CalendarDays size={15} /> Data pencairan per SPC</div>
        </div>
        <div className="module-art"><span><FileChartColumnIncreasing size={34} strokeWidth={1.6} /></span><i /><i /><i /></div>
      </section>

      {canManage ? (
        <>
          <section className="announcement-editor apbdesa-editor">
            <div className="announcement-editor-heading">
              <span className="module-info-icon"><FileText size={17} /></span>
              <div><h2>Input Pendapatan Desa</h2><p>Atur pendapatan per sumber dana untuk setiap desa. Nilai ini akan dipakai otomatis saat input SPC.</p></div>
            </div>
            <form className="announcement-form" onSubmit={handleRevenueSubmit}>
              <div className="apbdesa-form-grid">
                <label className="announcement-field">
                  <span>Kecamatan</span>
                  <select
                    value={revenueSubdistrict}
                    onChange={(event) => {
                      setRevenueSubdistrict(event.target.value);
                      setRevenueVillage("");
                    }}
                    required
                  >
                    <option value="">Pilih Kecamatan</option>
                    {data.subdistricts.map((subdistrict) => (
                      <option value={subdistrict.name} key={subdistrict.id}>{subdistrict.name}</option>
                    ))}
                  </select>
                </label>
                <label className="announcement-field">
                  <span>Desa</span>
                  <select
                    value={revenueVillage}
                    onChange={(event) => setRevenueVillage(event.target.value)}
                    disabled={!revenueSubdistrict}
                    required
                  >
                    <option value="">Pilih Desa</option>
                    {revenueVillages.map((village) => (
                      <option value={village.name} key={village.id}>{village.name}</option>
                    ))}
                  </select>
                </label>
              </div>
              <div className="apbdesa-funding-grid">
                {apbdesaFundingSources.map((source) => (
                  <label className="announcement-field" key={source}>
                    <span>Pendapatan {source}</span>
                    <input
                      name={`revenue_amount_${source}`}
                      type="number"
                      min="0"
                      step="1"
                      value={revenueAmounts[source]}
                      onChange={(event) => {
                        const value = Number(event.target.value);
                        setRevenueAmounts((current) => ({
                          ...current,
                          [source]: Number.isFinite(value) ? value : 0,
                        }));
                      }}
                    />
                  </label>
                ))}
              </div>
              <button className="announcement-submit" type="submit" disabled={savingRevenue || !supabase}>
                {savingRevenue ? "Menyimpan..." : "Simpan pendapatan desa"}
                {!savingRevenue && <ArrowRight size={16} />}
              </button>
              <button
                className="apbdesa-delete-revenue"
                type="button"
                disabled={savingRevenue || !revenueVillage}
                onClick={handleRevenueDelete}
              >
                Hapus pendapatan desa
              </button>
            </form>
          </section>
          <section className="announcement-editor apbdesa-editor">
          <div className="announcement-editor-heading">
            <span className="module-info-icon"><FileText size={17} /></span>
            <div><h2>{editingRecord ? "Ubah SPC APBDesa" : "Input SPC APBDesa"}</h2><p>{editingRecord ? "Perbarui data SPC dan pencairan." : "Masukkan data pencairan dan unggah Surat Pengantar Camat."}</p></div>
          </div>
          <form className="announcement-form" key={editingRecord?.id ?? "create"} onSubmit={handleSubmit}>
            <div className="apbdesa-form-grid">
              <label className="announcement-field">
                <span>No. SPC</span>
                <input name="spc_number" type="text" maxLength={100} defaultValue={editingRecord?.spc_number ?? ""} placeholder="Contoh: 300/001/SPC/2026" required />
              </label>
              <label className="announcement-field">
                <span>Tanggal SPC</span>
                <input name="spc_date" type="date" defaultValue={editingRecord?.spc_date ?? getJakartaDateString()} required />
              </label>
              <label className="announcement-field">
                <span>Kecamatan</span>
                <select
                  value={selectedSubdistrict}
                  onChange={(event) => {
                    setSelectedSubdistrict(event.target.value);
                    setSelectedVillage("");
                  }}
                  required
                >
                  <option value="">Pilih Kecamatan</option>
                  {data.subdistricts.map((subdistrict) => (
                    <option value={subdistrict.name} key={subdistrict.id}>{subdistrict.name}</option>
                  ))}
                </select>
              </label>
              <label className="announcement-field">
                <span>Desa</span>
                <select
                  value={selectedVillage}
                  onChange={(event) => setSelectedVillage(event.target.value)}
                  disabled={!selectedSubdistrict}
                  required
                >
                  <option value="">Pilih Desa</option>
                  {filteredVillages.map((village) => (
                    <option value={village.name} key={village.id}>{village.name}</option>
                  ))}
                </select>
              </label>
            </div>
            <div className="apbdesa-funding-grid">
              {apbdesaFundingSources.map((source) => {
                const existingPayout = getExistingApbdesaPayout(
                  records,
                  selectedSubdistrict,
                  selectedVillage,
                  source,
                  editingRecord?.id,
                );
                const availableIncome = Math.max(
                  0,
                  spcRevenueAmounts[source] - existingPayout,
                );
                return (
                  <div className="apbdesa-funding-card" key={source}>
                    <strong>{source}</strong>
                    <small>Pendapatan tersedia: {formatRupiah(availableIncome)}</small>
                    <label className="announcement-field">
                      <span>Pencairan SPC</span>
                      <input
                        name={`funding_amount_${source}`}
                        type="number"
                        min="0"
                        max={availableIncome}
                        step="1"
                        value={fundingAmounts[source]}
                        onChange={(event) => {
                          const value = Number(event.target.value);
                          setFundingAmounts((current) => ({
                            ...current,
                            [source]: Number.isFinite(value) ? value : 0,
                          }));
                        }}
                      />
                    </label>
                    <small>
                      Pendapatan awal: {formatRupiah(spcRevenueAmounts[source])}
                    </small>
                  </div>
                );
              })}
              <label className="announcement-field apbdesa-total-field">
                <span>Jumlah otomatis</span>
                <output>{formatRupiah(fundingTotal)}</output>
              </label>
            </div>
            <label className="announcement-field">
              <span>Upload SPC</span>
              <input name="spc_file" type="file" accept=".pdf,.jpg,.jpeg,.png,.webp,application/pdf,image/jpeg,image/png,image/webp" required={!editingRecord} />
              <small className="announcement-hint">{editingRecord ? "Kosongkan jika dokumen tidak diganti · " : ""}PDF atau foto · maksimal 10 MB</small>
            </label>
            <label className="announcement-field">
              <span>Keterangan</span>
              <textarea name="note" rows={3} maxLength={1500} defaultValue={editingRecord?.note ?? ""} placeholder="Catatan pencairan, tujuan penggunaan, atau informasi audit..." />
            </label>
            {errorMessage && <div className="login-message" role="alert">{errorMessage}</div>}
            {successMessage && <div className="announcement-success" role="status">{successMessage}</div>}
            <button className="announcement-submit" type="submit" disabled={saving || !supabase}>
              {saving ? "Menyimpan..." : editingRecord ? "Simpan perubahan" : "Simpan data APBDesa"}
              {!saving && <ArrowRight size={16} />}
            </button>
            {editingRecord && (
              <button className="apbdesa-cancel-edit" type="button" onClick={cancelEditingRecord}>
                Batal ubah
              </button>
            )}
          </form>
          </section>
        </>
      ) : (
        <div className="apbdesa-readonly"><ShieldCheck size={17} /><span>Data APBDesa dapat dilihat publik. Input hanya untuk admin atau superadmin.</span></div>
      )}

      <section className="apbdesa-summary">
        <div className="apbdesa-summary-card"><span><FileChartColumnIncreasing size={18} /></span><div><strong>{filteredRecords.length}</strong><small>SPC tercatat</small></div></div>
        <div className="apbdesa-summary-card"><span><FileText size={18} /></span><div><strong>{formatRupiah(totalAmount)}</strong><small>Total pencairan</small></div></div>
        <div className="apbdesa-summary-card audit-ok"><span><ShieldCheck size={18} /></span><div><strong>{auditVerified}</strong><small>Audit OK</small></div></div>
        <div className="apbdesa-summary-card audit-review"><span><CircleHelp size={18} /></span><div><strong>{auditReview}</strong><small>Perlu ditinjau</small></div></div>
      </section>

      <section className="section-block apbdesa-chart-panel">
        <div className="section-heading">
          <div><span className="section-eyebrow">GRAFIK PENCAIRAN</span><h2>Pencairan per desa</h2></div>
          <span className="apbdesa-chart-total">{formatRupiah(totalAmount)}</span>
        </div>
        <div className="apbdesa-chart">
          {villageTotals.map((item) => (
            <div className="apbdesa-chart-row" key={item.key}>
              <span>{item.village}</span>
              <div className="apbdesa-chart-track">
                <i style={{ width: `${item.amount > 0 ? Math.max((item.amount / chartMaximum) * 100, 3) : 0}%` }} />
              </div>
              <strong>{formatRupiah(item.amount)}</strong>
            </div>
          ))}
        </div>
      </section>

      <section className="section-block apbdesa-records">
        <div className="section-heading">
          <div><span className="section-eyebrow">DATA & KONTROL AUDIT</span><h2>Daftar SPC APBDesa</h2></div>
          <button className="text-action" type="button" onClick={() => setRefreshKey((current) => current + 1)} disabled={loading}>
            Muat ulang
          </button>
        </div>
        {!canManage && errorMessage && <div className="login-message" role="alert">{errorMessage}</div>}
        <div className="apbdesa-filter-grid">
          <label className="announcement-field">
            <span>Kecamatan</span>
            <select
              value={filterSubdistrict}
              onChange={(event) => {
                setFilterSubdistrict(event.target.value);
                setFilterVillage("");
              }}
            >
              <option value="">Semua Kecamatan</option>
              {data.subdistricts.map((subdistrict) => (
                <option value={subdistrict.name} key={subdistrict.id}>{subdistrict.name}</option>
              ))}
            </select>
          </label>
          <label className="announcement-field">
            <span>Desa</span>
            <select value={filterVillage} onChange={(event) => setFilterVillage(event.target.value)} disabled={!filterSubdistrict}>
              <option value="">Semua Desa</option>
              {filterVillages.map((village) => (
                <option value={village.name} key={village.id}>{village.name}</option>
              ))}
            </select>
          </label>
          <label className="announcement-field">
            <span>Sumber Dana</span>
            <select value={filterSource} onChange={(event) => setFilterSource(event.target.value)}>
              <option value="">Semua Sumber Dana</option>
              {apbdesaFundingSources.map((source) => (
                <option value={source} key={source}>{source}</option>
              ))}
            </select>
          </label>
        </div>
        {loading ? (
          <div className="loading-line">Memuat data APBDesa...</div>
        ) : filteredRecords.length > 0 ? (
          <div className="apbdesa-table-wrap">
            <table className="apbdesa-table">
              <thead>
                <tr>
                  <th>No. SPC</th>
                  <th>Tanggal</th>
                  <th>Wilayah</th>
                  <th>Sumber Dana</th>
                  <th>Jumlah</th>
                  <th>Audit</th>
                  <th>SPC</th>
                  {canManage && <th>Aksi</th>}
                </tr>
              </thead>
              <tbody>
                {filteredRecords.map((record) => {
                  const issues = getApbdesaAuditIssues(record, records);
                  return (
                    <tr key={record.id}>
                      <td><strong>{record.spc_number}</strong><small>{record.note || "Tanpa keterangan"}</small></td>
                      <td>{formatDate(record.spc_date)}</td>
                      <td>{record.subdistrict}<small>Desa {record.village}</small></td>
                      <td>
                        {record.funding_sources.map((item) => (
                          <span className="apbdesa-source" key={item.source}>{item.source}</span>
                        ))}
                      </td>
                      <td>
                        {record.funding_sources.map((item) => (
                          <div className="apbdesa-source-amount" key={item.source}>
                            <span>{item.source}</span>
                            <strong>{formatRupiah(item.amount)}</strong>
                          </div>
                        ))}
                        <strong className="apbdesa-source-total">
                          Total {formatRupiah(getApbdesaTotalAmount(record))}
                        </strong>
                      </td>
                      <td>
                        <span className={`apbdesa-audit ${issues.length === 0 ? "ok" : "review"}`}>
                          {issues.length === 0 ? "Audit OK" : "Perlu ditinjau"}
                        </span>
                        {issues.length > 0 && <small>{issues.join(" ")}</small>}
                      </td>
                      <td>
                        {record.spc_url && (
                          <a href={record.spc_url} target="_blank" rel="noopener noreferrer">
                            <FileText size={13} /> Buka SPC
                          </a>
                        )}
                      </td>
                      {canManage && (
                        <td>
                          <div className="apbdesa-row-actions">
                            <button type="button" onClick={() => startEditingRecord(record)}>
                              Ubah
                            </button>
                            <button
                              type="button"
                              className="delete"
                              disabled={saving}
                              onClick={() => handleDeleteRecord(record)}
                            >
                              Hapus
                            </button>
                          </div>
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState label="Belum ada data APBDesa sesuai filter." />
        )}
      </section>
    </div>
  );
}

function ModuleView({ module, onBack }: { module: string; onBack: () => void }) {
  const active = navigation.find((item) => item.label === module);
  const Icon = active?.icon ?? FileText;
  const today = new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "long", year: "numeric" }).format(new Date());
  return (
    <div className="module-page">
      <div className="module-breadcrumb"><span>Beranda</span><ChevronRight size={14} /><strong>{module}</strong></div>
      <section className="module-welcome">
        <div className="module-welcome-copy">
          <span className="section-eyebrow">RUANG LAYANAN DESA</span>
          <h1>{module}</h1>
          <p>{moduleDescriptions[module] ?? "Layanan dan informasi Kabupaten Tuban."}</p>
          <div className="module-date"><CalendarDays size={15} /> Diperbarui {today}</div>
        </div>
        <div className="module-art"><span><Icon size={34} strokeWidth={1.6} /></span><i /><i /><i /></div>
      </section>
      <div className="module-info-grid">
        <div className="module-info-card"><span className="module-info-icon"><Check size={17} /></span><div><strong>Informasi terpusat</strong><p>Semua informasi {module.toLowerCase()} tersedia dalam satu tempat.</p></div></div>
        <div className="module-info-card"><span className="module-info-icon module-info-green"><ShieldCheck size={17} /></span><div><strong>Data terpercaya</strong><p>Informasi resmi dari Pemerintah Kabupaten Tuban.</p></div></div>
        <div className="module-info-card"><span className="module-info-icon module-info-amber"><UsersRound size={17} /></span><div><strong>Melayani warga</strong><p>Hubungi kantor desa untuk informasi lebih lanjut.</p></div></div>
      </div>
      <div className="module-empty-panel">
        <div className="module-empty-icon"><Icon size={23} /></div>
        <h2>Ruang {module} sedang disiapkan</h2>
        <p>Konten layanan ini akan segera tersedia. Untuk bantuan, silakan hubungi admin Kabupaten Tuban.</p>
        <button onClick={onBack}>Kembali ke beranda <ArrowRight size={15} /></button>
      </div>
    </div>
  );
}

function PkkModule({ onBack }: { onBack: () => void }) {
  const [selectedPokja, setSelectedPokja] = useState("semua");
  const [query, setQuery] = useState("");
  const normalizedQuery = query.trim().toLocaleLowerCase("id-ID");
  const totalActivities = pkkPokjaRecords.reduce(
    (total, pokja) => total + pokja.activities.length,
    0,
  );
  const visiblePokja = pkkPokjaRecords
    .filter((pokja) => selectedPokja === "semua" || pokja.id === selectedPokja)
    .map((pokja) => {
      const pokjaMatches = [pokja.label, pokja.name, pokja.description]
        .some((value) => value.toLocaleLowerCase("id-ID").includes(normalizedQuery));
      return {
        ...pokja,
        activities: pokjaMatches
          ? pokja.activities
          : pokja.activities.filter((activity) =>
              [activity.title, activity.description, activity.location]
                .some((value) => value.toLocaleLowerCase("id-ID").includes(normalizedQuery)),
            ),
      };
    })
    .filter((pokja) => !normalizedQuery || pokja.activities.length > 0);

  return (
    <div className="module-page">
      <div className="module-breadcrumb"><span>Beranda</span><ChevronRight size={14} /><strong>PKK</strong></div>
      <section className="module-welcome pkk-welcome">
        <div className="module-welcome-copy">
          <span className="section-eyebrow">PEMBERDAYAAN KELUARGA</span>
          <h1>PKK Desa</h1>
          <p>Informasi program dan kegiatan Pemberdayaan Kesejahteraan Keluarga berdasarkan kelompok kerja.</p>
          <div className="module-date"><CalendarDays size={15} /> Kegiatan tahun 2026</div>
        </div>
        <div className="module-art"><span><HandHeart size={34} strokeWidth={1.6} /></span><i /><i /><i /></div>
      </section>

      <section className="pkk-summary">
        <div className="pkk-summary-card">
          <span className="pkk-summary-icon"><UsersRound size={18} /></span>
          <div><strong>{pkkPokjaRecords.length}</strong><span>Pokja aktif</span></div>
        </div>
        <div className="pkk-summary-card">
          <span className="pkk-summary-icon pkk-summary-green"><ClipboardCheck size={18} /></span>
          <div><strong>{totalActivities}</strong><span>Kegiatan tercatat</span></div>
        </div>
        <div className="pkk-summary-card">
          <span className="pkk-summary-icon pkk-summary-amber"><CalendarDays size={18} /></span>
          <div><strong>2026</strong><span>Periode kegiatan</span></div>
        </div>
      </section>

      <section className="section-block pkk-directory">
        <div className="section-heading">
          <div>
            <span className="section-eyebrow">PROGRAM PER POKJA</span>
            <h2>Kegiatan PKK</h2>
          </div>
          <span className="pkk-result-count">
            {visiblePokja.reduce((total, pokja) => total + pokja.activities.length, 0)} kegiatan
          </span>
        </div>
        <div className="pkk-controls">
          <label className="pkk-search">
            <Search size={15} />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Cari kegiatan, lokasi, atau Pokja..."
              aria-label="Cari kegiatan PKK"
            />
          </label>
          <select
            value={selectedPokja}
            onChange={(event) => setSelectedPokja(event.target.value)}
            aria-label="Filter Pokja"
          >
            <option value="semua">Semua Pokja</option>
            {pkkPokjaRecords.map((pokja) => (
              <option value={pokja.id} key={pokja.id}>{pokja.label} - {pokja.name}</option>
            ))}
          </select>
        </div>

        {visiblePokja.length > 0 ? (
          <div className="pkk-pokja-list">
            {visiblePokja.map((pokja) => (
              <article className="pkk-pokja-card" key={pokja.id}>
                <header className="pkk-pokja-heading">
                  <span className="pkk-pokja-number">{pokja.label.replace("Pokja ", "")}</span>
                  <div>
                    <span>{pokja.label}</span>
                    <h3>{pokja.name}</h3>
                    <p>{pokja.description}</p>
                  </div>
                </header>
                <div className="pkk-activity-list">
                  {pokja.activities.map((activity) => (
                    <article className="pkk-activity-card" key={`${pokja.id}-${activity.title}`}>
                      <div className="pkk-activity-date">
                        <CalendarDays size={13} />
                        <span>{formatDate(activity.date)}</span>
                      </div>
                      <h4>{activity.title}</h4>
                      <p>{activity.description}</p>
                      <span className="pkk-activity-location"><MapPin size={12} /> {activity.location}</span>
                    </article>
                  ))}
                </div>
              </article>
            ))}
          </div>
        ) : (
          <EmptyState label="Kegiatan PKK tidak ditemukan. Coba ubah kata kunci atau filter." />
        )}
      </section>

      <button className="pkk-back-button" type="button" onClick={onBack}>
        Kembali ke beranda <ArrowRight size={15} />
      </button>
    </div>
  );
}

export default App;

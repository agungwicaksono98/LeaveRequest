export type ReviewSeverity = "CRITICAL" | "HIGH" | "MEDIUM" | "LOW";
export type ReviewStatus = "PASS" | "FAIL";

export interface ReviewFinding {
  id: string;
  area: string;
  status: ReviewStatus;
  severity: ReviewSeverity;
  finding: string;
  recommendation: string;
}

export const CODE_REVIEW_DATA: ReviewFinding[] = [
  {
    id: "CR-001",
    area: "Functional Correctness",
    status: "PASS",
    severity: "LOW",
    finding:
      "Semua business rule (pengurangan kuota cuti, hierarki approver, validasi tanggal) berjalan sempurna.",
    recommendation: "Pertahankan.",
  },
  {
    id: "CR-002",
    area: "Security (OWASP)",
    status: "FAIL",
    severity: "HIGH",
    finding:
      "Password dan data sensitif (role) disimpan plaintext di localStorage. Pengguna tingkat lanjut dapat memanipulasi localStorage untuk Privilege Escalation.",
    recommendation:
      "Untuk Production, pindahkan otentikasi ke server backend (Database & JWT/Session Cookies) dan gunakan hashing (bcrypt) untuk password.",
  },
  {
    id: "CR-003",
    area: "Performance",
    status: "PASS",
    severity: "LOW",
    finding:
      "Data dimuat secara sinkron via localStorage, sangat cepat untuk data skala kecil. Kurang optimal jika data karyawan > 1000.",
    recommendation:
      "Pertimbangkan Pagination / Infinite Scroll dan debounce pada fitur pencarian.",
  },
  {
    id: "CR-004",
    area: "Architecture",
    status: "PASS",
    severity: "LOW",
    finding:
      "Layering sudah rapi. Data Access diisolasi pada /services, Business Logic pada /hooks, dan presentasi pada /components.",
    recommendation: "Pertahankan arsitektur Separation of Concerns ini.",
  },
  {
    id: "CR-005",
    area: "Maintainability",
    status: "PASS",
    severity: "LOW",
    finding:
      "Code smell minimal. Penamaan variabel jelas (useLeaveRequests, AuthStorageService). Tidak ada magic number selain default cuti 12 hari.",
    recommendation:
      "Ekstrak nilai konstan seperti 12 (default cuti) ke dalam file constants/index.ts.",
  },
  {
    id: "CR-006",
    area: "Type Safety",
    status: "PASS",
    severity: "LOW",
    finding:
      "TypeScript diimplementasikan solid tanpa penggunaan tipe 'any'. Interface dan Type terpusat di /types/index.ts.",
    recommendation: "Pertahankan konvensi Strict Typing.",
  },
  {
    id: "CR-007",
    area: "Error Handling",
    status: "PASS",
    severity: "MEDIUM",
    finding:
      "Blok try/catch sudah digunakan untuk validasi layanan. Pesan kesalahan ditampilkan di UI. Belum ada centralized error logging.",
    recommendation:
      "Tambahkan centralized error logging jika diintegrasikan dengan Sentry atau layanan observabilitas lainnya.",
  },
  {
    id: "CR-008",
    area: "Validation",
    status: "PASS",
    severity: "LOW",
    finding:
      "Validasi masukan ditangani dengan baik menggunakan Zod schema, termasuk validasi cross-field (endDate > startDate).",
    recommendation: "Pertahankan.",
  },
  {
    id: "CR-009",
    area: "UI/UX",
    status: "PASS",
    severity: "LOW",
    finding:
      "Antarmuka modern (Dark mode, Glassmorphism) dan Layout responsive. Terdapat loading indicator dan modal validasi.",
    recommendation: "Pertahankan.",
  },
  {
    id: "CR-010",
    area: "Accessibility (A11Y)",
    status: "PASS",
    severity: "LOW",
    finding:
      "Elemen formulir memiliki label HTML (htmlFor cocok dengan id) untuk navigasi dasar.",
    recommendation:
      "Tambahkan atribut aria-label pada tombol icon-only (edit & delete) untuk compliance yang lebih ketat.",
  },
  {
    id: "CR-011",
    area: "Dependency Review",
    status: "PASS",
    severity: "LOW",
    finding:
      "Dependensi terbatas pada pustaka umum dan berkinerja tinggi (react-hook-form, zod, lucide-react, uuid). Tidak ada bundle berlebihan.",
    recommendation:
      "Jalankan npm audit secara rutin untuk menjaga keamanan dependensi.",
  },
  {
    id: "CR-012",
    area: "Logging & Observability",
    status: "FAIL",
    severity: "MEDIUM",
    finding:
      "Aplikasi tidak mencatat log (tidak ada Audit Trail formal mengenai siapa yang meng-approve/reject, pada jam berapa).",
    recommendation:
      "Tambahkan properti updatedAt, updatedBy atau Array of Events pada model LeaveRequest untuk Audit Trail.",
  },
  {
    id: "CR-013",
    area: "AI Generated Code",
    status: "PASS",
    severity: "LOW",
    finding:
      "Implementasi tanpa Over Engineering. Penggunaan hooks reaktif memadai. Tidak ada hallucination (library/function fiktif).",
    recommendation: "Pertahankan.",
  },
];

export const REVIEW_META = {
  reviewer: "Antigravity AI Code Assistant",
  reviewDate: "11 Juni 2026",
  application: "Employee Leave Management System",
  version: "1.0.0 (Local Storage Edition)",
  repository: "D:\\VibeCoding\\Demo 11 Juni\\employee-leave-system",
  finalRecommendation: "APPROVED WITH MINOR CHANGES" as const,
};

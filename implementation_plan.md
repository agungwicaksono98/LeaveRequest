# Fix Critical Issues — Employee Leave System

Memperbaiki 5 isu kritis yang menyebabkan perilaku sistem tidak sesuai logika bisnis HR.

---

## Proposed Changes

### Fix 1 — Tambah Leave Type (Tipe Cuti)

Sistem saat ini tidak membedakan jenis cuti. Semua cuti dianggap sama dan berbagi satu `leaveBalance`.
Solusi sederhana & non-breaking: tambah field `leaveType` sebagai enum string di type dan form, dengan balance tetap shared (sesuai scope demo).

#### [MODIFY] index.ts
- Tambah type `LeaveType = "ANNUAL" | "SICK" | "EMERGENCY" | "MATERNITY_PATERNITY" | "OTHER"`
- Tambah field `leaveType: LeaveType` ke dalam `LeaveRequest`

#### [MODIFY] leave.ts
- Tambah field `leaveType` ke `leaveRequestSchema` (required)

#### [MODIFY] LeaveRequestForm.tsx
- Tambah dropdown `leaveType` di form

#### [MODIFY] LeaveRequestTable.tsx
- Tampilkan kolom `Leave Type` di tabel

#### [MODIFY] leave/new/page.tsx
- Pass `leaveType` dari form data ke `LeaveStorageService.create()`

---

### Fix 2 — Cancel Request oleh Employee

Employee tidak bisa membatalkan request yang masih PENDING. Harus ada tombol "Cancel" yang hanya muncul untuk:
- Role `EMPLOYEE` yang melihat request **miliknya sendiri**
- Status masih `PENDING`

#### [MODIFY] leave-storage.ts
- Tambah method `delete(id, requestingEmployeeId, requestingRole)` yang validasi ownership

#### [MODIFY] useLeaveRequests.ts
- Expose method `cancelLeave(id)`

#### [MODIFY] LeaveRequestTable.tsx
- Tambah tombol "Cancel" (dengan konfirmasi dialog) yang muncul hanya jika `isEmployeeRole && request.status === "PENDING"`

#### [MODIFY] leave/page.tsx
- Pass `onCancelLeave` prop ke `LeaveRequestTable`

---

### Fix 3 — Filter Approver Hanya Role Manajerial

Saat ini dropdown approver di form employee menampilkan semua employee termasuk role `EMPLOYEE` biasa. Secara logika bisnis, approver seharusnya hanya: `ADMIN`, `DEPARTMENT_HEAD`, `MANAGER`, `TEAM_LEADER`.

#### [MODIFY] EmployeeForm.tsx
- Filter `allEmployees` agar hanya role manajerial yang muncul di dropdown approver:
  ```ts
  const approverCandidates = employees.filter(e =>
    ["ADMIN", "DEPARTMENT_HEAD", "MANAGER", "TEAM_LEADER"].includes(e.role)
  );
  ```

---

### Fix 4 — Delete Employee Harus Handle Orphan Data

Saat employee dihapus, leave request miliknya tidak ikut dihapus, dan employee lain yang memiliki `approverId` ke employee ini tidak di-clear. Ini menyebabkan data invalid (ghost employee).

#### [MODIFY] employee-storage.ts
- Method `delete(id)` perlu:
  1. Hapus semua `LeaveRequest` milik employee tersebut (import `LeaveStorageService`)
  2. Clear `approverId` untuk semua employee yang merujuk ke id tersebut

> [!WARNING]
> Ada circular dependency jika `employee-storage.ts` import dari `leave-storage.ts` dan sebaliknya. Solusinya: pindahkan logika delete orphan ke **service baru** atau lakukan operasi langsung ke localStorage tanpa cross-import. Akan diimplementasikan dengan direct localStorage access di `employee-storage.ts` untuk menghindari circular dependency.

---

### Fix 5 — Validator: startDate = endDate Harus Boleh (Cuti 1 Hari)

Kondisi saat ini di `leave.ts`:
```ts
return new Date(data.endDate) > new Date(data.startDate); // strict greater
```
Ini berarti cuti 1 hari (start = end) GAGAL validasi. Seharusnya `>=`.

#### [MODIFY] leave.ts
- Ubah kondisi validasi dari `>` menjadi `>=`
- Juga tambah validasi: `startDate` tidak boleh di masa lalu (hari ini boleh)

---

## Verification Plan

### Manual Verification
1. **Leave Type**: Buka `/leave/new` → pastikan ada dropdown tipe cuti → submit → cek tampil di tabel
2. **Cancel**: Login sebagai EMPLOYEE → cek ada tombol Cancel di request PENDING miliknya → konfirmasi cancel → request hilang dari list
3. **Filter Approver**: Buka `/employees/new` → dropdown approver hanya tampilkan role manajerial (bukan EMPLOYEE biasa)
4. **Orphan Delete**: Tambah employee dengan approver X dan leave request → hapus employee X → cek `approverId` employee lain ter-clear dan leave request terhapus
5. **Validator 1 Hari**: Buka `/leave/new` → set startDate = endDate (hari ini) → pastikan tidak ada error validasi

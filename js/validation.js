/* ============================================================
   Partify – validation.js
   Form Validation Utilities
   ============================================================ */

"use strict";

/* ===== HELPERS ===== */

/** Tampilkan pesan error di bawah field */
function showFieldError(fieldId, message) {
  const field = document.getElementById(fieldId);
  const errorEl = document.getElementById(fieldId + "Error");
  if (field) field.classList.add("error");
  if (errorEl) {
    errorEl.textContent = message;
    errorEl.classList.add("visible");
  }
}

/** Hapus pesan error dari field */
function clearFieldError(fieldId) {
  const field = document.getElementById(fieldId);
  const errorEl = document.getElementById(fieldId + "Error");
  if (field) {
    field.classList.remove("error");
    field.classList.remove("success");
  }
  if (errorEl) {
    errorEl.textContent = "";
    errorEl.classList.remove("visible");
  }
}

/** Tandai field valid */
function setFieldSuccess(fieldId) {
  const field = document.getElementById(fieldId);
  if (field) {
    field.classList.remove("error");
    field.classList.add("success");
  }
  const errorEl = document.getElementById(fieldId + "Error");
  if (errorEl) {
    errorEl.textContent = "";
    errorEl.classList.remove("visible");
  }
}

/* ===== VALIDATION RULES ===== */

/** Validasi nama tidak boleh kosong */
function validateName(value, fieldId) {
  if (!value || value.trim().length < 2) {
    showFieldError(fieldId, "Nama tidak boleh kosong dan minimal 2 karakter.");
    return false;
  }
  setFieldSuccess(fieldId);
  return true;
}

/** Validasi format email */
function validateEmail(value, fieldId) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!value || !emailRegex.test(value.trim())) {
    showFieldError(fieldId, "Masukkan alamat email yang valid (contoh: nama@email.com).");
    return false;
  }
  setFieldSuccess(fieldId);
  return true;
}

/** Validasi nomor telepon: minimal 10 digit, hanya angka/+/- */
function validatePhone(value, fieldId) {
  const cleaned = value.replace(/[\s\-\+]/g, "");
  if (!cleaned || cleaned.length < 10 || !/^\d+$/.test(cleaned)) {
    showFieldError(fieldId, "Nomor telepon harus valid, minimal 10 digit angka.");
    return false;
  }
  setFieldSuccess(fieldId);
  return true;
}

/** Validasi tanggal tidak boleh di masa lalu */
function validateDate(value, fieldId) {
  if (!value) {
    showFieldError(fieldId, "Tanggal acara harus diisi.");
    return false;
  }
  const today    = new Date();
  today.setHours(0, 0, 0, 0); // Reset ke awal hari ini
  const selected = new Date(value);
  if (selected < today) {
    showFieldError(fieldId, "Tanggal acara tidak boleh di masa lalu.");
    return false;
  }
  setFieldSuccess(fieldId);
  return true;
}

/** Validasi angka positif */
function validatePositiveNumber(value, fieldId, label = "Nilai") {
  const num = Number(value);
  if (!value || isNaN(num) || num <= 0) {
    showFieldError(fieldId, `${label} harus berupa angka positif.`);
    return false;
  }
  setFieldSuccess(fieldId);
  return true;
}

/** Validasi field wajib tidak kosong */
function validateRequired(value, fieldId, label = "Field ini") {
  if (!value || value.trim() === "") {
    showFieldError(fieldId, `${label} wajib diisi.`);
    return false;
  }
  setFieldSuccess(fieldId);
  return true;
}

/* ===== REAL-TIME VALIDATION (input event) ===== */
/**
 * Mendengarkan event "input" pada field untuk memberikan feedback langsung
 * saat pengguna mengetik (live validation).
 */
function attachLiveValidation() {
  const fields = {
    fullName:       () => validateName(document.getElementById("fullName")?.value, "fullName"),
    email:          () => validateEmail(document.getElementById("email")?.value, "email"),
    phone:          () => validatePhone(document.getElementById("phone")?.value, "phone"),
    eventDate:      () => validateDate(document.getElementById("eventDate")?.value, "eventDate"),
    guestCount:     () => validatePositiveNumber(document.getElementById("guestCount")?.value, "guestCount", "Jumlah tamu"),
    budget:         () => validatePositiveNumber(document.getElementById("budget")?.value, "budget", "Budget"),
    birthdayPerson: () => validateRequired(document.getElementById("birthdayPerson")?.value, "birthdayPerson", "Nama yang berulang tahun"),
    birthdayAge:    () => validatePositiveNumber(document.getElementById("birthdayAge")?.value, "birthdayAge", "Usia"),
    eventLocation:  () => validateRequired(document.getElementById("eventLocation")?.value, "eventLocation", "Lokasi acara"),
    eventTime:      () => validateRequired(document.getElementById("eventTime")?.value, "eventTime", "Waktu acara"),
  };

  Object.keys(fields).forEach(id => {
    const el = document.getElementById(id);
    if (el) {
      el.addEventListener("blur", fields[id]); // Validasi saat focus hilang
    }
  });
}

/* ===== EXPORT ke global scope ===== */
// Karena tidak menggunakan module, expose ke window
window.PartifyValidation = {
  showFieldError,
  clearFieldError,
  setFieldSuccess,
  validateName,
  validateEmail,
  validatePhone,
  validateDate,
  validatePositiveNumber,
  validateRequired,
  attachLiveValidation,
};

/* ============================================================
   Partify – main.js
   Global JavaScript: Navbar, Smooth Scroll, Dynamic Content
   ============================================================ */

/* ===== UTILITY: Format Rupiah ===== */
/**
 * Mengubah angka menjadi format mata uang Rupiah.
 * @param {number} amount
 * @returns {string}  "Rp1.000.000"
 */
function formatRupiah(amount) {
  return "Rp" + Number(amount).toLocaleString("id-ID");
}

/* ===== UTILITY: Base path untuk Fetch JSON ===== */
/**
 * Mengembalikan base URL yang benar, baik di localhost maupun Vercel.
 * Karena semua file statis, cukup gunakan path relatif dari root.
 */
function getDataPath(filename) {
  // Mendukung struktur folder: partify/data/file.json
  return "data/" + filename;
}

/* ===== NAVBAR: Sticky scroll shadow ===== */
const navbar = document.getElementById("navbar");
if (navbar) {
  window.addEventListener("scroll", () => {
    // Tambah class "scrolled" setelah scroll 60px agar shadow muncul
    if (window.scrollY > 60) {
      navbar.classList.add("scrolled");
    } else {
      navbar.classList.remove("scrolled");
    }
  });
}

/* ===== NAVBAR: Hamburger menu toggle ===== */
const hamburger = document.getElementById("hamburger");
const mobileNav  = document.getElementById("mobileNav");

if (hamburger && mobileNav) {
  /**
   * Membuka atau menutup mobile nav saat hamburger diklik.
   * Menggunakan aria-expanded untuk aksesibilitas.
   */
  hamburger.addEventListener("click", () => {
    const isOpen = mobileNav.classList.toggle("open");
    hamburger.classList.toggle("open", isOpen);
    hamburger.setAttribute("aria-expanded", isOpen);
  });

  // Tutup mobile nav saat link dipilih
  mobileNav.querySelectorAll("a").forEach(link => {
    link.addEventListener("click", () => {
      mobileNav.classList.remove("open");
      hamburger.classList.remove("open");
      hamburger.setAttribute("aria-expanded", "false");
    });
  });

  // Tutup mobile nav saat klik di luar navbar
  document.addEventListener("click", (e) => {
    if (!navbar.contains(e.target)) {
      mobileNav.classList.remove("open");
      hamburger.classList.remove("open");
      hamburger.setAttribute("aria-expanded", "false");
    }
  });
}

/* ===== SMOOTH SCROLL untuk anchor link ===== */
document.querySelectorAll("a[href^='#']").forEach(anchor => {
  anchor.addEventListener("click", (e) => {
    const targetId = anchor.getAttribute("href");
    if (targetId === "#") return;
    const target = document.querySelector(targetId);
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  });
});

/* ===== FETCH HELPER dengan Loading & Error State ===== */
/**
 * Mengambil data JSON dari file lokal menggunakan Fetch API.
 * Implementasi async/await dengan try/catch untuk error handling.
 *
 * @param {string} filename  - Nama file JSON (e.g., "packages.json")
 * @returns {Promise<any>}
 */
async function fetchJSON(filename) {
  const url = getDataPath(filename);
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Gagal memuat ${filename}: HTTP ${response.status}`);
  }
  return await response.json();
}

/* ===== LOAD SERVICES PREVIEW (index.html) ===== */
async function loadServicesPreview() {
  const grid = document.getElementById("servicesPreviewGrid");
  if (!grid) return; // Keluar jika elemen tidak ada di halaman ini

  try {
    const services = await fetchJSON("services.json");

    // Hanya tampilkan 6 layanan pertama di homepage
    const preview = services.slice(0, 6);

    grid.innerHTML = preview.map(service => `
      <div class="service-card">
        <div class="service-card-img-wrap">
          <img src="${service.image}" alt="${service.name}" class="service-card-img" loading="lazy" />
        </div>
        <h4>${service.name}</h4>
        <p>${service.description}</p>
        <a href="services.html" class="btn btn-secondary btn-sm">Learn More →</a>
      </div>
    `).join("");

  } catch (error) {
    console.error("Error loading services:", error);
    grid.innerHTML = `<div class="error-state" style="grid-column:1/-1;">
      ⚠️ Gagal memuat layanan. <button onclick="loadServicesPreview()" style="color:var(--color-primary-dark);font-weight:600;background:none;border:none;cursor:pointer;">Coba lagi</button>
    </div>`;
  }
}

/* ===== LOAD PACKAGES PREVIEW (index.html) ===== */
async function loadPackagesPreview() {
  const grid = document.getElementById("packagesPreviewGrid");
  if (!grid) return;

  try {
    const packages = await fetchJSON("packages.json");

    grid.innerHTML = packages.map(pkg => `
      <div class="package-card ${pkg.badge === 'Popular' ? 'featured' : ''}">
        ${pkg.badge ? `<span class="package-badge"><span class="badge badge-popular">${pkg.badge} ⭐</span></span>` : ""}
        <h3>${pkg.name}</h3>
        <div class="package-price">${formatRupiah(pkg.price)}</div>
        <p class="package-price-label">/ event</p>
        <p class="package-desc">${pkg.description}</p>
        <ul class="package-features">
          ${pkg.features.map(f => `<li>${f}</li>`).join("")}
        </ul>
        <div class="package-actions">
          <a href="packages.html" class="btn btn-secondary btn-sm btn-block">View Details</a>
          <a href="booking.html?package=${pkg.slug}" class="btn btn-primary btn-sm btn-block">Book This Package 🎉</a>
        </div>
      </div>
    `).join("");

  } catch (error) {
    console.error("Error loading packages:", error);
    grid.innerHTML = `<div class="error-state" style="grid-column:1/-1;">
      ⚠️ Gagal memuat paket. <button onclick="loadPackagesPreview()" style="color:var(--color-primary-dark);font-weight:600;background:none;border:none;cursor:pointer;">Coba lagi</button>
    </div>`;
  }
}

/* ===== LOAD TESTIMONIALS (index.html) ===== */
async function loadTestimonials() {
  const grid = document.getElementById("testimonialsGrid");
  if (!grid) return;

  try {
    const testimonials = await fetchJSON("testimonials.json");

    // Render bintang sesuai rating
    function renderStars(rating) {
      return "★".repeat(rating) + "☆".repeat(5 - rating);
    }

    // Ambil inisial dari nama untuk avatar
    function getInitials(name) {
      return name.split(" ").map(w => w[0]).join("").slice(0, 2).toUpperCase();
    }

    grid.innerHTML = testimonials.map(t => `
      <div class="testimonial-card">
        <div class="testimonial-header">
          <div class="testimonial-avatar" aria-hidden="true">${getInitials(t.name)}</div>
          <div>
            <div class="testimonial-name">${t.name}</div>
            <div class="testimonial-event">${t.eventType}</div>
            <div class="stars" aria-label="Rating ${t.rating} dari 5">${renderStars(t.rating)}</div>
          </div>
        </div>
        <p class="testimonial-review">"${t.review}"</p>
      </div>
    `).join("");

  } catch (error) {
    console.error("Error loading testimonials:", error);
    grid.innerHTML = `<div class="error-state" style="grid-column:1/-1;">
      ⚠️ Gagal memuat testimoni.
    </div>`;
  }
}

/* ===== INIT: Jalankan semua loader saat DOM siap ===== */
document.addEventListener("DOMContentLoaded", () => {
  loadServicesPreview();
  loadPackagesPreview();
  loadTestimonials();
});

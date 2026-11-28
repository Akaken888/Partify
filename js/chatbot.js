/* ============================================================
   Partify – chatbot.js
   AI Chatbot Widget — Langflow Integration
   ============================================================
   CATATAN INTEGRASI LANGFLOW:
   Ganti LANGFLOW_CONFIG.apiUrl dengan endpoint Langflow Anda.
   Jangan taruh API key di file ini — gunakan Vercel serverless
   function atau proxy agar key aman tidak terekspos di frontend.
   Lihat README.md bagian "Langflow Integration Setup".
   ============================================================ */

"use strict";

/* ===== KONFIGURASI LANGFLOW ===== */
/**
 * Ganti nilai di bawah setelah Langflow flow Anda siap.
 *
 * Untuk Vercel deployment yang aman:
 * - Buat file /api/chat.js (Vercel Serverless Function)
 * - Simpan LANGFLOW_API_KEY di Vercel Environment Variables
 * - Gunakan endpoint: "/api/chat" sebagai apiUrl
 *
 * Jika belum ada endpoint, chatbot berjalan dalam mode offline (fallback).
 */
const LANGFLOW_CONFIG = {
  // Ganti dengan URL endpoint Langflow Anda atau Vercel function
  // Contoh Langflow Cloud: "https://api.langflow.astra.datastax.com/lf/<ID>/api/v1/run/<FLOW_ID>"
  // Contoh Vercel proxy   : "/api/chat"
  apiUrl: "",                    // ← KOSONGKAN jika belum ada endpoint (akan pakai fallback)
  flowId: "",                    // Flow ID dari Langflow
  langflowId: "",                // Langflow Instance ID (untuk cloud)

  // Header – API Key jangan ditaruh di sini untuk produksi!
  // Gunakan environment variable di backend/serverless function.
  headers: {
    "Content-Type": "application/json",
    // "Authorization": "Bearer YOUR_API_KEY" ← JANGAN di frontend!
  },
};

/* ===== FALLBACK RESPONSES (saat Langflow belum dikonfigurasi) ===== */
/**
 * Respons otomatis berbasis keyword.
 * Ini BUKAN pengganti AI — hanya fallback demo agar chatbot tetap
 * berjalan saat endpoint Langflow belum dikonfigurasi.
 */
const FALLBACK_RESPONSES = [
  {
    keywords: ["harga", "biaya", "berapa", "price", "cost"],
    response: "Partify memiliki 3 paket:\n\n🎈 **Basic Party** – Rp500.000\nDekorasi sederhana, banner, balon, cake table.\n\n🎉 **Sweet Party** – Rp1.000.000 ⭐ Popular!\nDekorasi premium, backdrop, kue ultah, catering dasar, koordinator.\n\n👑 **Luxury Party** – Rp2.000.000\nDekorasi custom, kue premium, catering lengkap, hiburan, fotografer profesional.\n\nMau tahu lebih detail paket mana yang cocok untukmu?"
  },
  {
    keywords: ["rekomen", "cocok", "suggest", "paket apa", "pilih"],
    response: "Rekomendasi paket Partify berdasarkan budget:\n\n💰 Budget < Rp750.000 → **Basic Party** (Rp500.000)\n💰 Budget Rp750k–1,5jt → **Sweet Party** (Rp1.000.000)\n💰 Budget > Rp1.500.000 → **Luxury Party** (Rp2.000.000)\n\nBerapa budget yang kamu siapkan? Aku bisa rekomendasikan yang paling sesuai! 😊"
  },
  {
    keywords: ["tema", "theme", "konsep", "dekorasi"],
    response: "Beberapa tema ulang tahun populer di Partify:\n\n🦄 Unicorn / Rainbow – cocok untuk anak perempuan usia 3–8 tahun\n👸 Princess / Barbie – klasik dan selalu disukai\n🚀 Astronaut / Galaxy – untuk anak laki-laki yang suka petualangan\n🌸 Garden / Pastel – elegan untuk remaja dan dewasa\n🦸 Superhero – seru untuk anak laki-laki usia 5–10 tahun\n🎵 Music / Neon – kekinian untuk sweet seventeen\n\nAda tema spesifik yang kamu inginkan?"
  },
  {
    keywords: ["anak", "5 tahun", "6 tahun", "7 tahun", "kids", "perempuan", "laki"],
    response: "Untuk ulang tahun anak-anak, aku sarankan:\n\n🎠 Paket **Sweet Party** sangat cocok! Sudah termasuk dekorasi premium, kue, dan koordinator.\n\nTema yang hits untuk anak perempuan: Unicorn, Princess, Garden Party.\nTema untuk anak laki-laki: Superhero, Dinosaur, Astronaut.\n\nMau aku bantu perkirakan biaya totalnya? 🎂"
  },
  {
    keywords: ["layanan", "service", "fasilitas", "apa saja", "include"],
    response: "Layanan lengkap Partify meliputi:\n\n🎈 Birthday Decoration – dekorasi bertema\n🎨 Theme & Concept Planning – konsultasi konsep\n🍽️ Catering – makanan dan minuman untuk tamu\n🎂 Birthday Cake – kue custom sesuai tema\n🎪 Entertainment – MC, games, photo booth\n📸 Photography & Videography – dokumentasi profesional\n📋 Event Coordinator – koordinasi penuh hari H\n🏠 Venue Arrangement – layout dan setting lokasi\n\nLayanan bisa dikombinasikan sebagai add-on di paket mana pun!"
  },
  {
    keywords: ["booking", "pesan", "daftar", "cara", "how to"],
    response: "Cara booking di Partify sangat mudah! 🎉\n\n1️⃣ Buka halaman **Booking** di menu atas\n2️⃣ Isi data pribadi dan detail acara\n3️⃣ Pilih paket (Basic / Sweet / Luxury)\n4️⃣ Tambahkan layanan ekstra jika diinginkan\n5️⃣ Klik **Konfirmasi Booking**\n\nSetelah submit, kamu akan dapat Booking ID dan tim kami akan menghubungimu dalam 1×24 jam untuk konfirmasi detail! 📱"
  },
  {
    keywords: ["50 tamu", "100 tamu", "banyak tamu", "kapasitas", "tamu"],
    response: "Untuk acara dengan 50 tamu atau lebih, aku merekomendasikan:\n\n👑 **Luxury Party** (Rp2.000.000) dengan add-on **Extra Catering** (+Rp300.000).\n\nTotal estimasi ~Rp2.300.000 untuk pengalaman pesta premium dengan catering penuh, dokumentasi foto, dan entertainment.\n\nMau aku bantu kalkulasi lebih detail? 😊"
  },
  {
    keywords: ["17", "seventeen", "sweet seventeen", "sweet 17", "dewasa", "remaja"],
    response: "Untuk sweet seventeen atau ulang tahun remaja/dewasa, kami sarankan:\n\n🌸 **Sweet Party** atau **Luxury Party** dengan tema:\n• Garden Party (elegan dan Instagramable)\n• Neon / Music (kekinian dan seru)\n• Hollywood / Red Carpet\n• Vintage Floral\n\nTambahkan Photography (+Rp300.000) untuk kenangan yang tak terlupakan! 📸"
  },
];

/* ===== CHAT STATE ===== */
let chatHistory  = [];   // Menyimpan riwayat chat
let isLoading    = false; // Mencegah double send
let lastMessage  = "";    // Untuk retry

/* ===== DOM ELEMENTS ===== */
const chatbotTrigger  = document.getElementById("chatbotTrigger");
const chatbotWindow   = document.getElementById("chatbotWindow");
const chatbotClose    = document.getElementById("chatbotClose");
const chatbotMessages = document.getElementById("chatbotMessages");
const chatbotInput    = document.getElementById("chatbotInput");
const chatbotSend     = document.getElementById("chatbotSend");
const chatBadge       = document.getElementById("chatBadge");
const quickPromptsArea = document.getElementById("quickPromptsArea");

/* ===== OPEN / CLOSE CHATBOT ===== */
if (chatbotTrigger && chatbotWindow) {
  chatbotTrigger.addEventListener("click", () => {
    chatbotWindow.classList.toggle("open");
    const isOpen = chatbotWindow.classList.contains("open");
    chatbotTrigger.setAttribute("aria-expanded", isOpen);

    if (isOpen) {
      // Sembunyikan badge saat dibuka
      if (chatBadge) chatBadge.classList.remove("visible");
      chatbotInput?.focus();

      // Tampilkan welcome message hanya sekali
      if (chatHistory.length === 0) {
        addWelcomeMessage();
      }
    }
  });
}

if (chatbotClose) {
  chatbotClose.addEventListener("click", () => {
    chatbotWindow.classList.remove("open");
    chatbotTrigger.setAttribute("aria-expanded", "false");
  });
}

/* ===== WELCOME MESSAGE ===== */
function addWelcomeMessage() {
  const welcome = document.createElement("div");
  welcome.className = "chat-welcome";
  welcome.innerHTML = `
    <strong>🎉 Hi! I'm Partify AI</strong>
    Need help planning your birthday party? Ask me about our packages, themes, decoration, or budget — I'm happy to help!
  `;
  if (chatbotMessages) chatbotMessages.appendChild(welcome);
}

/* ===== TIMESTAMP ===== */
function getTimestamp() {
  return new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" });
}

/* ===== ADD MESSAGE BUBBLE ===== */
/**
 * Menambahkan bubble chat ke area messages.
 * @param {string} text    - Isi pesan
 * @param {"user"|"bot"} role
 */
function addMessage(text, role) {
  if (!chatbotMessages) return;

  const wrapper = document.createElement("div");
  wrapper.className = `chat-message ${role}`;

  const avatarIcon = role === "user" ? "👤" : "🎊";
  const time = getTimestamp();

  // Konversi **bold** ke <strong>
  const formattedText = text
    .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
    .replace(/\n/g, "<br>");

  wrapper.innerHTML = `
    <div class="msg-avatar" aria-hidden="true">${avatarIcon}</div>
    <div class="msg-content">
      <div class="msg-bubble">${formattedText}</div>
      <span class="msg-time">${time}</span>
    </div>
  `;

  chatbotMessages.appendChild(wrapper);
  chatbotMessages.scrollTop = chatbotMessages.scrollHeight;

  // Simpan ke history
  chatHistory.push({ role, text, time });

  // Sembunyikan quick prompts setelah user mulai chat
  if (role === "user" && quickPromptsArea) {
    quickPromptsArea.style.display = "none";
  }
}

/* ===== TYPING INDICATOR ===== */
function showTypingIndicator() {
  if (!chatbotMessages) return;
  const existing = chatbotMessages.querySelector(".typing-indicator");
  if (existing) return;

  const typing = document.createElement("div");
  typing.className = "typing-indicator";
  typing.innerHTML = `
    <div class="msg-avatar" aria-hidden="true">🎊</div>
    <div class="typing-bubble">
      <div class="typing-dot"></div>
      <div class="typing-dot"></div>
      <div class="typing-dot"></div>
    </div>
  `;
  chatbotMessages.appendChild(typing);
  chatbotMessages.scrollTop = chatbotMessages.scrollHeight;
}

function hideTypingIndicator() {
  chatbotMessages?.querySelector(".typing-indicator")?.remove();
}

/* ===== ERROR MESSAGE ===== */
function addErrorMessage(message) {
  if (!chatbotMessages) return;
  const errDiv = document.createElement("div");
  errDiv.className = "chat-error";
  errDiv.innerHTML = `
    <span>⚠️ ${message}</span>
    <button class="chat-error-retry" onclick="retryLastMessage()">Coba Lagi</button>
  `;
  chatbotMessages.appendChild(errDiv);
  chatbotMessages.scrollTop = chatbotMessages.scrollHeight;
}

/* ===== RETRY ===== */
function retryLastMessage() {
  chatbotMessages?.querySelector(".chat-error")?.remove();
  if (lastMessage) sendMessage(lastMessage);
}
// Expose ke global untuk onclick
window.retryLastMessage = retryLastMessage;

/* ===== FALLBACK RESPONSE ===== */
/**
 * Mencari respons yang cocok dari FALLBACK_RESPONSES berdasarkan keyword.
 * @param {string} userMessage
 * @returns {string}
 */
function getFallbackResponse(userMessage) {
  const msg = userMessage.toLowerCase();

  for (const item of FALLBACK_RESPONSES) {
    if (item.keywords.some(kw => msg.includes(kw))) {
      return item.response;
    }
  }

  // Default response jika tidak ada yang cocok
  return "Halo! Saya Partify AI, asisten perencanaan pesta ulang tahun. 🎉\n\nSaya bisa membantu Anda dengan:\n• Rekomendasi paket sesuai budget\n• Ide tema dan dekorasi\n• Informasi layanan Partify\n• Cara melakukan booking\n\nSilakan tanyakan apa saja tentang pesta ulang tahun!";
}

/* ===== SEND MESSAGE ===== */
/**
 * Mengirim pesan ke Langflow API atau menggunakan fallback.
 * Implementasi async/await dengan try/catch untuk error handling.
 * @param {string} userText - Pesan dari pengguna
 */
async function sendMessage(userText) {
  if (isLoading || !userText.trim()) return;

  isLoading   = true;
  lastMessage = userText;

  if (chatbotSend) chatbotSend.disabled = true;

  addMessage(userText, "user");
  if (chatbotInput) chatbotInput.value = "";

  showTypingIndicator();

  try {
    let botResponse;

    if (LANGFLOW_CONFIG.apiUrl) {
      // ===== MODE LANGFLOW (API aktif) =====
      const payload = {
        input_value: userText,
        output_type: "chat",
        input_type:  "chat",
        tweaks: {},
      };

      const response = await fetch(LANGFLOW_CONFIG.apiUrl, {
        method:  "POST",
        headers: LANGFLOW_CONFIG.headers,
        body:    JSON.stringify(payload),
      });

      if (!response.ok) throw new Error("API error: HTTP " + response.status);

      const data = await response.json();

      // Parse respons Langflow — struktur bisa bervariasi tergantung versi
      botResponse =
        data?.outputs?.[0]?.outputs?.[0]?.results?.message?.text ||
        data?.result ||
        data?.output ||
        "Maaf, saya tidak bisa memproses pesan ini saat ini.";

    } else {
      // ===== MODE FALLBACK (endpoint belum dikonfigurasi) =====
      // Simulasi delay agar terasa natural
      await new Promise(resolve => setTimeout(resolve, 900 + Math.random() * 600));
      botResponse = getFallbackResponse(userText);
    }

    hideTypingIndicator();
    addMessage(botResponse, "bot");

  } catch (error) {
    console.error("Chatbot error:", error);
    hideTypingIndicator();
    addErrorMessage("Gagal menghubungi AI. Periksa koneksi internet Anda.");
  } finally {
    isLoading = false;
    if (chatbotSend) chatbotSend.disabled = !chatbotInput?.value.trim();
  }
}

/* ===== INPUT EVENT LISTENERS ===== */
if (chatbotInput) {
  // Enable/disable tombol kirim sesuai isi input
  chatbotInput.addEventListener("input", () => {
    if (chatbotSend) {
      chatbotSend.disabled = !chatbotInput.value.trim() || isLoading;
    }
    // Auto resize textarea
    chatbotInput.style.height = "auto";
    chatbotInput.style.height = Math.min(chatbotInput.scrollHeight, 100) + "px";
  });

  // Kirim dengan Enter (Shift+Enter = newline)
  chatbotInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (!chatbotSend?.disabled) sendMessage(chatbotInput.value);
    }
  });
}

if (chatbotSend) {
  chatbotSend.addEventListener("click", () => {
    sendMessage(chatbotInput?.value || "");
  });
}

/* ===== QUICK PROMPTS ===== */
if (quickPromptsArea) {
  quickPromptsArea.querySelectorAll(".quick-prompt-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      const prompt = btn.dataset.prompt;
      if (prompt) sendMessage(prompt);
    });
  });
}

/* ===== SHOW BADGE (unread notification) ===== */
// Tampilkan badge angka 1 setelah 3 detik agar user tahu ada AI yang siap
setTimeout(() => {
  if (chatBadge && !chatbotWindow?.classList.contains("open")) {
    chatBadge.classList.add("visible");
  }
}, 3000);

// ============================================================
// 🏥 HealthCare+ | app.js
// Features: Firebase, SOS + Location + WhatsApp, Bilingual,
//           Reminders with notifications, No alert() boxes
// ============================================================

import { db } from "./firebase.js";
import {
  collection, addDoc,
  doc, setDoc, getDoc
} from "https://www.gstatic.com/firebasejs/10.7.0/firebase-firestore.js";


// ============================================================
// 🌐 LANGUAGE SYSTEM (EN / हिंदी)
// ============================================================

const translations = {
  en: {
    // Navbar / Hero
    tagline: "Emergency Healthcare Assistant",
    heroTitle: "We care about your health",
    heroSub: "Emergency support, medical records, and nearby hospitals — all in one place.",

    // Home
    emergencyCard: "Emergency SOS",
    emergencySubtitle: "Tap instantly in critical situations",
    callEmergency: "📞 Call Emergency — 108",
    servicesCard: "Our Services",
    servicesSubtitle: "Everything you need in one place",
    profileBtn: "Medical Profile",
    hospitalsBtn: "Nearby Hospitals",
    reminderBtn: "Medicine Reminder",

    // SOS messages
    sosTriggered: "🚨 Emergency Triggered!",
    sosLocation: "📍 Locating you...",
    sosWhatsapp: "📲 Alerting emergency contact...",
    lastSOS: "Last SOS",

    // Profile
    profileTitle: "Your Medical Profile",
    profileSubtitle: "Keep your emergency details updated — it can save your life.",
    labelName: "Full Name",
    labelBlood: "Blood Group",
    labelAllergy: "Known Allergies",
    labelContact: "Emergency Contact Number",
    saveBtn: "💾 Save Profile",
    profileSaved: "✅ Profile saved successfully!",
    callContact: "📞 Call Emergency Contact",
    placeholderName: "e.g. Rahul Kumar",
    placeholderBlood: "e.g. O+, A-, B+",
    placeholderAllergy: "e.g. Penicillin, Peanuts",
    placeholderContact: "e.g. +91 98765 43210",

    // Hospitals
    hospitalsTitle: "Nearby Hospitals",
    hospitalsSubtitle: "Find qualified medical help near you — fast and reliable.",
    searchPlaceholder: "Search hospitals by name or area...",
    callBtn: "📞 Call",
    dirBtn: "🗺️ Directions",
    open: "● Open",
    closed: "● Closed",
    away: "away",

    // Reminder
    reminderTitle: "Medicine Reminder",
    reminderSubtitle: "Never miss a dose — track all your medicines with ease.",
    labelMedicine: "Medicine Name",
    labelTime: "Time",
    labelFrequency: "Frequency",
    addBtn: "➕ Add Reminder",
    reminderAdded: "✅ Reminder added!",
    reminderEmpty: "No reminders yet.\nAdd your first medicine above.",
    noMedicine: "⚠️ Please enter medicine name and time.",
    daily: "Daily",
    twiceDay: "Twice a day",
    weekly: "Weekly",
    asNeeded: "As needed",
    back: "⬅ Back to Home",
  },
  hi: {
    tagline: "आपातकालीन स्वास्थ्य सहायक",
    heroTitle: "हम आपकी सेहत की परवाह करते हैं",
    heroSub: "आपातकालीन सहायता, मेडिकल रिकॉर्ड और नज़दीकी अस्पताल — एक ही जगह।",

    emergencyCard: "आपातकालीन SOS",
    emergencySubtitle: "गंभीर स्थिति में तुरंत दबाएं",
    callEmergency: "📞 आपातकाल कॉल — 108",
    servicesCard: "हमारी सेवाएं",
    servicesSubtitle: "सब कुछ एक ही जगह",
    profileBtn: "मेडिकल प्रोफ़ाइल",
    hospitalsBtn: "नज़दीकी अस्पताल",
    reminderBtn: "दवाई रिमाइंडर",

    sosTriggered: "🚨 आपातकाल शुरू हुआ!",
    sosLocation: "📍 आपकी लोकेशन खोजी जा रही है...",
    sosWhatsapp: "📲 आपातकालीन संपर्क को सूचित किया जा रहा है...",
    lastSOS: "अंतिम SOS",

    profileTitle: "आपकी मेडिकल प्रोफ़ाइल",
    profileSubtitle: "अपनी जानकारी अपडेट रखें — यह आपकी जान बचा सकती है।",
    labelName: "पूरा नाम",
    labelBlood: "ब्लड ग्रुप",
    labelAllergy: "एलर्जी",
    labelContact: "आपातकालीन संपर्क नंबर",
    saveBtn: "💾 प्रोफ़ाइल सेव करें",
    profileSaved: "✅ प्रोफ़ाइल सफलतापूर्वक सेव हुई!",
    callContact: "📞 आपातकालीन संपर्क को कॉल करें",
    placeholderName: "जैसे: राहुल कुमार",
    placeholderBlood: "जैसे: O+, A-, B+",
    placeholderAllergy: "जैसे: पेनिसिलिन, मूंगफली",
    placeholderContact: "जैसे: +91 98765 43210",

    hospitalsTitle: "नज़दीकी अस्पताल",
    hospitalsSubtitle: "तेज़ और भरोसेमंद चिकित्सा सहायता खोजें।",
    searchPlaceholder: "नाम या क्षेत्र से अस्पताल खोजें...",
    callBtn: "📞 कॉल",
    dirBtn: "🗺️ दिशा",
    open: "● खुला",
    closed: "● बंद",
    away: "दूर",

    reminderTitle: "दवाई रिमाइंडर",
    reminderSubtitle: "कोई भी खुराक न भूलें — अपनी दवाइयां आसानी से ट्रैक करें।",
    labelMedicine: "दवाई का नाम",
    labelTime: "समय",
    labelFrequency: "आवृत्ति",
    addBtn: "➕ रिमाइंडर जोड़ें",
    reminderAdded: "✅ रिमाइंडर जोड़ा गया!",
    reminderEmpty: "अभी कोई रिमाइंडर नहीं।\nऊपर अपनी पहली दवाई जोड़ें।",
    noMedicine: "⚠️ कृपया दवाई का नाम और समय भरें।",
    daily: "रोज़ाना",
    twiceDay: "दिन में दो बार",
    weekly: "साप्ताहिक",
    asNeeded: "जरूरत पड़ने पर",
    back: "⬅ होम पर वापस जाएं",
  }
};

// Get saved language or default to English
let currentLang = localStorage.getItem("lang") || "en";

function t(key) {
  return translations[currentLang][key] || translations["en"][key] || key;
}

// Apply translations to the page
function applyLanguage() {
  document.querySelectorAll("[data-i18n]").forEach(el => {
    const key = el.getAttribute("data-i18n");
    const attr = el.getAttribute("data-i18n-attr");
    if (attr) {
      el.setAttribute(attr, t(key));
    } else {
      el.textContent = t(key);
    }
  });

  // Update toggle button label
  const toggleBtn = document.getElementById("langToggle");
  if (toggleBtn) {
    toggleBtn.textContent = currentLang === "en" ? "🇮🇳 हिंदी" : "🇬🇧 English";
  }
}

// Toggle language
function toggleLanguage() {
  currentLang = currentLang === "en" ? "hi" : "en";
  localStorage.setItem("lang", currentLang);
  applyLanguage();
}

// Expose globally
window.toggleLanguage = toggleLanguage;


// ============================================================
// 🛎️ HELPER: Show in-page message (NO alert())
// ============================================================

function showMessage(elementId, message, type = "success", duration = 4000) {
  const el = document.getElementById(elementId);
  if (!el) return;

  el.textContent = message;
  el.style.display = "block";

  // Style based on type
  if (type === "success") {
    el.style.background = "rgba(45,155,90,0.08)";
    el.style.color = "#2d9b5a";
    el.style.border = "1px solid rgba(45,155,90,0.15)";
  } else if (type === "error") {
    el.style.background = "rgba(230,57,70,0.08)";
    el.style.color = "#e63946";
    el.style.border = "1px solid rgba(230,57,70,0.15)";
  } else if (type === "info") {
    el.style.background = "rgba(26,60,255,0.07)";
    el.style.color = "#1a3cff";
    el.style.border = "1px solid rgba(26,60,255,0.15)";
  }

  el.style.padding = "10px 14px";
  el.style.borderRadius = "10px";
  el.style.fontWeight = "600";
  el.style.fontSize = "13px";
  el.style.textAlign = "center";
  el.style.marginTop = "12px";

  if (duration > 0) {
    setTimeout(() => { el.style.display = "none"; }, duration);
  }
}


// ============================================================
// 👤 PROFILE — SAVE + LOAD
// ============================================================

const saveBtn = document.getElementById("saveProfile");

if (saveBtn) {

  // Load profile from Firebase on page open
  window.addEventListener("load", async () => {
    try {
      const docRef = doc(db, "users", "user1");
      const docSnap = await getDoc(docRef);

      if (docSnap.exists()) {
        const data = docSnap.data();
        document.getElementById("name").value  = data.name      || "";
        document.getElementById("blood").value = data.blood     || "";
        document.getElementById("allergy").value = data.allergies || "";
        document.getElementById("contact").value = data.contact  || "";
        localStorage.setItem("userProfile", JSON.stringify(data));

        // Show call button if contact exists
        if (data.contact) {
          const callBtn = document.getElementById("callBtn");
          if (callBtn) {
            callBtn.classList.remove("hidden");
            callBtn.href = `tel:${data.contact}`;
          }
        }
      }
    } catch (err) {
      console.error("Error loading profile:", err);
    }

    applyLanguage();
  });

  saveBtn.addEventListener("click", async () => {
    const name      = document.getElementById("name").value.trim();
    const blood     = document.getElementById("blood").value.trim();
    const allergies = document.getElementById("allergy").value.trim();
    const contact   = document.getElementById("contact").value.trim();

    if (!name) {
      showMessage("saveMessage", "⚠️ Please enter your name.", "error");
      return;
    }

    const profile = { name, blood, allergies, contact };
    localStorage.setItem("userProfile", JSON.stringify(profile));

    try {
      await setDoc(doc(db, "users", "user1"), profile);
    } catch (err) {
      console.error("Firebase save error:", err);
    }

    showMessage("saveMessage", t("profileSaved"), "success");

    // Show call button
    if (contact) {
      const callBtn = document.getElementById("callBtn");
      if (callBtn) {
        callBtn.classList.remove("hidden");
        callBtn.href = `tel:${contact}`;
      }
    }
  });
}


// ============================================================
// 🚨 SOS BUTTON — Location + WhatsApp + Firebase
// ============================================================

const sosBtn    = document.getElementById("sosBtn");
const sosMsg    = document.getElementById("sosMessage");
const lastSOSEl = document.getElementById("lastSOS");

if (sosBtn) {

  sosBtn.addEventListener("click", async () => {
    const user = JSON.parse(localStorage.getItem("userProfile") || "null");
    const time = new Date().toLocaleString("en-IN");

    // 1️⃣ Play beep
    const audio = new Audio("assets/beep.mp3");
    audio.play().catch(() => {});

    // 2️⃣ Show initial triggered message
    if (sosMsg) {
      sosMsg.classList.add("show");
      sosMsg.style.display = "block";
      sosMsg.innerHTML = `
        ${t("sosTriggered")}<br>
        ${user ? `👤 ${user.name} &nbsp;|&nbsp; 🩸 ${user.blood}` : ""}
        <br><small style="opacity:0.8">${t("sosLocation")}</small>
      `;
    }

    if (lastSOSEl) {
      lastSOSEl.textContent = `${t("lastSOS")}: ${time}`;
    }

    // 3️⃣ Get location
    let locationText = "Location unavailable";
    let mapsLink = "";

    await new Promise((resolve) => {
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          (pos) => {
            const lat = pos.coords.latitude.toFixed(5);
            const lng = pos.coords.longitude.toFixed(5);
            locationText = `Lat: ${lat}, Lng: ${lng}`;
            mapsLink = `https://maps.google.com/?q=${lat},${lng}`;
            resolve();
          },
          () => resolve(),
          { timeout: 6000 }
        );
      } else {
        resolve();
      }
    });

    // 4️⃣ Update SOS message with location
    if (sosMsg) {
      sosMsg.innerHTML = `
        ${t("sosTriggered")}<br>
        ${user ? `👤 ${user.name} &nbsp;|&nbsp; 🩸 ${user.blood}` : ""}
        <br><small style="opacity:0.8">📍 ${locationText}</small>
        ${mapsLink ? `<br><a href="${mapsLink}" target="_blank" style="color:var(--red);font-size:12px;font-weight:700;">🗺️ Open in Maps</a>` : ""}
      `;
    }

    // 5️⃣ WhatsApp alert to emergency contact
    if (user && user.contact) {
      const phone = user.contact.replace(/\D/g, ""); // strip non-digits
      const message = encodeURIComponent(
        `🚨 EMERGENCY ALERT!\n` +
        `${user.name} needs help!\n` +
        `🩸 Blood Group: ${user.blood}\n` +
        `📍 Location: ${locationText}\n` +
        `${mapsLink ? `🗺️ Map: ${mapsLink}\n` : ""}` +
        `⏰ Time: ${time}\n` +
        `Please respond immediately!`
      );

      // Open WhatsApp after short delay
      setTimeout(() => {
        window.open(`https://wa.me/${phone}?text=${message}`, "_blank");
      }, 800);
    }

    // 6️⃣ Save to Firebase
    try {
      await addDoc(collection(db, "sos_logs"), {
        time: new Date().toISOString(),
        location: locationText,
        mapsLink: mapsLink || null,
        user: user || null
      });
      console.log("SOS saved to Firebase ✅");
    } catch (err) {
      console.error("SOS Firebase error:", err);
    }

  });
}


// ============================================================
// 🏥 HOSPITALS LIST
// ============================================================

const hospitalList = document.getElementById("hospitalList");

if (hospitalList) {

  const hospitals = [
    {
      name: "AIIMS Patna",
      address: "Phulwarisharif, Patna, Bihar 801505",
      phone: "06122451070",
      type: "Government · Multi-specialty",
      status: "open",
      distance: "2.4 km"
    },
    {
      name: "Nalanda Medical College",
      address: "Agamkuan, Patna, Bihar 800007",
      phone: "06122670330",
      type: "Government · General",
      status: "open",
      distance: "3.1 km"
    },
    {
      name: "Paras HMRI Hospital",
      address: "Raja Bazaar, Patna, Bihar 800014",
      phone: "06123540100",
      type: "Private · Multi-specialty",
      status: "open",
      distance: "4.8 km"
    },
    {
      name: "Ruban Memorial Hospital",
      address: "Kankarbagh, Patna, Bihar 800020",
      phone: "06122350851",
      type: "Private · General",
      status: "closed",
      distance: "5.2 km"
    },
    {
      name: "Magadh Medical College",
      address: "Gaya, Bihar 823001",
      phone: "06312220050",
      type: "Government · Teaching",
      status: "open",
      distance: "6.0 km"
    }
  ];

  window._allHospitals = hospitals;

  function renderHospitals(list) {
    if (list.length === 0) {
      hospitalList.innerHTML = `
        <div class="empty-state">
          <div class="empty-icon">🏥</div>
          <div>No hospitals found.</div>
        </div>`;
      return;
    }

    hospitalList.innerHTML = list.map((h, i) => `
      <div class="hospital-card" style="animation-delay:${i * 0.08}s">
        <div class="hospital-header">
          <div>
            <div class="hospital-name">${h.name}</div>
            <span class="status ${h.status}">
              ${h.status === "open" ? t("open") : t("closed")}
            </span>
          </div>
          <div style="text-align:right;flex-shrink:0;">
            <div style="font-size:12px;font-weight:700;color:var(--blue-dark);">${h.distance}</div>
            <div style="font-size:11px;color:var(--text-muted);">${t("away")}</div>
          </div>
        </div>
        <div class="hospital-info">
          <div class="hospital-info-row">📍 ${h.address}</div>
          <div class="hospital-info-row">🏷️ ${h.type}</div>
          <div class="hospital-info-row">📞 ${h.phone}</div>
        </div>
        <div class="hospital-actions">
          <a href="tel:${h.phone}" style="flex:1">
            <button class="btn-call" style="width:100%;margin-top:0;">${t("callBtn")}</button>
          </a>
          <a href="https://www.google.com/maps/search/${encodeURIComponent(h.name + ' ' + h.address)}"
             target="_blank" style="flex:1">
            <button class="btn-dir" style="width:100%;margin-top:0;">${t("dirBtn")}</button>
          </a>
        </div>
      </div>
    `).join("");
  }

  renderHospitals(hospitals);

  // Search filter
  const searchInput = document.getElementById("searchInput");
  if (searchInput) {
    searchInput.addEventListener("input", (e) => {
      const q = e.target.value.toLowerCase();
      const filtered = hospitals.filter(h =>
        h.name.toLowerCase().includes(q) ||
        h.address.toLowerCase().includes(q)
      );
      renderHospitals(filtered);
    });
  }
}


// ============================================================
// 📍 GEOLOCATION TEXT (optional element)
// ============================================================

const locationText = document.getElementById("locationText");
if (locationText) {
  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(() => {
      locationText.textContent = "Your location detected 📍 — showing nearby hospitals";
    });
  } else {
    locationText.textContent = "Geolocation not supported";
  }
}


// ============================================================
// ⏰ REMINDERS — Add / Delete / Notify
// ============================================================

const addReminderBtn = document.getElementById("addReminder");
const reminderList   = document.getElementById("reminderList");

if (addReminderBtn && reminderList) {

  let reminders = JSON.parse(localStorage.getItem("reminders") || "[]");

  function formatTime12(t24) {
    if (!t24) return "";
    const [h, m] = t24.split(":");
    const hr = parseInt(h);
    return `${hr % 12 || 12}:${m} ${hr >= 12 ? "PM" : "AM"}`;
  }

  function renderReminders() {
    const label = document.getElementById("listLabel");
    if (label) {
      label.textContent = reminders.length > 0
        ? `Your Reminders (${reminders.length})`
        : "";
    }

    if (reminders.length === 0) {
      reminderList.innerHTML = `
        <div class="empty-state">
          <div class="empty-icon">💊</div>
          <div>${t("reminderEmpty").replace("\n", "<br>")}</div>
        </div>`;
      return;
    }

    reminderList.innerHTML = reminders.map((r, i) => `
      <div class="reminder-card" style="animation-delay:${i * 0.07}s">
        <div class="reminder-info">
          <div class="reminder-text">💊 ${r.medicine}</div>
          <div class="reminder-time">🕐 ${formatTime12(r.time)}</div>
          <div style="margin-top:4px;">
            <span class="reminder-badge">${r.frequency || t("daily")}</span>
          </div>
        </div>
        <button class="delete-btn" onclick="deleteReminder(${i})">🗑️</button>
      </div>
    `).join("");
  }

  window.deleteReminder = function(index) {
    reminders.splice(index, 1);
    localStorage.setItem("reminders", JSON.stringify(reminders));
    renderReminders();
    // Update stats if the function exists (for reminder.html page)
    if (typeof updateStats === 'function') {
      updateStats(reminders);
    }
  };

  window.clearAllReminders = function() {
    if (confirm("Are you sure you want to delete all reminders? This action cannot be undone.")) {
      reminders = [];
      localStorage.setItem("reminders", JSON.stringify(reminders));
      renderReminders();
      showMessage("reminderMsg", "All reminders cleared", "success");
      // Update stats if the function exists (for reminder.html page)
      if (typeof updateStats === 'function') {
        updateStats(reminders);
      }
    }
  };

  renderReminders();

  addReminderBtn.addEventListener("click", async () => {
    const medicine  = document.getElementById("medicine").value.trim();
    const time      = document.getElementById("time").value;
    const freqEl    = document.getElementById("frequency");
    const frequency = freqEl ? freqEl.value : t("daily");

    if (!medicine || !time) {
      showMessage("reminderMsg", t("noMedicine"), "error");
      return;
    }

    const newReminder = { medicine, time, frequency };
    reminders.push(newReminder);
    localStorage.setItem("reminders", JSON.stringify(reminders));

    // Save to Firebase
    try {
      await addDoc(collection(db, "reminders"), newReminder);
      console.log("Reminder saved to Firebase ✅");
    } catch (err) {
      console.error("Reminder Firebase error:", err);
    }

    renderReminders();

    document.getElementById("medicine").value = "";
    document.getElementById("time").value = "";

    showMessage("reminderMsg", t("reminderAdded"), "success");
  });

  // 🔔 Browser notification permission
  if ("Notification" in window && Notification.permission === "default") {
    Notification.requestPermission();
  }

  // 🔔 Reminder alert system (checks every minute)
  setInterval(() => {
    const now = new Date();
    const currentTime = now.toTimeString().slice(0, 5);

    reminders.forEach((r) => {
      if (r.time === currentTime) {

        // Play alarm beep sound
        try {
          const AudioContext = window.AudioContext || window.webkitAudioContext;
          if (AudioContext) {
            const ctx = new AudioContext();
            for (let i = 0; i < 5; i++) {
              for (let j = 0; j < 3; j++) {
                const osc = ctx.createOscillator();
                const gain = ctx.createGain();
                osc.connect(gain);
                gain.connect(ctx.destination);
                osc.type = "square";
                const start = ctx.currentTime + (i * 1.0) + (j * 0.15);
                osc.frequency.setValueAtTime(880, start);
                gain.gain.setValueAtTime(0.05, start);
                gain.gain.setValueAtTime(0, start + 0.1);
                osc.start(start);
                osc.stop(start + 0.1);
              }
            }
          } else {
            const audio = new Audio("assets/beep.mp3");
            audio.play().catch(() => {});
          }
        } catch (e) {
          const audio = new Audio("assets/beep.mp3");
          audio.play().catch(() => {});
        }

        // Browser notification (much better than alert)
        if ("Notification" in window && Notification.permission === "granted") {
          new Notification("💊 Medicine Reminder — HealthCare+", {
            body: `Time to take ${r.medicine} (${r.frequency})`,
            icon: "assets/icon.png",
            requireInteraction: true,
            vibrate: [200, 100, 200, 100, 200, 100, 200]
          });
        } else {
          // Fallback: in-page flash message
          showMessage("reminderMsg", `💊 Time to take ${r.medicine}!`, "info", 10000);
        }
      }
    });
  }, 60000);
}


// ============================================================
// 🌐 LANGUAGE TOGGLE BUTTON (inject into navbar if missing)
// ============================================================

window.addEventListener("DOMContentLoaded", () => {
  // Inject lang toggle button into navbar if not already there
  const navbar = document.querySelector(".navbar");
  if (navbar && !document.getElementById("langToggle")) {
    const btn = document.createElement("button");
    btn.id = "langToggle";
    btn.onclick = toggleLanguage;
    btn.style.cssText = `
      width: auto !important;
      padding: 6px 14px !important;
      font-size: 12px !important;
      font-weight: 700 !important;
      background: var(--blue-light) !important;
      color: var(--blue-dark) !important;
      border: 1.5px solid var(--blue-mid) !important;
      border-radius: 20px !important;
      box-shadow: none !important;
      cursor: pointer !important;
      margin: 0 !important;
      letter-spacing: 0.03em !important;
    `;
    btn.textContent = currentLang === "en" ? "🇮🇳 हिंदी" : "🇬🇧 English";
    navbar.appendChild(btn);
  }

  applyLanguage();
});
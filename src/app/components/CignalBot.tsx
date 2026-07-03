// CignalBot — Simulated AI Chat Assistant for CignalCare+
import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router";
import { motion, AnimatePresence } from "motion/react";
import {
  MessageCircle, X, Send, BrainCircuit, Satellite,
  FileText, Wrench, Smartphone, ChevronDown, RotateCcw,
} from "lucide-react";

// ─────────────────────────────────────────────────────────────────────────────
// TYPES
// ─────────────────────────────────────────────────────────────────────────────
interface QuickReply {
  label: string;
  value: string;
}

interface ChatMessage {
  id: number;
  from: "bot" | "user";
  text: string;
  quickReplies?: QuickReply[];
  actions?: BotAction[];
  timestamp: Date;
}

interface BotAction {
  label: string;
  icon: "ticket" | "tech" | "load";
  path: string;
}

// ─────────────────────────────────────────────────────────────────────────────
// KNOWLEDGE BASE — Rule-Based Pattern Engine
// ─────────────────────────────────────────────────────────────────────────────
interface BotRule {
  patterns: string[];
  response: string;
  quickReplies?: QuickReply[];
  actions?: BotAction[];
}

const RULES: BotRule[] = [
  // ── GREETINGS ─────────────────────────────────────────────────
  {
    patterns: ["hi", "hello", "kumusta", "magandang", "good morning", "good afternoon", "good evening", "hey", "uy", "hoy", "musta"],
    response: "Kamusta! 😊 Ako si **CignalBot**, ang inyong AI assistant para sa CignalCare+.\n\nAko ay makakatulong sa mga sumusunod:\n• Signal at channel issues\n• Cignal error codes (E1–E16+)\n• Box at remote problems\n• Load at subscription queries\n• Pag-file ng ticket o tech request\n\nAno ang maitutulong ko sa inyo ngayon?",
    quickReplies: [
      { label: "📡 Walang signal", value: "walang signal" },
      { label: "❌ Error code", value: "may error code" },
      { label: "📦 Box problem", value: "box hindi nag-o-on" },
      { label: "💳 Load / Subscription", value: "paano mag-load" },
    ],
  },

  // ── ERROR CODES ────────────────────────────────────────────────
  {
    patterns: ["e1", "e2", "e11", "smart card", "no access", "conditional access", "card error"],
    response: "🔴 **Error E1 / E2 / E11 — Smart Card Issue**\n\nAng error na ito ay kaugnay sa Smart Card ng inyong decoder. Sundin ang mga hakbang na ito:\n\n**1. Hard Reset**\n→ I-off ang box gamit ang remote o front panel.\n→ Buhatin ang power cord sa outlet.\n→ Hintayin ng 30 segundo, saka i-plug ulit.\n\n**2. I-linis ang Smart Card**\n→ Ilabas ang Smart Card mula sa slot.\n→ Punasan ang gintong chip gamit ang tuyong tela.\n→ Ibalik ang card nang nakatagilid pababa ang chip.\n\n**3. I-check ang pairing**\n→ Pindutin ang Menu → System Information → Conditional Access.\n→ Siguraduhing ang Subscriber ID ay nagtutugma sa Smart Card.\n\nKung patuloy ang error pagkatapos ng 2 na pagsubok, maaaring kailangan ng kapalit na Smart Card. 👇",
    actions: [
      { label: "File a Ticket", icon: "ticket", path: "/user/report-problem" },
      { label: "Request Technician", icon: "tech", path: "/user/technician-request" },
    ],
  },
  {
    patterns: ["e4", "e6", "e14", "no entitlement", "not entitled", "access denied", "subscription expired", "nag-expire", "expired"],
    response: "🔴 **Error E4 / E6 / E14 — Subscription / Entitlement Issue**\n\nAng error na ito ay karaniwang ibig sabihin ay **expired na ang inyong subscription** o hindi pa na-update ang entitlement ng inyong account.\n\n**Solusyon:**\n1. I-check kung aktibo pa ang inyong load/subscription sa pamamagitan ng **My Account**.\n2. Kung expired na — i-load ulit ang inyong account sa pamamagitan ng **Remote Load**.\n3. Pagkatapos ng loading, i-restart ang decoder (i-unplug ng 30 segundo).\n4. Hintayin ng 5–10 minuto para ma-update ang signal.\n\nKung aktibo pa naman ang subscription pero lumalabas pa rin ang error, mag-file ng ticket. 👇",
    quickReplies: [
      { label: "💳 Mag-load ng account", value: "paano mag-load" },
    ],
    actions: [
      { label: "Remote Load", icon: "load", path: "/user/load-request" },
      { label: "File a Ticket", icon: "ticket", path: "/user/report-problem" },
    ],
  },
  {
    patterns: ["e7", "e13", "cam error", "module error", "no module"],
    response: "🔴 **Error E7 / E13 — CAM / Module Error**\n\nAng error na ito ay nagpapahiwatig ng isyu sa CAM module ng inyong box.\n\n**Hakbang:**\n1. I-off at i-unplug ang decoder ng 1 minuto (full hard reset).\n2. Alisin ang CAM module (kung mayroon) at ibalik nang maayos.\n3. I-on ulit at hintayin ng 5 minuto ang signal lock.\n4. Kung lumalabas pa rin — maaaring sira ang module at kailangan ng kapalit.\n\nInirerekomenda namin na mag-request ng technician para sa manual na inspection. 👇",
    actions: [
      { label: "Request Technician", icon: "tech", path: "/user/technician-request" },
      { label: "File a Ticket", icon: "ticket", path: "/user/report-problem" },
    ],
  },
  {
    patterns: ["e16", "dish", "misalign", "nag-aalis ng dish", "natamaan ang dish", "lumipat ang dish"],
    response: "🔴 **Error E16 — Dish Alignment Issue**\n\nAng error na ito ay ibig sabihin ay **nawalan ng alignment ang inyong satellite dish**. Karaniwan itong nangyayari dahil sa:\n• Malakas na hangin o bagyo\n• Pagkakabit ng bagay sa dish (ibon, sanga, etc.)\n• Aksidenteng natamaan ang dish\n\n**Hindi inirerekomenda ang sariling pag-aayos ng dish alignment** dahil mapanganib ito at nangangailangan ng espesyal na kagamitan.\n\nMangyaring mag-request ng technician para sa properyong re-alignment. 👇",
    actions: [
      { label: "Request Technician", icon: "tech", path: "/user/technician-request" },
    ],
  },
  {
    patterns: ["e3", "e5", "e8", "e9", "e10", "e12", "e15", "error code", "may error", "error lumalabas", "anong ibig sabihin ng error"],
    response: "🔴 **Error Code Detected**\n\nNarito ang pinaka-karaniwang Cignal error codes at ang kanilang kahulugan:\n\n| Code | Kahulugan |\n|------|----------|\n| E1/E2/E11 | Smart Card issue |\n| E4/E6/E14 | Subscription expired |\n| E7/E13 | CAM/Module error |\n| E16 | Dish misalignment |\n| E3/E5 | Signal encoding issue |\n| E8–E12 | Hardware/firmware fault |\n\nI-type ang exact error code (hal. *E1*, *E14*) para makakuha ng mas detalyadong gabay. O mag-file ng ticket para sa tulong ng aming support team. 👇",
    quickReplies: [
      { label: "E1/E2/E11", value: "e1" },
      { label: "E4/E6/E14", value: "e4" },
      { label: "E7/E13", value: "e7" },
      { label: "E16", value: "e16" },
    ],
    actions: [
      { label: "File a Ticket", icon: "ticket", path: "/user/report-problem" },
    ],
  },

  // ── SIGNAL ISSUES ──────────────────────────────────────────────
  {
    patterns: ["walang signal", "no signal", "signal loss", "nawalan ng signal", "wala signal", "signal wala", "black screen", "itim ang screen", "blank screen", "wala sa screen"],
    response: "📡 **Walang Signal (No Signal)**\n\nIto ang isa sa pinaka-karaniwang problema. Subukan ang mga sumusunod:\n\n**Hakbang 1 — Hard Reset (pinaka-epektibo)**\n→ I-unplug ang power cord ng decoder.\n→ Hintayin ng **30 segundo**.\n→ I-plug ulit at hintayin ng 5 minuto.\n\n**Hakbang 2 — I-check ang mga koneksyon**\n→ Siguraduhing matibay ang lahat ng cable (coaxial, HDMI/AV).\n→ Tingnan kung may sira o kulot na cable.\n\n**Hakbang 3 — I-check ang dish**\n→ Tingnan kung may nakaharang sa satellite dish (sanga, ibon, etc.).\n→ Kung bagyo kamakailan — maaaring nag-aalis ang dish.\n\n**Hakbang 4 — I-check ang subscription**\n→ Kung expired na ang load, ito ang dahilan ng blank screen.\n\nKung wala pa ring signal pagkatapos ng lahat ng hakbang: 👇",
    quickReplies: [
      { label: "📡 Check subscription", value: "paano mag-load" },
      { label: "🔧 Request technician", value: "kailangan ng technician" },
    ],
    actions: [
      { label: "File a Ticket", icon: "ticket", path: "/user/report-problem" },
      { label: "Request Technician", icon: "tech", path: "/user/technician-request" },
    ],
  },
  {
    patterns: ["mahina signal", "weak signal", "mababa signal", "signal mababa", "poor signal", "bad signal", "paulit ulit nag-aaway", "intermittent"],
    response: "📡 **Mahina / Intermittent Signal**\n\nAng mahinang signal ay karaniwang sanhi ng:\n• **LNB degradation** — ang LNB sa dish ay maaaring kailangan nang palitan\n• **Cable moisture** — may tubig na pumasok sa coaxial cable\n• **Loose connection** — hindi masyadong matibay ang mga koneksyon\n\n**Paano i-test:**\n1. Kung maayos ang signal sa magandang panahon pero mababa sa ulan → LNB issue.\n2. Kung intermittent kahit magandang panahon → cable o connector issue.\n3. I-check ang signal strength: **Menu → Signal Status** (dapat 70%+ ang strength at quality).\n\nKung wala kang access sa signal meter o patuloy ang problema: 👇",
    actions: [
      { label: "Request Technician", icon: "tech", path: "/user/technician-request" },
      { label: "File a Ticket", icon: "ticket", path: "/user/report-problem" },
    ],
  },

  // ── CHANNEL ISSUES ─────────────────────────────────────────────
  {
    patterns: ["nawala channel", "missing channel", "wala channel", "hindi mahanap ang channel", "channels missing", "wala sa guide"],
    response: "📺 **Nawala ang mga Channel**\n\nKung biglang nawala ang isa o higit pang channels:\n\n**Hakbang 1 — Channel Scan**\n→ Menu → Installation → Auto Search / Channel Scan.\n→ Hintayin ng buong scan (5–10 minuto).\n\n**Hakbang 2 — Hard Reset**\n→ I-unplug ang decoder ng 30 segundo.\n→ I-plug ulit at i-scan ulit ang channels.\n\n**Hakbang 3 — I-check ang subscription**\n→ Ang ilang channels ay naka-lock sa mas mataas na subscription tier.\n→ Kung Premium channels ang nawala — i-check kung aktibo pa ang subscription.\n\n**Tandaan:** Ang ilang channels ay nagpapalit ng frequency o nag-migrate — maaaring kailangang mag-update ng channel list.",
    quickReplies: [
      { label: "💳 Check subscription", value: "check subscription" },
      { label: "🎫 File a ticket", value: "mag-file ng ticket" },
    ],
  },
  {
    patterns: ["nag-freeze", "freezing", "nakatigil", "bitin", "pixelated", "nag-pixelate", "hirap lumabas ang channel", "matagal mag-load"],
    response: "📺 **Frozen / Pixelated Channels**\n\nAng pag-freeze o pag-pixelate ng channel ay karaniwang sanhi ng:\n• Mahinang signal (lalo na sa ulan)\n• Cable micro-cracks o damaged connectors\n• Overheating ng decoder\n\n**Solusyon:**\n1. I-hard reset ang decoder (unplug 30 sec).\n2. Siguraduhing may ventilation ang decoder — huwag itago sa saradong cabinet.\n3. I-check ang coaxial cable connections sa likod ng decoder at sa dish.\n4. Kung sa ulan lang nangyayari — ito ay LNB o cable sealing issue.\n\nKung patuloy ang problema pagkatapos ng 2 na pagsubok: 👇",
    actions: [
      { label: "Request Technician", icon: "tech", path: "/user/technician-request" },
      { label: "File a Ticket", icon: "ticket", path: "/user/report-problem" },
    ],
  },

  // ── NO PICTURE / NO AUDIO ──────────────────────────────────────
  {
    patterns: ["walang picture", "no picture", "no video", "walang video", "sound lang walang picture", "audio lang"],
    response: "🖥️ **May Audio pero Walang Picture**\n\nIto ay halos palaging isang **HDMI cable problem** — hindi signal issue.\n\n**Gawin ito:**\n1. I-unplug at i-plug ulit ang HDMI cable sa decoder at TV.\n2. Subukan ang ibang HDMI port ng TV.\n3. Subukan ang ibang HDMI cable (kung mayroon).\n4. Kung walang HDMI — i-check ang AV (Red/White/Yellow) connections.\n5. I-check ang TV input source — siguraduhing tama ang piniling HDMI port.\n\n**Tip:** 61% ng 'no picture' issues ay naresolba lang sa pag-swap ng HDMI cable. 😊",
    quickReplies: [
      { label: "🎫 Hindi pa rin gumagana", value: "mag-file ng ticket" },
    ],
    actions: [
      { label: "File a Ticket", icon: "ticket", path: "/user/report-problem" },
    ],
  },
  {
    patterns: ["walang tunog", "no sound", "walang audio", "patay ang audio", "muted", "hindi marinig", "sound problem"],
    response: "🔊 **Walang Tunog / No Audio**\n\n**Hakbang:**\n1. I-check kung hindi mute ang TV at decoder.\n2. Settings → Audio → siguraduhing **Stereo** ang output mode (hindi Dolby Digital kung hindi supported ng TV).\n3. I-try ang ibang channel — kung may audio sa iba, subscription tier issue ito.\n4. I-unplug at i-plug ulit ang audio cables (HDMI o AV).\n5. Hard reset: unplug decoder ng 30 segundo.\n\nKung missing ang audio sa isang specific channel lang — normal ito paminsan-minsan at maaaring server-side ng Cignal ang problema.",
    quickReplies: [
      { label: "🎫 File a ticket", value: "mag-file ng ticket" },
    ],
  },

  // ── BOX HARDWARE ───────────────────────────────────────────────
  {
    patterns: ["hindi nag-on", "ayaw mag-on", "hindi bumubukas", "patay ang decoder", "hindi nag-start", "not turning on", "dead box", "hindi gumagana ang box", "sira ang box"],
    response: "📦 **Hindi Nag-o-on ang Decoder**\n\n**Subukan ito step by step:**\n\n**1. Power check**\n→ Siguraduhing plugged in ang decoder.\n→ Subukan ang ibang outlet.\n→ I-check kung may power ang extension cord/surge protector.\n\n**2. Front panel reset**\n→ I-press ang power button sa harap ng decoder ng 10 segundo.\n\n**3. I-check ang indicator light**\n→ Kung walang kahit anong ilaw — likely power supply issue.\n→ Kung may ilaw pero walang output sa TV — HDMI/video issue.\n\n**4. Cooldown**\n→ Pag-overheated ang decoder, hintayin ng 30 minuto bago i-on ulit.\n\nKung talagang hindi na nag-o-on pagkatapos ng lahat ng hakbang — kailangan na ng physical inspection: 👇",
    actions: [
      { label: "Request Technician", icon: "tech", path: "/user/technician-request" },
      { label: "File a Ticket", icon: "ticket", path: "/user/report-problem" },
    ],
  },
  {
    patterns: ["nag-rerestart", "nagre-restart", "biglang nag-off", "nagsasara", "bumabalik sa simula", "keeps restarting", "reboot loop"],
    response: "🔄 **Decoder Keeps Restarting / Rebooting**\n\nAng paulit-ulit na pag-restart ay karaniwang sanhi ng:\n• **Firmware corruption** — kailangang i-update o i-reflash ang firmware\n• **Power supply problem** — hindi sapat ang kuryente para sa decoder\n• **Overheating** — nag-o-overheat ang internal components\n\n**Hakbang:**\n1. Alisin sa extension cord — direkta sa wall outlet i-plug.\n2. Siguraduhing may ventilation ang decoder — huwag takpan.\n3. Hayaang malamig ng 30 minuto (kung mainit).\n4. Kung nag-update kamakailan at nagsimulang mag-restart — possible firmware issue.\n\nKung patuloy ang restarting — kailangan ng technical inspection: 👇",
    actions: [
      { label: "Request Technician", icon: "tech", path: "/user/technician-request" },
      { label: "File a Ticket", icon: "ticket", path: "/user/report-problem" },
    ],
  },
  {
    patterns: ["remote", "ayaw gumana ng remote", "hindi gumagana ang remote", "patay na remote", "remote problem", "wala effect ang remote"],
    response: "🎮 **Remote Control Hindi Gumagana**\n\n**Subukan ito:**\n1. **Palitan ang batteries** — ito ang #1 dahilan ng hindi gumaganang remote.\n2. I-point nang direkta ang remote sa IR sensor ng decoder (karaniwang sa harap).\n3. I-clean ang IR sensor ng decoder gamit ang tuyong tela.\n4. Subukan ang **front panel buttons** ng decoder — kung gumagana ito, remote lang ang problema.\n5. I-pair ulit ang remote: tingnan ang manual ng inyong box model para sa pairing procedure.\n\n**Tip:** Kung may mobile phone, gamitin ang camera app — i-aim ang remote dito at pindutin ang button. Kung makikita mo ang flashing light sa screen, gumagana pa ang remote.",
    quickReplies: [
      { label: "🎫 Kailangan pa ng tulong", value: "mag-file ng ticket" },
    ],
  },

  // ── LOAD / SUBSCRIPTION ────────────────────────────────────────
  {
    patterns: ["paano mag-load", "how to load", "mag-load", "gusto mag-load", "i-load", "remote load", "load request", "pabayad", "prepaid"],
    response: "💳 **Paano Mag-Load ng Cignal Account**\n\nSa CignalCare+, maaari kang mag-load online gamit ang aming **Remote Load** feature!\n\n**Mga Available na Plans:**\n• Load 200 — Basic channels\n• Load 300 — Standard\n• Load 450 — Standard+\n• Load 500 — Premium\n• Load 600 — Premium+\n• Load 800 — All-in\n• Load 1000 — All-in Premium\n\n**Payment Methods:** GCash, Maya, BDO, BPI, Cash\n\n**Paano:**\n1. Pumunta sa **Remote Load** page.\n2. Piliin ang plano at payment method.\n3. I-upload ang receipt/proof of payment.\n4. Ihintay ang approval ng admin (karaniwang 30 minuto hanggang 2 oras).\n5. Makakatanggap ka ng notification pagka-approve! 🎉",
    actions: [
      { label: "Go to Remote Load", icon: "load", path: "/user/load-request" },
    ],
  },
  {
    patterns: ["magkano", "how much", "presyo", "price", "bayad", "halaga", "anong plan", "ano ang plans", "available plans"],
    response: "💰 **Cignal Prepaid Plans — Presyo at Validity**\n\n| Plan | Halaga | Validity |\n|------|--------|----------|\n| Load 200 | ₱200 | 30 days |\n| Load 300 | ₱300 | 30 days |\n| Load 450 | ₱450 | 30 days |\n| Load 500 | ₱500 | 30 days |\n| Load 600 | ₱600 | 30 days |\n| Load 800 | ₱800 | 30 days |\n| Load 1000 | ₱1,000 | 30 days |\n\nLahat ng plans ay may **30-day validity**. Para mag-load, pumunta sa Remote Load page! 👇",
    actions: [
      { label: "Go to Remote Load", icon: "load", path: "/user/load-request" },
    ],
  },
  {
    patterns: ["check subscription", "check balance", "kailan mag-expire", "kelan mauubos", "ilang araw na lang", "aktibo pa ba"],
    response: "📋 **I-check ang inyong Subscription Status**\n\nMaaari mong tingnan ang status ng inyong account sa pamamagitan ng:\n\n1. **My Account page** — dito makikita ang inyong account details, load history, at expiry date.\n2. **Sa decoder mismo** — Menu → Account Information → Subscription Status.\n3. **Kung E4/E6/E14 ang lumalabas** — ito ay kumpirmasyon na expired na ang inyong subscription.\n\nKung gusto mong i-renew agad: 👇",
    actions: [
      { label: "Go to Remote Load", icon: "load", path: "/user/load-request" },
      { label: "My Account", icon: "ticket", path: "/user/retrieve-info" },
    ],
  },

  // ── FILE TICKET / TECHNICIAN ───────────────────────────────────
  {
    patterns: ["mag-file ng ticket", "file ticket", "ireport", "report problem", "gusto mag-report", "saan mag-report"],
    response: "🎫 **Paano Mag-File ng Support Ticket**\n\nMadali lang mag-file ng ticket sa CignalCare+!\n\n1. Pumunta sa **Report a Problem** page.\n2. Piliin ang kategorya ng problema (Signal, Billing, Technical, etc.).\n3. Ilarawan ang problema sa detalye — kasama ang error codes kung mayroon.\n4. I-submit at makakakuha ng ticket number.\n5. Maaari mong i-track ang status sa **My Tickets** page.\n\n**Status flow:** Received → Under Review → Attending → Completed\n\nKukontak kayo ng aming support team sa lalong madaling panahon! 😊",
    actions: [
      { label: "File a Ticket", icon: "ticket", path: "/user/report-problem" },
      { label: "View My Tickets", icon: "ticket", path: "/user/tickets" },
    ],
  },
  {
    patterns: ["kailangan ng technician", "request technician", "technician", "mangagawa", "punta dito", "house visit", "on-site", "ayusin ng tao", "sira talaga"],
    response: "🔧 **Mag-Request ng Technician**\n\nKung kailangan ng personal na pagbisita ng aming technician:\n\n1. Pumunta sa **Request Technician** page.\n2. I-fill out ang inyong address, landmark, at contact number.\n3. Piliin ang uri ng serbisyo at preferred na petsa/oras.\n4. I-submit ang request.\n\n**Mga sineserbisyuhan na lugar:**\n📍 Balayan • Calaca • Lian • Calatagan • Nasugbu • Lemery\n\n**Status:** Received → Under Review → Attending → Completed\n\n⚠️ Ang technician requests ay available sa loob ng **service hours (8AM–5PM, Lunes–Sabado)**.",
    actions: [
      { label: "Request Technician", icon: "tech", path: "/user/technician-request" },
    ],
  },

  // ── WEATHER / RAIN ─────────────────────────────────────────────
  {
    patterns: ["umuulan", "dahil sa ulan", "bagyo", "habagat", "weather", "panahon", "mahangin"],
    response: "🌧️ **Signal Issue Dahil sa Ulan / Bagyo**\n\nNormal lang na mababa o mawala ang signal sa matinding ulan o bagyo — ito ay tinatawag na **Rain Fade**.\n\n**Ano ang dapat gawin:**\n• **Huwag mag-panic** — babalik ang signal pagkatapos ng ulan.\n• Huwag subukang i-adjust ang dish sa panahon ng bagyo.\n• Kung nawalan ng signal nang matagal pagkatapos ng bagyo, maaaring nag-aalis ang dish.\n\n**Kung 24 oras na after the storm at wala pa ring signal:**\nMaaaring nag-shift ang dish alignment — kailangan ng technician para i-realign. 👇",
    quickReplies: [
      { label: "📡 Walang signal pa rin", value: "walang signal" },
    ],
    actions: [
      { label: "Request Technician", icon: "tech", path: "/user/technician-request" },
    ],
  },

  // ── COVERAGE AREA ──────────────────────────────────────────────
  {
    patterns: ["saan kayo nagse-serve", "coverage", "lugar", "area", "balayan", "calaca", "lian", "calatagan", "nasugbu", "lemery", "covered ba"],
    response: "📍 **Coverage Areas ng Descallar Satellite Services**\n\nSineserbisyuhan namin ang mga sumusunod na lugar sa **Batangas**:\n\n• 📍 **Balayan**\n• 📍 **Calaca**\n• 📍 **Lian**\n• 📍 **Calatagan**\n• 📍 **Nasugbu**\n• 📍 **Lemery**\n\nKung hindi ka saklaw ng aming service area, mangyaring makipag-ugnayan sa aming opisina para sa karagdagang impormasyon.",
  },

  // ── CONTACT / OFFICE ───────────────────────────────────────────
  {
    patterns: ["contact", "numero", "phone number", "opisina", "address ng opisina", "how to contact", "makipag-ugnayan"],
    response: "📞 **Makipag-ugnayan sa Descallar Satellite Services**\n\nPara sa mga katanungan at alalahanin:\n\n• 🎫 **File a Ticket** — para sa technical at billing issues\n• 🔧 **Request Technician** — para sa on-site visits\n• 💳 **Remote Load** — para sa subscription renewal\n\nMaaari mo ring makita ang lahat ng iyong open tickets at requests sa **My Tickets** page.\n\nOkay ka lang kausapin ng aming support team anumang oras sa loob ng business hours (8AM–5PM)! 😊",
    actions: [
      { label: "File a Ticket", icon: "ticket", path: "/user/report-problem" },
    ],
  },

  // ── WHAT CAN YOU DO ────────────────────────────────────────────
  {
    patterns: ["ano kaya mo", "what can you do", "tulong", "help", "tulungan mo ako", "ano ang magagawa mo", "saan ka makakatulong"],
    response: "🤖 **Kaya Naming Tulungan Kayo!**\n\nAko si CignalBot at kaya kong sagutin ang mga tanong tungkol sa:\n\n📡 **Signal & Reception** — No signal, weak signal, rain fade\n📺 **Channel Issues** — Missing channels, frozen, pixelated\n🔴 **Error Codes** — E1 hanggang E16 at iba pa\n📦 **Hardware** — Box not turning on, restarting, remote issues\n💳 **Load & Subscription** — Paano mag-load, plan prices, expiry\n🎫 **Support** — Paano mag-file ng ticket o tech request\n\nI-type lang ang inyong problema at tutulungan ko kayo! 😊",
    quickReplies: [
      { label: "📡 Signal issue", value: "walang signal" },
      { label: "🔴 Error code", value: "may error code" },
      { label: "💳 Mag-load", value: "paano mag-load" },
      { label: "🔧 Kailangan ng tech", value: "kailangan ng technician" },
    ],
  },

  // ── THANKS / GOODBYE ───────────────────────────────────────────
  {
    patterns: ["salamat", "thank you", "thanks", "ok na", "ayos na", "naayos na", "solved", "gumana na", "sige", "bye", "goodbye", "ingat"],
    response: "😊 **Maayos na! Nagagalak ako na nakatulong!**\n\nKung may ibang katanungan o problema ka ulit, huwag kang mag-atubiling magtanong. Nandito lang kami palagi para sa inyo! 🛰️\n\n*— CignalBot, CignalCare+*",
  },
];

// ─────────────────────────────────────────────────────────────────────────────
// PATTERN MATCHING ENGINE
// ─────────────────────────────────────────────────────────────────────────────
function matchRule(input: string): BotRule | null {
  const normalized = input.toLowerCase().trim();
  // Score each rule by how many patterns match
  let bestRule: BotRule | null = null;
  let bestScore = 0;

  for (const rule of RULES) {
    let score = 0;
    for (const pattern of rule.patterns) {
      if (normalized.includes(pattern.toLowerCase())) {
        // Longer pattern = more specific = higher score
        score += pattern.length;
      }
    }
    if (score > bestScore) {
      bestScore = score;
      bestRule = rule;
    }
  }
  return bestScore > 0 ? bestRule : null;
}

const FALLBACK_RESPONSE = "Pasensya na, hindi ko lubos na naiintindihan ang iyong mensahe. 😅\n\nSubukan mo itong i-rephrase, o piliin ang isa sa mga kategorya sa ibaba para mas makatulong ako:";
const FALLBACK_QUICK_REPLIES: QuickReply[] = [
  { label: "📡 Walang signal", value: "walang signal" },
  { label: "🔴 Error code", value: "may error code" },
  { label: "📦 Box problem", value: "box hindi nag-o-on" },
  { label: "💳 Mag-load", value: "paano mag-load" },
  { label: "🎫 File a ticket", value: "mag-file ng ticket" },
  { label: "🔧 Request technician", value: "kailangan ng technician" },
];

// ─────────────────────────────────────────────────────────────────────────────
// MARKDOWN-LITE RENDERER
// ─────────────────────────────────────────────────────────────────────────────
function renderText(text: string) {
  const lines = text.split("\n");
  return lines.map((line, i) => {
    // Bold: **text**
    const parts = line.split(/(\*\*[^*]+\*\*)/g).map((part, j) => {
      if (part.startsWith("**") && part.endsWith("**")) {
        return <strong key={j}>{part.slice(2, -2)}</strong>;
      }
      return part;
    });

    // Table row
    if (line.startsWith("|") && line.endsWith("|")) {
      const cells = line.split("|").filter((c) => c.trim() !== "");
      const isSeparator = cells.every((c) => /^[-: ]+$/.test(c));
      if (isSeparator) return null;
      return (
        <div key={i} className="flex gap-1 text-xs my-0.5">
          {cells.map((cell, j) => (
            <span key={j} className="flex-1 min-w-0 truncate">{cell.trim()}</span>
          ))}
        </div>
      );
    }

    // Arrow bullets: →
    if (line.startsWith("→")) {
      return (
        <div key={i} className="flex items-start gap-1.5 ml-3 my-0.5">
          <span className="text-[#cc0000] flex-shrink-0 mt-0.5">→</span>
          <span>{parts.slice(1)}</span>
        </div>
      );
    }

    // Bullet: •
    if (line.startsWith("•")) {
      return (
        <div key={i} className="flex items-start gap-1.5 ml-1 my-0.5">
          <span className="text-[#cc0000] flex-shrink-0 mt-0.5">•</span>
          <span>{parts.slice(1)}</span>
        </div>
      );
    }

    // Empty line
    if (!line.trim()) return <div key={i} className="h-1.5" />;

    return <div key={i} className="leading-relaxed">{parts}</div>;
  });
}

// ─────────────────────────────────────────────────────────────────────────────
// ACTION ICON MAP
// ─────────────────────────────────────────────────────────────────────────────
const ACTION_ICONS = {
  ticket: FileText,
  tech:   Wrench,
  load:   Smartphone,
};
const ACTION_COLORS = {
  ticket: "bg-red-600 hover:bg-red-700",
  tech:   "bg-slate-700 hover:bg-slate-800",
  load:   "bg-emerald-600 hover:bg-emerald-700",
};

// ─────────────────────────────────────────────────────────────────────────────
// MAIN COMPONENT
// ─────────────────────────────────────────────────────────────────────────────
let msgIdCounter = 100;
function nextId() { return ++msgIdCounter; }

export function CignalBot() {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const [minimized, setMinimized] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef  = useRef<HTMLInputElement>(null);

  // Initialize with welcome message
  useEffect(() => {
    setMessages([
      {
        id: nextId(),
        from: "bot",
        text: "Magandang araw! 👋 Ako si **CignalBot**, ang inyong AI assistant para sa Cignal TV support.\n\nAno ang maitutulong ko sa inyo?",
        quickReplies: [
          { label: "📡 Walang signal", value: "walang signal" },
          { label: "🔴 Error code", value: "may error code" },
          { label: "📦 Box problem", value: "box hindi nag-o-on" },
          { label: "💳 Mag-load", value: "paano mag-load" },
        ],
        timestamp: new Date(),
      },
    ]);
  }, []);

  // Scroll to bottom on new message
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, typing]);

  // Focus input when chat opens
  useEffect(() => {
    if (open && !minimized) {
      setTimeout(() => inputRef.current?.focus(), 300);
    }
  }, [open, minimized]);

  const sendMessage = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    setInput("");

    // Add user message
    const userMsg: ChatMessage = {
      id: nextId(),
      from: "user",
      text: trimmed,
      timestamp: new Date(),
    };
    setMessages((prev) => [...prev, userMsg]);

    // Simulate typing delay
    setTyping(true);
    const delay = 800 + Math.random() * 700;
    setTimeout(() => {
      setTyping(false);
      const rule = matchRule(trimmed);
      const botMsg: ChatMessage = {
        id: nextId(),
        from: "bot",
        text:         rule ? rule.response        : FALLBACK_RESPONSE,
        quickReplies: rule ? rule.quickReplies    : FALLBACK_QUICK_REPLIES,
        actions:      rule ? rule.actions         : undefined,
        timestamp:    new Date(),
      };
      setMessages((prev) => [...prev, botMsg]);
    }, delay);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage(input);
    }
  };

  const resetChat = () => {
    setMessages([
      {
        id: nextId(),
        from: "bot",
        text: "Magandang araw ulit! 😊 Na-reset na ang aming conversation. Ano ang maitutulong ko sa inyo?",
        quickReplies: [
          { label: "📡 Walang signal", value: "walang signal" },
          { label: "🔴 Error code", value: "may error code" },
          { label: "📦 Box problem", value: "box hindi nag-o-on" },
          { label: "💳 Mag-load", value: "paano mag-load" },
        ],
        timestamp: new Date(),
      },
    ]);
  };

  const unreadCount = 0; // could be wired to store later

  return (
    <>
      {/* ── CHAT WINDOW ─────────────────────────────────────────── */}
      <AnimatePresence>
        {open && (
          <motion.div
            key="chat-window"
            initial={{ opacity: 0, y: 32, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 32, scale: 0.92 }}
            transition={{ type: "spring", stiffness: 380, damping: 30 }}
            className="fixed bottom-24 right-5 z-50 w-[360px] max-w-[calc(100vw-24px)] rounded-3xl shadow-2xl border border-gray-200 overflow-hidden flex flex-col"
            style={{ maxHeight: "min(600px, calc(100vh - 120px))" }}
          >
            {/* Header */}
            <div className="bg-gradient-to-r from-[#cc0000] to-[#880000] px-4 py-3 flex items-center gap-3 flex-shrink-0">
              <div className="w-9 h-9 rounded-xl bg-white/20 flex items-center justify-center flex-shrink-0">
                <BrainCircuit size={18} className="text-white" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-white font-bold text-sm leading-tight">CignalBot</p>
                <div className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse" />
                  <p className="text-red-100 text-xs">AI-Powered · Online</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={resetChat}
                  title="Reset chat"
                  className="w-7 h-7 rounded-lg bg-white/10 hover:bg-white/25 flex items-center justify-center transition text-white"
                >
                  <RotateCcw size={13} />
                </button>
                <button
                  onClick={() => setMinimized(!minimized)}
                  title="Minimize"
                  className="w-7 h-7 rounded-lg bg-white/10 hover:bg-white/25 flex items-center justify-center transition text-white"
                >
                  <ChevronDown size={14} className={`transition-transform ${minimized ? "rotate-180" : ""}`} />
                </button>
                <button
                  onClick={() => setOpen(false)}
                  title="Close"
                  className="w-7 h-7 rounded-lg bg-white/10 hover:bg-white/25 flex items-center justify-center transition text-white"
                >
                  <X size={14} />
                </button>
              </div>
            </div>

            {/* Body — collapsible */}
            <AnimatePresence initial={false}>
              {!minimized && (
                <motion.div
                  key="body"
                  initial={{ height: 0 }}
                  animate={{ height: "auto" }}
                  exit={{ height: 0 }}
                  transition={{ duration: 0.25, ease: "easeInOut" }}
                  className="overflow-hidden flex flex-col"
                  style={{ maxHeight: "calc(min(600px, calc(100vh - 120px)) - 64px)" }}
                >
                  {/* Messages */}
                  <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4 bg-gray-50"
                       style={{ maxHeight: "420px" }}>
                    {messages.map((msg) => (
                      <div key={msg.id}>
                        {/* Bubble */}
                        <div className={`flex items-end gap-2 ${msg.from === "user" ? "flex-row-reverse" : ""}`}>
                          {msg.from === "bot" && (
                            <div className="w-7 h-7 rounded-full bg-gradient-to-br from-[#cc0000] to-[#880000] flex items-center justify-center flex-shrink-0 mb-1">
                              <Satellite size={12} className="text-white" />
                            </div>
                          )}
                          <div
                            className={`max-w-[82%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed shadow-sm ${
                              msg.from === "user"
                                ? "bg-[#cc0000] text-white rounded-br-sm"
                                : "bg-white text-gray-800 border border-gray-100 rounded-bl-sm"
                            }`}
                          >
                            {msg.from === "bot"
                              ? <div className="space-y-0.5">{renderText(msg.text)}</div>
                              : msg.text
                            }
                          </div>
                        </div>

                        {/* Quick replies */}
                        {msg.from === "bot" && msg.quickReplies && msg.quickReplies.length > 0 && (
                          <div className="flex flex-wrap gap-1.5 mt-2 ml-9">
                            {msg.quickReplies.map((qr) => (
                              <button
                                key={qr.value}
                                onClick={() => sendMessage(qr.value)}
                                className="text-xs px-3 py-1.5 rounded-full border border-red-200 bg-white text-[#cc0000] hover:bg-red-50 hover:border-red-400 transition-colors font-medium"
                              >
                                {qr.label}
                              </button>
                            ))}
                          </div>
                        )}

                        {/* Action buttons */}
                        {msg.from === "bot" && msg.actions && msg.actions.length > 0 && (
                          <div className="flex flex-wrap gap-1.5 mt-2 ml-9">
                            {msg.actions.map((action) => {
                              const Icon = ACTION_ICONS[action.icon];
                              return (
                                <button
                                  key={action.path}
                                  onClick={() => { navigate(action.path); setOpen(false); }}
                                  className={`flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full text-white font-semibold transition-colors shadow-sm ${ACTION_COLORS[action.icon]}`}
                                >
                                  <Icon size={11} />
                                  {action.label}
                                </button>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    ))}

                    {/* Typing indicator */}
                    {typing && (
                      <div className="flex items-end gap-2">
                        <div className="w-7 h-7 rounded-full bg-gradient-to-br from-[#cc0000] to-[#880000] flex items-center justify-center flex-shrink-0 mb-1">
                          <Satellite size={12} className="text-white" />
                        </div>
                        <div className="bg-white border border-gray-100 rounded-2xl rounded-bl-sm px-4 py-3 shadow-sm">
                          <div className="flex items-center gap-1">
                            <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                            <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                            <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
                          </div>
                        </div>
                      </div>
                    )}

                    <div ref={bottomRef} />
                  </div>

                  {/* Input bar */}
                  <div className="bg-white border-t border-gray-100 px-3 py-3 flex items-center gap-2 flex-shrink-0">
                    <input
                      ref={inputRef}
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      onKeyDown={handleKeyDown}
                      placeholder="I-type ang iyong problema..."
                      className="flex-1 bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-xs outline-none focus:border-[#cc0000] focus:ring-1 focus:ring-red-100 transition-colors"
                      disabled={typing}
                    />
                    <button
                      onClick={() => sendMessage(input)}
                      disabled={!input.trim() || typing}
                      className="w-9 h-9 rounded-xl bg-[#cc0000] hover:bg-[#aa0000] disabled:bg-gray-300 disabled:cursor-not-allowed text-white flex items-center justify-center transition-colors flex-shrink-0"
                    >
                      <Send size={14} />
                    </button>
                  </div>

                  {/* Footer */}
                  <div className="bg-white px-4 pb-3 flex items-center justify-center gap-1.5 border-t border-gray-50">
                    <BrainCircuit size={9} className="text-gray-300" />
                    <p className="text-gray-300" style={{ fontSize: "9px" }}>
                      CignalBot uses rule-based AI · Responses may not cover all cases
                    </p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── FLOATING BUBBLE ──────────────────────────────────────── */}
      <motion.button
        onClick={() => setOpen(!open)}
        className="fixed bottom-5 right-5 z-50 w-14 h-14 rounded-full bg-gradient-to-br from-[#cc0000] to-[#880000] text-white shadow-lg flex items-center justify-center"
        whileHover={{ scale: 1.08 }}
        whileTap={{ scale: 0.94 }}
        title="Chat with CignalBot"
      >
        <AnimatePresence mode="wait">
          {open ? (
            <motion.div key="x" initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }} transition={{ duration: 0.18 }}>
              <X size={22} />
            </motion.div>
          ) : (
            <motion.div key="chat" initial={{ rotate: 90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: -90, opacity: 0 }} transition={{ duration: 0.18 }}>
              <MessageCircle size={22} />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Pulse ring */}
        {!open && (
          <span className="absolute inset-0 rounded-full bg-[#cc0000] animate-ping opacity-20 pointer-events-none" />
        )}

        {/* Unread badge (future use) */}
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 w-5 h-5 bg-yellow-400 text-gray-900 rounded-full text-[9px] font-black flex items-center justify-center">
            {unreadCount}
          </span>
        )}
      </motion.button>
    </>
  );
}

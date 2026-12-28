/* AGAY × MICA: the only file you need for words, links and switches.
   Text is always rendered as plain text, so quotes and symbols are safe. */
window.POCKET_CONFIG = {
  APP_TITLE: "AGAY × MICA",
  EDITION_TAG: "NO. 27 / 4",
  MY_NAME: "Agay",
  HER_NAME: "Mica",
  WHATSAPP_NUMBER: "6285693934904",

  FAVORITE_SONG_TITLE: "What More Can I Say",
  FAVORITE_SONG_ARTIST: "The Nantions",
  FAVORITE_SONG_SPOTIFY_URL: "",          // empty = open a Spotify search for title + artist
  SPOTIFY_TRACK_ID: "",                   // fill in to show the Spotify player
  LOCAL_SONG_ENABLED: false,              // true only after uploading ./assets/audio/song.mp3
  LOCAL_SONG_PATH: "./assets/audio/song.mp3",
  SPOTIFY_BLEND_URL: "https://open.spotify.com/blend/taste-match/a276cd6abba8acf4?si=DxLKB54vQEycIcuHBMtktA&fallback=getapp&blendDecoration=5f9c38d2",
  RADIO_SECRET_FREQ: 102.7,

  THEMES: [
    { id: "oat", name: "Oat Latte", chrome: "#EFE5D8" },
    { id: "campfire", name: "Campfire Night", chrome: "#241C18" },
    { id: "matcha", name: "Matcha Atelier", chrome: "#DDE2D6" }
  ],

  PARCEL: {
    tag: "FOR MICA",
    title: "A small parcel, handled with care.",
    warning: "warning: opening this box may cause senyum-senyum sendiri.",
    hint: "geser pitanya, atau tap bintangnya",
    opened: "there you are."
  },

  HOME: {
    greetings: { morning: "Good morning, Mica.", afternoon: "Good afternoon, Mica.", evening: "Good evening, Mica." },
    lines: {
      morning: ["minum air dulu, mica. then we talk.", "bangunnya pelan-pelan aja. the world can wait five minutes."],
      afternoon: ["today's forecast: 70% ngantuk, 30% butuh kopi susu, 100% masih lucu.", "udah makan siang beneran, atau cuma ngemil dengan percaya diri?"],
      evening: ["hari ini udah cukup. kamu juga.", "lampunya sengaja aku redupin. sini, duduk dulu."]
    },
    heroCaption: "mood: slightly pouty, holding a torch just for you.",
    modules: [
      { id: "bear", no: "01", code: "CORNER.BEAR", title: "The café window", note: "he waves with his eyes", art: "teddy" },
      { id: "box", no: "02", code: "BLIND.BOX", title: "Brass claw showcase", note: "enam teman, satu rahasia", art: "fig-02" },
      { id: "receipt", no: "03", code: "CAFE.RECEIPT", title: "The ticket press", note: "pesan date, dapat struk", art: "latte" },
      { id: "desk", no: "04", code: "SECRET.DESK", title: "Three small curios", note: "boleh dipegang semua", art: "books" },
      { id: "vinyl", no: "05", code: "VINYL.BLEND", title: "Our side A, side B", note: "one song, one QR", art: "vinyl" },
      { id: "log", no: "06", code: "DIARY.LOG", title: "The linen note", note: "langsung sampai ke Agay", art: "button" }
    ],
    footer: "made slowly by Agay, for exactly one person.",
    replay: "unwrap it again"
  },

  BEAR: {
    title: "The café window",
    intro: "Usap kepalanya. He pretends not to like it.",
    phases: { dawn: "DAWN", morning: "MORNING", day: "DAY", golden: "GOLDEN HOUR", night: "NIGHT" },
    idle: {
      dawn: "kamu bangun jam segini? respect. atau belum tidur?",
      morning: "table for two, by the window. aku udah tag kursinya.",
      day: "siang-siang gini enaknya duduk yang ada AC-nya.",
      golden: "the light is doing its thing. kamu juga.",
      night: "obornya aku nyalain terus, biar kamu gampang nemu aku."
    },
    pat: [
      "hmm. fine. lima menit lagi.",
      "jangan berhenti. i mean, terserah sih.",
      "this is not a smile. ini cuma pencahayaan.",
      "telinga kiri sedikit. yes. there.",
      "reputasiku sebagai beruang serius: selesai."
    ],
    latte: [
      "extra Biscoff. karena kamu nggak pernah setengah-setengah.",
      "masih panas. tiup dulu, jangan sok kuat.",
      "kopi susu solves 80% of things. sisanya tidur."
    ],
    cookie: [
      "satu buat aku, satu buat kamu, sisanya kita debatin.",
      "crumbs on the overalls. worth it.",
      "ini bukan ngemil, ini quality control."
    ],
    latteLabel: "Biscoff latte",
    cookieLabel: "Choco cookie",
    propsTitle: "Dress the corner",
    props: [
      { id: "glasses", label: "Glasses" },
      { id: "bow", label: "Bow pin" },
      { id: "books", label: "Books" },
      { id: "hibiscus", label: "Hibiscus" },
      { id: "star", label: "Star badge" },
      { id: "cloud", label: "Rain cloud" }
    ],
    polaroid: {
      title: "Secret Polaroid",
      caption: "corner table, 100% affection",
      note: "He finally admitted it: you are his favourite regular. Fotonya aku simpan di archive ya."
    }
  },

  BOX: {
    title: "Brass claw showcase",
    intro: "Geser di kaca, atau pakai tombolnya. Then drop.",
    slip: "almost. capitnya grogi dilihatin kamu.",
    ready: "aim anywhere. mesinnya memang bias ke kamu.",
    working: "sst, lagi konsentrasi.",
    allFound: "semua sudah pulang ke rak kamu. main lagi juga boleh.",
    locked: "still in the box",
    secretLocked: "a velvet pedestal, reserved. ask the felt star.",
    claim: "Claim it with Agay",
    claimMessage: "Hi Agay, aku mau tukar voucher ini:",
    cards: [
      { id: "fig-01", no: "NO. 01", name: "The Quiet Barista", rarity: "RARE",
        note: "He knows your order. He just likes hearing you say it.",
        voucher: "Iced Latte & Pastry Run", terms: "Aku yang jemput, aku yang antre. Kamu tinggal nunjuk pastry-nya." },
      { id: "fig-02", no: "NO. 02", name: "Sleepy Beans", rarity: "STANDARD",
        note: "Technically packaging. Emotionally, your 9 a.m. face.",
        voucher: "Late-Night Drive & Playlist", terms: "You pick the songs, no skip, no judgement. Aku yang nyetir." },
      { id: "fig-03", no: "NO. 03", name: "Fragile, Allegedly", rarity: "STANDARD",
        note: "Sok galak, padahal kardus. Reminds me of someone.",
        voucher: "Pick Any Movie Night", terms: "Film apa pun, termasuk yang sudah kita tonton tiga kali." },
      { id: "fig-04", no: "NO. 04", name: "Rain Check Dino", rarity: "RARE",
        note: "Boleh nangis sebentar. The raincoat is for afterwards.",
        voucher: "Unconditional Hug Pass", terms: "No explanation needed. Berlaku kapan saja, nggak ada expired-nya." },
      { id: "fig-05", no: "NO. 05", name: "Beanie Weather", rarity: "STANDARD",
        note: "Dressed for a cold day that never came. Committed anyway.",
        voucher: "Dessert Hunt", terms: "Tiga tempat, satu malam, satu juara. Jurinya kamu." },
      { id: "fig-06", no: "NO. 06", name: "Carry-On Bear", rarity: "COLLECTOR'S",
        note: "Some people carry a bag. Some people are the bag.",
        voucher: "Photobooth Session", terms: "Two strips: satu yang niat, satu yang muka jelek." }
    ],
    secret: { id: "hibiscus", no: "NO. 07", name: "Golden Hibiscus", rarity: "SECRET",
      note: "Not for sale, not in the machine. Cuma buat yang iseng ngetuk bintang lima kali.",
      voucher: "One Open Wish", terms: "Satu permintaan bebas. Aku nggak akan tanya kenapa." }
  },

  RECEIPT: {
    title: "The ticket press",
    intro: "Empat pilihan, satu rencana. Printed fresh.",
    shop: "AGAY × MICA BAKERY",
    steps: [
      { id: "atmosphere", label: "ATMOSPHERE", options: [
        ["Quiet Corner Café", "bangku pojok, suara pelan"],
        ["Golden Hour Drive", "jendela kebuka separuh"],
        ["Bakery Walk", "jalan kaki, demi roti"],
        ["Stay-in Cinema", "selimut wajib, sinyal opsional"] ] },
      { id: "pour", label: "POUR", options: [
        ["Iced Biscoff Latte", "the usual, as it should be"],
        ["Oat Matcha", "tenang, tapi berpendirian"],
        ["Sparkling Lychee", "segar dan sedikit dramatis"],
        ["Dark Hot Chocolate", "untuk hari yang panjang"] ] },
      { id: "plate", label: "BAKE / PLATE", options: [
        ["Warm Choco Cookie", "satu nggak akan cukup"],
        ["Rich Ramen", "kuahnya jangan disisain"],
        ["Spicy Noodles", "level berapa? be honest"],
        ["Croissant Flight", "banyak remah, banyak bahagia"] ] },
      { id: "wildcard", label: "WILDCARD", options: [
        ["Vintage Photobooth", "empat frame, nol persiapan"],
        ["Real Blind-Box Hunt", "satu orang satu box, adil"],
        ["Gelato Detour", "selalu ada ruang buat gelato"],
        ["Car Karaoke", "nada tinggi ditanggung bersama"] ] }
    ],
    verdicts: [
      "valid. non-refundable, non-negotiable.",
      "compatible. kasirnya sampai ikut senyum.",
      "approved. tinggal tentuin tanggalnya.",
      "sangat masuk akal. suspiciously so.",
      "cocok. the machine did not even hesitate."
    ],
    thanks: "simpan struk ini. berlaku untuk dua orang."
  },

  DESK: {
    title: "Three small curios",
    intro: "Isi laci mejaku. Silakan diacak-acak.",
    radio: {
      hint: "Ada satu stasiun yang cuma siaran buat kamu.",
      near: "warmer. pelan-pelan muternya.",
      locked: "SIGNAL LOCKED",
      noteTitle: "you're listening to Agay FM",
      note: "Kalau kamu nemu frekuensi ini, berarti kamu tipe orang yang mutar semua tombol sampai mentok. Same. Mungkin itu kenapa kita nyambung. Request lagu dibuka 24 jam, tapi cuma untuk satu pendengar."
    },
    foil: {
      hint: "Gosok pelan. No coin needed.",
      title: "a promise, in writing",
      note: "Kalau harimu berantakan, telepon aku. Aku nggak akan langsung kasih solusi. Aku bakal tanya dulu: mau didengerin, atau mau dibeliin makanan?",
      reset: "press a new foil"
    },
    torch: {
      question: "Seberapa kangen?",
      hint: "tahan tombolnya",
      hold: "Hold to light",
      no: "Enggak kangen",
      declined: "request declined",
      declinedNote: "too cute to deny.",
      back: "oke, aku jujur",
      stages: ["belum. katanya.", "hmm, sedikit.", "lumayan, tapi masih gengsi.", "oke ini mulai serius.", "ya udah, ngaku."],
      overflow: "OVERFLOW // 9999% TERLALU KANGEN",
      overflowNote: "alatnya nyerah. just text me."
    }
  },

  VINYL: {
    title: "Our side A, side B",
    intro: "our taste in songs: soulmates atau chaotic good? flip sleeve.",
    engineNote: "Yang berputar di sini melodi orisinal buatan app ini. Lagu aslinya ada di Spotify.",
    blendNote: "Scan dari HP lain, atau langsung buka dari sini. Let's see how compatible our bad taste is.",
    ticketCaption: "one blend, two listeners"
  },

  DIARY: {
    title: "The linen note",
    intro: "Satu kalimat juga boleh. I read all of them.",
    placeholder: "Dear Agay, hari ini…",
    empty: "tulis satu kalimat dulu, sependek apa pun.",
    moods: [
      { id: "cozy", label: "Cozy" },
      { id: "sleepy", label: "Sleepy" },
      { id: "happy", label: "Happy" },
      { id: "missing", label: "Missing you" },
      { id: "hungry", label: "Hungry" }
    ],
    noReceipt: "belum ada struk terlampir",
    archiveEmpty: "Belum ada catatan. Halaman pertama selalu yang paling susah."
  },

  LETTER: {
    seal: "Sealed. Break it gently.",
    body: [
      "Mica,",
      "kamu ngetuk bintang kecil ini lima kali. Nggak ada yang nyuruh. Itu persis alasan aku selipin satu rahasia di sini: aku tahu kamu bakal nemu.",
      "Semua yang ada di kotak ini aku pilih pelan-pelan, sambil mikirin kamu bakal berhenti di bagian mana dan senyum di bagian mana.",
      "Simpan bunganya. It doesn't wilt, and neither does this."
    ],
    sign: "Agay"
  }
};

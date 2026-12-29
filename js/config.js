/* AGAY × MICA: the only file you need for words, links and switches.
   Text is always rendered as plain text, so quotes and symbols are safe. */
window.POCKET_CONFIG = {
  APP_TITLE: "AGAY × MICA",
  EDITION_TAG: "NO. 27 / 4",
  MY_NAME: "Agay",
  HER_NAME: "Mica",
  WHATSAPP_NUMBER: "6285693934904",
  DIRECT_WHATSAPP_ENABLED: true,          // false = no WhatsApp buttons, copy-only

  FAVORITE_SONG_TITLE: "What More Can I Say",
  FAVORITE_SONG_ARTIST: "The Notations",
  FAVORITE_SONG_SPOTIFY_URL: "",          // empty = open a Spotify search for title + artist
  SPOTIFY_TRACK_ID: "",                   // fill in to show the Spotify player
  YOUTUBE_VIDEO_ID: "hDXheEiYqhc",        // the player on Side A; empty = ambient synth only
  LOCAL_SONG_ENABLED: false,              // true = ambience plays ./assets/audio/song.mp3 instead of the synth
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
    opened: "there you are.",
    certificate: { title: "Certificate of Keeping", curated: "CURATED FOR MICA", line: "One of one. Diterbitkan untuk pemilik senyum yang bersangkutan.", sign: "Agay", role: "sole curator" }
  },

  HOME: {
    greetings: { morning: "Good morning, Mica.", afternoon: "Good afternoon, Mica.", evening: "Good evening, Mica." },
    lines: {
      morning: [
        "minum air dulu, mica. kopi nggak dihitung, aku udah cek peraturannya.",
        "selamat pagi buat kamu dan alarm yang kamu snooze tiga kali.",
        "today's plan: bangun, minum, lucu. dua dari tiga biasanya otomatis."
      ],
      afternoon: [
        "today's forecast: 70% ngantuk, 30% butuh kopi susu, 100% masih lucu.",
        "jam rawan ketiduran. kalau merem lima menit, aku pura-pura nggak lihat.",
        "udah makan siang beneran, atau cuma ngemil dengan percaya diri?"
      ],
      evening: [
        "hari ini udah cukup, mica. sisanya biar besok yang urus.",
        "lampunya sengaja aku redupin. sini, duduk dulu.",
        "kalau hari ini nyebelin, cerita. kalau hari ini bagus, cerita juga."
      ]
    },
    heroCaption: "mood: slightly pouty, holding a torch just for you.",
    ambience: "café ambience",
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
      dawn: "jam segini kamu bangun, atau belum tidur? jawab jujur, aku pegang obor.",
      morning: "udah minum air? aku tungguin. aku beruang, waktuku banyak.",
      day: "table for two, dekat jendela. yang ngantuk boleh nyender.",
      golden: "cahayanya lagi bagus. kebetulan kamu juga.",
      night: "obornya aku nyalain terus. just in case kamu butuh ditemenin."
    },
    pat: [
      "hmm. fine. lima menit lagi.",
      "itu cemberutmu atau cemberutku? mirip soalnya.",
      "jangan berhenti. i mean, terserah sih.",
      "this is not a smile. ini cuma pencahayaan.",
      "kalau kamu lagi manyun, aku manyun juga. biar kamu nggak sendirian.",
      "telinga kiri sedikit. yes. there."
    ],
    latte: [
      "extra Biscoff, karena kamu nggak pernah setengah-setengah.",
      "habis ini air putih. deal? aku catat.",
      "masih panas. tiup dulu, jangan sok kuat."
    ],
    cookie: [
      "satu buat aku, satu buat kamu, sisanya kita debatin.",
      "remahnya di overall aku, buktinya di pipi kamu.",
      "ini quality control. kita berdua sangat berdedikasi."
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
      note: "Akhirnya dia ngaku: kamu pelanggan favoritnya. Fotonya aku simpan di archive, jangan bilang dia."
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
    claimCopy: "Copy this claim",
    claimMessage: "Hi Agay, aku mau tukar voucher ini:",
    pass: { flip: "See voucher pass", back: "Back to the card", label: "VOUCHER PASS", admits: "ADMITS TWO · NO EXPIRY",
      stamp: "Stamp as redeemed", unstamp: "Remove stamp", mark: "REDEEMED", toast: "Stamped. Resmi, sah, dan dikenang." },
    cards: [
      { id: "fig-01", no: "NO. 01", name: "The Quiet Barista", rarity: "RARE",
        note: "He knows your order. He just likes hearing you say it.",
        voucher: "Iced Biscoff Latte & Pastry Run", terms: "Aku yang antre, kamu yang nunjuk pastry. Boleh nunjuk dua. Tiga kalau kita sepakat nggak bahas." },
      { id: "fig-02", no: "NO. 02", name: "Sleepy Beans", rarity: "STANDARD",
        note: "Technically packaging. Emotionally, your 9 a.m. face.",
        voucher: "Late-Night Drive + Aux Cord Control", terms: "Lagunya full kuasa kamu, no skip dari aku. Kalau kamu ketiduran, aku pelanin volumenya." },
      { id: "fig-03", no: "NO. 03", name: "Fragile, Allegedly", rarity: "STANDARD",
        note: "Sok galak, padahal kardus. Reminds me of someone.",
        voucher: "Any Movie Night Pick", terms: "Film apa pun, termasuk yang sudah tiga kali. Aku janji nggak nanya “ini siapa?” lebih dari sekali." },
      { id: "fig-04", no: "NO. 04", name: "Rain Check Dino", rarity: "RARE",
        note: "Boleh nangis sebentar. The raincoat is for afterwards.",
        voucher: "100% Unconditional Hug & No-Nagging Pass", terms: "Satu pelukan penuh, nol ceramah. Nggak perlu alasan, nggak perlu penjelasan." },
      { id: "fig-05", no: "NO. 05", name: "Beanie Weather", rarity: "STANDARD",
        note: "Dressed for a cold day that never came. Committed anyway.",
        voucher: "Emergency Dessert / Midnight Snack Delivery", terms: "Kirim satu kata: “darurat”. Aku datang bawa yang manis, dan mungkin martabak." },
      { id: "fig-06", no: "NO. 06", name: "Carry-On Bear", rarity: "COLLECTOR'S",
        note: "Some people carry a bag. Some people are the bag.",
        voucher: "Vintage Photobooth Strip Session", terms: "Dua strip: satu yang niat, satu yang muka jelek. Yang jelek aku simpan di dompet." }
    ],
    secret: { id: "hibiscus", no: "NO. 07", name: "Golden Hibiscus", rarity: "SECRET",
      note: "Not for sale, not in the machine. Cuma buat yang iseng ngetuk bintang lima kali.",
      voucher: "One Open Wish", terms: "Satu permintaan bebas. Nggak akan aku tanya kenapa, paling cuma jam berapa." }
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
      note: "Kamu lagi dengerin Agay FM, satu-satunya stasiun dengan satu pendengar tetap. Laporan malam ini: lalu lintas lancar, cuaca cerah, dan penyiarnya masih mikirin kamu di tengah jam kerja. Request lagu dibuka 24 jam. Kalau nggak bisa tidur, nggak perlu cari alasan buat nelepon."
    },
    foil: {
      hint: "Gosok pelan. No coin needed.",
      title: "a promise, in writing",
      note: "Aku janji: kalau harimu berantakan, aku nggak buru-buru kasih solusi. Aku tanya dulu, kamu mau didengerin, dipeluk, atau dibeliin makan. Boleh pilih semua.",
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
    engineNote: "Tap play di videonya. Piringan dan jarumnya ikut sendiri.",
    lyric: ["Early in the morning, baby", "I tell you, “I love you so much”", "What more can I say?"],
    streamTitle: "OFFICIAL RECORD STREAM",
    loading: "menyiapkan piringan…",
    offline: "Videonya lagi nggak bisa diputar di sini. Turntable-nya masih bisa main melodi kecil, atau buka lagunya langsung.",
    synthPlay: "Play ambient vinyl synth",
    synthStop: "Stop ambient synth",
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
    saveCopy: "Save & copy message",
    noReceipt: "belum ada struk terlampir",
    archiveEmpty: "Belum ada catatan. Halaman pertama selalu yang paling susah."
  },

  LETTER: {
    seal: "Sealed. Break it gently.",
    body: [
      "Mica,",
      "lima kali ketuk. Aku udah nebak kamu nggak akan tahan lihat bintang yang agak mencurigakan, makanya suratnya aku simpan di sini.",
      "Ada hal-hal yang gampang aku rasain tapi susah aku ucapin langsung. Jadi aku bikin kotak ini: beruang yang jagain obor, mesin capit yang diam-diam berpihak ke kamu, dan enam voucher yang beneran bisa kamu tagih.",
      "Di hari yang bagus, semoga ini bikin kamu senyum. Di hari yang capek, semoga kamu ingat ada satu orang yang obornya selalu nyala buat kamu.",
      "Nggak usah dibalas panjang. Kabarin aja kalau kamu udah makan."
    ],
    sign: "Agay"
  },

  // Laptop layout (900px and wider)
  ATELIER: {
    defaultView: "wide",                  // "wide" or "pocket", until the visitor picks one
    wide: "DESK WIDE",
    pocket: "POCKET VIEW",
    pat: "Headpat",
    serve: "Serve latte",
    collection: "COLLECTION",
    secretHidden: "SECRET: SEALED",
    secretFound: "SECRET: FOUND",
    playing: "now playing",
    paused: "on the turntable",
    ambient: "ambient, playing softly",
    draftTicket: "DRAFT",
    draftVerdict: "mesinnya nunggu pilihan kamu.",
    draftHint: "Print dulu, baru bisa disimpan atau ditempel."
  },

  // Sound. The mode is only the starting point; the speaker button remembers what the visitor picks.
  SOUND: { defaultMode: "full", full: "ATELIER FULL", soft: "SOFT NIGHT", muted: "MUTED" },

  // Short labels and lines for the finishing touches
  EXTRAS: {
    voucherPass: "Voucher pass",
    voucherBack: "Back to card",
    claimPass: "Claim pass",
    claimCopy: "Copy claim",
    entryDeleted: "Catatan dihapus.",
    undo: "Undo",
    dailyTitle: "TODAY'S QUIET NOTE",
    daily: [
      "nggak semua hari harus produktif. ada hari yang tugasnya cuma lewat.",
      "minum air, lurusin bahu, lanjut lagi pelan-pelan.",
      "kalau lagi capek, istirahat. bukan menyerah, cuma parkir sebentar.",
      "sesuatu yang manis hari ini hukumnya wajib. boleh kue, boleh kabar.",
      "langitnya nggak buru-buru. kamu juga boleh.",
      "simpan satu hal lucu hari ini, nanti ceritain ke aku.",
      "you're doing fine. serius, aku perhatiin."
    ]
  },

  // ---------------------------------------------------------------------------
  // Naikkan nilai ini HANYA saat kamu ingin mereset seluruh progres tes lokal (capitan, chat, stamp).
  // PERINGATAN: JANGAN UBAH lagi setelah link resmi dikirim ke Mica, supaya datanya tidak terhapus!
  // Untuk mereset satu perangkat saja, buka link dengan ?reset=1 (jangan kirim link itu ke Mica).
  STATE_EPOCH: "2026-12-29-v4-3d",
  // ---------------------------------------------------------------------------

  SOUND_DEFAULT_MODE: "full",             // "full" or "soft", until the visitor picks one
  MOTION_INTENSITY: "full",               // "full" or "soft" (smaller tilts, fewer particles)

  // Sound files, all made by tools/make_sfx.py. A list means variations of one sound.
  // Remove a line (or the file) and the built-in synth plays that sound instead.
  SFX_OVERRIDES: {
    tap: ["./assets/sfx/tap-1.mp3", "./assets/sfx/tap-2.mp3", "./assets/sfx/tap-3.mp3"],
    confirm: "./assets/sfx/confirm.mp3",
    back: "./assets/sfx/back.mp3",
    theme: "./assets/sfx/theme.mp3",
    untie: "./assets/sfx/untie.mp3",
    welcome: "./assets/sfx/welcome.mp3",
    certificate: "./assets/sfx/certificate.mp3",
    pat: ["./assets/sfx/pat-1.mp3", "./assets/sfx/pat-2.mp3", "./assets/sfx/pat-3.mp3", "./assets/sfx/pat-4.mp3", "./assets/sfx/pat-5.mp3", "./assets/sfx/pat-6.mp3"],
    pour: "./assets/sfx/pour.mp3",
    crunch: "./assets/sfx/crunch.mp3",
    slide: ["./assets/sfx/slide-1.mp3", "./assets/sfx/slide-2.mp3"],
    latch: "./assets/sfx/latch.mp3",
    drop: "./assets/sfx/drop.mp3",
    grip: "./assets/sfx/grip.mp3",
    slip: "./assets/sfx/slip.mp3",
    flap: "./assets/sfx/flap.mp3",
    reveal: ["./assets/sfx/reveal-1.mp3", "./assets/sfx/reveal-2.mp3", "./assets/sfx/reveal-3.mp3"],
    stamp: "./assets/sfx/stamp.mp3",
    print: "./assets/sfx/print.mp3",
    lock: "./assets/sfx/lock.mp3",
    scratch: ["./assets/sfx/scratch-1.mp3", "./assets/sfx/scratch-2.mp3", "./assets/sfx/scratch-3.mp3"],
    foil: "./assets/sfx/foil.mp3",
    ignite: "./assets/sfx/ignite.mp3",
    overflow: "./assets/sfx/overflow.mp3",
    bonk: "./assets/sfx/bonk.mp3",
    whoosh: "./assets/sfx/whoosh.mp3",
    needle: "./assets/sfx/needle.mp3",
    page: "./assets/sfx/page.mp3",
    puff: "./assets/sfx/puff.mp3",
    seal: "./assets/sfx/seal.mp3",
    star: "./assets/sfx/star.mp3",
    secret: "./assets/sfx/secret.mp3"
  }
};

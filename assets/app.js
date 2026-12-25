// TOKOME Digital Top-Up Engine v13
(function () {
    'use strict';

    function escapeHTML(str) {
        if (str === null || str === undefined) return '';
        return String(str)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#039;');
    }

    function sanitizeInput(str) {
        return String(str || '').replace(/[<>{}"'`]/g, '').trim();
    }

    function formatRupiah(num) {
        const n = Number(num) || 0;
        return 'Rp ' + n.toLocaleString('id-ID');
    }

    const rateLimits = {};
    function checkRateLimit(action, limitMs) {
        const now = Date.now();
        const wait = typeof limitMs === 'number' ? limitMs : 1500;
        if (rateLimits[action] && (now - rateLimits[action]) < wait) {
            return false;
        }
        rateLimits[action] = now;
        return true;
    }

    const TARGET_REGEX = /^[A-Za-z0-9_ @.#()+\-\/,]{3,40}$/;

    // === LOCAL OFFICIAL BRAND LOGOS (assets/logos/, zero external hotlinks) ===
    const PRODUCT_LOGOS = {
        // Game Ponsel
        mlbb:       { src: 'assets/logos/mlbb.png', tile: 'dark' },
        ff:         { src: 'assets/logos/ff.svg', tile: 'light' },
        pubgm:      { src: 'assets/logos/pubgm.svg', tile: 'light' },
        hok:        { src: 'assets/logos/hok.png', tile: 'dark' },
        mcgg:       { src: 'assets/logos/mcgg.png', tile: 'full' },
        codm:       { src: 'assets/logos/codm.svg', tile: 'light' },
        fcmobile:   { src: 'assets/logos/fcmobile.svg', tile: 'light' },
        roblox:     { src: 'assets/logos/roblox.svg', tile: 'full' },
        hsr:        { src: 'assets/logos/hsr.svg', tile: 'dark' },
        genshin:    { src: 'assets/logos/genshin.svg', tile: 'light' },
        zzz:        { src: 'assets/logos/zzz.svg', tile: 'full' },
        honkai3:    { src: 'assets/logos/honkai3.png', tile: 'light' },
        wutheringwaves: { src: 'assets/logos/wutheringwaves.svg', tile: 'light' },
        wildrift:   { src: 'assets/logos/wildrift.svg', tile: 'light' },
        aov:        { src: 'assets/logos/aov.png', tile: 'light' },
        efootball:  { src: 'assets/logos/efootball.svg', tile: 'light' },
        clashofclans: { src: 'assets/logos/clashofclans.png', tile: 'light' },
        clashroyale: { src: 'assets/logos/clashroyale.png', tile: 'light' },
        brawlstars: { src: 'assets/logos/brawlstars.svg', tile: 'light' },
        bloodstrike: { src: 'assets/logos/bloodstrike.png', tile: 'dark' },
        arenabreakout: { src: 'assets/logos/arenabreakout.png', tile: 'dark' },
        deltaforce: { src: 'assets/logos/deltaforce.webp', tile: 'light' },
        // Game PC
        valorant:   { src: 'assets/logos/valorant.svg', tile: 'dark' },
        dota2:      { src: 'assets/logos/dota2.jpg', tile: 'dark' },
        apex:       { src: 'assets/logos/apex.svg', tile: 'light' },
        pointblank: { src: 'assets/logos/pointblank.jpg', tile: 'light' },
        lol:        { src: 'assets/logos/lol.svg', tile: 'light' },
        cs2:        { src: 'assets/logos/cs2.svg', tile: 'light' },
        pubgpc:     { src: 'assets/logos/pubgpc.webp', tile: 'light' },
        fortnite:   { src: 'assets/logos/fortnite.svg', tile: 'light' },
        overwatch2: { src: 'assets/logos/overwatch2.svg', tile: 'light' },
        maplestory: { src: 'assets/logos/maplestory.svg', tile: 'light' },
        // Voucher
        steam:      { src: 'assets/logos/steam.svg', tile: 'full' },
        googleplay: { src: 'assets/logos/googleplay.svg', tile: 'light' },
        psstore:    { src: 'assets/logos/psstore.svg', tile: 'light' },
        xboxgamepass: { src: 'assets/logos/xboxgamepass.svg', tile: 'light' },
        garena:     { src: 'assets/logos/garena.png', tile: 'light' },
        nintendoeshop: { src: 'assets/logos/nintendoeshop.svg', tile: 'light' },
        // Aplikasi & Streaming
        tiktok:     { src: 'assets/logos/tiktok.svg', tile: 'dark' },
        bigo:       { src: 'assets/logos/bigo.png', tile: 'light' },
        netflix:    { src: 'assets/logos/netflix.svg', tile: 'dark' },
        vidio:      { src: 'assets/logos/vidio.svg', tile: 'light' },
        spotify:    { src: 'assets/logos/spotify.svg', tile: 'dark' },
        wetv:       { src: 'assets/logos/wetv.jpg', tile: 'full' },
        discord:    { src: 'assets/logos/discord.svg', tile: 'light' },
        lita:       { src: 'assets/logos/lita.png', tile: 'light' },
        capcut:     { src: 'assets/logos/capcut.svg', tile: 'light' },
        canva:      { src: 'assets/logos/canva.svg', tile: 'light' },
        youtube:    { src: 'assets/logos/youtube.svg', tile: 'light' },
        viu:        { src: 'assets/logos/viu.svg', tile: 'light' },
        iqiyi:      { src: 'assets/logos/iqiyi.svg', tile: 'light' },
        disneyplus: { src: 'assets/logos/disneyplus.svg', tile: 'light' },
        // Pulsa & Paket Data
        telkomsel:  { src: 'assets/logos/telkomsel.svg', tile: 'light' },
        byu:        { src: 'assets/logos/byu.svg', tile: 'light' },
        indosat:    { src: 'assets/logos/indosat.svg', tile: 'light' },
        tri:        { src: 'assets/logos/tri.svg', tile: 'light' },
        xl:         { src: 'assets/logos/xl.svg', tile: 'light' },
        axis:       { src: 'assets/logos/axis.svg', tile: 'light' },
        smartfren:  { src: 'assets/logos/smartfren.svg', tile: 'light' },
        // E-Wallet
        dana:       { src: 'assets/logos/dana.svg', tile: 'light' },
        gopay:      { src: 'assets/logos/gopay.svg', tile: 'light' },
        ovo:        { src: 'assets/logos/ovo.svg', tile: 'light' },
        shopeepay:  { src: 'assets/logos/shopeepay.svg', tile: 'light' },
        linkaja:    { src: 'assets/logos/linkaja.svg', tile: 'full' }
    };

    function tileClassFor(logo) {
        return logo.tile === 'light' ? 'app-icon-light' : (logo.tile === 'full' ? 'app-icon-full' : 'app-icon-dark');
    }

    function buildAppIcon(product) {
        const logo = PRODUCT_LOGOS[product.id];
        if (!logo) return '';
        return `<div class="app-icon-wrap ${tileClassFor(logo)}"><img src="${escapeHTML(logo.src)}" alt="${escapeHTML(product.name)}" class="app-icon-img" loading="lazy" decoding="async"></div>`;
    }

    // Ikon kategori memakai logo merek asli (bukan emoji / inisial)
    function buildCategoryIcon(cat, small) {
        const logo = PRODUCT_LOGOS[cat.logo];
        if (!logo) return '';
        return `<span class="cat-logo ${small ? 'cat-logo-sm' : ''} ${tileClassFor(logo)}" aria-hidden="true"><img src="${escapeHTML(logo.src)}" alt="" loading="lazy" decoding="async"></span>`;
    }

    const ID_TUTORIALS = {
        mlbb: ['Buka game Mobile Legends lalu ketuk foto profil di pojok kiri atas.', 'Lihat angka di bawah nickname Anda dengan format: User ID (Zone ID).', 'Contoh: 12345678 (1234).'],
        pubgm: ['Buka game PUBG Mobile dan ketuk ikon profil di pojok kiri atas lobi.', 'Salin Player ID (9–10 digit angka) di bawah nickname Anda.'],
        ff: ['Buka game Free Fire dan masuk ke menu profil di pojok kiri atas.', 'Salin UID/Player ID yang tertera di bawah nickname Anda.'],
        hok: ['Buka Honor of Kings → Profil → Lihat UID.', 'Salin angka Player ID Anda.'],
        mcgg: ['Buka Magic Chess: Go Go → ketuk avatar profil.', 'Masukkan gabungan User ID (Zone ID).'],
        roblox: ['Buka Roblox → lihat Username yang diawali tanda @ (bukan Display Name).'],
        valorant: ['Buka Valorant → salin Riot ID lengkap dengan #Tagline (contoh: Player#ID1).'],
        hsr: ['Buka Honkai: Star Rail → UID 9 digit terlihat di pojok kiri bawah layar.', 'Sertakan server (Asia/America/Europe/TW).'],
        codm: ['Buka CODM → Pengaturan → Hukum & Privasi → salin OpenID.'],
        fcmobile: ['Buka FC Mobile → Pengaturan → Informasi Akun → salin UID.'],
        steam: ['Masukkan alamat email aktif Anda untuk menerima kode voucher Steam.'],
        tiktok: ['Buka TikTok → Profil → salin Username (@username).'],
        bigo: ['Buka Bigo Live → tab Saya → salin Bigo ID tanpa spasi.'],
        netflix: ['Masukkan email atau nomor WhatsApp aktif Anda.'],
        vidio: ['Masukkan nomor HP atau email akun Vidio Anda.'],
        spotify: ['Masukkan email yang terhubung ke akun Spotify Anda.'],
        wetv: ['Buka WeTV → tab Saya → ketuk profil untuk melihat WeTV ID.'],
        discord: ['Salin Username Discord atau email aktif penerima Nitro.'],
        telkomsel: ['Masukkan nomor HP Telkomsel aktif (08xx). Cek nomor di *808#.'],
        byu: ['Masukkan nomor HP by.U aktif (0851xx).'],
        indosat: ['Masukkan nomor HP IM3 aktif (08xx). Cek nomor di *123*30#.'],
        tri: ['Masukkan nomor HP Tri (3) aktif (089x). Cek nomor di *111*1#.'],
        xl: ['Masukkan nomor HP XL aktif (0817/0818/0819/087x). Cek di *808*7#.'],
        axis: ['Masukkan nomor HP AXIS aktif (083x). Cek di *808*7#.'],
        smartfren: ['Masukkan nomor HP Smartfren aktif (088x). Cek di *995#.'],
        dana: ['Masukkan nomor HP terdaftar di aplikasi DANA (08xx).'],
        gopay: ['Masukkan nomor HP terdaftar di akun GoPay/Gojek (08xx).'],
        ovo: ['Masukkan nomor HP terdaftar di aplikasi OVO (08xx).'],
        shopeepay: ['Masukkan nomor HP terhubung ke ShopeePay (08xx).'],
        linkaja: ['Masukkan nomor HP akun LinkAja (08xx).']
    };

    const CATEGORIES = [
        {"id": "gameponsel", "name": "Game Ponsel", "logo": "mlbb", "desc": "Top-up diamond, UC, token & pass game HP populer"},
        {"id": "gamepc", "name": "Game PC", "logo": "valorant", "desc": "Top-up game online PC: Valorant, Dota 2, Point Blank & lainnya"},
        {"id": "voucher", "name": "Voucher", "logo": "googleplay", "desc": "Voucher game & aplikasi: Google Play, Steam, PlayStation, Xbox"},
        {"id": "aplikasi", "name": "Aplikasi & Streaming", "logo": "tiktok", "desc": "Langganan aplikasi, koin live streaming & hiburan digital"},
        {"id": "pulsa", "name": "Pulsa & Paket Data", "logo": "telkomsel", "desc": "Isi ulang pulsa reguler & paket kuota 7 operator Indonesia"},
        {"id": "ewallet", "name": "E-Wallet", "logo": "dana", "desc": "Top-up saldo dompet digital cepat tanpa antre"}
    ];

    const PRODUCTS = [
        // GAME PONSEL
        { id: "mlbb", category: "gameponsel", name: "Mobile Legends", publisher: "Moonton", color: "#3b82f6", idLabel: "User ID (Zone ID)", placeholder: "12345678 (1234)", items: [{ name: "5 Diamonds", price: 1500 }, { name: "19 Diamonds", price: 5500 }, { name: "44 Diamonds", price: 12000 }, { name: "86 Diamonds", price: 21500 }, { name: "172 Diamonds", price: 42500 }, { name: "257 Diamonds", price: 63500 }, { name: "344 Diamonds", price: 85000 }, { name: "514 Diamonds", price: 127000 }, { name: "706 Diamonds", price: 170000 }, { name: "1412 Diamonds", price: 339000 }, { name: "2010 Diamonds", price: 568313 }, { name: "4830 Diamonds", price: 1365146 }, { name: "6030 Diamonds", price: 1710712 }, { name: "10050 Diamonds", price: 2848309 }, { name: "21330 Diamonds", price: 6036272 }, { name: "Weekly Diamond Pass", price: 28000 }, { name: "Twilight Pass", price: 150000 }] },
        { id: "ff", category: "gameponsel", name: "Free Fire", publisher: "Garena", color: "#ef4444", idLabel: "Player ID", placeholder: "987654321", items: [{ name: "5 Diamonds", price: 1000 }, { name: "12 Diamonds", price: 2000 }, { name: "50 Diamonds", price: 7500 }, { name: "70 Diamonds", price: 10000 }, { name: "140 Diamonds", price: 20000 }, { name: "355 Diamonds", price: 50000 }, { name: "720 Diamonds", price: 100000 }, { name: "1450 Diamonds", price: 200000 }, { name: "2180 Diamonds", price: 300000 }, { name: "3640 Diamonds", price: 500000 }, { name: "7290 Diamonds", price: 1000000 }, { name: "36500 Diamonds", price: 5000000 }, { name: "73100 Diamonds", price: 10000000 }, { name: "Membership Mingguan", price: 30000 }, { name: "Membership Bulanan", price: 90000 }] },
        { id: "pubgm", category: "gameponsel", name: "PUBG Mobile", publisher: "Tencent", color: "#f59e0b", idLabel: "Player ID", placeholder: "5123456789", items: [{ name: "30 UC", price: 7500 }, { name: "60 UC", price: 15000 }, { name: "300 + 25 UC", price: 75000 }, { name: "600 + 60 UC", price: 150000 }, { name: "1500 + 300 UC", price: 375000 }, { name: "3000 + 850 UC", price: 750000 }, { name: "6000 + 2100 UC", price: 1500000 }, { name: "Royale Pass Pack", price: 150000 }, { name: "Elite Pass Plus", price: 365000 }] },
        { id: "hok", category: "gameponsel", name: "Honor of Kings", publisher: "Level Infinite", color: "#d97706", idLabel: "Player ID", placeholder: "123456789012", items: [{ name: "16 Tokens", price: 3500 }, { name: "80 Tokens", price: 16000 }, { name: "240 Tokens", price: 48000 }, { name: "400 Tokens", price: 79000 }, { name: "560 Tokens", price: 112000 }, { name: "830 Tokens", price: 159000 }, { name: "1245 Tokens", price: 239000 }, { name: "2508 Tokens", price: 479000 }, { name: "4180 Tokens", price: 799000 }, { name: "8360 Tokens", price: 1599000 }, { name: "Weekly Card", price: 16000 }, { name: "Weekly Card Plus", price: 49000 }] },
        { id: "mcgg", category: "gameponsel", name: "Magic Chess: Go Go", publisher: "Moonton", color: "#8b5cf6", idLabel: "User ID (Zone ID)", placeholder: "12345678 (1234)", items: [{ name: "5 Diamonds", price: 1500 }, { name: "86 Diamonds", price: 21500 }, { name: "172 Diamonds", price: 42500 }, { name: "257 Diamonds", price: 63500 }, { name: "514 Diamonds", price: 127000 }, { name: "706 Diamonds", price: 170000 }, { name: "1163 Diamonds", price: 310050 }, { name: "2010 Diamonds", price: 575939 }, { name: "4830 Diamonds", price: 1332980 }, { name: "6042 Diamonds", price: 1554798 }, { name: "Weekly Card", price: 28000 }] },
        { id: "codm", category: "gameponsel", name: "Call of Duty: Mobile", publisher: "Garena", color: "#eab308", idLabel: "OpenID", placeholder: "1234567890123456", items: [{ name: "31 CP", price: 5000 }, { name: "63 CP", price: 10000 }, { name: "128 CP", price: 20000 }, { name: "321 CP", price: 50000 }, { name: "645 CP", price: 100000 }, { name: "1373 CP", price: 200000 }, { name: "2060 CP", price: 300000 }, { name: "3564 CP", price: 500000 }, { name: "7656 CP", price: 950000 }, { name: "15312 CP", price: 2000000 }, { name: "38280 CP", price: 5000000 }, { name: "76560 CP", price: 10000000 }] },
        { id: "fcmobile", category: "gameponsel", name: "EA SPORTS FC Mobile", publisher: "EA Sports", color: "#22c55e", idLabel: "UID FC Mobile", placeholder: "1234567890", items: [{ name: "40 FC Points", price: 6500 }, { name: "100 FC Points", price: 16000 }, { name: "500 FC Points", price: 79000 }, { name: "1050 FC Points", price: 159000 }, { name: "2200 FC Points", price: 329000 }, { name: "5750 FC Points", price: 799000 }, { name: "12000 FC Points", price: 1599000 }, { name: "Star Pass", price: 159000 }] },
        { id: "roblox", category: "gameponsel", name: "Roblox (Robux)", publisher: "Roblox Corp", color: "#10b981", idLabel: "Username Roblox", placeholder: "UsernameKamu", items: [{ name: "80 Robux", price: 17000 }, { name: "160 Robux", price: 33000 }, { name: "400 Robux", price: 79000 }, { name: "800 Robux", price: 155000 }, { name: "1700 Robux", price: 315000 }, { name: "4500 Robux", price: 785000 }, { name: "10000 Robux", price: 1560000 }, { name: "11000 Robux", price: 2042350 }, { name: "24000 Robux", price: 4097310 }] },
        { id: "hsr", category: "gameponsel", name: "Honkai: Star Rail", publisher: "HoYoverse", color: "#6366f1", idLabel: "UID & Server", placeholder: "800123456 (Asia)", items: [{ name: "60 Oneiric Shard", price: 16000 }, { name: "300+30 Oneiric Shard", price: 79000 }, { name: "980+110 Oneiric Shard", price: 249000 }, { name: "1980+260 Oneiric Shard", price: 479000 }, { name: "3280+600 Oneiric Shard", price: 799000 }, { name: "6480+1600 Oneiric Shard", price: 1599000 }, { name: "Express Supply Pass", price: 79000 }] },
        { id: "genshin", category: "gameponsel", name: "Genshin Impact", publisher: "HoYoverse", color: "#334155", idLabel: "UID & Server", placeholder: "800123456 (Asia)", items: [{ name: "Segera Hadir", price: 0 }] },
        { id: "zzz", category: "gameponsel", name: "Zenless Zone Zero", publisher: "HoYoverse", color: "#334155", idLabel: "UID & Server", placeholder: "1300000000 (Asia)", items: [{ name: "Segera Hadir", price: 0 }] },
        { id: "honkai3", category: "gameponsel", name: "Honkai Impact 3rd", publisher: "HoYoverse", color: "#334155", idLabel: "UID", placeholder: "12345678", items: [{ name: "Segera Hadir", price: 0 }] },
        { id: "wutheringwaves", category: "gameponsel", name: "Wuthering Waves", publisher: "Kuro Games", color: "#334155", idLabel: "UID & Server", placeholder: "900123456 (SEA)", items: [{ name: "Segera Hadir", price: 0 }] },
        { id: "wildrift", category: "gameponsel", name: "League of Legends: Wild Rift", publisher: "Riot Games", color: "#334155", idLabel: "Riot ID#Tag", placeholder: "Player#ID1", items: [{ name: "Segera Hadir", price: 0 }] },
        { id: "aov", category: "gameponsel", name: "Arena of Valor", publisher: "Garena", color: "#334155", idLabel: "Open ID / Player ID", placeholder: "1234567890", items: [{ name: "Segera Hadir", price: 0 }] },
        { id: "efootball", category: "gameponsel", name: "eFootball", publisher: "KONAMI", color: "#334155", idLabel: "ID Pengguna eFootball", placeholder: "123456789", items: [{ name: "Segera Hadir", price: 0 }] },
        { id: "clashofclans", category: "gameponsel", name: "Clash of Clans", publisher: "Supercell", color: "#334155", idLabel: "Email / No. WA penerima", placeholder: "08123456789", items: [{ name: "Segera Hadir", price: 0 }] },
        { id: "clashroyale", category: "gameponsel", name: "Clash Royale", publisher: "Supercell", color: "#334155", idLabel: "Email / No. WA penerima", placeholder: "08123456789", items: [{ name: "Segera Hadir", price: 0 }] },
        { id: "brawlstars", category: "gameponsel", name: "Brawl Stars", publisher: "Supercell", color: "#334155", idLabel: "Email / No. WA penerima", placeholder: "08123456789", items: [{ name: "Segera Hadir", price: 0 }] },
        { id: "bloodstrike", category: "gameponsel", name: "Blood Strike", publisher: "NetEase Games", color: "#334155", idLabel: "User ID", placeholder: "123456789", items: [{ name: "Segera Hadir", price: 0 }] },
        { id: "arenabreakout", category: "gameponsel", name: "Arena Breakout", publisher: "Level Infinite", color: "#334155", idLabel: "Player ID", placeholder: "1234567890", items: [{ name: "Segera Hadir", price: 0 }] },
        { id: "deltaforce", category: "gameponsel", name: "Delta Force", publisher: "Garena / TiMi", color: "#334155", idLabel: "Player ID", placeholder: "1234567890", items: [{ name: "Segera Hadir", price: 0 }] },
        // GAME PC
        { id: "valorant", category: "gamepc", name: "Valorant", publisher: "Riot Games", color: "#f43f5e", idLabel: "Riot ID#Tag", placeholder: "Player#ID1", items: [{ name: "475 VP", price: 55000 }, { name: "1000 VP", price: 112000 }, { name: "2050 VP", price: 224000 }, { name: "3650 VP", price: 389000 }, { name: "5350 VP", price: 559000 }, { name: "11000 VP", price: 1099000 }, { name: "16350 VP", price: 1601700 }, { name: "22000 VP", price: 2123300 }] },
        { id: "dota2", category: "gamepc", name: "Dota 2", publisher: "Valve", color: "#334155", idLabel: "Steam ID / Email", placeholder: "email@kamu.com", items: [{ name: "Segera Hadir", price: 0 }] },
        { id: "apex", category: "gamepc", name: "Apex Legends", publisher: "EA / Respawn", color: "#334155", idLabel: "EA ID / Email", placeholder: "email@kamu.com", items: [{ name: "Segera Hadir", price: 0 }] },
        { id: "pointblank", category: "gamepc", name: "Point Blank", publisher: "Zepetto", color: "#334155", idLabel: "ID Point Blank", placeholder: "username", items: [{ name: "Segera Hadir", price: 0 }] },
        { id: "lol", category: "gamepc", name: "League of Legends", publisher: "Riot Games", color: "#334155", idLabel: "Riot ID#Tag", placeholder: "Player#ID1", items: [{ name: "Segera Hadir", price: 0 }] },
        { id: "cs2", category: "gamepc", name: "Counter-Strike 2", publisher: "Valve", color: "#334155", idLabel: "Steam ID / Email", placeholder: "email@kamu.com", items: [{ name: "Segera Hadir", price: 0 }] },
        { id: "pubgpc", category: "gamepc", name: "PUBG: Battlegrounds", publisher: "KRAFTON", color: "#334155", idLabel: "Steam ID / Email", placeholder: "email@kamu.com", items: [{ name: "Segera Hadir", price: 0 }] },
        { id: "fortnite", category: "gamepc", name: "Fortnite", publisher: "Epic Games", color: "#334155", idLabel: "Email / Username Epic", placeholder: "email@kamu.com", items: [{ name: "Segera Hadir", price: 0 }] },
        { id: "overwatch2", category: "gamepc", name: "Overwatch 2", publisher: "Blizzard", color: "#334155", idLabel: "BattleTag", placeholder: "Player#1234", items: [{ name: "Segera Hadir", price: 0 }] },
        { id: "maplestory", category: "gamepc", name: "MapleStory", publisher: "Nexon", color: "#334155", idLabel: "Email / ID akun", placeholder: "email@kamu.com", items: [{ name: "Segera Hadir", price: 0 }] },
        // VOUCHER
        { id: "steam", category: "voucher", name: "Steam Wallet IDR", publisher: "Valve", color: "#334155", idLabel: "Email Pengiriman Kode", placeholder: "email@kamu.com", items: [{ name: "Voucher Rp 12.000", price: 13500 }, { name: "Voucher Rp 45.000", price: 48500 }, { name: "Voucher Rp 60.000", price: 64500 }, { name: "Voucher Rp 90.000", price: 96000 }, { name: "Voucher Rp 120.000", price: 128000 }, { name: "Voucher Rp 250.000", price: 264000 }, { name: "Voucher Rp 400.000", price: 410000 }, { name: "Voucher Rp 600.000", price: 616000 }] },
        { id: "googleplay", category: "voucher", name: "Google Play IDR", publisher: "Google", color: "#334155", idLabel: "Email Pengiriman Kode", placeholder: "email@kamu.com", items: [{ name: "Segera Hadir", price: 0 }] },
        { id: "psstore", category: "voucher", name: "PlayStation Store", publisher: "Sony Interactive", color: "#334155", idLabel: "Email Pengiriman Kode", placeholder: "email@kamu.com", items: [{ name: "Segera Hadir", price: 0 }] },
        { id: "xboxgamepass", category: "voucher", name: "Xbox Game Pass", publisher: "Microsoft", color: "#334155", idLabel: "Email Pengiriman Kode", placeholder: "email@kamu.com", items: [{ name: "Segera Hadir", price: 0 }] },
        { id: "garena", category: "voucher", name: "Garena Shells", publisher: "Garena", color: "#334155", idLabel: "Email Pengiriman Kode", placeholder: "email@kamu.com", items: [{ name: "Segera Hadir", price: 0 }] },
        { id: "nintendoeshop", category: "voucher", name: "Nintendo eShop", publisher: "Nintendo", color: "#334155", idLabel: "Email Pengiriman Kode", placeholder: "email@kamu.com", items: [{ name: "Segera Hadir", price: 0 }] },
        // APLIKASI
        { id: "tiktok", category: "aplikasi", name: "TikTok Coins", publisher: "ByteDance", color: "#0ea5e9", idLabel: "Username TikTok", placeholder: "@username", items: [{ name: "30 Coins", price: 5500 }, { name: "70 Coins", price: 12000 }, { name: "140 Coins", price: 24000 }, { name: "350 Coins", price: 59000 }, { name: "700 Coins", price: 118000 }, { name: "1400 Coins", price: 235000 }] },
        { id: "bigo", category: "aplikasi", name: "Bigo Live", publisher: "Bigo Technology", color: "#06b6d4", idLabel: "Bigo ID", placeholder: "123456789", items: [{ name: "21 Diamonds", price: 7500 }, { name: "42 Diamonds", price: 15000 }, { name: "84 Diamonds", price: 30000 }, { name: "210 Diamonds", price: 75000 }, { name: "600 Diamonds", price: 210000 }] },
        { id: "netflix", category: "aplikasi", name: "Netflix Premium", publisher: "Voucher Resmi", color: "#dc2626", idLabel: "Email / No. WA", placeholder: "08123456789", items: [{ name: "1 Bulan Mobile", price: 54000 }, { name: "1 Bulan Basic", price: 65000 }, { name: "1 Bulan Standard", price: 120000 }, { name: "1 Bulan Premium 4K", price: 186000 }] },
        { id: "vidio", category: "aplikasi", name: "Vidio Premier", publisher: "Emtek Digital", color: "#e11d48", idLabel: "No. HP / Email", placeholder: "08123456789", items: [{ name: "Platinum 7 Hari", price: 19000 }, { name: "Platinum 30 Hari", price: 39000 }, { name: "Diamond Mobile 30 Hari", price: 59000 }, { name: "Diamond All Device 30 Hari", price: 99000 }] },
        { id: "spotify", category: "aplikasi", name: "Spotify Premium", publisher: "Spotify", color: "#16a34a", idLabel: "Email Akun", placeholder: "email@kamu.com", items: [{ name: "Mini 7 Hari", price: 10500 }, { name: "Individual 1 Bulan", price: 54990 }, { name: "Individual 3 Bulan", price: 160000 }, { name: "Duo 1 Bulan", price: 71490 }] },
        { id: "wetv", category: "aplikasi", name: "WeTV VIP", publisher: "Tencent", color: "#f97316", idLabel: "ID / No. HP", placeholder: "08123456789", items: [{ name: "VIP 1 Bulan", price: 39000 }, { name: "VIP 3 Bulan", price: 99000 }, { name: "VIP 6 Bulan", price: 189000 }, { name: "VIP 12 Bulan", price: 329000 }] },
        { id: "discord", category: "aplikasi", name: "Discord Nitro", publisher: "Discord", color: "#5865f2", idLabel: "Email / Username", placeholder: "user#0001", items: [{ name: "Nitro Basic 1 Bulan", price: 45000 }, { name: "Nitro Basic 1 Tahun", price: 420000 }, { name: "Nitro Full 1 Bulan", price: 135000 }] },
        { id: "lita", category: "aplikasi", name: "Lita", publisher: "Lita Indonesia", color: "#334155", idLabel: "ID Lita", placeholder: "12345678", items: [{ name: "Segera Hadir", price: 0 }] },
        { id: "capcut", category: "aplikasi", name: "CapCut Pro", publisher: "ByteDance", color: "#334155", idLabel: "Email / ID akun CapCut", placeholder: "email@kamu.com", items: [{ name: "Segera Hadir", price: 0 }] },
        { id: "canva", category: "aplikasi", name: "Canva Pro", publisher: "Canva", color: "#334155", idLabel: "Email akun Canva", placeholder: "email@kamu.com", items: [{ name: "Segera Hadir", price: 0 }] },
        { id: "youtube", category: "aplikasi", name: "YouTube Premium", publisher: "Google", color: "#334155", idLabel: "Email akun Google", placeholder: "email@kamu.com", items: [{ name: "Segera Hadir", price: 0 }] },
        { id: "viu", category: "aplikasi", name: "Viu Premium", publisher: "Viu", color: "#334155", idLabel: "Email / No. HP akun Viu", placeholder: "08123456789", items: [{ name: "Segera Hadir", price: 0 }] },
        { id: "iqiyi", category: "aplikasi", name: "iQIYI VIP", publisher: "iQIYI", color: "#334155", idLabel: "Email / No. HP akun iQIYI", placeholder: "08123456789", items: [{ name: "Segera Hadir", price: 0 }] },
        { id: "disneyplus", category: "aplikasi", name: "Disney+", publisher: "Disney", color: "#334155", idLabel: "Email / No. WA penerima", placeholder: "08123456789", items: [{ name: "Segera Hadir", price: 0 }] },
        // PULSA
        { id: "telkomsel", category: "pulsa", name: "Telkomsel", publisher: "Pulsa & Kuota Reguler", color: "#dc2626", idLabel: "Nomor HP", placeholder: "0812xxxxxxxx", items: [{ name: "Pulsa 5.000", price: 6200 }, { name: "Pulsa 10.000", price: 11200 }, { name: "Pulsa 25.000", price: 25800 }, { name: "Pulsa 50.000", price: 50500 }, { name: "Pulsa 100.000", price: 99500 }, { name: "Data 12 GB / 30 Hari", price: 55000 }] },
        { id: "byu", category: "pulsa", name: "by.U", publisher: "Digital Telkomsel", color: "#0ea5e9", idLabel: "Nomor by.U", placeholder: "0851xxxxxxxx", items: [{ name: "Pulsa 10.000", price: 11000 }, { name: "Pulsa 25.000", price: 25500 }, { name: "Pulsa 50.000", price: 50000 }, { name: "Kuota 10 GB / 30 Hari", price: 36000 }, { name: "Kuota 20 GB / 30 Hari", price: 55000 }] },
        { id: "indosat", category: "pulsa", name: "Indosat Ooredoo (IM3)", publisher: "Pulsa & Freedom Internet", color: "#eab308", idLabel: "Nomor HP", placeholder: "0857xxxxxxxx", items: [{ name: "Pulsa 5.000", price: 6000 }, { name: "Pulsa 10.000", price: 11000 }, { name: "Pulsa 25.000", price: 25500 }, { name: "Pulsa 50.000", price: 50000 }, { name: "Freedom Internet 15 GB", price: 52000 }] },
        { id: "tri", category: "pulsa", name: "Tri (3) Indonesia", publisher: "Pulsa & Happy Data", color: "#ec4899", idLabel: "Nomor HP Tri", placeholder: "0896xxxxxxxx", items: [{ name: "Pulsa 5.000", price: 5900 }, { name: "Pulsa 10.000", price: 10900 }, { name: "Pulsa 25.000", price: 25300 }, { name: "Pulsa 50.000", price: 49800 }, { name: "Happy 18 GB / 30 Hari", price: 50000 }] },
        { id: "xl", category: "pulsa", name: "XL Axiata", publisher: "Pulsa & Xtra Combo", color: "#2563eb", idLabel: "Nomor HP", placeholder: "0817xxxxxxxx", items: [{ name: "Pulsa 5.000", price: 6200 }, { name: "Pulsa 10.000", price: 11200 }, { name: "Pulsa 25.000", price: 25800 }, { name: "Pulsa 50.000", price: 50500 }, { name: "Xtra Combo Flex M (20 GB)", price: 52000 }] },
        { id: "axis", category: "pulsa", name: "AXIS", publisher: "Pulsa & Bronet", color: "#7c3aed", idLabel: "Nomor HP AXIS", placeholder: "0838xxxxxxxx", items: [{ name: "Pulsa 5.000", price: 6000 }, { name: "Pulsa 10.000", price: 11000 }, { name: "Pulsa 25.000", price: 25400 }, { name: "Bronet 24 Jam 12 GB", price: 38000 }] },
        { id: "smartfren", category: "pulsa", name: "Smartfren", publisher: "Pulsa & Unlimited", color: "#ec4899", idLabel: "Nomor HP", placeholder: "0881xxxxxxxx", items: [{ name: "Pulsa 5.000", price: 5800 }, { name: "Pulsa 10.000", price: 10800 }, { name: "Pulsa 25.000", price: 25200 }, { name: "Kuota Nonstop 12 GB", price: 45000 }] },
        // E-WALLET
        { id: "dana", category: "ewallet", name: "DANA", publisher: "Dompet Digital", color: "#0284c7", idLabel: "Nomor HP DANA", placeholder: "0812xxxxxxxx", items: [{ name: "Saldo Rp 20.000", price: 21000 }, { name: "Saldo Rp 50.000", price: 51000 }, { name: "Saldo Rp 100.000", price: 101000 }] },
        { id: "gopay", category: "ewallet", name: "GoPay", publisher: "GoTo Financial", color: "#10b981", idLabel: "Nomor HP GoPay", placeholder: "0812xxxxxxxx", items: [{ name: "Saldo Rp 20.000", price: 21200 }, { name: "Saldo Rp 50.000", price: 51200 }, { name: "Saldo Rp 100.000", price: 101200 }] },
        { id: "ovo", category: "ewallet", name: "OVO", publisher: "OVO Cash", color: "#7c3aed", idLabel: "Nomor HP OVO", placeholder: "0812xxxxxxxx", items: [{ name: "Saldo Rp 20.000", price: 21500 }, { name: "Saldo Rp 50.000", price: 51500 }, { name: "Saldo Rp 100.000", price: 101500 }] },
        { id: "shopeepay", category: "ewallet", name: "ShopeePay", publisher: "Shopee ID", color: "#f97316", idLabel: "Nomor HP Shopee", placeholder: "0812xxxxxxxx", items: [{ name: "Saldo Rp 20.000", price: 21000 }, { name: "Saldo Rp 50.000", price: 51000 }, { name: "Saldo Rp 100.000", price: 101000 }] },
        { id: "linkaja", category: "ewallet", name: "LinkAja", publisher: "Fintek Karya", color: "#ef4444", idLabel: "Nomor HP LinkAja", placeholder: "0812xxxxxxxx", items: [{ name: "Saldo Rp 20.000", price: 21200 }, { name: "Saldo Rp 50.000", price: 51200 }, { name: "Saldo Rp 100.000", price: 101200 }] }
    ];

    // Default availability matching api/products.json (overlaid live when api/products.json loads)
    const UNAVAILABLE_CATEGORIES = new Set([]);
    const UNAVAILABLE_PRODUCTS = new Set(["genshin", "zzz", "honkai3", "wutheringwaves", "wildrift", "aov", "efootball", "clashofclans", "clashroyale", "brawlstars", "bloodstrike", "arenabreakout", "deltaforce", "dota2", "apex", "pointblank", "lol", "cs2", "pubgpc", "fortnite", "overwatch2", "maplestory", "googleplay", "psstore", "xboxgamepass", "garena", "nintendoeshop", "lita", "capcut", "canva", "youtube", "viu", "iqiyi", "disneyplus"]);
    const UNAVAILABLE_ITEMS = new Set([]);

    function initDefaultAvailability() {
        PRODUCTS.forEach(p => {
            p.items.forEach(it => {
                const blocked = UNAVAILABLE_CATEGORIES.has(p.category)
                    || UNAVAILABLE_PRODUCTS.has(p.id)
                    || UNAVAILABLE_ITEMS.has(p.id + '::' + it.name);
                it.available = !blocked;
            });
            p.available = p.items.some(it => it.available);
        });
    }

    // Sync authoritative prices & availability from api/products.json so display always matches billed price
    async function syncProductsFromServer() {
        try {
            const res = await fetch('api/products.json?v=12', { cache: 'no-cache' });
            if (!res.ok) return;
            const serverProducts = await res.json();
            if (!serverProducts || typeof serverProducts !== 'object') return;

            PRODUCTS.forEach(p => {
                const sp = serverProducts[p.id];
                const serverItems = (sp && sp.items && typeof sp.items === 'object') ? sp.items : {};
                p.items.forEach(it => {
                    if (Object.prototype.hasOwnProperty.call(serverItems, it.name)) {
                        const serverPrice = Number(serverItems[it.name]);
                        if (serverPrice > 0) {
                            it.price = serverPrice;
                            it.available = true;
                        } else {
                            it.available = false;
                        }
                    } else {
                        it.available = false;
                    }
                });
                p.available = p.items.some(it => it.available);
            });
            renderCatalog();
            refreshPromoBanners();
        } catch (_) {
            // Fallback silently to embedded synced prices/availability (e.g. if opened via file://)
        }
    }

    const state = {
        activeCategory: 'all',
        searchQuery: '',
        selectedProduct: null,
        selectedItem: null,
        isSubmitting: false
    };

    function showToast(msg, tone) {
        const t = document.getElementById('toast');
        if (!t) return;
        t.textContent = msg;
        t.classList.remove('border-slate-600', 'border-rose-500/60', 'border-emerald-500/60', 'bg-rose-950/95', 'bg-emerald-950/95', 'bg-slate-800/95');
        if (tone === 'error') {
            t.classList.add('border-rose-500/60', 'bg-rose-950/95');
        } else if (tone === 'success') {
            t.classList.add('border-emerald-500/60', 'bg-emerald-950/95');
        } else {
            t.classList.add('border-slate-600', 'bg-slate-800/95');
        }
        t.classList.remove('opacity-0', 'pointer-events-none', 'translate-y-3');
        clearTimeout(t.hideTimer);
        t.hideTimer = setTimeout(() => {
            t.classList.add('opacity-0', 'pointer-events-none', 'translate-y-3');
        }, 3200);
    }

    function setBodyScrollLock(locked) {
        document.body.style.overflow = locked ? 'hidden' : '';
    }

    function getMinAvailablePrice(product) {
        const avail = product.items.filter(it => it.available);
        if (!avail.length) return null;
        return Math.min(...avail.map(it => it.price));
    }

    function renderCatalog() {
        const container = document.getElementById('catalog-sections');
        if (!container) return;

        const q = state.searchQuery.toLowerCase();
        const catsToShow = state.activeCategory === 'all'
            ? CATEGORIES
            : CATEGORIES.filter(c => c.id === state.activeCategory);

        let html = '';
        catsToShow.forEach(cat => {
            const items = PRODUCTS.filter(p =>
                p.category === cat.id &&
                (q === '' || p.name.toLowerCase().includes(q) || p.publisher.toLowerCase().includes(q) || p.id.toLowerCase().includes(q))
            );
            if (items.length === 0) return;

            html += `
            <section class="mb-10" data-section="${escapeHTML(cat.id)}">
                <div class="flex items-center justify-between gap-3 border-b border-slate-800/90 pb-3 mb-4">
                    <div class="flex items-center gap-3 min-w-0">
                        ${buildCategoryIcon(cat, false)}
                        <div class="min-w-0">
                            <h2 class="text-lg sm:text-xl font-extrabold text-white tracking-tight break-words">${escapeHTML(cat.name)}</h2>
                            <p class="text-xs text-slate-400 break-words leading-snug">${escapeHTML(cat.desc)}</p>
                        </div>
                    </div>
                    <span class="shrink-0 whitespace-nowrap text-[11px] font-semibold bg-indigo-500/15 text-indigo-300 border border-indigo-500/30 px-2.5 py-1 rounded-full">${items.length} produk</span>
                </div>
                <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-4">
                    ${items.map(p => {
                        const minPrice = getMinAvailablePrice(p);
                        const statusPill = p.available
                            ? '<span class="text-[10px] font-bold uppercase tracking-wide text-emerald-300 bg-emerald-500/15 border border-emerald-500/25 px-2 py-0.5 rounded-full whitespace-nowrap">Instan</span>'
                            : '<span class="text-[10px] font-semibold uppercase tracking-wide text-amber-300/90 bg-amber-500/10 border border-amber-500/25 px-2 py-0.5 rounded-full whitespace-nowrap">Segera</span>';
                        const priceLine = minPrice !== null
                            ? `<div class="text-[11px] font-semibold text-cyan-300/90 mt-auto pt-2 border-t border-slate-800/70">Mulai ${formatRupiah(minPrice)}</div>`
                            : '<div class="text-[11px] text-slate-500 mt-auto pt-2 border-t border-slate-800/70">Harga segera hadir</div>';

                        return `
                        <button type="button" data-product-id="${escapeHTML(p.id)}"
                            class="product-card text-left bg-slate-900/80 border border-slate-800/90 rounded-2xl p-3.5 sm:p-4 flex flex-col gap-3 w-full ${p.available ? '' : 'opacity-80'}">
                            <div class="flex items-start w-full">
                                ${buildAppIcon(p)}
                            </div>
                            <div class="min-w-0">
                                <div class="flex flex-col items-start gap-1 sm:flex-row sm:items-start sm:justify-between sm:gap-2">
                                    ${statusPill.replace('class="', 'class="order-first sm:order-last sm:mt-0.5 ')}
                                    <div class="font-bold text-sm text-white leading-snug break-words max-w-full sm:order-first">${escapeHTML(p.name)}</div>
                                </div>
                                <div class="text-xs text-slate-400 mt-0.5 break-words leading-snug">${escapeHTML(p.publisher)}</div>
                            </div>
                            ${priceLine}
                        </button>`;
                    }).join('')}
                </div>
            </section>`;
        });

        if (!html) {
            container.innerHTML = `
            <div class="text-center py-14 px-4 rounded-3xl bg-slate-900/60 border border-slate-800">
                <div class="text-3xl mb-2">🔍</div>
                <div class="text-sm font-bold text-white mb-1">Produk tidak ditemukan</div>
                <p class="text-xs text-slate-400 mb-4">Coba kata kunci lain atau tampilkan semua kategori.</p>
                <button type="button" id="btn-reset-filter" class="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold transition">Tampilkan Semua Produk</button>
            </div>`;
            document.getElementById('btn-reset-filter')?.addEventListener('click', resetSearchAndFilter);
            return;
        }

        container.innerHTML = html;
        container.querySelectorAll('[data-product-id]').forEach(btn => {
            btn.addEventListener('click', () => openProductModal(btn.dataset.productId));
        });
    }

    function resetSearchAndFilter() {
        state.searchQuery = '';
        state.activeCategory = 'all';
        syncSearchInputs('');
        updateCategoryTabUI('all');
        renderCatalog();
    }

    function updateCategoryTabUI(activeCat) {
        document.querySelectorAll('.cat-tab').forEach(tab => {
            const isActive = tab.dataset.cat === activeCat;
            tab.classList.toggle('cat-tab-active', isActive);
        });
    }

    function syncSearchInputs(val) {
        const d = document.getElementById('search-input');
        const m = document.getElementById('search-input-mobile');
        if (d && d.value !== val) d.value = val;
        if (m && m.value !== val) m.value = val;
        const cd = document.getElementById('search-clear-desktop');
        const cm = document.getElementById('search-clear-mobile');
        if (cd) {
            cd.classList.toggle('hidden', !val);
            cd.classList.toggle('flex', !!val);
        }
        if (cm) {
            cm.classList.toggle('hidden', !val);
            cm.classList.toggle('flex', !!val);
        }
    }

    function updateModalFooter() {
        const priceEl = document.getElementById('modal-selected-price');
        const btn = document.getElementById('btn-proceed-checkout');
        const label = document.getElementById('btn-checkout-label');
        const notice = document.getElementById('modal-unavailable-notice');
        const item = state.selectedItem;

        if (!item) return;

        if (priceEl) {
            priceEl.textContent = item.available ? formatRupiah(item.price) : 'Belum Tersedia';
            priceEl.classList.toggle('text-emerald-400', item.available);
            priceEl.classList.toggle('text-amber-300', !item.available);
        }

        if (notice) {
            notice.classList.toggle('hidden', item.available);
        }

        if (btn && label && !state.isSubmitting) {
            btn.disabled = !item.available;
            label.textContent = item.available
                ? `Lanjut ke Pembayaran — ${formatRupiah(item.price)}`
                : 'Belum Tersedia untuk Dibeli';
            if (typeof updatePaymentChoice === 'function') updatePaymentChoice();
        }
    }

    function setModalInputError(msg) {
        const err = document.getElementById('modal-id-error');
        const inp = document.getElementById('modal-target-id');
        if (!err || !inp) return;
        if (msg) {
            err.textContent = msg;
            err.classList.remove('hidden');
            inp.classList.add('border-rose-500');
            inp.classList.remove('border-slate-700');
        } else {
            err.textContent = '';
            err.classList.add('hidden');
            inp.classList.remove('border-rose-500');
            inp.classList.add('border-slate-700');
        }
    }

    function openProductModal(productId) {
        const product = PRODUCTS.find(p => p.id === productId);
        if (!product) return;

        state.selectedProduct = product;
        state.selectedItem = product.items.find(it => it.available) || product.items[0];
        state.isSubmitting = false;

        document.getElementById('modal-icon').innerHTML = buildAppIcon(product);
        document.getElementById('modal-title').textContent = product.name;
        document.getElementById('modal-publisher').textContent = product.publisher;
        document.getElementById('modal-id-label').textContent = product.idLabel;

        const idInput = document.getElementById('modal-target-id');
        idInput.placeholder = product.placeholder;
        idInput.value = '';
        idInput.disabled = !product.available;
        setModalInputError('');

        const tutorialSteps = ID_TUTORIALS[product.id] || ['Masukkan ID / nomor tujuan sesuai produk yang dipilih.'];
        const tutBox = document.getElementById('modal-id-tutorial');
        if (tutBox) {
            tutBox.innerHTML = `
                <details class="group bg-indigo-950/35 border border-indigo-500/25 rounded-xl px-3.5 py-2.5 text-xs">
                    <summary class="cursor-pointer font-semibold text-indigo-300 flex items-center justify-between select-none list-none">
                        <span>💡 Cara menemukan ${escapeHTML(product.idLabel)}</span>
                        <span class="transition-transform group-open:rotate-180 text-indigo-400">▾</span>
                    </summary>
                    <ol class="mt-2 space-y-1 text-slate-300 list-decimal list-inside border-t border-indigo-500/15 pt-2">
                        ${tutorialSteps.map(step => `<li>${escapeHTML(step)}</li>`).join('')}
                    </ol>
                </details>
            `;
        }

        const countEl = document.getElementById('modal-items-count');
        if (countEl) countEl.textContent = `${product.items.length} pilihan`;

        const itemsBox = document.getElementById('modal-items');
        const selectedIdx = product.items.indexOf(state.selectedItem);

        itemsBox.innerHTML = product.items.map((it, idx) => {
            const isSelected = idx === selectedIdx;
            const baseClass = 'nominal-btn text-left p-3 rounded-xl border transition flex flex-col justify-between gap-1';
            const stateClass = isSelected
                ? 'border-indigo-400 bg-indigo-500/20 ring-1 ring-indigo-400/50'
                : (it.available
                    ? 'border-slate-700/90 bg-slate-800/60 hover:border-slate-500'
                    : 'border-slate-800 bg-slate-900/50 opacity-65');
            const subLabel = it.available
                ? `<div class="text-xs text-emerald-400 font-bold">${formatRupiah(it.price)}</div>`
                : '<div class="text-[11px] text-amber-300/90 font-semibold">Segera Hadir</div>';

            return `
                <button type="button" data-item-idx="${idx}" class="${baseClass} ${stateClass}">
                    <div class="text-xs sm:text-sm font-semibold text-white leading-snug">${escapeHTML(it.name)}</div>
                    ${subLabel}
                </button>`;
        }).join('');

        itemsBox.querySelectorAll('.nominal-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const idx = parseInt(btn.dataset.itemIdx, 10);
                state.selectedItem = product.items[idx];
                itemsBox.querySelectorAll('.nominal-btn').forEach((b, i) => {
                    const it = product.items[i];
                    const active = i === idx;
                    b.className = 'nominal-btn text-left p-3 rounded-xl border transition flex flex-col justify-between gap-1 ' + (
                        active
                            ? 'border-indigo-400 bg-indigo-500/20 ring-1 ring-indigo-400/50'
                            : (it.available
                                ? 'border-slate-700/90 bg-slate-800/60 hover:border-slate-500'
                                : 'border-slate-800 bg-slate-900/50 opacity-65')
                    );
                });
                updateModalFooter();
            });
        });

        updateModalFooter();
        document.getElementById('order-modal').classList.remove('hidden');
        setBodyScrollLock(true);
        if (product.available) {
            setTimeout(() => idInput.focus(), 50);
        }
    }

    function closeOrderModal() {
        document.getElementById('order-modal')?.classList.add('hidden');
        setBodyScrollLock(false);
    }

    async function proceedToCheckout() {
        if (state.isSubmitting) return;
        if (!state.selectedProduct || !state.selectedItem) {
            return showToast('Pilih produk dan nominal terlebih dahulu.', 'error');
        }
        if (!state.selectedItem.available) {
            return showToast('Layanan ini belum tersedia untuk dibeli.', 'error');
        }

        const idInput = document.getElementById('modal-target-id');
        const targetId = sanitizeInput(idInput.value);
        if (targetId.length < 3) {
            setModalInputError('Mohon masukkan ID / nomor tujuan minimal 3 karakter.');
            idInput.focus();
            return showToast('Mohon masukkan ID / Nomor tujuan yang valid.', 'error');
        }
        if (!TARGET_REGEX.test(targetId)) {
            setModalInputError('Gunakan huruf, angka, spasi, atau simbol standar (@ . # ( ) + - / ,).');
            idInput.focus();
            return showToast('Format ID tujuan mengandung karakter yang tidak diizinkan.', 'error');
        }
        setModalInputError('');

        if (!checkRateLimit('checkout', 1500)) {
            return showToast('Mohon tunggu sebentar sebelum mengirim ulang.');
        }

        const btn = document.getElementById('btn-proceed-checkout');
        const label = document.getElementById('btn-checkout-label');
        const payMethod = selectedPayMethod();
        state.isSubmitting = true;
        btn.disabled = true;
        label.innerHTML = '<span class="tokome-spinner" aria-hidden="true"></span><span>' + (payMethod === 'dompetme' ? 'Memproses pembayaran DOMPETME...' : 'Menghubungkan ke iPaymu...') + '</span>';

        try {
            const headers = { 'Content-Type': 'application/json' };
            if (account.loggedIn && account.csrf) headers['X-CSRF-Token'] = account.csrf;
            const res = await fetch('api/checkout.php', {
                method: 'POST',
                credentials: 'same-origin',
                headers,
                body: JSON.stringify({
                    product: state.selectedProduct.id,
                    item: state.selectedItem.name,
                    target: targetId,
                    payment_method: payMethod
                })
            });

            let data = null;
            try {
                data = await res.json();
            } catch (_) {
                throw new SyntaxError('Invalid JSON');
            }

            if (res.status === 401 || res.status === 403) {
                await loadAccount();
            }
            if (data && data.code === 'insufficient_balance') {
                if (account.user && typeof data.balance === 'number') account.user.balance = data.balance;
                updatePaymentChoice();
            }
            if (!res.ok || !data || !data.redirect_url) {
                throw new Error((data && data.error) || 'Checkout gagal. Silakan coba lagi.');
            }
            location.href = data.redirect_url;
        } catch (e) {
            const msg = (e instanceof SyntaxError || e instanceof TypeError)
                ? 'Server pembayaran tidak bisa dihubungi. Periksa koneksi Anda.'
                : e.message;
            showToast(msg, 'error');
            state.isSubmitting = false;
            updateModalFooter();
        }
    }

    // === ORDER STATUS BANNER & TRACK ORDER MODAL ===
    function renderOrderStatusCard(orderId, data, errorMsg) {
        if (errorMsg) {
            return `
                <div class="rounded-2xl bg-rose-500/10 border border-rose-500/30 p-4 text-xs text-rose-200 flex items-start justify-between gap-3">
                    <div>
                        <div class="font-bold text-rose-300 mb-0.5">Pesanan Tidak Ditemukan</div>
                        <div>${escapeHTML(errorMsg)}</div>
                        <div class="mt-1 text-[11px] text-rose-300/80 font-mono">Kode: ${escapeHTML(orderId)}</div>
                    </div>
                </div>`;
        }

        const paidFulfillment = {
            sent: {
                title: 'Produk Terkirim',
                desc: 'Pembayaran diterima dan produk sudah dikirim ke ID/nomor tujuan Anda.',
                wrap: 'bg-emerald-500/10 border-emerald-500/30',
                badge: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
                icon: '✓'
            },
            processing: {
                title: 'Pembayaran Diterima · Sedang Diproses',
                desc: 'Pembayaran diterima. Produk sedang diproses dan akan segera dikirim. Klik Cek Ulang beberapa saat lagi.',
                wrap: 'bg-sky-500/10 border-sky-500/30',
                badge: 'bg-sky-500/20 text-sky-300 border-sky-500/30',
                icon: '⏳'
            },
            manual: {
                title: 'Pembayaran Diterima · Perlu Bantuan',
                desc: 'Pembayaran Anda sudah diterima. Pesanan ini perlu diproses oleh admin. Jika produk belum masuk, hubungi admin melalui Contact Us dengan menyertakan kode pesanan.',
                wrap: 'bg-amber-500/10 border-amber-500/30',
                badge: 'bg-amber-500/20 text-amber-300 border-amber-500/30',
                icon: '!'
            }
        };

        const meta = {
            paid: paidFulfillment[data.fulfillment] || {
                title: 'Pembayaran Diterima',
                desc: 'Pesanan Anda sudah lunas dan sedang diproses.',
                wrap: 'bg-emerald-500/10 border-emerald-500/30',
                badge: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
                icon: '✓'
            },
            pending: {
                title: 'Menunggu Pembayaran',
                desc: 'Selesaikan pembayaran di iPaymu agar pesanan segera diproses.',
                wrap: 'bg-amber-500/10 border-amber-500/30',
                badge: 'bg-amber-500/20 text-amber-300 border-amber-500/30',
                icon: '⏳'
            },
            failed: {
                title: 'Pembayaran Gagal / Kedaluwarsa',
                desc: 'Transaksi dibatalkan atau melewati batas waktu pembayaran.',
                wrap: 'bg-rose-500/10 border-rose-500/30',
                badge: 'bg-rose-500/20 text-rose-300 border-rose-500/30',
                icon: '✕'
            }
        }[data.status] || {
            title: 'Status Tidak Diketahui',
            desc: 'Silakan hubungi admin dengan menyertakan kode pesanan.',
            wrap: 'bg-slate-800/80 border-slate-700',
            badge: 'bg-slate-700 text-slate-200 border-slate-600',
            icon: '?'
        };

        const details = [];
        if (data.product_name || data.product) details.push(`<div><span class="text-slate-400">Produk:</span> <span class="text-white font-semibold">${escapeHTML(data.product_name || data.product)}</span></div>`);
        if (data.item) details.push(`<div><span class="text-slate-400">Paket:</span> <span class="text-white font-semibold">${escapeHTML(data.item)}</span></div>`);
        if (data.total) details.push(`<div><span class="text-slate-400">Total:</span> <span class="text-emerald-400 font-bold">${formatRupiah(data.total)}</span></div>`);

        return `
            <div class="rounded-2xl border p-4 ${meta.wrap}">
                <div class="flex flex-wrap items-center justify-between gap-2 mb-2">
                    <span class="inline-flex items-center gap-1.5 text-xs font-bold px-2.5 py-1 rounded-full border ${meta.badge}">
                        <span>${meta.icon}</span>
                        <span>${meta.title}</span>
                    </span>
                    <span class="text-xs font-mono text-slate-300">${escapeHTML(data.id || orderId)}</span>
                </div>
                <p class="text-xs text-slate-200 mb-2.5">${meta.desc}</p>
                ${details.length ? `<div class="grid sm:grid-cols-3 gap-1.5 text-xs pt-2.5 border-t border-white/10">${details.join('')}</div>` : ''}
            </div>`;
    }

    async function fetchOrderStatus(orderId) {
        const res = await fetch('api/status.php?order_id=' + encodeURIComponent(orderId), { cache: 'no-store' });
        const data = await res.json();
        if (!res.ok) {
            throw new Error((data && data.error) || 'Pesanan tidak ditemukan.');
        }
        return data;
    }

    async function showOrderStatusBanner() {
        const params = new URLSearchParams(location.search);
        const id = (params.get('order_id') || params.get('reference_id') || '').trim().toUpperCase();
        if (!id) return;

        const banner = document.getElementById('order-status-banner');
        if (!banner) return;

        banner.classList.remove('hidden');
        banner.className = 'mb-6 rounded-2xl border border-slate-700/80 p-4 sm:p-5 bg-slate-900/90 backdrop-blur';
        banner.innerHTML = `
            <div class="flex items-center justify-between gap-3">
                <div class="flex items-center gap-2.5 text-xs text-slate-300">
                    <span class="tokome-spinner text-indigo-400"></span>
                    <span>Memeriksa status pesanan <strong class="font-mono text-white">${escapeHTML(id)}</strong>...</span>
                </div>
                <button type="button" id="banner-close-btn" class="text-slate-400 hover:text-white text-sm px-2">✕</button>
            </div>`;
        document.getElementById('banner-close-btn')?.addEventListener('click', () => banner.classList.add('hidden'));

        try {
            const data = await fetchOrderStatus(id);
            banner.innerHTML = `
                <div class="flex items-center justify-between gap-2 mb-3">
                    <div class="text-xs font-bold uppercase tracking-wider text-slate-400">Status Transaksi Terakhir</div>
                    <div class="flex items-center gap-2">
                        <button type="button" id="banner-refresh-btn" class="text-xs font-semibold text-cyan-300 hover:text-cyan-200 px-2.5 py-1 rounded-lg bg-slate-800 border border-slate-700 transition">↻ Cek Ulang</button>
                        <button type="button" id="banner-close-btn" aria-label="Tutup banner status" class="text-slate-400 hover:text-white text-sm px-2 py-1">✕</button>
                    </div>
                </div>
                ${renderOrderStatusCard(id, data, null)}`;
        } catch (e) {
            const msg = (e instanceof SyntaxError || e instanceof TypeError)
                ? 'Status belum dapat dicek saat ini. Simpan kode pesanan Anda dan coba lagi.'
                : e.message;
            banner.innerHTML = `
                <div class="flex items-center justify-between gap-2 mb-3">
                    <div class="text-xs font-bold uppercase tracking-wider text-slate-400">Status Transaksi</div>
                    <button type="button" id="banner-close-btn" aria-label="Tutup banner status" class="text-slate-400 hover:text-white text-sm px-2 py-1">✕</button>
                </div>
                ${renderOrderStatusCard(id, null, msg)}`;
        }

        document.getElementById('banner-close-btn')?.addEventListener('click', () => banner.classList.add('hidden'));
        document.getElementById('banner-refresh-btn')?.addEventListener('click', () => showOrderStatusBanner());
    }

    function openTrackModal() {
        const modal = document.getElementById('track-modal');
        if (!modal) return;
        modal.classList.remove('hidden');
        setBodyScrollLock(true);
        setTimeout(() => document.getElementById('track-order-input')?.focus(), 50);
    }

    function closeTrackModal() {
        document.getElementById('track-modal')?.classList.add('hidden');
        setBodyScrollLock(false);
    }

    async function handleTrackSubmit(e) {
        e.preventDefault();
        const inp = document.getElementById('track-order-input');
        const btn = document.getElementById('track-submit');
        const outBox = document.getElementById('track-result');
        const orderId = sanitizeInput(inp.value).toUpperCase();

        if (!/^TKM-[A-F0-9]{16}$/.test(orderId)) {
            outBox.classList.remove('hidden');
            outBox.innerHTML = renderOrderStatusCard(orderId || '-', null, 'Format kode pesanan tidak valid. Contoh: TKM-A1B2C3D4E5F67890.');
            return;
        }

        btn.disabled = true;
        btn.textContent = 'Memeriksa...';
        outBox.classList.remove('hidden');
        outBox.innerHTML = '<div class="flex items-center gap-2 text-xs text-slate-300 py-2"><span class="tokome-spinner text-indigo-400"></span><span>Mencari data pesanan...</span></div>';

        try {
            const data = await fetchOrderStatus(orderId);
            outBox.innerHTML = renderOrderStatusCard(orderId, data, null);
        } catch (err) {
            const msg = (err instanceof SyntaxError || err instanceof TypeError)
                ? 'Tidak dapat terhubung ke server. Coba beberapa saat lagi.'
                : err.message;
            outBox.innerHTML = renderOrderStatusCard(orderId, null, msg);
        } finally {
            btn.disabled = false;
            btn.textContent = 'Cek Status Sekarang';
        }
    }

    // === CS AI (automated assistant) ===
    function isAdminOnline() {
        try {
            const hour = parseInt(new Intl.DateTimeFormat('en-US', {
                timeZone: 'Asia/Jakarta',
                hour: 'numeric',
                hour12: false
            }).format(new Date()), 10);
            return hour >= 8 && hour < 22;
        } catch (_) {
            const now = new Date();
            const wib = new Date(now.getTime() + (now.getTimezoneOffset() * 60000) + (3600000 * 7));
            const h = wib.getHours();
            return h >= 8 && h < 22;
        }
    }

    function appendChat(sender, html) {
        const box = document.getElementById('cs-messages');
        if (!box) return;
        const div = document.createElement('div');
        div.className = sender === 'user'
            ? 'self-end bg-indigo-600 text-white text-xs leading-relaxed px-3.5 py-2 rounded-2xl rounded-tr-sm max-w-[85%]'
            : 'self-start bg-slate-800 border border-slate-700/80 text-slate-200 text-xs leading-relaxed px-3.5 py-2 rounded-2xl rounded-tl-sm max-w-[90%]';
        div.innerHTML = html;
        box.appendChild(div);
        box.scrollTop = box.scrollHeight;
    }

    function openCSChat() {
        const win = document.getElementById('cs-window');
        if (!win) return;
        win.classList.remove('hidden-chat');
        const box = document.getElementById('cs-messages');
        if (box) box.scrollTop = box.scrollHeight;
        setTimeout(() => {
            const inp = document.getElementById('cs-input');
            if (inp && window.matchMedia('(min-width: 640px)').matches) inp.focus({ preventScroll: true });
        }, 120);
    }

    const CS_TRACK_BTN = '<br><button type="button" class="cs-action" data-cs-action="track">🔎 Buka Cek Pesanan</button>';

    function csAdminHoursNote() {
        return isAdminOnline()
            ? 'Jam layanan admin saat ini berlangsung (08:00–22:00 WIB), tetapi chat ini dijawab otomatis oleh Asisten AI.'
            : 'Saat ini di luar jam layanan admin (08:00–22:00 WIB). Chat ini tetap dijawab otomatis oleh Asisten AI 24 jam.';
    }

    function csUnavailableList() {
        const names = PRODUCTS.filter(p => !p.available).map(p => p.name);
        return names.length ? names.join(', ') : '';
    }

    // Keyword aliases so customers can name products naturally
    const CS_PRODUCT_ALIASES = {
        mlbb: ['mobile legends', 'mlbb', ' ml '],
        ff: ['free fire', 'freefire', ' epep'],
        pubgm: ['pubg'],
        hok: ['honor of kings', ' hok'],
        mcgg: ['magic chess', 'mcgg'],
        hsr: ['honkai', 'star rail'],
        codm: ['call of duty', 'codm', ' cod '],
        fcmobile: ['fc mobile', 'fifa'],
        roblox: ['roblox', 'robux'],
        valorant: ['valorant'],
        steam: ['steam'],
        telkomsel: ['telkomsel'],
        dana: ['dana'],
        gopay: ['gopay'],
        ovo: ['ovo'],
        shopeepay: ['shopeepay'],
        linkaja: ['linkaja', 'link aja']
    };

    function csFindProduct(low) {
        const padded = ' ' + low + ' ';
        for (const p of PRODUCTS) {
            const name = String(p.name || '').toLowerCase();
            if (name.length >= 3 && padded.includes(name)) return p;
        }
        for (const [id, aliases] of Object.entries(CS_PRODUCT_ALIASES)) {
            if (aliases.some(a => padded.includes(a))) {
                const p = PRODUCTS.find(x => x.id === id);
                if (p) return p;
            }
        }
        return null;
    }

    function csProductReply(p) {
        if (!p.available) {
            return '<strong>' + escapeHTML(p.name) + '</strong> saat ini bertanda <strong>Segera Hadir</strong> dan belum bisa dibeli. Silakan pilih produk lain yang bertanda <em>Instan</em>, atau tanyakan lagi nanti.';
        }
        const min = getMinAvailablePrice(p);
        const priceTxt = (typeof min === 'number' && min > 0) ? ' Harga mulai <strong>' + formatRupiah(min) + '</strong>.' : '';
        return 'Ya, <strong>' + escapeHTML(p.name) + '</strong> tersedia.' + priceTxt + ' Ketuk produknya di katalog (atau banner game di bagian atas), masukkan <strong>' + escapeHTML(p.idLabel || 'ID tujuan') + '</strong>, pilih nominal, lalu klik <strong>Lanjut ke Pembayaran</strong>.<br><button type="button" class="cs-action" data-cs-action="product" data-product-id="' + escapeHTML(p.id) + '">Buka ' + escapeHTML(p.name) + ' →</button>';
    }

    function csReplyFor(low) {
        const has = (...words) => words.some(w => low.includes(w));
        const codeMatch = low.toUpperCase().match(/TKM-[A-F0-9]{16}/);

        if (has('admin', 'manusia', 'operator', 'komplain', 'keluhan', 'tidak puas', 'customer service')) {
            return 'Chat ini dilayani oleh <strong>Asisten AI otomatis</strong>, bukan admin manusia. ' + csAdminHoursNote()
                + ' Untuk kendala pesanan, siapkan <strong>Kode Pesanan (TKM-...)</strong> Anda agar pengecekan lebih cepat.' + CS_TRACK_BTN;
        }
        if (has('refund', 'kembalikan dana', 'pengembalian', 'uang kembali', 'dana kembali')) {
            return '<strong>Refund:</strong> Asisten AI tidak dapat memproses pengembalian dana secara otomatis. Silakan cek dulu status pesanan Anda. Jika pembayaran sudah diterima tetapi produk belum masuk, simpan <strong>Kode Pesanan (TKM-...)</strong> dan bukti pembayaran untuk disampaikan ke admin pada jam layanan 08:00–22:00 WIB.' + CS_TRACK_BTN;
        }
        if (has('belum masuk', 'belum diterima', 'tidak masuk', 'belum dapat', 'belum dapet', 'pending', 'tertunda', 'gagal', 'kedaluwarsa', 'expired', 'kendala', 'error', 'bermasalah', 'saldo terpotong', 'terpotong', 'dobel', 'ganda', 'dua kali')) {
            return '<strong>Kendala Pembayaran / Pesanan:</strong><br>1. Klik <strong>Cek Pesanan</strong> dan masukkan kode <code>TKM-...</code> (kode tampil di halaman status setelah kembali dari iPaymu).<br>2. <em>Menunggu Pembayaran</em>: selesaikan pembayaran di iPaymu sebelum batas waktu.<br>3. <em>Pembayaran Diterima</em>: pembayaran sudah lunas dan pesanan sedang diproses.<br>4. <em>Gagal / Kedaluwarsa</em>: transaksi dibatalkan atau lewat batas waktu; silakan buat pesanan baru.<br>Jika sudah membayar tetapi status tidak berubah, simpan kode pesanan dan bukti bayar untuk admin (jam layanan 08:00–22:00 WIB).' + CS_TRACK_BTN;
        }
        if (has('belum tersedia', 'tidak tersedia', 'segera hadir', 'segera', 'coming soon', 'tidak bisa dibeli', 'maintenance')) {
            const list = csUnavailableList();
            return '<strong>Produk Belum Tersedia:</strong> Produk bertanda <strong>Segera</strong> belum bisa dibeli karena harga jualnya belum ditetapkan.'
                + (list ? '<br>Saat ini belum tersedia: ' + escapeHTML(list) + '.' : '')
                + '<br>Produk bertanda <em>Instan</em> bisa langsung dibeli.';
        }
        if (has('salah id', 'id salah', 'salah masuk', 'keliru', 'salah nomor', 'salah akun')) {
            return '<strong>Salah memasukkan ID:</strong> Periksa kembali ID/nomor tujuan sebelum klik <strong>Lanjut ke Pembayaran</strong>. Di jendela top up ada panduan <em>Cara menemukan ID</em>. Jika pesanan sudah dibayar dengan ID yang salah, cek status pesanan lalu siapkan kode <code>TKM-...</code> untuk disampaikan ke admin pada jam layanan 08:00–22:00 WIB.' + CS_TRACK_BTN;
        }
        if (codeMatch || has('cek', 'pesanan', 'status', 'lacak', 'order', 'kode pesanan')) {
            return (codeMatch ? 'Kode pesanan <code>' + escapeHTML(codeMatch[0]) + '</code> dapat dicek melalui ' : 'Untuk mengecek status pesanan, klik ')
                + 'tombol <strong>Cek Pesanan</strong> di pojok kanan atas, lalu masukkan kode pesanan dengan format <code>TKM-...</code> (TKM- diikuti 16 karakter). Status yang tampil: <em>Menunggu Pembayaran</em>, <em>Pembayaran Diterima</em>, atau <em>Gagal / Kedaluwarsa</em>.' + CS_TRACK_BTN;
        }
        if (has('metode', 'bayar', 'pembayaran', 'qris', 'virtual account', ' va ', 'gopay', 'shopeepay', 'kartu', 'visa', 'mastercard', 'transfer', 'bank')) {
            return '<strong>Metode Pembayaran:</strong> Setelah klik <strong>Lanjut ke Pembayaran</strong>, Anda diarahkan ke halaman aman <strong>iPaymu</strong> untuk memilih metode: <strong>QRIS</strong>, <strong>Virtual Account</strong> bank, e-wallet seperti <strong>ShopeePay</strong>, atau <strong>Kartu Kredit/Debit</strong> (sesuai yang aktif di akun iPaymu). QRIS dapat dibayar dengan aplikasi DANA, OVO, GoPay, ShopeePay, atau aplikasi lain yang mendukung QRIS.';
        }
        if (has('id saya', 'user id', 'cari id', 'lihat id', 'temukan id', 'zone id', 'uid', 'cara menemukan id')) {
            const p = csFindProduct(low);
            if (p && ID_TUTORIALS[p.id]) {
                return '<strong>Cara menemukan ' + escapeHTML(p.idLabel || 'ID') + ' ' + escapeHTML(p.name) + ':</strong><br>' + ID_TUTORIALS[p.id].map((st, i) => (i + 1) + '. ' + escapeHTML(st)).join('<br>');
            }
            return 'Buka produk yang ingin di-top up, lalu klik panduan <strong>💡 Cara menemukan ID</strong> di jendela top up untuk melihat langkah sesuai produk tersebut.';
        }
        const prod = csFindProduct(low);
        if (prod && has('harga', 'berapa', 'ada ', 'tersedia', 'top', 'beli', 'jual', 'bisa')) {
            return csProductReply(prod);
        }
        if (has('harga', 'murah', 'promo', 'diskon')) {
            return 'Harga setiap paket tertera di jendela top up setelah Anda memilih produk, dan harga "Mulai ..." tampil di kartu produk. Total yang harus dibayar adalah nominal yang tampil sebelum lanjut ke iPaymu.';
        }
        if (has('cara', 'top-up', 'top up', 'topup', 'gimana', 'bagaimana', 'langkah', 'beli', 'pesan')) {
            return '<strong>Cara Top Up:</strong><br>1. Pilih produk bertanda <em>Instan</em> di katalog, atau klik banner game di bagian atas.<br>2. Masukkan ID / nomor tujuan (lihat panduan <em>Cara menemukan ID</em>).<br>3. Pilih nominal / paket.<br>4. Klik <strong>Lanjut ke Pembayaran</strong> dan selesaikan pembayaran di halaman iPaymu.<br>5. Setelah kembali ke TOKOME, status pesanan tampil otomatis dan bisa dicek lagi lewat <strong>Cek Pesanan</strong>.';
        }
        if (has('halo', 'hai', 'hello', ' hi ', 'pagi', 'siang', 'sore', 'malam', 'assalam')) {
            return 'Halo! Saya Asisten AI TOKOME (otomatis). Silakan pilih topik cepat di bawah atau ketik pertanyaan, misalnya <em>cara top up</em>, <em>cek pesanan</em>, <em>metode pembayaran</em>, atau nama game yang ingin di-top up.';
        }
        if (has('jam', 'buka', 'operasional', '24 jam')) {
            return 'Website TOKOME dan Asisten AI ini aktif 24 jam. ' + csAdminHoursNote();
        }
        if (has('aman', 'terpercaya', 'penipu', 'resmi')) {
            return 'Pembayaran di TOKOME diproses melalui halaman aman <strong>iPaymu</strong>. Jangan bagikan kata sandi, PIN, atau kode OTP kepada siapa pun. Status pesanan selalu bisa dicek dengan kode <code>TKM-...</code>.' + CS_TRACK_BTN;
        }
        if (prod) return csProductReply(prod);
        return 'Maaf, saya belum memahami pertanyaan itu. Saya Asisten AI otomatis dan bisa membantu soal <strong>cara top up</strong>, <strong>cek pesanan</strong>, <strong>metode pembayaran</strong>, <strong>produk belum tersedia</strong>, dan <strong>kendala pembayaran</strong>. Silakan pilih topik cepat di bawah atau tulis ulang pertanyaan Anda.';
    }

    function handleCSMessage(rawText) {
        const text = sanitizeInput(rawText);
        if (!text) return;
        appendChat('user', escapeHTML(text));
        const low = ' ' + text.toLowerCase() + ' ';
        setTimeout(() => appendChat('bot', csReplyFor(low)), 300);
    }

    // === GAME PROMO BANNERS ===
    const promo = { index: 0, timer: null, paused: false };

    function promoSlides() {
        return Array.from(document.querySelectorAll('#promo-track .promo-slide')).filter(s => !s.hidden);
    }

    function promoScrollTo(i, smooth) {
        const track = document.getElementById('promo-track');
        const slides = promoSlides();
        if (!track || !slides.length) return;
        const n = slides.length;
        promo.index = ((i % n) + n) % n;
        const slide = slides[promo.index];
        const left = slide.offsetLeft - slides[0].offsetLeft;
        track.scrollTo({ left, behavior: smooth === false ? 'auto' : 'smooth' });
        promoUpdateDots();
    }

    function promoUpdateDots() {
        document.querySelectorAll('#promo-dots .promo-dot').forEach((d, i) => {
            d.classList.toggle('promo-dot-active', i === promo.index);
            d.setAttribute('aria-selected', i === promo.index ? 'true' : 'false');
        });
    }

    function promoDetectIndex() {
        const track = document.getElementById('promo-track');
        const slides = promoSlides();
        if (!track || !slides.length) return;
        const base = slides[0].offsetLeft;
        let best = 0, bestDist = Infinity;
        slides.forEach((s, i) => {
            const d = Math.abs((s.offsetLeft - base) - track.scrollLeft);
            if (d < bestDist) { bestDist = d; best = i; }
        });
        promo.index = best;
        promoUpdateDots();
    }

    function promoBuildDots() {
        const dots = document.getElementById('promo-dots');
        if (!dots) return;
        const slides = promoSlides();
        dots.innerHTML = slides.map((s, i) => '<button type="button" class="promo-dot' + (i === 0 ? ' promo-dot-active' : '') + '" role="tab" data-idx="' + i + '" aria-label="Banner ' + (i + 1) + '" aria-selected="' + (i === 0 ? 'true' : 'false') + '"></button>').join('');
        dots.querySelectorAll('.promo-dot').forEach(d => d.addEventListener('click', () => {
            promoScrollTo(parseInt(d.dataset.idx, 10));
            promoRestartAuto();
        }));
    }

    // Hide banners for products that are currently unavailable (no dead ends)
    function refreshPromoBanners() {
        const section = document.getElementById('promo-banners');
        if (!section) return;
        section.querySelectorAll('.promo-slide').forEach(slide => {
            const p = PRODUCTS.find(x => x.id === slide.dataset.productId);
            slide.hidden = !(p && p.available);
        });
        const visible = promoSlides().length;
        section.classList.toggle('hidden', visible === 0);
        promoBuildDots();
        promo.index = Math.min(promo.index, Math.max(0, visible - 1));
        promoUpdateDots();
    }

    function promoRestartAuto() {
        if (promo.timer) clearInterval(promo.timer);
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        promo.timer = setInterval(() => {
            if (promo.paused || document.hidden) return;
            const orderModal = document.getElementById('order-modal');
            if (orderModal && !orderModal.classList.contains('hidden')) return;
            const slides = promoSlides();
            if (slides.length < 2) return;
            promoScrollTo(promo.index + 1 >= slides.length ? 0 : promo.index + 1);
        }, 5000);
    }

    function initPromoBanners() {
        const section = document.getElementById('promo-banners');
        const track = document.getElementById('promo-track');
        if (!section || !track) return;
        refreshPromoBanners();

        track.querySelectorAll('.promo-slide').forEach(slide => {
            slide.addEventListener('click', () => {
                const id = slide.dataset.productId;
                const p = PRODUCTS.find(x => x.id === id);
                if (!p || !p.available) {
                    refreshPromoBanners();
                    showToast('Produk ini sedang belum tersedia. Silakan pilih produk lain.', 'error');
                    return;
                }
                openProductModal(id);
            });
        });

        document.getElementById('promo-prev')?.addEventListener('click', () => { promoScrollTo(promo.index - 1); promoRestartAuto(); });
        document.getElementById('promo-next')?.addEventListener('click', () => { promoScrollTo(promo.index + 1); promoRestartAuto(); });
        track.addEventListener('keydown', (e) => {
            if (e.key === 'ArrowRight') { e.preventDefault(); promoScrollTo(promo.index + 1); }
            if (e.key === 'ArrowLeft') { e.preventDefault(); promoScrollTo(promo.index - 1); }
        });

        let scrollTick = null;
        track.addEventListener('scroll', () => {
            if (scrollTick) return;
            scrollTick = setTimeout(() => { scrollTick = null; promoDetectIndex(); }, 80);
        }, { passive: true });

        ['mouseenter', 'focusin', 'touchstart', 'pointerdown'].forEach(ev => section.addEventListener(ev, () => { promo.paused = true; }, { passive: true }));
        ['mouseleave', 'focusout'].forEach(ev => section.addEventListener(ev, () => { promo.paused = false; }));
        section.addEventListener('touchend', () => { setTimeout(() => { promo.paused = false; }, 4000); }, { passive: true });

        promoRestartAuto();
    }


    // === AKUN GOOGLE, PROFIL, DAN DOMPET DOMPETME ===
    const account = { loaded: false, googleEnabled: false, clientId: null, loggedIn: false, csrf: null, user: null, gisReady: false, profileTab: 'orders' };

    function escapeHtml(v) {
        return String(v == null ? '' : v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    }

    function formatTanggal(iso) {
        if (!iso) return '-';
        const d = new Date(iso);
        if (isNaN(d.getTime())) return '-';
        return d.toLocaleString('id-ID', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
    }

    async function accountFetch(url, options) {
        const opts = Object.assign({ credentials: 'same-origin', cache: 'no-store' }, options || {});
        opts.headers = Object.assign({}, opts.headers || {});
        if (account.loggedIn && account.csrf && (opts.method || 'GET').toUpperCase() !== 'GET') {
            opts.headers['X-CSRF-Token'] = account.csrf;
        }
        const res = await fetch(url, opts);
        let data = null;
        try { data = await res.json(); } catch (_) { data = null; }
        return { res, data };
    }

    function renderAccountArea() {
        const btn = document.getElementById('btn-account');
        const label = document.getElementById('btn-account-label');
        if (!btn || !label) return;
        btn.querySelector('img.account-avatar')?.remove();
        if (account.loggedIn && account.user) {
            const first = (account.user.name || account.user.email || 'Profil').split(/\s+/)[0];
            label.textContent = first;
            if (account.user.picture) {
                const img = document.createElement('img');
                img.src = account.user.picture;
                img.alt = '';
                img.referrerPolicy = 'no-referrer';
                img.className = 'account-avatar';
                img.addEventListener('error', () => img.remove());
                btn.insertBefore(img, label);
                btn.querySelector('svg')?.classList.add('hidden');
            }
            btn.title = 'Profil & DOMPETME · Saldo ' + formatRupiah(account.user.balance);
        } else {
            label.textContent = 'Masuk';
            btn.querySelector('svg')?.classList.remove('hidden');
            btn.title = 'Masuk dengan Google';
        }
        updatePaymentChoice();
    }

    async function loadAccount() {
        try {
            const { res, data } = await accountFetch('api/me.php');
            if (res.ok && data) {
                account.googleEnabled = !!data.google_enabled;
                account.clientId = data.google_client_id || null;
                account.loggedIn = !!data.logged_in;
                account.csrf = data.csrf || null;
                account.user = data.user || null;
            }
        } catch (_) {
            // Endpoint akun tidak tersedia: website tetap berjalan sebagai tamu.
        }
        account.loaded = true;
        renderAccountArea();
    }

    function setLoginMessage(msg) {
        const el = document.getElementById('login-message');
        if (!el) return;
        el.textContent = msg || '';
        el.classList.toggle('hidden', !msg);
    }

    function loadGis() {
        return new Promise((resolve) => {
            if (window.google && window.google.accounts && window.google.accounts.id) return resolve(true);
            let s = document.querySelector('script[data-gis]');
            if (!s) {
                s = document.createElement('script');
                s.src = 'https://accounts.google.com/gsi/client';
                s.async = true;
                s.defer = true;
                s.dataset.gis = '1';
                document.head.appendChild(s);
            }
            s.addEventListener('load', () => resolve(!!(window.google && window.google.accounts && window.google.accounts.id)));
            s.addEventListener('error', () => resolve(false));
            setTimeout(() => resolve(!!(window.google && window.google.accounts && window.google.accounts.id)), 8000);
        });
    }

    async function handleGoogleCredential(response) {
        const credential = response && response.credential;
        if (!credential) {
            setLoginMessage('Login Google dibatalkan atau gagal.');
            return;
        }
        setLoginMessage('Memverifikasi login...');
        try {
            const { res, data } = await accountFetch('api/google_login.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ credential })
            });
            if (!res.ok || !data || !data.logged_in) {
                throw new Error((data && data.error) || 'Login Google gagal. Silakan coba lagi.');
            }
            account.loggedIn = true;
            account.csrf = data.csrf || null;
            account.user = data.user || null;
            closeLoginModal();
            renderAccountArea();
            showToast('Berhasil masuk. Selamat datang, ' + ((account.user && account.user.name) || '') + '!', 'success');
        } catch (e) {
            setLoginMessage(e && e.message ? e.message : 'Login Google gagal. Silakan coba lagi.');
        }
    }

    async function openLoginModal() {
        const m = document.getElementById('login-modal');
        if (!m) return;
        m.classList.remove('hidden');
        setLoginMessage('');
        const wrap = document.getElementById('google-btn-wrap');
        if (!wrap) return;
        wrap.innerHTML = '';
        if (!account.loaded) await loadAccount();
        if (!account.googleEnabled || !account.clientId) {
            setLoginMessage('Login Google belum diatur. Anda tetap bisa membeli tanpa login.');
            return;
        }
        setLoginMessage('Memuat tombol Google...');
        const ok = await loadGis();
        if (!ok) {
            setLoginMessage('Tombol Google tidak dapat dimuat. Periksa koneksi Anda lalu coba lagi.');
            return;
        }
        setLoginMessage('');
        try {
            if (!account.gisReady) {
                window.google.accounts.id.initialize({
                    client_id: account.clientId,
                    callback: handleGoogleCredential,
                    ux_mode: 'popup',
                    auto_select: false
                });
                account.gisReady = true;
            }
            window.google.accounts.id.renderButton(wrap, { theme: 'filled_blue', size: 'large', text: 'signin_with', shape: 'pill', locale: 'id', width: 260 });
        } catch (_) {
            setLoginMessage('Tombol Google tidak dapat ditampilkan.');
        }
    }

    function closeLoginModal() {
        document.getElementById('login-modal')?.classList.add('hidden');
    }

    function badgeClass(kind) {
        if (kind === 'sent' || kind === 'paid' || kind === 'credited') return 'text-emerald-300 bg-emerald-500/10 border-emerald-500/30';
        if (kind === 'processing' || kind === 'pending') return 'text-cyan-300 bg-cyan-500/10 border-cyan-500/30';
        if (kind === 'manual' || kind === 'ipaymu_refunded' || kind === 'reversed') return 'text-amber-300 bg-amber-500/10 border-amber-500/30';
        if (kind === 'failed') return 'text-rose-300 bg-rose-500/10 border-rose-500/30';
        return 'text-slate-300 bg-slate-800 border-slate-700';
    }

    function badge(kind, text) {
        return '<span class="inline-block px-2 py-0.5 rounded-md border text-[11px] font-semibold ' + badgeClass(kind) + '">' + escapeHtml(text) + '</span>';
    }

    function setProfileTab(tab) {
        account.profileTab = tab;
        ['orders', 'refunds', 'wallet'].forEach(t => {
            document.getElementById('profile-' + t)?.classList.toggle('hidden', t !== tab);
            document.getElementById('profile-tab-' + t)?.classList.toggle('is-active', t === tab);
        });
    }

    function renderProfile(data) {
        const u = data.user || {};
        account.user = u;
        renderAccountArea();
        const nameEl = document.getElementById('profile-name');
        const emailEl = document.getElementById('profile-email');
        const balEl = document.getElementById('profile-balance');
        if (nameEl) nameEl.textContent = u.name || '-';
        if (emailEl) emailEl.textContent = u.email || '-';
        if (balEl) balEl.textContent = formatRupiah(u.balance);

        const photo = document.getElementById('profile-photo');
        const fb = document.getElementById('profile-photo-fallback');
        if (fb) fb.textContent = (u.name || u.email || '?').trim().charAt(0).toUpperCase() || '?';
        if (photo && fb) {
            if (u.picture) {
                photo.onload = () => { photo.classList.remove('hidden'); fb.classList.add('hidden'); };
                photo.onerror = () => { photo.classList.add('hidden'); fb.classList.remove('hidden'); };
                photo.src = u.picture;
            } else {
                photo.classList.add('hidden');
                fb.classList.remove('hidden');
            }
        }

        const ordersEl = document.getElementById('profile-orders');
        const refundsEl = document.getElementById('profile-refunds');
        const walletEl = document.getElementById('profile-wallet');
        const orders = Array.isArray(data.orders) ? data.orders : [];
        const refunds = Array.isArray(data.refunds) ? data.refunds : [];
        const ledger = Array.isArray(data.ledger) ? data.ledger : [];

        if (ordersEl) {
            ordersEl.innerHTML = orders.length ? orders.map(o => `
                <div class="rounded-2xl border border-slate-800 bg-slate-950/60 p-3.5 text-xs">
                    <div class="flex flex-wrap items-center justify-between gap-2 mb-2">
                        <span class="font-mono font-semibold text-slate-200">${escapeHtml(o.id)}</span>
                        <span class="text-slate-500">${escapeHtml(formatTanggal(o.created))}</span>
                    </div>
                    <div class="grid grid-cols-2 sm:grid-cols-4 gap-2 text-slate-300">
                        <div><div class="text-slate-500">Produk</div><div class="font-semibold text-slate-100 break-words">${escapeHtml(o.product_name)}</div></div>
                        <div><div class="text-slate-500">Nominal</div><div class="font-semibold text-slate-100 break-words">${escapeHtml(o.item)}</div></div>
                        <div><div class="text-slate-500">Tujuan</div><div class="font-semibold text-slate-100 break-words">${escapeHtml(o.target)}</div></div>
                        <div><div class="text-slate-500">Total</div><div class="font-extrabold text-emerald-400">${escapeHtml(formatRupiah(o.total))}</div></div>
                    </div>
                    <div class="flex flex-wrap gap-1.5 mt-2.5">
                        ${badge(o.payment_status, 'Pembayaran: ' + o.payment_label)}
                        ${badge(o.fulfillment_status, 'Pengiriman: ' + o.fulfillment_label)}
                        ${badge(o.refund_status, 'Refund: ' + o.refund_label)}
                    </div>
                </div>`).join('') : '<p class="text-xs text-slate-400">Belum ada pembelian yang tercatat di akun ini.</p>';
        }

        if (refundsEl) {
            refundsEl.innerHTML = refunds.length ? refunds.map(r => `
                <div class="rounded-2xl border border-slate-800 bg-slate-950/60 p-3.5 text-xs">
                    <div class="flex flex-wrap items-center justify-between gap-2">
                        <span class="font-mono font-semibold text-slate-200">${escapeHtml(r.order_id)}</span>
                        <span class="text-slate-500">${escapeHtml(formatTanggal(r.at))}</span>
                    </div>
                    <div class="mt-1.5 text-slate-300 break-words">${escapeHtml(r.product_name)} · ${escapeHtml(r.item)}</div>
                    <div class="mt-1.5 flex flex-wrap items-center gap-2">
                        <span class="font-extrabold text-emerald-400">${escapeHtml(formatRupiah(r.amount))}</span>
                        ${badge(r.status, r.label)}
                    </div>
                </div>`).join('') : '<p class="text-xs text-slate-400">Belum ada refund.</p>';
        }

        if (walletEl) {
            const typeLabel = { refund: 'Refund masuk', payment: 'Pembayaran pesanan', reversal: 'Penarikan refund', topup: 'Isi ulang saldo' };
            const ledgerRows = ledger.map(e => ({ created: e.created || '', html: `
                <div class="rounded-xl border border-slate-800 bg-slate-950/60 px-3.5 py-2.5 text-xs flex flex-wrap items-center justify-between gap-2">
                    <div class="min-w-0">
                        <div class="font-semibold text-slate-100">${escapeHtml(typeLabel[e.type] || e.note || e.type)}</div>
                        <div class="text-slate-500 font-mono break-all">${escapeHtml(e.order_id)}</div>
                        <div class="text-slate-500">${escapeHtml(formatTanggal(e.created))}</div>
                    </div>
                    <div class="text-right">
                        <div class="font-extrabold ${Number(e.amount) >= 0 ? 'text-emerald-400' : 'text-rose-300'}">${Number(e.amount) >= 0 ? '+' : '-'}${escapeHtml(formatRupiah(Math.abs(Number(e.amount) || 0)))}</div>
                        <div class="text-slate-500">Saldo ${escapeHtml(formatRupiah(e.balance_after))}</div>
                    </div>
                </div>` }));
            const rows = ledgerRows.concat(renderTopupRows(Array.isArray(data.topups) ? data.topups : []));
            rows.sort((a, b) => String(b.created).localeCompare(String(a.created)));
            walletEl.innerHTML = rows.length ? rows.map(x => x.html).join('') : '<p class="text-xs text-slate-400">Belum ada mutasi saldo DOMPETME.</p>';
        }
    }

    async function openProfileModal() {
        if (!account.loggedIn) {
            openLoginModal();
            return;
        }
        const m = document.getElementById('profile-modal');
        if (!m) return;
        m.classList.remove('hidden');
        setProfileTab(account.profileTab || 'orders');
        const msg = document.getElementById('profile-message');
        if (msg) msg.textContent = 'Memuat data profil...';
        try {
            const { res, data } = await accountFetch('api/profile.php');
            if (res.status === 401) {
                account.loggedIn = false;
                account.user = null;
                account.csrf = null;
                renderAccountArea();
                m.classList.add('hidden');
                openLoginModal();
                return;
            }
            if (!res.ok || !data || !data.user) throw new Error((data && data.error) || 'Profil tidak dapat dimuat.');
            if (data.topup_rules && Array.isArray(data.topup_rules.presets)) { topupState.rules = data.topup_rules; topupRenderRules(); }
            renderProfile(data);
            if (msg) msg.textContent = '';
        } catch (e) {
            if (msg) msg.textContent = (e && e.message) || 'Profil tidak dapat dimuat.';
        }
    }

    // === ISI ULANG SALDO DOMPETME ===
    const topupState = { rules: { min: 10000, max: 1000000, step: 1000, presets: [10000, 20000, 50000, 100000, 200000, 500000] }, selected: null, busy: false };

    function topupSetMessage(msg) {
        const el = document.getElementById('topup-message');
        if (!el) return;
        el.textContent = msg || '';
        el.classList.toggle('hidden', !msg);
    }

    function topupRenderRules() {
        const r = topupState.rules;
        const box = document.getElementById('topup-presets');
        if (box) {
            box.innerHTML = r.presets.map(v => '<button type="button" class="topup-preset rounded-xl border px-2 py-2.5 text-xs font-bold transition" data-amount="' + v + '">' + escapeHtml(formatRupiah(v)) + '</button>').join('');
        }
        const lim = document.getElementById('topup-limits');
        if (lim) lim.textContent = 'Minimal ' + formatRupiah(r.min) + ', maksimal ' + formatRupiah(r.max) + ', kelipatan ' + formatRupiah(r.step) + '.';
        topupSyncSelection();
    }

    function topupSyncSelection() {
        document.querySelectorAll('#topup-presets .topup-preset').forEach(b => {
            b.classList.toggle('is-selected', Number(b.dataset.amount) === topupState.selected);
        });
        const sel = document.getElementById('topup-selected');
        if (sel) sel.textContent = topupState.selected ? formatRupiah(topupState.selected) : '-';
    }

    function topupCustomValue() {
        const inp = document.getElementById('topup-custom');
        const digits = (inp ? inp.value : '').replace(/[^0-9]/g, '');
        return digits === '' ? null : Number(digits);
    }

    function openTopupPanel() {
        const p = document.getElementById('topup-panel');
        if (!p) return;
        p.classList.remove('hidden');
        topupSetMessage('');
        topupRenderRules();
        p.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }

    function closeTopupPanel() {
        document.getElementById('topup-panel')?.classList.add('hidden');
    }

    async function submitTopup() {
        if (topupState.busy) return;
        const r = topupState.rules;
        const custom = topupCustomValue();
        const amount = custom !== null ? custom : topupState.selected;
        if (!amount) {
            topupSetMessage('Pilih salah satu nominal atau isi nominal lain.');
            return;
        }
        if (!Number.isInteger(amount) || amount < r.min || amount > r.max || amount % r.step !== 0) {
            topupSetMessage('Nominal isi ulang harus ' + formatRupiah(r.min) + ' sampai ' + formatRupiah(r.max) + ', kelipatan ' + formatRupiah(r.step) + '.');
            return;
        }
        const btn = document.getElementById('topup-submit');
        topupState.busy = true;
        if (btn) { btn.disabled = true; btn.textContent = 'Menghubungkan ke iPaymu...'; }
        topupSetMessage('');
        try {
            const { res, data } = await accountFetch('api/topup_create.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ amount: amount })
            });
            if (res.status === 401) {
                closeProfileModal();
                openLoginModal();
                return;
            }
            if (!res.ok || !data || !data.redirect_url) {
                if (data && data.rules) { topupState.rules = data.rules; topupRenderRules(); }
                throw new Error((data && data.error) || 'Isi ulang tidak dapat diproses. Silakan coba lagi.');
            }
            window.location.href = data.redirect_url;
        } catch (e) {
            topupSetMessage((e && e.message) || 'Isi ulang tidak dapat diproses. Silakan coba lagi.');
            topupState.busy = false;
            if (btn) { btn.disabled = false; btn.textContent = 'Lanjut ke Pembayaran'; }
        }
    }

    function renderTopupRows(topups) {
        // Isi ulang yang sudah berhasil tampil lewat mutasi saldo (type 'topup').
        return topups.filter(t => !(t.status === 'paid' && t.credited)).map(t => {
            const kind = t.status === 'pending' ? 'pending' : (t.status === 'review' ? 'manual' : 'failed');
            return { created: t.created || '', html: `
                <div class="rounded-xl border border-slate-800 bg-slate-950/60 px-3.5 py-2.5 text-xs flex flex-wrap items-center justify-between gap-2">
                    <div class="min-w-0">
                        <div class="font-semibold text-slate-100">Isi ulang saldo</div>
                        <div class="text-slate-500 font-mono break-all">${escapeHtml(t.id)}</div>
                        <div class="text-slate-500">${escapeHtml(formatTanggal(t.created))}</div>
                        <div class="mt-1">${badge(kind, t.label)}</div>
                    </div>
                    <div class="text-right">
                        <div class="font-extrabold text-slate-300">${escapeHtml(formatRupiah(t.amount))}</div>
                        <div class="text-slate-500">Belum masuk saldo</div>
                    </div>
                </div>` };
        });
    }

    async function showTopupStatusBanner() {
        const params = new URLSearchParams(location.search);
        const id = (params.get('topup_id') || '').trim().toUpperCase();
        if (!id) return;
        const banner = document.getElementById('order-status-banner');
        if (!banner) return;
        banner.classList.remove('hidden');
        banner.className = 'mb-6 rounded-2xl border border-slate-700/80 p-4 sm:p-5 bg-slate-900/90 backdrop-blur';
        const head = (title) => `
            <div class="flex items-center justify-between gap-2 mb-3">
                <div class="text-xs font-bold uppercase tracking-wider text-slate-400">${title}</div>
                <div class="flex items-center gap-2">
                    <button type="button" id="topup-banner-refresh" class="text-xs font-semibold text-cyan-300 hover:text-cyan-200 px-2.5 py-1 rounded-lg bg-slate-800 border border-slate-700 transition">↻ Cek Ulang</button>
                    <button type="button" id="topup-banner-close" aria-label="Tutup banner isi ulang" class="text-slate-400 hover:text-white text-sm px-2 py-1">✕</button>
                </div>
            </div>`;
        const bind = () => {
            document.getElementById('topup-banner-close')?.addEventListener('click', () => banner.classList.add('hidden'));
            document.getElementById('topup-banner-refresh')?.addEventListener('click', () => showTopupStatusBanner());
        };
        if (!account.loaded) await loadAccount();
        let body;
        if (!account.loggedIn) {
            body = '<p class="text-xs text-slate-200 leading-relaxed">Silakan masuk dengan Google untuk melihat status isi ulang <strong class="font-mono text-white break-all">' + escapeHtml(id) + '</strong>. Saldo bertambah otomatis setelah iPaymu mengonfirmasi pembayaran lunas.</p>';
        } else {
            try {
                const { res, data } = await accountFetch('api/topup_status.php?topup_id=' + encodeURIComponent(id));
                if (!res.ok || !data || !data.id) throw new Error((data && data.error) || 'Status isi ulang tidak dapat dicek.');
                const meta = {
                    paid: ['border-emerald-500/40 bg-emerald-500/10', '✅', 'Isi Ulang Berhasil', 'Pembayaran lunas dikonfirmasi iPaymu dan saldo DOMPETME sudah bertambah.'],
                    pending: ['border-amber-500/40 bg-amber-500/10', '⏳', 'Menunggu Pembayaran', 'Saldo akan bertambah otomatis setelah iPaymu mengonfirmasi pembayaran lunas. Jika Anda sudah membayar, tunggu sebentar lalu tekan Cek Ulang.'],
                    failed: ['border-rose-500/40 bg-rose-500/10', '✕', 'Isi Ulang Gagal / Kedaluwarsa', 'Pembayaran tidak selesai, sehingga saldo DOMPETME tidak bertambah. Anda bisa membuat isi ulang baru dari Profil Saya.'],
                    review: ['border-amber-500/40 bg-amber-500/10', '⚠️', 'Dibayar · Perlu Bantuan', 'Pembayaran diterima tetapi saldo belum tercatat. Silakan hubungi Contact Us.']
                }[data.status] || ['border-slate-700', '•', data.label, ''];
                body = `
                <div class="rounded-2xl border p-4 ${meta[0]}">
                    <div class="flex flex-wrap items-center justify-between gap-2 mb-2">
                        <span class="inline-flex items-center gap-1.5 text-xs font-bold px-2.5 py-1 rounded-full border border-white/10 text-slate-100"><span>${meta[1]}</span><span>${escapeHtml(meta[2])}</span></span>
                        <span class="text-xs font-mono text-slate-300 break-all">${escapeHtml(data.id)}</span>
                    </div>
                    <p class="text-xs text-slate-200 mb-2.5 leading-relaxed">${escapeHtml(meta[3])}</p>
                    <div class="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs pt-2.5 border-t border-white/10">
                        <div><span class="text-slate-400">Nominal isi ulang:</span> <span class="text-emerald-400 font-bold">${escapeHtml(formatRupiah(data.amount))}</span></div>
                        <div><span class="text-slate-400">Saldo DOMPETME:</span> <span class="text-white font-bold">${escapeHtml(formatRupiah(data.balance))}</span></div>
                    </div>
                </div>`;
            } catch (e) {
                body = '<p class="text-xs text-rose-300 leading-relaxed">' + escapeHtml((e && e.message) || 'Status isi ulang tidak dapat dicek.') + '</p>';
            }
        }
        banner.innerHTML = head('Status Isi Ulang DOMPETME') + body;
        bind();
    }

    function closeProfileModal() {
        document.getElementById('profile-modal')?.classList.add('hidden');
    }

    async function logoutAccount() {
        try {
            await accountFetch('api/logout.php', { method: 'POST' });
        } catch (_) {}
        account.loggedIn = false;
        account.user = null;
        account.csrf = null;
        try { window.google?.accounts?.id?.disableAutoSelect?.(); } catch (_) {}
        closeProfileModal();
        renderAccountArea();
        showToast('Anda telah keluar.', 'success');
    }

    function selectedPayMethod() {
        const el = document.querySelector('input[name="pay-method"]:checked');
        return el && el.value === 'dompetme' && account.loggedIn ? 'dompetme' : 'ipaymu';
    }

    function updatePaymentChoice() {
        const box = document.getElementById('modal-payment-choice');
        const guest = document.getElementById('modal-guest-note');
        if (!box) return;
        const logged = !!(account.loggedIn && account.user);
        box.classList.toggle('hidden', !logged);
        if (guest) guest.classList.toggle('hidden', logged || !account.loaded);
        if (!logged) {
            const ip = document.querySelector('input[name="pay-method"][value="ipaymu"]');
            if (ip) ip.checked = true;
        } else {
            const bal = Number(account.user.balance) || 0;
            const price = state.selectedItem && state.selectedItem.available ? Number(state.selectedItem.price) || 0 : 0;
            const info = document.getElementById('pay-dompetme-info');
            const warn = document.getElementById('pay-dompetme-warning');
            const dm = document.querySelector('input[name="pay-method"][value="dompetme"]');
            const enough = price > 0 && bal >= price;
            if (info) info.textContent = 'Saldo: ' + formatRupiah(bal);
            if (dm) {
                dm.disabled = !enough;
                if (!enough && dm.checked) {
                    dm.checked = false;
                    const ip = document.querySelector('input[name="pay-method"][value="ipaymu"]');
                    if (ip) ip.checked = true;
                }
            }
            document.getElementById('pay-option-dompetme')?.classList.toggle('is-disabled', !enough);
            if (warn) {
                warn.textContent = enough ? '' : 'Saldo DOMPETME tidak cukup untuk nominal ini. Silakan bayar dengan iPaymu.';
                warn.classList.toggle('hidden', enough);
            }
        }
        updateWalletButtonLabel();
    }

    function updateWalletButtonLabel() {
        const label = document.getElementById('btn-checkout-label');
        const item = state.selectedItem;
        if (!label || !item || state.isSubmitting || !item.available) return;
        if (selectedPayMethod() === 'dompetme') {
            label.textContent = 'Bayar dengan DOMPETME — ' + formatRupiah(item.price);
        }
    }

    document.addEventListener('DOMContentLoaded', () => {
        initDefaultAvailability();
        renderCatalog();
        initPromoBanners();
        syncProductsFromServer();
        loadAccount();

        // Category tabs
        document.querySelectorAll('.cat-tab').forEach(tab => {
            tab.addEventListener('click', () => {
                state.activeCategory = tab.dataset.cat;
                updateCategoryTabUI(state.activeCategory);
                renderCatalog();
            });
        });

        // Search inputs (synced desktop & mobile, without jumping scroll!)
        document.querySelectorAll('#search-input, #search-input-mobile').forEach(el => {
            el.addEventListener('input', (e) => {
                const val = sanitizeInput(e.target.value);
                state.searchQuery = val;
                syncSearchInputs(e.target.value);
                renderCatalog();
            });
        });

        document.querySelectorAll('#search-clear-desktop, #search-clear-mobile').forEach(btn => {
            btn.addEventListener('click', () => {
                state.searchQuery = '';
                syncSearchInputs('');
                renderCatalog();
            });
        });

        // Order modal events
        document.getElementById('modal-close')?.addEventListener('click', closeOrderModal);
        document.getElementById('order-modal')?.addEventListener('click', (e) => {
            if (e.target.id === 'order-modal') closeOrderModal();
        });
        document.getElementById('modal-target-id')?.addEventListener('input', () => setModalInputError(''));
        document.getElementById('modal-target-id')?.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                proceedToCheckout();
            }
        });
        document.getElementById('btn-proceed-checkout')?.addEventListener('click', proceedToCheckout);

        // Track order modal events
        document.getElementById('btn-open-track')?.addEventListener('click', openTrackModal);
        document.getElementById('track-close')?.addEventListener('click', closeTrackModal);
        document.getElementById('track-modal')?.addEventListener('click', (e) => {
            if (e.target.id === 'track-modal') closeTrackModal();
        });
        document.getElementById('track-form')?.addEventListener('submit', handleTrackSubmit);

        // Global Escape key handler
        document.addEventListener('keydown', (e) => {
            if (e.key !== 'Escape') return;
            const orderModal = document.getElementById('order-modal');
            const trackModal = document.getElementById('track-modal');
            const csWindow = document.getElementById('cs-window');
            if (orderModal && !orderModal.classList.contains('hidden')) closeOrderModal();
            if (trackModal && !trackModal.classList.contains('hidden')) closeTrackModal();
            if (csWindow && !csWindow.classList.contains('hidden-chat')) csWindow.classList.add('hidden-chat');
        });

        // Auto order status banner if ?order_id=...
        showOrderStatusBanner();
        showTopupStatusBanner();

        // CS AI
        const csWindow = document.getElementById('cs-window');
        const csBadge = document.getElementById('cs-status-badge');
        if (csBadge) {
            csBadge.textContent = 'Asisten otomatis • Aktif 24 jam';
        }
        document.getElementById('cs-toggle')?.addEventListener('click', () => csWindow?.classList.toggle('hidden-chat'));
        document.getElementById('cs-close')?.addEventListener('click', () => csWindow?.classList.add('hidden-chat'));
        document.getElementById('cs-form')?.addEventListener('submit', (e) => {
            e.preventDefault();
            const inp = document.getElementById('cs-input');
            handleCSMessage(inp.value);
            inp.value = '';
        });
        document.querySelectorAll('.cs-quick').forEach(btn => {
            btn.addEventListener('click', () => handleCSMessage(btn.dataset.quick || btn.textContent));
        });

        // Action buttons inside bot replies (delegated)
        document.getElementById('cs-messages')?.addEventListener('click', (e) => {
            const act = e.target.closest('[data-cs-action]');
            if (!act) return;
            if (act.dataset.csAction === 'track') {
                csWindow?.classList.add('hidden-chat');
                openTrackModal();
            } else if (act.dataset.csAction === 'product') {
                const p = PRODUCTS.find(x => x.id === act.dataset.productId);
                if (p && p.available) {
                    csWindow?.classList.add('hidden-chat');
                    openProductModal(p.id);
                } else {
                    showToast('Produk ini sedang belum tersedia.', 'error');
                }
            }
        });

        // Akun, profil, DOMPETME
        document.getElementById('btn-account')?.addEventListener('click', () => {
            if (account.loggedIn) openProfileModal(); else openLoginModal();
        });
        document.getElementById('login-close')?.addEventListener('click', closeLoginModal);
        document.getElementById('login-modal')?.addEventListener('click', (e) => {
            if (e.target.id === 'login-modal') closeLoginModal();
        });
        document.getElementById('profile-close')?.addEventListener('click', closeProfileModal);
        document.getElementById('profile-modal')?.addEventListener('click', (e) => {
            if (e.target.id === 'profile-modal') closeProfileModal();
        });
        document.getElementById('profile-refresh')?.addEventListener('click', openProfileModal);
        document.getElementById('btn-logout')?.addEventListener('click', logoutAccount);
        document.getElementById('profile-tab-orders')?.addEventListener('click', () => setProfileTab('orders'));
        document.getElementById('profile-tab-refunds')?.addEventListener('click', () => setProfileTab('refunds'));
        document.getElementById('profile-tab-wallet')?.addEventListener('click', () => setProfileTab('wallet'));
        document.getElementById('profile-topup-toggle')?.addEventListener('click', () => {
            const p = document.getElementById('topup-panel');
            if (p && !p.classList.contains('hidden')) closeTopupPanel(); else openTopupPanel();
        });
        document.getElementById('topup-close')?.addEventListener('click', closeTopupPanel);
        document.getElementById('topup-presets')?.addEventListener('click', (e) => {
            const b = e.target.closest('.topup-preset');
            if (!b) return;
            topupState.selected = Number(b.dataset.amount);
            const inp = document.getElementById('topup-custom');
            if (inp) inp.value = '';
            topupSetMessage('');
            topupSyncSelection();
        });
        document.getElementById('topup-custom')?.addEventListener('input', (e) => {
            const digits = e.target.value.replace(/[^0-9]/g, '').slice(0, 9);
            e.target.value = digits ? Number(digits).toLocaleString('id-ID') : '';
            if (digits) topupState.selected = null;
            topupSetMessage('');
            topupSyncSelection();
        });
        document.getElementById('topup-submit')?.addEventListener('click', submitTopup);
        document.getElementById('topup-custom')?.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') { e.preventDefault(); submitTopup(); }
        });
        document.getElementById('modal-login-link')?.addEventListener('click', openLoginModal);
        document.querySelectorAll('input[name="pay-method"]').forEach(r => r.addEventListener('change', () => {
            updateModalFooter();
        }));
        document.addEventListener('keydown', (e) => {
            if (e.key !== 'Escape') return;
            closeLoginModal();
            closeProfileModal();
        });

        // Footer "Contact Us" opens the existing CS AI chat
        document.getElementById('footer-contact-us')?.addEventListener('click', openCSChat);
        document.getElementById('footer-track')?.addEventListener('click', openTrackModal);
    });
})();

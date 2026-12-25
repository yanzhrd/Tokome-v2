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
        label.innerHTML = '<span class="tokome-spinner" aria-hidden="true"></span><span>' + (payMethod === 'dompetme' ? 'Memproses pembayaran DOMPETME...' : 'Menghubungkan ke layanan pembayaran...') + '</span>';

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
                desc: 'Selesaikan pembayaran di halaman pembayaran resmi agar pesanan segera diproses.',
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

    // === CS AI (automated assistant, multi-step resolution) ===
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

    function csAdminHoursNote() {
        return isAdminOnline()
            ? 'Jam layanan admin saat ini berlangsung (08:00–22:00 WIB), tetapi chat ini dijawab otomatis oleh Asisten AI.'
            : 'Saat ini di luar jam layanan admin (08:00–22:00 WIB). Chat ini tetap dijawab otomatis oleh Asisten AI 24 jam.';
    }

    // Hanya halaman informasi internal yang boleh ditautkan dari chat.
    const CS_PAGES = {
        'faq.html': 'FAQ',
        'kebijakan-refund.html': 'Kebijakan Refund',
        'syarat-ketentuan.html': 'Syarat & Ketentuan',
        'kebijakan-privasi.html': 'Kebijakan Privasi',
        'kontak.html': 'Halaman Kontak'
    };
    function csLink(page) {
        if (!Object.prototype.hasOwnProperty.call(CS_PAGES, page)) return '';
        return '<a class="cs-link" href="' + page + '">' + escapeHTML(CS_PAGES[page]) + '</a>';
    }
    const CS_TRACK_BTN = '<button type="button" class="cs-action" data-cs-action="track">🔎 Buka Cek Pesanan</button>';

    const CS_GREETING = 'Halo! Saya <strong>Asisten CS TOKOME</strong> (otomatis, 24 jam). Saya bisa membantu langkah demi langkah sampai kendala Anda selesai, termasuk <strong>mengecek status pesanan langsung di chat</strong>.<br><br>'
        + 'Kirim <strong>Kode Pesanan</strong> (<code>TKM-...</code>) atau <strong>kode isi ulang DOMPETME</strong> (<code>TOP-...</code>), pilih topik di bawah, atau ceritakan kendala Anda dengan kata-kata sendiri.';

    const CS_HOME_CHIPS = [
        { label: '🛒 Cara Top Up', choice: 'cara top up' },
        { label: '📦 Pesanan Belum Masuk', choice: 'pesanan saya belum masuk' },
        { label: '💳 Kendala Pembayaran', choice: 'kendala pembayaran' },
        { label: '↩️ Refund & DOMPETME', choice: 'refund dan saldo dompetme' },
        { label: '✏️ Salah Input ID', choice: 'saya salah masukin user id' },
        { label: '🤝 Cari Titik Temu dengan Admin', choice: 'cari titik temu dengan admin', tone: 'admin' }
    ];
    const CS_DONE_CHIPS = [
        { label: '✅ Sudah Terbantu', choice: 'sudah terbantu', tone: 'ok' },
        { label: '🙋 Masih Butuh Bantuan', choice: 'masih butuh bantuan' }
    ];
    const CS_TICKET_CHIP = { label: '🤝 Buat Ringkasan ke Admin', choice: 'buat ringkasan ke admin', tone: 'admin' };

    function csFreshState() {
        return {
            topic: null,
            step: 'home',
            ticketDraft: { orderCode: '', productTarget: '', issueSummary: '', expectedResolution: '' },
            resolved: false,
            depth: 0,
            lastIssue: '',
            lastLookup: null,
            lookupNote: '',
            ticketStatusNote: '',
            productRequest: '',
            seq: (cs && cs.seq) ? cs.seq : 0
        };
    }
    let cs = null;
    cs = csFreshState();

    function csScrollBottom() {
        const box = document.getElementById('cs-messages');
        if (box) box.scrollTop = box.scrollHeight;
    }

    function appendChat(sender, html) {
        const box = document.getElementById('cs-messages');
        if (!box) return null;
        box.querySelectorAll('.cs-followups').forEach(el => el.remove());
        const div = document.createElement('div');
        div.className = sender === 'user'
            ? 'cs-msg cs-msg-user self-end bg-indigo-600 text-white text-xs leading-relaxed px-3.5 py-2 rounded-2xl rounded-tr-sm max-w-[85%]'
            : 'cs-msg cs-msg-bot self-start bg-slate-800 border border-slate-700/80 text-slate-200 text-xs leading-relaxed px-3.5 py-2 rounded-2xl rounded-tl-sm max-w-[92%]';
        div.innerHTML = html;
        box.appendChild(div);
        csScrollBottom();
        return div;
    }

    function csRenderChips(chips) {
        const box = document.getElementById('cs-messages');
        if (!box || !Array.isArray(chips) || !chips.length) return;
        box.querySelectorAll('.cs-followups').forEach(el => el.remove());
        const wrap = document.createElement('div');
        wrap.className = 'cs-followups self-start';
        wrap.setAttribute('role', 'group');
        wrap.setAttribute('aria-label', 'Pilihan lanjutan');
        const title = document.createElement('div');
        title.className = 'cs-followups-title';
        title.textContent = 'Pilih jawaban atau ketik sendiri:';
        wrap.appendChild(title);
        const row = document.createElement('div');
        row.className = 'cs-followups-row';
        chips.slice(0, 8).forEach(c => {
            if (!c || !c.label) return;
            const b = document.createElement('button');
            b.type = 'button';
            b.className = 'cs-chip' + (c.tone ? ' cs-chip-' + String(c.tone).replace(/[^a-z]/g, '') : '');
            b.textContent = c.label;
            b.dataset.csChoice = String(c.choice || c.label);
            row.appendChild(b);
        });
        wrap.appendChild(row);
        box.appendChild(wrap);
        csScrollBottom();
    }

    function csBot(html, chips) {
        appendChat('bot', html);
        csRenderChips(chips);
    }

    function csShowGreeting() {
        const box = document.getElementById('cs-messages');
        if (!box) return;
        box.innerHTML = '';
        csBot(CS_GREETING, CS_HOME_CHIPS);
    }

    function csResetChat() {
        cs.seq++;
        const seq = cs.seq;
        cs = csFreshState();
        cs.seq = seq;
        csShowGreeting();
        const inp = document.getElementById('cs-input');
        if (inp) inp.value = '';
    }

    function openCSChat() {
        const win = document.getElementById('cs-window');
        if (!win) return;
        win.classList.remove('hidden-chat');
        const box = document.getElementById('cs-messages');
        if (box && !box.querySelector('.cs-msg')) csShowGreeting();
        csScrollBottom();
        setTimeout(() => {
            const inp = document.getElementById('cs-input');
            if (inp && window.matchMedia('(min-width: 640px)').matches) inp.focus({ preventScroll: true });
        }, 120);
    }

    function csUnavailableList() {
        const names = PRODUCTS.filter(p => !p.available).map(p => p.name);
        return names.length ? names.join(', ') : '';
    }

    // Keyword aliases so customers can name products naturally
    const CS_PRODUCT_ALIASES = {
        mlbb: ['mobile legends', 'mlbb', ' ml '],
        ff: ['free fire', 'freefire', ' epep'],
        pubgm: ['pubg mobile', 'pubgm'],
        hok: ['honor of kings', ' hok'],
        mcgg: ['magic chess', 'mcgg'],
        hsr: ['honkai', 'star rail'],
        codm: ['call of duty', 'codm', ' cod '],
        fcmobile: ['fc mobile', 'fifa'],
        roblox: ['roblox', 'robux'],
        valorant: ['valorant'],
        steam: ['steam'],
        dota2: ['dota'],
        pointblank: ['point blank', ' pointblank', ' pb '],
        apex: ['apex'],
        googleplay: ['google play'],
        psstore: ['playstation', 'psn', ' ps store'],
        xboxgamepass: ['xbox'],
        capcut: ['capcut'],
        canva: ['canva'],
        lita: ['lita'],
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
            cs.topic = 'soon';
            cs.productRequest = p.name;
            return {
                html: '<strong>' + escapeHTML(p.name) + '</strong> saat ini bertanda <strong>Segera Hadir</strong>, jadi belum bisa dibeli. Alasannya: produk baru di katalog versi 2 ini belum dibuka karena nominal dan harga jualnya masih disiapkan, supaya harga yang tampil nanti benar. Ini bukan berarti pesanan Anda bermasalah.<br><br>'
                    + 'Sementara itu, produk bertanda <em>Instan</em> di kategori Game Ponsel, Game PC, Voucher, Aplikasi, Pulsa &amp; Data, dan E-Wallet bisa langsung dibeli. Saya juga bisa mencatat permintaan produk ini untuk Admin.',
                chips: [
                    { label: '📝 Catat permintaan produk ini', choice: 'catat permintaan produk ' + p.name },
                    { label: 'Produk apa saja yang tersedia?', choice: 'produk apa saja yang tersedia' },
                    ...CS_DONE_CHIPS
                ]
            };
        }
        const min = getMinAvailablePrice(p);
        const priceTxt = (typeof min === 'number' && min > 0) ? ' Harga mulai <strong>' + formatRupiah(min) + '</strong>.' : '';
        return {
            html: 'Ya, <strong>' + escapeHTML(p.name) + '</strong> tersedia.' + priceTxt + ' Ketuk produknya di katalog (atau banner game di bagian atas), masukkan <strong>' + escapeHTML(p.idLabel || 'ID tujuan') + '</strong>, pilih nominal, lalu klik <strong>Lanjut ke Pembayaran</strong>.'
                + '<div class="cs-actions">' + '<button type="button" class="cs-action" data-cs-action="product" data-product-id="' + escapeHTML(p.id) + '">Buka ' + escapeHTML(p.name) + ' →</button></div>',
            chips: [
                { label: 'Cara menemukan ID', choice: 'cara menemukan id ' + p.name },
                { label: 'Metode pembayaran', choice: 'metode pembayaran' },
                ...CS_DONE_CHIPS
            ]
        };
    }

    // ---------- Live status lookup ----------
    function csExtractCodes(text) {
        const up = String(text || '').toUpperCase();
        const full = up.match(/\b(TKM|TOP)-[A-F0-9]{16}\b/);
        const partial = up.match(/\b(TKM|TOP)\s*-?\s*[A-Z0-9]{0,20}\b/);
        return { full: full ? full[0] : '', partial: !full && partial ? partial[0] : '' };
    }

    async function csGetJson(url) {
        try {
            const res = await fetch(url, { credentials: 'same-origin', headers: { 'Accept': 'application/json' }, cache: 'no-store' });
            let data = null;
            try { data = await res.json(); } catch (_) { data = null; }
            return { http: res.status, data };
        } catch (_) {
            return { http: 0, data: null };
        }
    }

    function csRupiah(n) {
        const v = Number(n);
        return Number.isFinite(v) && v > 0 ? formatRupiah(v) : '';
    }

    function csTime(iso) {
        if (!iso) return '';
        const d = new Date(iso);
        if (isNaN(d.getTime())) return '';
        try {
            return new Intl.DateTimeFormat('id-ID', { timeZone: 'Asia/Jakarta', day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }).format(d) + ' WIB';
        } catch (_) {
            return '';
        }
    }

    function csStatusCard(rows, tone) {
        const body = rows.filter(r => r && r[1]).map(r => '<div class="cs-status-row"><span>' + escapeHTML(r[0]) + '</span><strong>' + escapeHTML(r[1]) + '</strong></div>').join('');
        return '<div class="cs-status cs-status-' + (tone || 'info') + '">' + body + '</div>';
    }

    async function csLookupOrder(code) {
        const r = await csGetJson('api/status.php?order_id=' + encodeURIComponent(code));
        if (r.http === 200 && r.data && r.data.status) {
            let own = null;
            if (typeof account !== 'undefined' && account.loggedIn) {
                const p = await csGetJson('api/profile.php');
                if (p.http === 200 && p.data && Array.isArray(p.data.orders)) {
                    own = p.data.orders.find(o => String(o.id || '').toUpperCase() === code) || null;
                }
            }
            return { kind: 'order', code, found: true, data: r.data, own };
        }
        if (r.http === 404) return { kind: 'order', code, found: false, reason: 'notfound' };
        if (r.http === 0) return { kind: 'order', code, found: false, reason: 'network' };
        return { kind: 'order', code, found: false, reason: 'unavailable', http: r.http };
    }

    async function csLookupTopup(code) {
        const r = await csGetJson('api/topup_status.php?topup_id=' + encodeURIComponent(code));
        if (r.http === 200 && r.data && r.data.status) return { kind: 'topup', code, found: true, data: r.data };
        if (r.http === 401) return { kind: 'topup', code, found: false, reason: 'login' };
        if (r.http === 404) return { kind: 'topup', code, found: false, reason: 'notfound' };
        if (r.http === 0) return { kind: 'topup', code, found: false, reason: 'network' };
        return { kind: 'topup', code, found: false, reason: 'unavailable', http: r.http };
    }

    function csDescribeLookup(res) {
        const code = escapeHTML(res.code);
        if (!res.found) {
            if (res.reason === 'login') {
                return {
                    html: 'Kode isi ulang <code>' + code + '</code> hanya bisa dicek oleh pemiliknya setelah <strong>login dengan Google</strong>. Silakan login lewat tombol akun di pojok kanan atas, lalu kirim ulang kode <code>TOP-...</code> di chat ini.<br><br>Jika Anda sudah login tetapi kode tetap tidak ditemukan, atau saldo isi ulang belum masuk padahal sudah dibayar, saya bisa bantu buat ringkasan untuk Admin.',
                    chips: [CS_TICKET_CHIP, ...CS_DONE_CHIPS],
                    note: 'Kode isi ulang belum bisa dicek (perlu login pemilik).'
                };
            }
            if (res.reason === 'notfound') {
                return {
                    html: 'Kode <code>' + code + '</code> <strong>tidak ditemukan</strong> di sistem TOKOME. Biasanya ini terjadi karena ada karakter yang salah ketik atau kurang lengkap. Kode pesanan berbentuk <code>TKM-</code> diikuti 16 karakter, dan kode isi ulang <code>TOP-</code> diikuti 16 karakter. Kode tampil di halaman status setelah kembali dari halaman pembayaran, atau di <strong>Profil Saya</strong> jika Anda login.<br><br>Coba salin ulang kode lengkapnya dan kirim lagi di sini. Jika kode sudah benar tetapi tetap tidak ditemukan, saya bantu buatkan ringkasan untuk Admin.',
                    chips: [{ label: 'Di mana saya melihat kode?', choice: 'di mana melihat kode pesanan' }, CS_TICKET_CHIP],
                    note: 'Kode tidak ditemukan di sistem.'
                };
            }
            return {
                html: 'Maaf, status <code>' + code + '</code> <strong>belum bisa dicek otomatis</strong> saat ini' + (res.reason === 'network' ? ' karena koneksi ke server terputus' : ' karena layanan status belum merespons') + '. Dana dan pesanan Anda tetap tercatat di sistem. Coba kirim ulang kodenya beberapa saat lagi, atau cek lewat tombol <strong>Cek Pesanan</strong>. Jika tetap tidak bisa, saya bantu siapkan ringkasan untuk Admin.<div class="cs-actions">' + CS_TRACK_BTN + '</div>',
                chips: [{ label: '🔄 Coba cek lagi', choice: res.code }, CS_TICKET_CHIP],
                note: 'Status belum bisa dicek otomatis.'
            };
        }

        if (res.kind === 'topup') {
            const t = res.data;
            const st = String(t.status || '');
            const amount = csRupiah(t.amount);
            const card = csStatusCard([
                ['Kode Isi Ulang', res.code],
                ['Nominal', amount],
                ['Status', String(t.label || st)],
                ['Metode', String(t.channel || '')],
                ['Dibuat', csTime(t.created)]
            ], st === 'paid' ? 'ok' : (st === 'pending' ? 'wait' : 'warn'));
            if (st === 'paid') {
                const bal = csRupiah(t.balance);
                return {
                    html: card + 'Isi ulang DOMPETME ini <strong>berhasil</strong> dan saldo sudah masuk' + (bal ? ' (saldo saat ini <strong>' + escapeHTML(bal) + '</strong>)' : '') + '. Anda bisa langsung memakainya untuk transaksi di TOKOME. Riwayatnya ada di <strong>Profil Saya → Mutasi DOMPETME</strong>.',
                    chips: CS_DONE_CHIPS,
                    note: 'Isi ulang DOMPETME berhasil.'
                };
            }
            if (st === 'review') {
                return {
                    html: card + 'Pembayaran isi ulang ini sudah diterima, tetapi saldo <strong>perlu diperiksa Admin</strong> sebelum masuk. Saldo Anda aman dan tidak hilang. Agar cepat ditangani, saya bantu buatkan ringkasan untuk Admin.',
                    chips: [CS_TICKET_CHIP, { label: '🔄 Cek ulang status', choice: res.code }],
                    note: 'Isi ulang dibayar tetapi perlu bantuan Admin.'
                };
            }
            if (st === 'failed') {
                return {
                    html: card + 'Isi ulang ini <strong>gagal atau kedaluwarsa</strong>, jadi saldo DOMPETME tidak bertambah dari transaksi ini. Jika Anda merasa sudah membayar tetapi statusnya seperti ini, jangan membayar ulang dulu. Kirim bukti pembayaran dan saya bantu alur pengecekan pembayaran.',
                    chips: [{ label: 'Saya sudah membayar', choice: 'saldo terpotong tapi isi ulang gagal' }, CS_TICKET_CHIP, ...CS_DONE_CHIPS],
                    note: 'Isi ulang gagal atau kedaluwarsa.'
                };
            }
            return {
                html: card + 'Isi ulang ini masih <strong>menunggu pembayaran</strong>. Selesaikan pembayaran sebelum batas waktu di halaman pembayaran resmi. Saldo DOMPETME baru bertambah setelah pembayaran dikonfirmasi lunas. Jika sudah membayar tetapi status belum berubah, tunggu beberapa menit lalu cek ulang.',
                chips: [{ label: '🔄 Cek ulang status', choice: res.code }, { label: 'Sudah bayar tapi belum berubah', choice: 'sudah bayar tapi status belum berubah' }, ...CS_DONE_CHIPS],
                note: 'Isi ulang menunggu pembayaran.'
            };
        }

        const o = res.data;
        const st = String(o.status || '');
        const ful = String(o.fulfillment || 'none');
        const own = res.own;
        const refund = own ? String(own.refund_status || 'none') : '';
        const product = [o.product_name || o.product || '', o.item || ''].filter(Boolean).join(' — ');
        let label = 'Menunggu Pembayaran';
        let tone = 'wait';
        if (st === 'paid') {
            label = ful === 'sent' ? 'Lunas · Produk Terkirim' : (ful === 'processing' ? 'Lunas · Sedang Diproses' : 'Lunas · Perlu Bantuan');
            tone = ful === 'sent' ? 'ok' : (ful === 'processing' ? 'info' : 'warn');
        } else if (st === 'failed') {
            label = 'Gagal / Kedaluwarsa';
            tone = 'warn';
        }
        if (refund === 'credited') { label = 'Gagal dikirim · Dikembalikan ke DOMPETME'; tone = 'ok'; }
        if (refund === 'ipaymu_refunded') { label = 'Dana dikembalikan ke metode asal'; tone = 'ok'; }
        const card = csStatusCard([
            ['Kode Pesanan', res.code],
            ['Produk', product],
            ['Total', csRupiah(o.total)],
            ['Status', label],
            ['Dibuat', csTime(o.created)],
            ['Diperbarui', csTime(o.updated)]
        ], tone);

        if (refund === 'credited') {
            return {
                html: card + 'Pengiriman pesanan ini <strong>dipastikan gagal</strong>, dan dananya <strong>sudah dikembalikan ke saldo DOMPETME</strong> akun Anda. Cek di <strong>Profil Saya → tab DOMPETME / Mutasi DOMPETME</strong>. Saldo itu bisa langsung dipakai untuk pesanan berikutnya di TOKOME.<br><br>Sesuai ' + csLink('kebijakan-refund.html') + ', saldo DOMPETME digunakan untuk transaksi di TOKOME dan tidak dicairkan ke rekening bank.',
                chips: [{ label: 'Bisa dicairkan ke rekening?', choice: 'saya mau refund dicairkan ke rekening' }, ...CS_DONE_CHIPS],
                note: 'Pengiriman gagal, dana sudah dikembalikan ke DOMPETME.'
            };
        }
        if (refund === 'ipaymu_refunded') {
            return {
                html: card + 'Pembayaran pesanan ini tercatat <strong>dikembalikan oleh layanan pembayaran resmi</strong> ke metode pembayaran asal, sehingga tidak dikreditkan lagi ke DOMPETME agar tidak terjadi pengembalian ganda. Waktu dana sampai mengikuti pihak pembayaran. Jika dalam beberapa hari kerja dana belum terlihat, saya bantu buatkan ringkasan untuk Admin.',
                chips: [CS_TICKET_CHIP, ...CS_DONE_CHIPS],
                note: 'Dana dikembalikan oleh layanan pembayaran resmi.'
            };
        }
        if (st === 'paid' && ful === 'sent') {
            return {
                html: card + 'Pesanan ini <strong>sudah terkirim</strong> ke ID tujuan yang dimasukkan saat checkout. Jika produk belum terlihat:<br>1. Keluar lalu masuk kembali (relog) ke game atau aplikasi.<br>2. Cek kotak surat / hadiah, atau riwayat transaksi di dalam game atau aplikasi.<br>3. Pastikan Anda masuk ke akun dengan ID yang sama seperti saat membeli.<br><br>Nomor seri (SN) tidak ditampilkan di status publik ini. Jika setelah langkah di atas produk tetap tidak terlihat, kirim kabar di sini dan kita lanjutkan pengecekan bersama.',
                chips: [{ label: 'Sudah terlihat', choice: 'sudah terbantu', tone: 'ok' }, { label: 'Masih belum terlihat', choice: 'produk terkirim tapi belum terlihat' }, { label: 'Ternyata ID tujuan salah', choice: 'saya salah masukin user id' }],
                note: 'Produk sudah terkirim.'
            };
        }
        if (st === 'paid' && ful === 'processing') {
            return {
                html: card + 'Pembayaran sudah <strong>diterima</strong> dan pesanan sedang <strong>diproses secara otomatis</strong> oleh sistem pemrosesan TOKOME. Biasanya produk masuk dalam beberapa detik sampai beberapa menit, tetapi bisa lebih lama jika antrean sedang padat atau terjadi gangguan.<br><br>Silakan tunggu sebentar lalu cek ulang. Jika sudah lebih dari sekitar 30 menit dan masih diproses, saya bantu buatkan ringkasan untuk Admin agar diperiksa.',
                chips: [{ label: '🔄 Cek ulang status', choice: res.code }, { label: 'Sudah lebih dari 30 menit', choice: 'pesanan masih diproses lebih dari 30 menit' }, ...CS_DONE_CHIPS],
                note: 'Pembayaran diterima, pesanan sedang diproses.'
            };
        }
        if (st === 'paid') {
            return {
                html: card + 'Pembayaran pesanan ini sudah <strong>diterima</strong>, tetapi pengirimannya berstatus <strong>Perlu Bantuan</strong>. Status ini <strong>belum berarti gagal</strong>: pesanan diperiksa dulu karena produk masih mungkin terkirim. Dana Anda aman.<br><br>Agar cepat ada titik temu, saya sarankan membuat ringkasan penyelesaian untuk Admin. Sertakan ID tujuan dan, bila ada, bukti pembayaran.',
                chips: [CS_TICKET_CHIP, { label: '🔄 Cek ulang status', choice: res.code }, { label: 'Bagaimana soal refund?', choice: 'refund dan saldo dompetme' }],
                note: 'Pembayaran diterima, pengiriman perlu bantuan.'
            };
        }
        if (st === 'failed') {
            return {
                html: card + 'Pesanan ini <strong>gagal atau kedaluwarsa</strong>, sehingga tidak diproses dan produk tidak dikirim. Jika Anda <strong>tidak jadi membayar</strong>, tidak ada tagihan yang selesai dan Anda cukup membuat pesanan baru.<br><br>Jika saldo bank atau e-wallet Anda <strong>sudah terpotong</strong>, jangan membayar ulang dulu. Kita cek bersama melalui alur pembayaran terpotong atau ganda.',
                chips: [{ label: 'Saldo saya terpotong', choice: 'pesanan kedaluwarsa tapi saldo terpotong' }, { label: 'Buat pesanan baru', choice: 'cara top up' }, CS_TICKET_CHIP],
                note: 'Pesanan gagal atau kedaluwarsa.'
            };
        }
        return {
            html: card + 'Pesanan ini masih <strong>menunggu pembayaran</strong>. Selesaikan pembayaran di halaman pembayaran resmi sebelum batas waktu yang tertera di sana. Pesanan baru diproses setelah pembayaran dikonfirmasi lunas.<br><br>Jika Anda sudah membayar tetapi status belum berubah, tunggu beberapa menit lalu cek ulang. Jika saldo sudah terpotong, kita lanjutkan ke pengecekan pembayaran.',
            chips: [{ label: '🔄 Cek ulang status', choice: res.code }, { label: 'Sudah bayar tapi belum berubah', choice: 'sudah bayar tapi status belum berubah' }, { label: 'Cara membayar', choice: 'metode pembayaran' }, ...CS_DONE_CHIPS],
            note: 'Pesanan menunggu pembayaran.'
        };
    }

    async function csHandleCode(code, kind) {
        const seq = ++cs.seq;
        appendChat('bot', '🔎 Sedang mengecek <code>' + escapeHTML(code) + '</code>...');
        const res = kind === 'topup' ? await csLookupTopup(code) : await csLookupOrder(code);
        if (seq !== cs.seq) return;
        const box = document.getElementById('cs-messages');
        const pending = box ? box.querySelector('.cs-msg-bot:last-of-type') : null;
        if (pending && pending.textContent.indexOf('Sedang mengecek') === 0) pending.remove();
        const desc = csDescribeLookup(res);
        cs.lastLookup = res;
        cs.lookupNote = desc.note || '';
        if (res.found || res.reason === 'notfound') cs.ticketDraft.orderCode = code;
        if (res.found && res.kind === 'order') {
            const pn = [res.data.product_name || res.data.product || '', res.data.item || ''].filter(Boolean).join(' — ');
            if (pn && !cs.ticketDraft.productTarget) cs.ticketDraft.productTarget = pn;
        }
        if (res.found && res.kind === 'topup' && !cs.ticketDraft.productTarget) {
            cs.ticketDraft.productTarget = 'Isi ulang DOMPETME' + (csRupiah(res.data.amount) ? ' ' + csRupiah(res.data.amount) : '');
        }
        if (!cs.topic) cs.topic = 'lookup';

        if (cs.step && cs.step.indexOf('ticket_') === 0) {
            cs.ticketStatusNote = desc.note || '';
            csBot(desc.html + '<br><br>Kode ini saya simpan untuk ringkasan Admin.', []);
            csTicketAdvance('');
            return;
        }
        cs.step = 'after_lookup';
        csBot(desc.html, desc.chips);
    }

    // ---------- Ticket / mediation ----------
    function csTicketStart(intro) {
        cs.step = 'ticket_code';
        cs.topic = cs.topic || 'admin';
        if (!cs.ticketDraft.issueSummary && cs.lastIssue) cs.ticketDraft.issueSummary = cs.lastIssue;
        const lead = intro || 'Baik, mari kita cari <strong>titik temu</strong> dengan Admin. Saya akan menyusun <strong>Ringkasan Penyelesaian TOKOME</strong> yang bisa Anda salin dan kirim ke Admin. Saya hanya menanyakan data yang belum ada.';
        csTicketAdvance(lead);
    }

    function csTicketAdvance(lead) {
        const d = cs.ticketDraft;
        const pre = lead ? lead + '<br><br>' : '';
        if (!d.orderCode) {
            cs.step = 'ticket_code';
            csBot(pre + '<strong>Langkah 1 dari 4 · Kode Pesanan</strong><br>Kirim kode pesanan <code>TKM-...</code> atau kode isi ulang <code>TOP-...</code>. Jika belum punya, pilih tombol di bawah.', [
                { label: 'Belum punya kode', choice: 'belum punya kode' }
            ]);
            return;
        }
        if (!d.productTarget) {
            cs.step = 'ticket_product';
            const pay = cs.topic === 'payment';
            csBot(pre + '<strong>Langkah 2 dari 4 · ' + (pay ? 'Produk &amp; metode bayar' : 'Produk &amp; ID Tujuan') + '</strong><br>'
                + (pay ? 'Tulis produk yang dibeli dan metode pembayarannya, misalnya <em>Mobile Legends 86 Diamond, QRIS</em>.' : 'Tulis nama produk, nominal, dan ID/nomor tujuan, misalnya <em>Mobile Legends 86 Diamond, ID 12345678 (1234)</em>.'), []);
            return;
        }
        if (!d.issueSummary) {
            cs.step = 'ticket_issue';
            csBot(pre + '<strong>Langkah 3 dari 4 · Kronologi</strong><br>Ceritakan singkat apa yang terjadi, misalnya kapan membayar dan apa yang belum sesuai.', []);
            return;
        }
        if (!d.expectedResolution) {
            cs.step = 'ticket_expect';
            csBot(pre + '<strong>Langkah 4 dari 4 · Titik temu yang Anda harapkan</strong><br>Solusi seperti apa yang Anda harapkan? Pilih salah satu, atau tulis sendiri.', [
                { label: 'Kirim ulang pesanan', choice: 'Kirim ulang pesanan' },
                { label: 'Refund ke DOMPETME', choice: 'Refund ke DOMPETME' },
                { label: 'Cek pembayaran ganda/terpotong', choice: 'Cek pembayaran ganda/terpotong' },
                { label: 'Bantuan lainnya', choice: 'Bantuan lainnya' }
            ]);
            return;
        }
        csTicketShow();
    }

    function csNowWib() {
        try {
            return new Intl.DateTimeFormat('id-ID', { timeZone: 'Asia/Jakarta', day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }).format(new Date()) + ' WIB';
        } catch (_) {
            return new Date().toLocaleString('id-ID');
        }
    }

    function csTicketText() {
        const d = cs.ticketDraft;
        const lines = [
            'RINGKASAN PENYELESAIAN TOKOME',
            'Waktu: ' + csNowWib(),
            'Kode Pesanan: ' + (d.orderCode || '-'),
            'Produk & ID Tujuan / Metode Bayar: ' + (d.productTarget || '-'),
            'Kronologi: ' + (d.issueSummary || '-'),
            'Solusi yang diharapkan: ' + (d.expectedResolution || '-')
        ];
        if (cs.ticketStatusNote) lines.push('Hasil cek status di chat: ' + cs.ticketStatusNote);
        lines.push('Catatan: mohon diperiksa bersama agar tercapai penyelesaian yang adil bagi pembeli dan penjual.');
        return lines.join('\n');
    }

    function csTicketShow() {
        cs.step = 'ticket_done';
        const d = cs.ticketDraft;
        const row = (k, v) => '<div class="cs-ticket-row"><span>' + escapeHTML(k) + '</span><strong>' + escapeHTML(v || '-') + '</strong></div>';
        const html = 'Terima kasih, datanya sudah lengkap. Berikut ringkasan yang bisa Anda kirim ke Admin:'
            + '<div class="cs-ticket" id="cs-ticket-card">'
            + '<div class="cs-ticket-title">Ringkasan Penyelesaian TOKOME</div>'
            + row('Waktu', csNowWib())
            + row('Kode Pesanan', d.orderCode)
            + row('Produk & ID Tujuan / Metode Bayar', d.productTarget)
            + row('Kronologi', d.issueSummary)
            + row('Solusi yang diharapkan', d.expectedResolution)
            + (cs.ticketStatusNote ? row('Hasil cek status', cs.ticketStatusNote) : '')
            + '<p class="cs-ticket-note"><strong>Untuk pembeli:</strong> simpan kode pesanan dan bukti pembayaran. <strong>Untuk penjual:</strong> cocokkan catatan pembayaran dan pengiriman, lalu sampaikan hasilnya agar tercapai kesepakatan yang adil.</p>'
            + '<div class="cs-ticket-actions">'
            + '<button type="button" class="cs-action cs-copy" data-cs-action="copy-ticket">📋 Salin Ringkasan</button>'
            + '<a class="cs-action" href="kontak.html">Buka Halaman Kontak</a>'
            + '</div></div>'
            + '<br>Salin ringkasan ini, lalu buka ' + csLink('kontak.html') + ' untuk melihat saluran CS yang tersedia. ' + csAdminHoursNote()
            + ' Jangan pernah mengirim kata sandi, PIN, atau kode OTP.';
        csBot(html, [
            { label: '✅ Sudah Terbantu', choice: 'sudah terbantu', tone: 'ok' },
            { label: 'Ubah data ringkasan', choice: 'ubah data ringkasan' }
        ]);
    }

    function csTicketInput(text, low) {
        const d = cs.ticketDraft;
        if (cs.step === 'ticket_code') {
            if (low.includes('belum punya') || low.includes('tidak punya') || low.includes('gak punya') || low.includes('ga punya') || low.includes('tidak ada kode')) {
                d.orderCode = 'Belum punya kode';
                csTicketAdvance('');
                return true;
            }
            const codes = csExtractCodes(text);
            if (codes.full) return false; // handled by lookup
            if (codes.partial) {
                csBot('Kode itu belum lengkap. Formatnya <code>TKM-</code> atau <code>TOP-</code> diikuti 16 karakter. Kirim kode lengkapnya, atau pilih <strong>Belum punya kode</strong>.', [{ label: 'Belum punya kode', choice: 'belum punya kode' }]);
                return true;
            }
            csBot('Saya belum melihat kode pesanan. Kirim kode <code>TKM-...</code> atau <code>TOP-...</code>, atau pilih <strong>Belum punya kode</strong>.', [{ label: 'Belum punya kode', choice: 'belum punya kode' }]);
            return true;
        }
        if (cs.step === 'ticket_product') {
            d.productTarget = text.slice(0, 180);
            csTicketAdvance('');
            return true;
        }
        if (cs.step === 'ticket_issue') {
            d.issueSummary = text.slice(0, 300);
            csTicketAdvance('');
            return true;
        }
        if (cs.step === 'ticket_expect') {
            d.expectedResolution = text.slice(0, 180);
            csTicketAdvance('');
            return true;
        }
        return false;
    }

    // ---------- Topic replies ----------
    function csReplyNotReceived(low, prod) {
        cs.topic = 'not_received';
        cs.step = 'ask_code';
        if (!cs.lastIssue) cs.lastIssue = 'Pesanan belum masuk atau lama diproses.';
        const pname = prod ? ' untuk <strong>' + escapeHTML(prod.name) + '</strong>' : '';
        return {
            html: 'Saya bantu cek pesanan' + pname + ' yang belum masuk. Agar hasilnya pasti, kirim <strong>Kode Pesanan</strong> Anda (<code>TKM-...</code>). Saya akan mengecek statusnya langsung di chat ini.<br><br>Jika belum menemukan kodenya, pilih tombol di bawah dan kita telusuri langkah demi langkah.',
            chips: [
                { label: 'Di mana melihat kode?', choice: 'di mana melihat kode pesanan' },
                { label: 'Lanjut tanpa kode', choice: 'lanjut tanpa kode pesanan belum masuk' },
                CS_TICKET_CHIP
            ]
        };
    }

    function csReplyNotReceivedGuide() {
        cs.topic = 'not_received';
        cs.step = 'diagnose';
        cs.depth = 1;
        return {
            html: '<strong>Penelusuran pesanan belum masuk:</strong><br>'
                + '1. <strong>Cek status bayar.</strong> Jika masih <em>Menunggu Pembayaran</em>, pesanan belum diproses sampai pembayaran lunas.<br>'
                + '2. <strong>Cek antrean otomatis.</strong> Jika <em>Lunas · Sedang Diproses</em>, sistem pemrosesan sedang mengirim. Biasanya beberapa detik sampai beberapa menit.<br>'
                + '3. <strong>Cek ID tujuan.</strong> Pastikan User ID / Server / nomor yang dimasukkan sama dengan akun yang Anda buka.<br>'
                + '4. Jika status <em>Produk Terkirim</em> tetapi belum terlihat, relog lalu cek kotak surat atau riwayat di game/aplikasi.<br><br>'
                + 'Bagian mana yang paling sesuai dengan kondisi Anda?',
            chips: [
                { label: 'Status masih menunggu bayar', choice: 'status masih menunggu pembayaran' },
                { label: 'Sudah bayar, masih diproses', choice: 'sudah bayar masih diproses' },
                { label: 'Status terkirim tapi belum terlihat', choice: 'produk terkirim tapi belum terlihat' },
                { label: 'Status Perlu Bantuan', choice: 'status pesanan perlu bantuan' },
                CS_TICKET_CHIP
            ]
        };
    }

    function csReplyPayment(low) {
        cs.topic = 'payment';
        cs.step = 'payment_branch';
        if (!cs.lastIssue) cs.lastIssue = 'Kendala pembayaran.';
        const dbl = low.includes('ganda') || low.includes('dobel') || low.includes('dua kali') || low.includes('2 kali');
        const cut = low.includes('terpotong');
        let lead = 'Mari kita bedakan dulu jenis kendala pembayarannya, supaya solusinya tepat.';
        if (dbl) lead = 'Saya mengerti pembayaran ganda sangat mengganggu. Kita cek dengan tenang berdasarkan catatan pembayaran.';
        else if (cut) lead = 'Saya mengerti saldo yang terpotong membuat khawatir. Dana Anda perlu dicocokkan dulu dengan status pesanan, jadi jangan membayar ulang dulu.';
        return {
            html: lead + '<br><br>Kondisi mana yang paling sesuai?<br>'
                + '• <strong>Belum selesai bayar</strong> lewat QRIS, VA, atau e-wallet.<br>'
                + '• <strong>Pesanan kedaluwarsa</strong> tetapi saldo sudah terpotong.<br>'
                + '• <strong>Membayar dua kali</strong> untuk pesanan yang sama.<br><br>'
                + 'Jika punya kode <code>TKM-...</code> atau <code>TOP-...</code>, kirim saja di sini agar saya cek statusnya.',
            chips: [
                { label: 'Belum selesai bayar', choice: 'pembayaran qris va e-wallet belum selesai' },
                { label: 'Kedaluwarsa tapi terpotong', choice: 'pesanan kedaluwarsa tapi saldo terpotong' },
                { label: 'Bayar dua kali', choice: 'saya membayar dua kali' },
                CS_TICKET_CHIP
            ]
        };
    }

    function csReplyPaymentBranch(kind) {
        cs.topic = 'payment';
        cs.step = 'payment_detail';
        if (kind === 'double') {
            cs.lastIssue = cs.lastIssue || 'Pembayaran ganda.';
            return {
                html: '<strong>Pembayaran ganda:</strong> pembayaran TOKOME diverifikasi melalui layanan pembayaran resmi. Jika satu pesanan terbayar dua kali, kelebihannya diperiksa dari catatan pembayaran dan bukti pembayaran.<br><br>'
                    + 'Sesuai ' + csLink('kebijakan-refund.html') + ', jangan membayar ulang sebelum mengecek status. Jika pembayaran ganda terbukti, kelebihannya dikembalikan sesuai kesepakatan: ke saldo DOMPETME untuk pengguna login, atau melalui metode yang disepakati untuk pembeli tamu.<br><br>'
                    + '<strong>Siapkan:</strong> kode pesanan, waktu pembayaran, nominal, metode pembayaran, dan bukti kedua pembayaran. Saya bisa menyusunnya menjadi ringkasan untuk Admin agar ada titik temu yang adil.',
                chips: [CS_TICKET_CHIP, { label: 'Cek status pesanan dulu', choice: 'cek pesanan' }, ...CS_DONE_CHIPS]
            };
        }
        if (kind === 'cut') {
            cs.lastIssue = cs.lastIssue || 'Saldo terpotong tetapi status pesanan tidak sesuai.';
            return {
                html: '<strong>Saldo terpotong tetapi pesanan belum sesuai:</strong><br>'
                    + '1. Jangan membayar ulang dulu.<br>'
                    + '2. Cek status dengan kode <code>TKM-...</code> di chat ini. Jika ternyata sudah <em>Lunas</em>, pesanan sedang atau sudah diproses.<br>'
                    + '3. Jika pesanan <em>Kedaluwarsa</em> padahal saldo terpotong, pembayaran perlu dicocokkan dengan catatan layanan pembayaran resmi. Simpan bukti mutasi.<br><br>'
                    + 'Kirim kode pesanannya jika ada, atau buat ringkasan untuk Admin agar pembayaran ditelusuri bersama.',
                chips: [CS_TICKET_CHIP, ...CS_DONE_CHIPS]
            };
        }
        return {
            html: '<strong>Pembayaran belum selesai:</strong><br>'
                + '1. Buka kembali halaman pembayaran resmi dari pesanan yang sama, lalu selesaikan sebelum batas waktu.<br>'
                + '2. Untuk QRIS, pastikan pembayaran di aplikasi berhasil dan simpan buktinya.<br>'
                + '3. Untuk Virtual Account, pastikan nominal dan nomor VA sama persis.<br>'
                + '4. Setelah membayar, cek status dengan kode <code>TKM-...</code> di chat ini.<br><br>'
                + 'Jika batas waktu sudah habis dan belum membayar, buat pesanan baru. Jika sudah membayar tetapi status belum berubah, pilih kendala saldo terpotong.',
            chips: [
                { label: 'Sudah bayar tapi belum berubah', choice: 'sudah bayar tapi status belum berubah' },
                { label: 'Metode pembayaran', choice: 'metode pembayaran' },
                ...CS_DONE_CHIPS
            ]
        };
    }

    function csReplyRefund(low) {
        cs.topic = 'refund';
        cs.step = 'refund';
        const cash = low.includes('rekening') || low.includes('cair') || low.includes('tunai') || low.includes('bank') || low.includes('tarik');
        if (cash) return csReplyCashRefund();
        return {
            html: '<strong>Refund &amp; saldo DOMPETME</strong>, sesuai ' + csLink('kebijakan-refund.html') + ':<br>'
                + '• Jika pembayaran sudah diterima tetapi pengiriman <strong>dipastikan gagal</strong>, dana dikembalikan.<br>'
                + '• Pengguna yang <strong>login dengan Google</strong>: refund otomatis masuk ke <strong>DOMPETME</strong>. Cek di <strong>Profil Saya → tab Refund</strong> atau <strong>Mutasi DOMPETME</strong>.<br>'
                + '• Pembeli <strong>tamu</strong>: refund tidak masuk DOMPETME. Hubungi CS dengan kode pesanan dan bukti pembayaran agar ditangani manual.<br>'
                + '• Produk yang <strong>sudah terkirim</strong> bersifat final dan tidak dapat dikembalikan.<br>'
                + '• Isi ulang DOMPETME: Rp10.000–Rp1.000.000, kelipatan Rp1.000. Saldo dipakai untuk transaksi di TOKOME dan <strong>tidak dicairkan</strong> ke bank.<br><br>'
                + 'Kirim kode <code>TKM-...</code> jika ingin saya cek status pesanannya.',
            chips: [
                { label: 'Refund saya belum masuk', choice: 'refund saya belum masuk' },
                { label: 'Mau dicairkan ke rekening', choice: 'saya mau refund dicairkan ke rekening' },
                { label: 'Cara isi ulang DOMPETME', choice: 'cara isi ulang dompetme' },
                ...CS_DONE_CHIPS
            ]
        };
    }

    function csReplyCashRefund() {
        cs.topic = 'refund';
        cs.step = 'cash_refund';
        return {
            html: 'Saya mengerti Anda ingin dananya kembali ke rekening atau e-wallet, dan itu wajar untuk ditanyakan. Saya sampaikan dengan jelas dan tetap mencari jalan tengah.<br><br>'
                + 'Sesuai ' + csLink('kebijakan-refund.html') + ', refund pesanan pengguna login yang gagal dikirim masuk ke <strong>saldo DOMPETME</strong>. Saldo ini bisa langsung dipakai untuk transaksi berikutnya di TOKOME, tetapi <strong>tidak dapat dicairkan</strong> ke rekening bank atau e-wallet.<br><br>'
                + '<strong>Jalan tengah yang bisa kita ambil:</strong><br>'
                + '• Gunakan saldo DOMPETME untuk produk lain yang memang Anda butuhkan, misalnya game lain, pulsa, atau voucher.<br>'
                + '• Jika kasusnya khusus, seperti <strong>pembayaran ganda</strong> atau pembayaran yang dikembalikan layanan pembayaran resmi ke metode asal, Admin dapat meninjau dan mencari kesepakatan.<br><br>'
                + 'Mau saya bantu cek status pesanannya, atau buatkan ringkasan agar Admin meninjau kasus khusus?',
            chips: [
                { label: 'Pakai saldo untuk produk lain', choice: 'saya pakai saldo dompetme untuk produk lain' },
                { label: 'Ini pembayaran ganda', choice: 'saya membayar dua kali' },
                CS_TICKET_CHIP,
                ...CS_DONE_CHIPS
            ]
        };
    }

    function csReplyWrongId() {
        cs.topic = 'wrong_id';
        cs.step = 'wrong_id';
        if (!cs.lastIssue) cs.lastIssue = 'Salah memasukkan ID tujuan.';
        return {
            html: 'Tidak apa-apa, kesalahan input bisa terjadi dan kita cek dengan tenang. Hasilnya tergantung sudah sampai mana pesanannya:<br><br>'
                + '• <strong>Belum dibayar:</strong> masih bisa diselamatkan. Jangan lanjutkan pembayaran, lalu buat pesanan baru dengan ID yang benar.<br>'
                + '• <strong>Gagal dikirim:</strong> dana dikembalikan sesuai ' + csLink('kebijakan-refund.html') + ' (ke DOMPETME jika login, atau ditangani manual jika tamu).<br>'
                + '• <strong>Sudah terkirim ke ID yang dimasukkan:</strong> produk digital tidak dapat ditarik kembali oleh penjual maupun penerbit layanan, termasuk jika ID-nya salah. Ini berlaku sama untuk kedua pihak.<br><br>'
                + 'Agar adil dan transparan, kirim kode <code>TKM-...</code>. Saya cek catatan pengirimannya di sini, sehingga Anda dan penjual melihat data yang sama.',
            chips: [
                { label: 'Belum saya bayar', choice: 'pesanan salah id belum dibayar' },
                { label: 'Sudah dibayar', choice: 'pesanan salah id sudah dibayar' },
                { label: 'Cara menemukan ID', choice: 'cara menemukan id' },
                CS_TICKET_CHIP
            ]
        };
    }

    function csReplyComplaint() {
        cs.topic = 'complaint';
        cs.step = 'complaint';
        if (!cs.lastIssue) cs.lastIssue = 'Pelanggan menyampaikan kekecewaan dan meminta penyelesaian.';
        return {
            html: 'Kami mengerti ini bikin khawatir, dan maaf jika pengalaman Anda belum sesuai harapan. Keluhan Anda penting dan akan kita telusuri dengan data, bukan dengan berdebat.<br><br>'
                + 'Langkah paling adil adalah mengecek catatan pesanan yang sama-sama bisa dilihat. Kirim <strong>Kode Pesanan</strong> (<code>TKM-...</code>) di sini, saya cek status pembayaran dan pengirimannya.<br><br>'
                + 'Jika setelah itu masih belum selesai, saya bantu buat <strong>ringkasan penyelesaian untuk Admin</strong> agar tercapai titik temu yang adil. Pembayaran TOKOME diproses melalui layanan pembayaran resmi, dan TOKOME tidak pernah meminta kata sandi, PIN, atau OTP.',
            chips: [
                { label: 'Di mana melihat kode?', choice: 'di mana melihat kode pesanan' },
                CS_TICKET_CHIP,
                { label: 'Lihat Kebijakan Refund', choice: 'refund dan saldo dompetme' }
            ]
        };
    }

    function csReplyHowTo() {
        cs.topic = 'howto';
        cs.step = 'howto';
        return {
            html: '<strong>Cara Top Up:</strong><br>1. Pilih produk bertanda <em>Instan</em> di katalog, atau klik banner game di bagian atas.<br>2. Masukkan ID / nomor tujuan (lihat panduan <em>Cara menemukan ID</em>).<br>3. Pilih nominal / paket.<br>4. Klik <strong>Lanjut ke Pembayaran</strong>. Jika login, Anda juga bisa membayar dengan saldo DOMPETME bila saldo cukup.<br>5. Selesaikan pembayaran di halaman pembayaran resmi yang aman.<br>6. Setelah kembali ke TOKOME, status pesanan tampil dan bisa dicek lagi dengan kode <code>TKM-...</code>, termasuk langsung di chat ini.',
            chips: [
                { label: 'Metode pembayaran', choice: 'metode pembayaran' },
                { label: 'Cara menemukan ID', choice: 'cara menemukan id' },
                ...CS_DONE_CHIPS
            ]
        };
    }

    function csReplyMethods() {
        cs.topic = 'howto';
        cs.step = 'methods';
        return {
            html: '<strong>Metode Pembayaran:</strong> Setelah klik <strong>Lanjut ke Pembayaran</strong>, Anda diarahkan ke halaman pembayaran resmi yang aman untuk memilih metode yang aktif, misalnya:<br>'
                + '• <strong>QRIS</strong>, bisa dibayar dari DANA, OVO, GoPay, ShopeePay, atau aplikasi lain yang mendukung QRIS.<br>'
                + '• <strong>Virtual Account</strong> bank.<br>'
                + '• <strong>E-Wallet</strong> seperti ShopeePay.<br>'
                + '• <strong>Kartu Kredit/Debit</strong>.<br><br>'
                + 'Pengguna yang login juga dapat membayar dengan saldo <strong>DOMPETME</strong>. Jangan bagikan kata sandi, PIN, atau OTP kepada siapa pun.',
            chips: [
                { label: 'Cara top up', choice: 'cara top up' },
                { label: 'Kendala pembayaran', choice: 'kendala pembayaran' },
                ...CS_DONE_CHIPS
            ]
        };
    }

    function csReplyAccount() {
        cs.topic = 'account';
        cs.step = 'account';
        return {
            html: '<strong>Akun Google, Profil &amp; Privasi:</strong><br>'
                + '• Login dengan Google bersifat <strong>opsional</strong>. Anda tetap bisa membeli tanpa login.<br>'
                + '• Dengan login, Anda bisa melihat <strong>riwayat pesanan</strong>, riwayat refund, dan saldo <strong>DOMPETME</strong> di Profil Saya.<br>'
                + '• Jika pesanan akun login <strong>dipastikan gagal dikirim</strong>, refund otomatis masuk ke DOMPETME.<br>'
                + '• Data akun disimpan dengan perlindungan di sisi server. Penjelasan lengkap ada di ' + csLink('kebijakan-privasi.html') + '.<br><br>'
                + 'TOKOME tidak pernah meminta kata sandi Google, PIN, atau OTP.',
            chips: [
                { label: 'Refund & DOMPETME', choice: 'refund dan saldo dompetme' },
                { label: 'Cara isi ulang DOMPETME', choice: 'cara isi ulang dompetme' },
                ...CS_DONE_CHIPS
            ]
        };
    }

    function csReplyTopupHow() {
        cs.topic = 'refund';
        return {
            html: '<strong>Isi ulang DOMPETME:</strong> login dengan Google, buka <strong>Profil Saya → DOMPETME</strong>, pilih <strong>Isi Ulang</strong>, lalu bayar melalui layanan pembayaran resmi. Nominal Rp10.000 sampai Rp1.000.000 per transaksi, kelipatan Rp1.000. Saldo bertambah setelah pembayaran dikonfirmasi, dan hanya dipakai untuk transaksi di TOKOME (tidak dicairkan ke bank).<br><br>Status isi ulang bisa dicek di chat ini dengan kode <code>TOP-...</code>.',
            chips: CS_DONE_CHIPS
        };
    }

    function csReplySoon() {
        cs.topic = 'soon';
        cs.step = 'soon';
        const list = csUnavailableList();
        return {
            html: '<strong>Produk Segera Hadir:</strong> sebagian produk baru di versi 2 bertanda <strong>Segera Hadir</strong> dan belum bisa dibeli, karena nominal dan harga jualnya masih disiapkan. Setelah harga dibuka, produk itu bisa dibeli seperti produk lain.'
                + (list ? '<br><br>Saat ini belum tersedia: ' + escapeHTML(list) + '.' : '')
                + '<br><br>Produk bertanda <em>Instan</em> di Game Ponsel, Game PC, Voucher, Aplikasi, Pulsa &amp; Data, dan E-Wallet sudah bisa dibeli. Jika ingin produk tertentu segera dibuka, saya bisa mencatat permintaan itu untuk Admin.',
            chips: [
                { label: '📝 Catat permintaan produk', choice: 'saya ingin request produk' },
                { label: 'Produk apa saja yang tersedia?', choice: 'produk apa saja yang tersedia' },
                ...CS_DONE_CHIPS
            ]
        };
    }

    function csReplyFindCode() {
        return {
            html: '<strong>Di mana melihat kode pesanan:</strong><br>'
                + '1. Setelah kembali dari halaman pembayaran resmi, kode <code>TKM-...</code> tampil di halaman status pesanan.<br>'
                + '2. Jika login, buka <strong>Profil Saya → Riwayat Pesanan</strong>. Kode isi ulang <code>TOP-...</code> ada di riwayat DOMPETME.<br>'
                + '3. Anda juga bisa memakai tombol <strong>Cek Pesanan</strong> di pojok kanan atas.<br><br>'
                + 'Setelah ketemu, kirim kodenya di chat ini. Jika tetap tidak ada, kita bisa lanjut tanpa kode.',
            chips: [
                { label: 'Lanjut tanpa kode', choice: 'lanjut tanpa kode' },
                CS_TICKET_CHIP
            ]
        };
    }

    function csReplyIdGuide(low) {
        const p = csFindProduct(low);
        if (p && ID_TUTORIALS[p.id]) {
            return {
                html: '<strong>Cara menemukan ' + escapeHTML(p.idLabel || 'ID') + ' ' + escapeHTML(p.name) + ':</strong><br>' + ID_TUTORIALS[p.id].map((st, i) => (i + 1) + '. ' + escapeHTML(st)).join('<br>'),
                chips: CS_DONE_CHIPS
            };
        }
        return {
            html: 'Buka produk yang ingin di-top up, lalu klik panduan <strong>💡 Cara menemukan ID</strong> di jendela top up untuk melihat langkah sesuai produk tersebut. Sebutkan juga nama gamenya jika ingin saya jelaskan di sini.',
            chips: CS_DONE_CHIPS
        };
    }

    function csMoreHelp() {
        cs.depth++;
        if (cs.depth >= 2 || cs.step === 'after_lookup' || cs.topic === 'complaint') {
            csTicketStart('Baik, kita lanjutkan ke Admin agar ada titik temu. Saya bantu susun ringkasannya.');
            return;
        }
        if (cs.topic === 'not_received') {
            const r = csReplyNotReceivedGuide();
            csBot(r.html, r.chips);
            return;
        }
        if (cs.topic === 'payment') {
            const r = csReplyPayment(' kendala pembayaran ');
            csBot(r.html, r.chips);
            return;
        }
        if (cs.topic === 'wrong_id') {
            csBot('Mari kita pastikan kondisi pesanannya. Apakah pesanan dengan ID yang salah <strong>belum dibayar</strong>, <strong>sudah dibayar tetapi gagal/tertahan</strong>, atau <strong>sudah terkirim</strong>? Kirim kode <code>TKM-...</code> jika ada.', [
                { label: 'Belum dibayar', choice: 'pesanan salah id belum dibayar' },
                { label: 'Sudah dibayar', choice: 'pesanan salah id sudah dibayar' },
                CS_TICKET_CHIP
            ]);
            return;
        }
        if (cs.topic === 'refund') {
            csBot('Bagian refund mana yang masih belum selesai? Jika sudah dicek tetapi belum sesuai, kita bisa minta Admin meninjau.', [
                { label: 'Refund belum masuk', choice: 'refund saya belum masuk' },
                { label: 'Ingin ke rekening', choice: 'saya mau refund dicairkan ke rekening' },
                CS_TICKET_CHIP
            ]);
            return;
        }
        csBot('Tentu. Pilih bagian yang masih mengganjal, atau ceritakan langsung. Jika perlu keputusan Admin, kita susun ringkasan penyelesaian.', [
            ...CS_HOME_CHIPS
        ]);
    }

    function csReplyFor(text) {
        const low = ' ' + text.toLowerCase() + ' ';
        const has = (...words) => words.some(w => low.includes(w));
        const prod = csFindProduct(low);

        if (has('sudah terbantu', 'terima kasih', 'makasih', 'thanks', 'sudah selesai', 'sudah jelas')) {
            cs.resolved = true;
            cs.step = 'closed';
            return { html: 'Senang bisa membantu. Terima kasih sudah menghubungi TOKOME. Jika nanti ada kendala lain, tekan <strong>Reset Chat</strong> atau langsung tulis pertanyaan baru.', chips: [{ label: 'Mulai topik lain', choice: 'halo' }] };
        }
        if (has('masih butuh bantuan', 'belum selesai', 'belum terbantu', 'belum membantu')) {
            return { defer: 'more' };
        }
        if (has('ubah data ringkasan')) {
            cs.ticketDraft = { orderCode: '', productTarget: '', issueSummary: '', expectedResolution: '' };
            cs.ticketStatusNote = '';
            return { defer: 'ticket' };
        }
        if (has('cari titik temu', 'buat ringkasan', 'hubungi admin', 'belum selesai / hubungi admin', 'bicara dengan admin', ' customer service')) {
            return { defer: 'ticket' };
        }
        if (has('di mana melihat kode', 'dimana melihat kode', 'lihat kode pesanan', 'kode pesanan saya dimana', 'di mana kode')) {
            return csReplyFindCode();
        }
        if (has('lanjut tanpa kode')) {
            if (cs.topic === 'not_received' || !cs.topic) return csReplyNotReceivedGuide();
            return { defer: 'ticket' };
        }
        if (has('catat permintaan', 'request produk', 'minta produk', 'tambah produk', 'tambahkan produk')) {
            cs.topic = 'soon';
            if (prod) cs.productRequest = prod.name;
            if (!cs.productRequest) cs.productRequest = text.slice(0, 120);
            cs.ticketDraft.issueSummary = 'Permintaan produk: ' + cs.productRequest;
            cs.ticketDraft.productTarget = cs.productRequest;
            cs.ticketDraft.expectedResolution = 'Mohon produk ini dibuka untuk dijual';
            if (!cs.ticketDraft.orderCode) cs.ticketDraft.orderCode = 'Tidak terkait pesanan';
            return { defer: 'ticket', intro: 'Baik, permintaan produk <strong>' + escapeHTML(cs.productRequest) + '</strong> saya catat untuk Admin.' };
        }
        if (has('produk apa saja yang tersedia', 'produk yang tersedia')) {
            const cats = ['Game Ponsel', 'Game PC', 'Voucher', 'Aplikasi', 'Pulsa & Data', 'E-Wallet'];
            return { html: 'Kategori di TOKOME: <strong>' + cats.join('</strong>, <strong>') + '</strong>. Produk bertanda <em>Instan</em> bisa langsung dibeli. Produk bertanda <em>Segera</em> belum bisa dibeli sampai harganya dibuka.', chips: CS_DONE_CHIPS };
        }

        // Complaint / accusation first so angry wording is de-escalated.
        if (has('penipu', 'penipuan', 'tipu', 'nipu', 'scam', 'kecewa', 'marah', 'bohong', 'kesal', 'parah banget', 'tidak puas', 'komplain')) {
            if (has('ganda', 'dobel', 'dua kali', '2 kali')) {
                cs.lastIssue = text.slice(0, 300);
                const r = csReplyPayment(low);
                r.html = 'Kami mengerti ini bikin khawatir, apalagi jika Anda merasa membayar lebih dari sekali. Kami tidak akan berdebat; kita cocokkan catatannya bersama.<br><br>' + r.html;
                return r;
            }
            cs.lastIssue = text.slice(0, 300);
            return csReplyComplaint();
        }
        if (has('dicairkan', 'ke rekening', 'tarik saldo', 'cairkan', 'refund tunai', 'kembali ke bank')) {
            return csReplyCashRefund();
        }
        if (has('salah id', 'id salah', 'salah masuk', 'salah input', 'keliru', 'salah nomor', 'salah akun', 'salah user', 'salah zone', 'salah server')) {
            if (has('belum dibayar', 'belum bayar')) {
                cs.topic = 'wrong_id';
                return { html: 'Jika pesanan <strong>belum dibayar</strong>, masih aman. Jangan selesaikan pembayaran pesanan dengan ID yang salah. Buat pesanan baru, masukkan ID yang benar, lalu bayar pesanan yang baru. Pesanan lama yang tidak dibayar akan kedaluwarsa dan tidak diproses.', chips: [{ label: 'Cara menemukan ID', choice: 'cara menemukan id' }, ...CS_DONE_CHIPS] };
            }
            if (has('sudah dibayar', 'sudah bayar', 'terlanjur')) {
                cs.topic = 'wrong_id';
                return { html: 'Jika sudah dibayar, kirim kode <code>TKM-...</code> agar saya cek apakah produk <strong>sudah terkirim</strong>, <strong>masih diproses</strong>, atau <strong>gagal</strong>.<br><br>Jika pengiriman gagal, dana dikembalikan sesuai kebijakan. Jika sudah terkirim ke ID yang dimasukkan, produk digital tidak dapat ditarik kembali. Kita tetap bisa melihat catatan pengirimannya bersama agar jelas.', chips: [CS_TICKET_CHIP, ...CS_DONE_CHIPS] };
            }
            cs.lastIssue = text.slice(0, 300);
            return csReplyWrongId();
        }
        if (has('bayar dua kali', 'membayar dua kali', 'bayar ganda', 'pembayaran ganda', 'dobel', 'dua kali bayar')) {
            return csReplyPaymentBranch('double');
        }
        if (has('kedaluwarsa tapi', 'expired tapi', 'saldo terpotong', 'saldo saya terpotong', 'sudah bayar tapi status belum berubah', 'sudah membayar tapi')) {
            return csReplyPaymentBranch('cut');
        }
        if (has('pembayaran qris', 'belum selesai bayar', 'belum selesai membayar')) {
            return csReplyPaymentBranch('pending');
        }
        if (has('refund saya belum masuk', 'refund belum masuk')) {
            cs.topic = 'refund';
            return {
                html: 'Mari kita cek. Refund otomatis ke DOMPETME hanya diberikan jika pengiriman <strong>dipastikan gagal</strong> dan pesanan milik akun yang login. Pesanan yang masih <em>Sedang Diproses</em> atau <em>Perlu Bantuan</em> diperiksa dulu karena produk masih mungkin terkirim.<br><br>Kirim kode <code>TKM-...</code> untuk saya cek. Jika Anda login, saya juga melihat status refund pesanan itu. Jika Anda membeli sebagai tamu, refund ditangani manual oleh Admin.',
                chips: [CS_TICKET_CHIP, ...CS_DONE_CHIPS]
            };
        }
        if (has('pakai saldo dompetme untuk produk lain', 'produk lain')) {
            return { html: 'Baik. Saldo DOMPETME bisa dipakai saat checkout produk lain di TOKOME, selama Anda login dan saldo mencukupi. Pilih produk bertanda <em>Instan</em>, lalu pada pilihan pembayaran gunakan <strong>DOMPETME</strong> jika tersedia.', chips: CS_DONE_CHIPS };
        }
        if (has('cara isi ulang dompetme', 'isi ulang dompetme', 'top up dompetme', 'topup dompetme')) {
            return csReplyTopupHow();
        }
        if (has('refund', 'kembalikan dana', 'pengembalian', 'uang kembali', 'dana kembali', 'dompetme')) {
            return csReplyRefund(low);
        }
        if (has('produk terkirim tapi belum terlihat', 'masih belum terlihat', 'belum terlihat')) {
            cs.topic = 'not_received';
            return {
                html: 'Jika status sudah <strong>Produk Terkirim</strong> tetapi belum terlihat:<br>1. Relog ke game atau aplikasi.<br>2. Cek kotak surat, hadiah, atau riwayat transaksi di dalamnya.<br>3. Pastikan akun yang dibuka memakai ID yang sama dengan pesanan.<br><br>Jika masih belum terlihat, buat ringkasan untuk Admin dan sebutkan ID tujuan agar catatan pengiriman dicocokkan.',
                chips: [CS_TICKET_CHIP, { label: 'Ternyata ID tujuan salah', choice: 'saya salah masukin user id' }, ...CS_DONE_CHIPS]
            };
        }
        if (has('lebih dari 30 menit', 'masih diproses lebih')) {
            cs.topic = 'not_received';
            cs.lastIssue = cs.lastIssue || 'Pesanan masih diproses lebih dari 30 menit.';
            return { html: 'Jika pesanan sudah lunas tetapi masih <strong>Sedang Diproses</strong> lebih dari sekitar 30 menit, wajar untuk minta diperiksa. Dana Anda aman. Saya bantu siapkan ringkasan agar Admin mengecek antrean pemrosesan pesanan.', chips: [CS_TICKET_CHIP, ...CS_DONE_CHIPS] };
        }
        if (has('status pesanan perlu bantuan', 'perlu bantuan')) {
            cs.topic = 'not_received';
            return { html: 'Status <strong>Perlu Bantuan</strong> berarti pesanan perlu diperiksa, dan <strong>belum tentu gagal</strong>. Dana Anda aman. Untuk pembeli tamu, penyelesaian dilakukan manual oleh Admin. Saya bantu buatkan ringkasannya.', chips: [CS_TICKET_CHIP, ...CS_DONE_CHIPS] };
        }
        if (has('status masih menunggu pembayaran')) {
            return csReplyPaymentBranch('pending');
        }
        if (has('sudah bayar masih diproses')) {
            return { html: 'Jika pembayaran sudah diterima dan status <strong>Sedang Diproses</strong>, pesanan berada di antrean pengiriman otomatis. Biasanya selesai dalam beberapa detik sampai beberapa menit. Tunggu sebentar lalu kirim ulang kode <code>TKM-...</code> untuk cek lagi. Jika lebih dari sekitar 30 menit, kita eskalasi ke Admin.', chips: [{ label: 'Sudah lebih dari 30 menit', choice: 'pesanan masih diproses lebih dari 30 menit' }, ...CS_DONE_CHIPS] };
        }
        if (has('belum masuk', 'belum diterima', 'tidak masuk', 'belum dapat', 'belum dapet', 'belum sampai', 'lama sekali', ' kok lama', 'belum dikirim')) {
            cs.lastIssue = text.slice(0, 300);
            return csReplyNotReceived(low, prod);
        }
        if (has('kendala pembayaran', 'gagal bayar', 'pembayaran gagal', 'masalah bayar', 'kendala bayar')) {
            return csReplyPayment(low);
        }
        if (has('segera hadir', 'belum tersedia', 'tidak tersedia', 'coming soon', 'tidak bisa dibeli', 'produk belum')) {
            return csReplySoon();
        }
        if (has('login', 'google', 'profil', 'privasi', 'akun saya', 'data saya')) {
            return csReplyAccount();
        }
        if (has('id saya', 'user id', 'cari id', 'lihat id', 'temukan id', 'zone id', 'cara menemukan id')) {
            return csReplyIdGuide(low);
        }
        if (has('metode', 'qris', 'virtual account', ' va ', 'kartu', 'visa', 'mastercard', 'cara bayar')) {
            return csReplyMethods();
        }
        if (has('cek pesanan', 'cek status', 'status pesanan', 'lacak', 'kode pesanan')) {
            cs.topic = cs.topic || 'lookup';
            cs.step = 'ask_code';
            return {
                html: 'Silakan kirim <strong>Kode Pesanan</strong> <code>TKM-...</code> atau kode isi ulang <code>TOP-...</code> di chat ini. Saya cek statusnya langsung dan jelaskan langkah berikutnya.<div class="cs-actions">' + CS_TRACK_BTN + '</div>',
                chips: [{ label: 'Di mana melihat kode?', choice: 'di mana melihat kode pesanan' }]
            };
        }
        if (prod && has('harga', 'berapa', 'ada ', 'tersedia', 'top', 'beli', 'jual', 'bisa')) {
            return csProductReply(prod);
        }
        if (has('harga', 'murah', 'promo', 'diskon')) {
            return { html: 'Harga setiap paket tertera di jendela top up setelah Anda memilih produk, dan harga "Mulai ..." tampil di kartu produk. Total yang harus dibayar adalah nominal yang tampil sebelum lanjut ke pembayaran. Produk <strong>Segera Hadir</strong> belum punya harga jual sehingga belum bisa dibeli.', chips: CS_DONE_CHIPS };
        }
        if (has('cara', 'top-up', 'top up', 'topup', 'gimana', 'bagaimana', 'langkah', 'beli', 'pesan')) {
            return csReplyHowTo();
        }
        if (has('admin', 'manusia', 'operator')) {
            return { defer: 'ticket' };
        }
        if (has('halo', 'hai', 'hello', ' hi ', 'pagi', 'siang', 'sore', 'malam', 'assalam', 'mulai topik')) {
            cs.step = 'home';
            return { html: CS_GREETING, chips: CS_HOME_CHIPS };
        }
        if (has('jam', 'buka', 'operasional', '24 jam')) {
            return { html: 'Website TOKOME dan Asisten CS ini aktif 24 jam. ' + csAdminHoursNote() + ' Detail kontak ada di ' + csLink('kontak.html') + '.', chips: CS_DONE_CHIPS };
        }
        if (has('aman', 'terpercaya', 'resmi')) {
            return { html: 'Pembayaran di TOKOME diproses melalui halaman pembayaran resmi yang aman. Jangan bagikan kata sandi, PIN, atau kode OTP kepada siapa pun. Status pesanan bisa dicek dengan kode <code>TKM-...</code> langsung di chat ini. Lihat juga ' + csLink('faq.html') + '.', chips: CS_DONE_CHIPS };
        }
        if (prod) return csProductReply(prod);

        return {
            html: 'Saya ingin membantu dengan tepat. Bisa pilih salah satu topik, atau kirim kode <code>TKM-...</code> / <code>TOP-...</code> jika terkait pesanan. Anda juga bisa menulis kendala dengan kalimat sendiri.',
            chips: CS_HOME_CHIPS
        };
    }

    function csDispatch(text) {
        const codes = csExtractCodes(text);
        const low = ' ' + text.toLowerCase() + ' ';

        if (cs.step && cs.step.indexOf('ticket_') === 0 && cs.step !== 'ticket_done') {
            if (codes.full) {
                csHandleCode(codes.full, codes.full.startsWith('TOP-') ? 'topup' : 'order');
                return;
            }
            if (csTicketInput(text, low)) return;
        }

        if (codes.full) {
            if (!cs.lastIssue && text.replace(codes.full, '').trim().length > 3) cs.lastIssue = text.slice(0, 300);
            csHandleCode(codes.full, codes.full.startsWith('TOP-') ? 'topup' : 'order');
            return;
        }
        if (codes.partial && /^(TKM|TOP)/.test(codes.partial.replace(/\s/g, ''))) {
            csBot('Kode <code>' + escapeHTML(codes.partial) + '</code> belum lengkap. Kode pesanan berbentuk <code>TKM-</code> diikuti 16 karakter (angka dan huruf A–F), dan kode isi ulang <code>TOP-</code> diikuti 16 karakter. Salin kode lengkapnya lalu kirim lagi di sini.', [
                { label: 'Di mana melihat kode?', choice: 'di mana melihat kode pesanan' }
            ]);
            return;
        }

        const reply = csReplyFor(text);
        if (reply && reply.defer === 'ticket') {
            csTicketStart(reply.intro);
            return;
        }
        if (reply && reply.defer === 'more') {
            csMoreHelp();
            return;
        }
        csBot(reply.html, reply.chips);
    }


    function csCopyTicket(btn) {
        const text = csTicketText();
        const done = () => {
            if (!btn) return;
            const prev = btn.getAttribute('data-label') || btn.textContent;
            btn.setAttribute('data-label', prev);
            btn.textContent = 'Tersalin!';
            btn.classList.add('is-copied');
            setTimeout(() => {
                btn.textContent = btn.getAttribute('data-label') || '📋 Salin Ringkasan';
                btn.classList.remove('is-copied');
            }, 1800);
        };
        const fallback = () => {
            const ta = document.createElement('textarea');
            ta.value = text;
            ta.setAttribute('readonly', '');
            ta.style.position = 'fixed';
            ta.style.left = '-9999px';
            document.body.appendChild(ta);
            ta.select();
            try { document.execCommand('copy'); done(); } catch (_) {}
            ta.remove();
        };
        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(text).then(done).catch(fallback);
        } else {
            fallback();
        }
    }

    function handleCSMessage(rawText, opts) {
        const text = sanitizeInput(rawText).slice(0, 500);
        if (!text) return;
        appendChat('user', escapeHTML(text));
        const seq = cs.seq;
        const delay = opts && opts.immediate ? 0 : 220;
        setTimeout(() => {
            if (seq !== cs.seq) return;
            csDispatch(text);
        }, delay);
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
        if (btn) { btn.disabled = true; btn.textContent = 'Menghubungkan ke layanan pembayaran...'; }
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
            body = '<p class="text-xs text-slate-200 leading-relaxed">Silakan masuk dengan Google untuk melihat status isi ulang <strong class="font-mono text-white break-all">' + escapeHtml(id) + '</strong>. Saldo bertambah otomatis setelah pembayaran dikonfirmasi lunas oleh layanan pembayaran resmi.</p>';
        } else {
            try {
                const { res, data } = await accountFetch('api/topup_status.php?topup_id=' + encodeURIComponent(id));
                if (!res.ok || !data || !data.id) throw new Error((data && data.error) || 'Status isi ulang tidak dapat dicek.');
                const meta = {
                    paid: ['border-emerald-500/40 bg-emerald-500/10', '✅', 'Isi Ulang Berhasil', 'Pembayaran lunas telah dikonfirmasi dan saldo DOMPETME sudah bertambah.'],
                    pending: ['border-amber-500/40 bg-amber-500/10', '⏳', 'Menunggu Pembayaran', 'Saldo akan bertambah otomatis setelah pembayaran dikonfirmasi lunas. Jika Anda sudah membayar, tunggu sebentar lalu tekan Cek Ulang.'],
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
                warn.textContent = enough ? '' : 'Saldo DOMPETME tidak cukup untuk nominal ini. Silakan bayar melalui layanan pembayaran resmi.';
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
        document.getElementById('cs-toggle')?.addEventListener('click', () => {
            if (!csWindow) return;
            if (csWindow.classList.contains('hidden-chat')) openCSChat();
            else csWindow.classList.add('hidden-chat');
        });
        csShowGreeting();
        document.getElementById('cs-close')?.addEventListener('click', () => csWindow?.classList.add('hidden-chat'));
        document.getElementById('cs-reset')?.addEventListener('click', () => csResetChat());
        document.getElementById('cs-form')?.addEventListener('submit', (e) => {
            e.preventDefault();
            const inp = document.getElementById('cs-input');
            handleCSMessage(inp.value);
            inp.value = '';
        });
        document.querySelectorAll('.cs-quick').forEach(btn => {
            btn.addEventListener('click', () => handleCSMessage(btn.dataset.quick || btn.textContent));
        });
        document.getElementById('cs-messages')?.addEventListener('click', (e) => {
            const chip = e.target.closest('[data-cs-choice]');
            if (!chip) return;
            handleCSMessage(chip.dataset.csChoice || chip.textContent);
        });

        // Action buttons inside bot replies (delegated)
        document.getElementById('cs-messages')?.addEventListener('click', (e) => {
            const act = e.target.closest('[data-cs-action]');
            if (!act) return;
            if (act.dataset.csAction === 'copy-ticket') {
                csCopyTicket(act);
            } else if (act.dataset.csAction === 'track') {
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

        // Tautan dari halaman informasi: index.html#cs membuka chat CS, index.html#cek-pesanan membuka Cek Pesanan.
        openFromHash();
        window.addEventListener('hashchange', openFromHash);

        initBackToTop();
    });


    // Tombol "Kembali ke Atas": muncul setelah bagian atas kategori melewati header,
    // hilang saat kembali ke/di atas bagian atas kategori, dan disembunyikan saat chat CS terbuka.
    function initBackToTop() {
        const btn = document.getElementById('back-to-top');
        if (!btn) return;
        const categoryNav = document.querySelector('nav[aria-label="Kategori Produk"]');
        const header = document.querySelector('header');
        const csWindow = document.getElementById('cs-window');
        const reduceMotion = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
        const FALLBACK_THRESHOLD = 480;
        let ticking = false;

        function headerHeight() {
            if (!header) return 64;
            const h = header.getBoundingClientRect().height;
            return h > 0 ? h : 64;
        }

        function pastCategoryTop() {
            if (categoryNav && categoryNav.getClientRects().length > 0) {
                // Posisi bagian atas kategori relatif terhadap bagian bawah header yang menempel.
                return categoryNav.getBoundingClientRect().top < headerHeight() - 1;
            }
            return (window.scrollY || window.pageYOffset || 0) > FALLBACK_THRESHOLD;
        }

        function chatOpen() {
            return !!(csWindow && !csWindow.classList.contains('hidden-chat'));
        }

        function update() {
            ticking = false;
            const show = pastCategoryTop() && !chatOpen();
            btn.classList.toggle('is-visible', show);
            btn.setAttribute('aria-hidden', show ? 'false' : 'true');
            if (!show && document.activeElement === btn) btn.blur();
            btn.tabIndex = show ? 0 : -1;
        }

        function schedule() {
            if (ticking) return;
            ticking = true;
            window.requestAnimationFrame(update);
        }

        btn.addEventListener('click', () => {
            const smooth = !(reduceMotion && reduceMotion.matches);
            try {
                window.scrollTo({ top: 0, left: 0, behavior: smooth ? 'smooth' : 'auto' });
            } catch (e) {
                window.scrollTo(0, 0);
            }
            schedule();
        });

        window.addEventListener('scroll', schedule, { passive: true });
        window.addEventListener('resize', schedule);
        window.addEventListener('pageshow', schedule);
        window.addEventListener('load', schedule);
        if (csWindow && window.MutationObserver) {
            new MutationObserver(schedule).observe(csWindow, { attributes: true, attributeFilter: ['class'] });
        }
        // Perubahan tampilan katalog (mis. pencarian/kategori) dapat menggeser posisi kategori.
        const catalog = document.getElementById('catalog-sections');
        if (catalog && window.MutationObserver) {
            new MutationObserver(schedule).observe(catalog, { childList: true, subtree: true });
        }
        update();
    }

    function openFromHash() {
        const hash = (location.hash || '').toLowerCase();
        if (hash === '#cs') {
            openCSChat();
        } else if (hash === '#cek-pesanan') {
            openTrackModal();
        }
    }
})();

let dataToko = { tokos: [] };
let tokoSaatIni = null; // Menyimpan toko yang sedang dipilih user

fetch('data/menu.json')
    .then(response => response.json())
    .then(data => {
        dataToko = data;
        // Tampilkan sambutan awal setelah data loaded
        setTimeout(tampilkanSambutanAwal, 800);
    })
    .catch(err => console.error("Gagal load data toko:", err));

function tampilkanSambutanAwal() {
    const pesan = `Halo! 👋 Selamat datang di Chatbot Kantin Kampus!\n\nDi sini ada beberapa warung favorit mahasiswa:\n\n` +
        dataToko.tokos.map((toko, index) => 
            `${index + 1}. ${toko.nama}\n   ↳ ${toko.deskripsi}`
        ).join('\n\n') +
        `\n\nKetik nama warung atau nomor (misal: "1" atau "Pak Joko") untuk lihat menu dan pesan ya! 😊`;

    // Karena ini sambutan awal, kita tambahkan langsung ke chat
    const messages = document.getElementById('messages');
    const botMsg = document.createElement('div');
    botMsg.className = 'message bot';
    botMsg.innerHTML = pesan.replace(/\n/g, '<br>');
    messages.appendChild(botMsg);
    messages.scrollTop = messages.scrollHeight;
}

// Respons bot
const responses = {
    salam: ["Halo lagi!", "Hai!", "Ada yang bisa dibantu lagi?"],
    pilihToko: (toko) => `Oke, sekarang kita di <strong>${toko.nama}</strong>!\n\nMenu hari ini:\n` + 
        toko.menu.map(m => `• ${m.nama} - ${m.harga}`).join('\n') +
        `\n\nMau pesan apa? Atau ketik "ganti toko" untuk pindah warung lain.`,
    gantiToko: "Oke, pilih warung mana lagi?\n" + 
        dataToko.tokos.map((t, i) => `${i+1}. ${t.nama}`).join('\n'),
    rekomendasi: (toko) => {
        const rekomendasi = ["Nasi Ayam Geprek (best seller! 🔥)", "Bakso", "Gado-Gado", "Es Teh Manis"];
        const recAcak = rekomendasi[Math.floor(Math.random() * rekomendasi.length)];
        return `Rekomendasi dari ${toko.nama}: ${recAcak} 😋`;
    },
    jamBuka: "Semua warung buka Senin–Jumat pukul 07.00 – 17.00 WIB.",
    pesan: ["Pesanan dicatat! Tunggu sebentar ya, lagi antri dikit.", "Siap! Pesanannya segera dibuat."],
    terimaKasih: ["Sama-sama!", "Selamat menikmati makanannya!", "Makasih udah pesan di sini!"],
    tidakAda: "Maaf, menu itu nggak ada di warung ini. Coba lihat menu lagi ya.",
    default: "Maaf aku kurang paham. Ketik nama menu untuk pesan, atau 'ganti toko' untuk pindah warung."
};

function getRandomResponse(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
}

// Cari toko berdasarkan input user
function cariToko(input) {
    const lower = input.toLowerCase().trim();
    // Cek nomor
    const nomor = parseInt(lower);
    if (!isNaN(nomor) && nomor >= 1 && nomor <= dataToko.tokos.length) {
        return dataToko.tokos[nomor - 1];
    }
    // Cek nama toko (partial match)
    return dataToko.tokos.find(t => 
        t.nama.toLowerCase().includes(lower) || 
        lower.includes(t.nama.toLowerCase().split(' ')[1]) // misal "joko" → Pak Joko
    );
}

// Cari menu di toko saat ini
function cariMenuDiTokoSaatIni(input) {
    if (!tokoSaatIni) return null;
    const lower = input.toLowerCase();
    return tokoSaatIni.menu.find(m => 
        m.nama.toLowerCase().includes(lower) ||
        lower.includes(m.nama.toLowerCase().split(' ').slice(-1)[0]) // misal "geprek"
    );
}

window.getBotResponse = function(userText) {
    const text = userText.toLowerCase().trim();

    // Jika belum pilih toko, paksa pilih dulu
    if (!tokoSaatIni) {
        const tokoDipilih = cariToko(userText);
        if (tokoDipilih) {
            tokoSaatIni = tokoDipilih;
            return responses.pilihToko(tokoSaatIni);
        }
        return "Pilih warung dulu ya! Ketik nomor atau nama warung (misal: 1 atau 'Bu Ratna')";
    }

    // Sudah pilih toko
    if (text.includes("ganti toko") || text.includes("pindah") || text.includes("toko lain")) {
        tokoSaatIni = null;
        return responses.gantiToko;
    }

    if (text === "menu") {
        return `Menu ${tokoSaatIni.nama}:\n` + tokoSaatIni.menu.map(m => `• ${m.nama} - ${m.harga}`).join('\n');
    }

    if (text.includes("rekomendasi")) {
        return responses.rekomendasi(tokoSaatIni);
    }

    if (text.match(/jam|buka|tutup/)) {
        return responses.jamBuka;
    }

    if (text.match(/pesan|beli|mau|order|ambil/)) {
        return getRandomResponse(responses.pesan);
    }

    if (text.match(/harga|berapa|mahal|murah/)) {
        const menuItem = cariMenuDiTokoSaatIni(text);
        return menuItem 
            ? `${menuItem.nama} harganya ${menuItem.harga} ya. Mau pesan berapa porsi?`
            : responses.tidakAda;
    }

    // Jika menyebut nama menu
    const menuItem = cariMenuDiTokoSaatIni(text);
    if (menuItem) {
        return `${menuItem.nama} ada! Harganya ${menuItem.harga}. Mau pesan berapa? 😊`;
    }

    if (text.match(/halo|hi|hai/)) {
        return getRandomResponse(responses.salam) + `\nKamu lagi di ${tokoSaatIni.nama}. Mau pesan apa?`;
    }

    if (text.includes("terima kasih") || text.includes("makasih")) {
        return getRandomResponse(responses.terimaKasih);
    }

    return responses.default;
};
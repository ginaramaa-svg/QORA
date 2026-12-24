/* =========================================
   1. PENYIMPANAN DATA
========================================= */

function ambilData(key) {
    try {
        return JSON.parse(localStorage.getItem(key)) || [];
    } catch (error) {
        return [];
    }
}

let dataMahasiswa = ambilData("daftarMahasiswa");
let dataAbsensi = ambilData("dataAbsensi");

let scanner = null;
let scannerAktif = false;
let sedangMemproses = false;


/* =========================================
   2. FUNGSI PENYIMPANAN
========================================= */

function simpanMahasiswa() {
    localStorage.setItem(
        "daftarMahasiswa",
        JSON.stringify(dataMahasiswa)
    );
}

function simpanAbsensi() {
    localStorage.setItem(
        "dataAbsensi",
        JSON.stringify(dataAbsensi)
    );
}


/* =========================================
   3. NAVIGASI SIDEBAR
========================================= */

const menuNavigasi = document.querySelectorAll(".nav-item");
const halaman = document.querySelectorAll(".page");

const judulHalaman = {
    dashboard: "Dashboard",
    absensi: "Absensi QR Code",
    mahasiswa: "Data Mahasiswa",
    riwayat: "Riwayat Absensi",
    rekap: "Rekap Kehadiran",
    pengaturan: "Pengaturan Sistem"
};

function bukaHalaman(namaHalaman) {

    const target = document.getElementById(namaHalaman);

    if (!target) return;

    halaman.forEach(function(page) {
        page.classList.remove("active");
    });

    target.classList.add("active");

    menuNavigasi.forEach(function(menu) {
        menu.classList.toggle(
            "active",
            menu.dataset.page === namaHalaman
        );
    });

    document.getElementById("page-title").textContent =
        judulHalaman[namaHalaman] || "Dashboard";

    document.getElementById("sidebar").classList.remove("show");

    if (namaHalaman === "dashboard") {
        perbaruiDashboard();
    }

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
}

menuNavigasi.forEach(function(menu) {

    menu.addEventListener("click", function() {
        bukaHalaman(menu.dataset.page);
    });

});

document.querySelectorAll("[data-go]").forEach(function(button) {

    button.addEventListener("click", function() {
        bukaHalaman(button.dataset.go);
    });

});

document.getElementById("menuToggle").addEventListener("click", function() {
    document.getElementById("sidebar").classList.toggle("show");
});


/* =========================================
   4. TANGGAL DAN JAM
========================================= */

function tampilkanWaktu() {

    const sekarang = new Date();

    document.getElementById("jam").textContent =
        sekarang.toLocaleTimeString("id-ID");

    document.getElementById("tanggal").textContent =
        sekarang.toLocaleDateString("id-ID", {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric"
        });
}

tampilkanWaktu();
setInterval(tampilkanWaktu, 1000);


/* =========================================
   5. FORMAT TANGGAL
========================================= */

function tanggalHariIni() {

    const sekarang = new Date();

    return [
        sekarang.getFullYear(),
        String(sekarang.getMonth() + 1).padStart(2, "0"),
        String(sekarang.getDate()).padStart(2, "0")
    ].join("-");
}


/* =========================================
   6. DASHBOARD STATISTIK
========================================= */

function perbaruiDashboard() {

    const hariIni = tanggalHariIni();

    const absensiHariIni = dataAbsensi.filter(function(data) {
        return data.tanggal === hariIni;
    });

    const totalHadir = new Set(
        absensiHariIni.map(data => data.nim)
    ).size;

    const totalBelum = Math.max(
        0,
        dataMahasiswa.length - totalHadir
    );

    document.getElementById("total-mahasiswa").textContent =
        dataMahasiswa.length;

    document.getElementById("total-hadir").textContent =
        totalHadir;

    document.getElementById("total-belum").textContent =
        totalBelum;

    document.getElementById("total-riwayat").textContent =
        dataAbsensi.length;

    tampilkanAbsensiDashboard();
}


/* =========================================
   7. TABEL ABSENSI DASHBOARD
========================================= */

function tampilkanAbsensiDashboard() {

    const tabel = document.getElementById("dashboard-absensi");

    tabel.innerHTML = "";

    const terbaru = [...dataAbsensi].reverse().slice(0, 5);

    if (terbaru.length === 0) {
        tabel.innerHTML = `
            <tr>
                <td colspan="5" class="empty">
                    Belum ada data kehadiran.
                </td>
            </tr>
        `;
        return;
    }

    terbaru.forEach(function(data, index) {

        const baris = document.createElement("tr");

        const isi = [
            index + 1,
            data.nama,
            data.nim,
            data.waktu
        ];

        isi.forEach(function(nilai) {
            const td = document.createElement("td");
            td.textContent = nilai;
            baris.appendChild(td);
        });

        const status = document.createElement("td");
        status.innerHTML = '<span class="status">Hadir</span>';

        baris.appendChild(status);
        tabel.appendChild(baris);

    });
}


/* =========================================
   8. MENAMBAHKAN MAHASISWA
========================================= */

function tambahMahasiswa() {

    const nama = document.getElementById("daftar-nama").value.trim();
    const nim = document.getElementById("daftar-nim").value.trim();
    const prodi = document.getElementById("daftar-prodi").value.trim();

    if (!nama || !nim || !prodi) {
        alert("Silakan lengkapi seluruh data mahasiswa!");
        return;
    }

    const sudahAda = dataMahasiswa.some(function(mahasiswa) {
        return mahasiswa.nim === nim;
    });

    if (sudahAda) {
        alert("NIM sudah terdaftar!");
        return;
    }

    const mahasiswaBaru = {
        nama: nama,
        nim: nim,
        program_studi: prodi
    };

    dataMahasiswa.push(mahasiswaBaru);

    simpanMahasiswa();

    document.getElementById("daftar-nama").value = "";
    document.getElementById("daftar-nim").value = "";
    document.getElementById("daftar-prodi").value = "";

    tampilkanMahasiswa();
    tampilkanRekap();
    perbaruiDashboard();

    alert("Mahasiswa berhasil ditambahkan!");
}


/* =========================================
   9. MENAMPILKAN DATA MAHASISWA
========================================= */

function tampilkanMahasiswa(kataKunci = "") {

    const tabel = document.getElementById("tabel-mahasiswa");

    tabel.innerHTML = "";

    const hasil = dataMahasiswa.filter(function(mahasiswa) {

        const kata = kataKunci.toLowerCase();

        return (
            mahasiswa.nama.toLowerCase().includes(kata) ||
            mahasiswa.nim.toLowerCase().includes(kata) ||
            mahasiswa.program_studi.toLowerCase().includes(kata)
        );
        

    });

    if (hasil.length === 0) {
        tabel.innerHTML = `
            <tr>
                <td colspan="5" class="empty">
                    Data mahasiswa tidak ditemukan.
                </td>
            </tr>
        `;
        return;
    }

    hasil.forEach(function(mahasiswa) {

        const index = dataMahasiswa.indexOf(mahasiswa);

        const baris = document.createElement("tr");

        const isi = [
            index + 1,
            mahasiswa.nama,
            mahasiswa.nim,
            mahasiswa.program_studi
        ];

        isi.forEach(function(nilai) {
            const td = document.createElement("td");
            td.textContent = nilai;
            baris.appendChild(td);
        });

        const aksi = document.createElement("td");

        const edit = document.createElement("button");
        edit.textContent = "Edit";
        edit.className = "action-button edit-button";
        edit.onclick = function() {
            editMahasiswa(index);
        };

        const hapus = document.createElement("button");
        hapus.textContent = "Hapus";
        hapus.className = "action-button delete-button";
        hapus.onclick = function() {
            hapusMahasiswa(index);
        };

        aksi.append(edit, hapus);

        baris.appendChild(aksi);
        tabel.appendChild(baris);

    });
}


/* =========================================
   10. EDIT MAHASISWA
========================================= */

function editMahasiswa(index) {

    const mahasiswa = dataMahasiswa[index];

    const nama = prompt("Nama mahasiswa:", mahasiswa.nama);
    if (nama === null) return;

    const nim = prompt("NIM mahasiswa:", mahasiswa.nim);
    if (nim === null) return;

    const prodi = prompt("Program studi:", mahasiswa.program_studi);
    if (prodi === null) return;

    if (!nama.trim() || !nim.trim() || !prodi.trim()) {
        alert("Semua data wajib diisi!");
        return;
    }

    const nimGanda = dataMahasiswa.some(function(item, i) {
        return item.nim === nim.trim() && i !== index;
    });

    if (nimGanda) {
        alert("NIM sudah digunakan mahasiswa lain!");
        return;
    }

    const namaLama = mahasiswa.nama;
    const nimLama = mahasiswa.nim;

    dataMahasiswa[index] = {
        nama: nama.trim(),
        nim: nim.trim(),
        program_studi: prodi.trim()
    };

    // Memperbarui identitas pada riwayat lama.
    dataAbsensi.forEach(function(absen) {

        if (absen.nim === nimLama) {
            absen.nim = nim.trim();
            absen.nama = nama.trim();
            absen.program_studi = prodi.trim();
        }

    });

    simpanMahasiswa();
    simpanAbsensi();

    tampilkanMahasiswa();
    tampilkanRiwayat();
    tampilkanRekap();
    perbaruiDashboard();

    alert("Data mahasiswa berhasil diperbarui!");
}


/* =========================================
   11. HAPUS MAHASISWA
========================================= */

function hapusMahasiswa(index) {

    const yakin = confirm(
        "Yakin ingin menghapus mahasiswa ini dari daftar?"
    );

    if (!yakin) return;

    dataMahasiswa.splice(index, 1);

    simpanMahasiswa();

    tampilkanMahasiswa();
    tampilkanRekap();
    perbaruiDashboard();

    alert("Mahasiswa berhasil dihapus dari daftar.");

}


/* =========================================
   12. MEMBUAT QR CODE
========================================= */

let qrTerakhir = null;

function buatQR() {

    const nama = document.getElementById("nama").value.trim();
    const nim = document.getElementById("nim").value.trim();
    const prodi = document.getElementById("program_studi").value.trim();

    if (!nama || !nim || !prodi) {
        alert("Lengkapi data mahasiswa terlebih dahulu!");
        return;
    }

    const mahasiswa = dataMahasiswa.find(function(item) {
        return item.nim === nim;
    });

    if (!mahasiswa) {
        alert("Mahasiswa belum terdaftar!");
        return;
    }

    if (
        mahasiswa.nama !== nama ||
        mahasiswa.program_studi !== prodi
    ) {
        alert("Data tidak sesuai dengan pendaftaran!");
        return;
    }

    if (typeof QRCode === "undefined") {
        alert("Library QR Code gagal dimuat!");
        return;
    }

    const isiQR = JSON.stringify({
        aplikasi: "ABSENSI_QR",
        nama: mahasiswa.nama,
        nim: mahasiswa.nim,
        program_studi: mahasiswa.program_studi
    });

    const tempatQR = document.getElementById("qrcode");

    tempatQR.innerHTML = "";

    qrTerakhir = new QRCode(tempatQR, {
        text: isiQR,
        width: 200,
        height: 200,
        colorDark: "#000000",
        colorLight: "#ffffff",
        correctLevel: QRCode.CorrectLevel.H
    });

    document.getElementById("downloadQR").hidden = false;

    alert("QR Code berhasil dibuat!");
}


/* =========================================
   13. UNDUH QR CODE
========================================= */

function unduhQR() {

    const tempatQR = document.getElementById("qrcode");

    const gambar = tempatQR.querySelector("img");
    const canvas = tempatQR.querySelector("canvas");

    let url;

    if (gambar && gambar.src) {
        url = gambar.src;
    } else if (canvas) {
        url = canvas.toDataURL("image/png");
    } else {
        alert("QR Code belum tersedia!");
        return;
    }

    const link = document.createElement("a");

    link.href = url;
    link.download = "QR-Absensi.png";
    link.click();
}


/* =========================================
   14. MEMULAI SCANNER
========================================= */

async function mulaiScan() {

    if (scannerAktif) {
        alert("Scanner sudah aktif!");
        return;
    }

    if (typeof Html5Qrcode === "undefined") {
        alert("Library scanner gagal dimuat!");
        return;
    }

    try {

        scanner = new Html5Qrcode("reader");

        sedangMemproses = false;

        await scanner.start(
            { facingMode: "environment" },

            {
                fps: 10,
                qrbox: {
                    width: 250,
                    height: 250
                }
            },

            async function(teksQR) {

                if (sedangMemproses) return;

                sedangMemproses = true;

                try {

                    const data = JSON.parse(teksQR);

                    if (
                        data.aplikasi !== "ABSENSI_QR" ||
                        typeof data.nama !== "string" ||
                        typeof data.nim !== "string" ||
                        typeof data.program_studi !== "string"
                    ) {
                        throw new Error("QR tidak valid!");
                    }

                    const mahasiswa = dataMahasiswa.find(function(item) {
                        return item.nim === data.nim;
                    });

                    if (!mahasiswa) {
                        tampilkanHasilScan(
                            "Mahasiswa belum terdaftar. Absensi ditolak.",
                            false
                        );

                        await berhentiScan();
                        sedangMemproses = false;
                        return;
                    }

                    if (
                        mahasiswa.nama !== data.nama ||
                        mahasiswa.program_studi !== data.program_studi
                    ) {
                        tampilkanHasilScan(
                            "Identitas QR tidak sesuai!",
                            false
                        );

                        await berhentiScan();
                        sedangMemproses = false;
                        return;
                    }

                    const berhasil = catatAbsensi(mahasiswa);

                    if (berhasil) {

                        tampilkanHasilScan(
                            "Absensi berhasil! " +
                            mahasiswa.nama + " (" + mahasiswa.nim + ")",
                            true
                        );

                        alert("Absensi berhasil dicatat!");

                    } else {

                        tampilkanHasilScan(
                            "Mahasiswa sudah melakukan absensi hari ini.",
                            false
                        );

                        alert("Mahasiswa sudah absen hari ini!");

                    }

                    await berhentiScan();

                } catch (error) {

                    tampilkanHasilScan(
                        "QR Code tidak valid atau tidak dikenali.",
                        false
                    );

                    sedangMemproses = false;

                }

            }
        );

        scannerAktif = true;

        document.getElementById("hasil-scan").textContent =
            "Kamera aktif. Silakan arahkan ke QR Code.";

    } catch (error) {

        scanner = null;
        scannerAktif = false;

        alert(
            "Kamera gagal dibuka. Pastikan izin kamera diberikan dan gunakan localhost atau HTTPS."
        );

        console.error(error);

    }
}


/* =========================================
   15. MENAMPILKAN HASIL SCAN
========================================= */

function tampilkanHasilScan(pesan, berhasil) {

    const hasil = document.getElementById("hasil-scan");

    hasil.textContent = pesan;

    hasil.className = berhasil
        ? "scan-result success"
        : "scan-result error";
}


/* =========================================
   16. BERHENTI SCANNER
========================================= */

async function berhentiScan() {

    if (!scanner) return;

    try {

        if (scannerAktif) {
            await scanner.stop();
        }

        await scanner.clear();

    } catch (error) {

        console.error("Gagal menghentikan scanner:", error);

    } finally {

        scanner = null;
        scannerAktif = false;

    }
}


/* =========================================
   17. MENCATAT ABSENSI
========================================= */

function catatAbsensi(mahasiswa) {

    const tanggal = tanggalHariIni();

    const sudahAbsen = dataAbsensi.some(function(data) {

        return (
            data.nim === mahasiswa.nim &&
            data.tanggal === tanggal
        );

    });

    if (sudahAbsen) {
        return false;
    }

    const sekarang = new Date();

    const absensiBaru = {

        nama: mahasiswa.nama,
        nim: mahasiswa.nim,
        program_studi: mahasiswa.program_studi,
        tanggal: tanggal,
        waktu: sekarang.toLocaleTimeString("id-ID"),
        status: "Hadir"

    };

    dataAbsensi.push(absensiBaru);

    simpanAbsensi();

    tampilkanAbsensiDashboard();
    tampilkanRiwayat();
    tampilkanRekap();
    perbaruiDashboard();

    return true;
}


/* =========================================
   18. TABEL RIWAYAT
========================================= */

function tampilkanRiwayat(kataKunci = "") {

    const tabel = document.getElementById("tabel-riwayat");

    tabel.innerHTML = "";

    const hasil = [...dataAbsensi]
        .reverse()
        .filter(function(data) {

            const kata = kataKunci.toLowerCase();

            return (
                data.nama.toLowerCase().includes(kata) ||
                data.nim.toLowerCase().includes(kata)
            );

        });

    if (hasil.length === 0) {

        tabel.innerHTML = `
            <tr>
                <td colspan="7" class="empty">
                    Belum ada riwayat absensi.
                </td>
            </tr>
        `;

        return;
    }

    hasil.forEach(function(data, index) {

        const baris = document.createElement("tr");

        const isi = [
            index + 1,
            data.nama,
            data.nim,
            data.program_studi,
            data.tanggal,
            data.waktu
        ];

        isi.forEach(function(nilai) {

            const td = document.createElement("td");

            td.textContent = nilai;

            baris.appendChild(td);

        });

        const status = document.createElement("td");

        status.innerHTML = '<span class="status">Hadir</span>';

        baris.appendChild(status);

        tabel.appendChild(baris);

    });

}


/* =========================================
   19. TABEL REKAP
========================================= */

function tampilkanRekap() {

    const tabel = document.getElementById("tabel-rekap");

    tabel.innerHTML = "";

    if (dataMahasiswa.length === 0) {

        tabel.innerHTML = `
            <tr>
                <td colspan="5" class="empty">
                    Belum ada mahasiswa terdaftar.
                </td>
            </tr>
        `;

        return;
    }

    dataMahasiswa.forEach(function(mahasiswa, index) {

        const jumlahHadir = dataAbsensi.filter(function(absen) {

            return absen.nim === mahasiswa.nim;

        }).length;

        const baris = document.createElement("tr");

        const isi = [
            index + 1,
            mahasiswa.nama,
            mahasiswa.nim,
            mahasiswa.program_studi,
            jumlahHadir
        ];

        isi.forEach(function(nilai) {

            const td = document.createElement("td");

            td.textContent = nilai;

            baris.appendChild(td);

        });

        tabel.appendChild(baris);

    });

}


/* =========================================
   20. FITUR PENCARIAN
========================================= */

document.getElementById("cari-mahasiswa")
    .addEventListener("input", function() {

        tampilkanMahasiswa(this.value);

    });

document.getElementById("cari-riwayat")
    .addEventListener("input", function() {

        tampilkanRiwayat(this.value);

    });


/* =========================================
   21. EKSPOR DATA JSON
========================================= */

function eksporData() {

    const backup = {

        nama_aplikasi: "ARFASENA QR Attendance",
        tanggal_backup: new Date().toISOString(),
        mahasiswa: dataMahasiswa,
        absensi: dataAbsensi

    };

    const file = new Blob(
        [JSON.stringify(backup, null, 4)],
        { type: "application/json" }
    );

    const url = URL.createObjectURL(file);

    const link = document.createElement("a");

    link.href = url;
    link.download = "backup-absensi.json";
    link.click();

    URL.revokeObjectURL(url);

}


/* =========================================
   22. RESET DATA
========================================= */

function resetData() {

    const yakin = confirm(
        "PERINGATAN! Seluruh data mahasiswa dan absensi pada browser ini akan dihapus. Lanjutkan?"
    );

    if (!yakin) return;

    dataMahasiswa = [];
    dataAbsensi = [];

    simpanMahasiswa();
    simpanAbsensi();

    tampilkanMahasiswa();
    tampilkanRiwayat();
    tampilkanRekap();
    tampilkanAbsensiDashboard();
    perbaruiDashboard();

    alert("Seluruh data berhasil direset.");

}


/* =========================================
   23. MENJALANKAN APLIKASI
========================================= */

function jalankanAplikasi() {

    tampilkanMahasiswa();
    tampilkanRiwayat();
    tampilkanRekap();

    perbaruiDashboard();

    bukaHalaman("dashboard");

}

jalankanAplikasi();
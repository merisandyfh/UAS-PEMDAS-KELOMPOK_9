import * as readline from "readline";

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

function input(pesan: string): Promise<string> {
    return new Promise(resolve => rl.question(pesan, resolve));
}

function rupiah(nilai: number): string {
    return "Rp " + nilai.toLocaleString("id-ID");
}

function tanggal(date: Date): string {
    return date.toISOString().slice(0, 10);
}
function parseTanggal(value: string): Date | null {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
    const date = new Date(value + "T00:00:00Z");
    if (isNaN(date.getTime()) || tanggal(date) !== value) return null;
    return date;
}

function inputAngka(pesan: string): Promise<number> {
    return new Promise(async resolve => {
        const hasil = await input(pesan);
        resolve(Number(hasil));
    });
}

async function pause(): Promise<void> {
    await input("\nTekan ENTER untuk kembali ke menu...");
}

// ================= DATA =================

interface Motor {
    id: number;
    nama: string;
    merek: string;
    plat: string;
    harga: number;
    deposit: number;
    kilometer: number;
    kondisi: string;
    tersedia: boolean;
}

interface DataMotorBaru {
    nama: string;
    merek: string;
    plat: string;
    harga: number;
    deposit: number;
    kilometer: number;
    kondisi: string;
}

interface Pelanggan {
    id: number;
    nama: string;
    ktp: string;
    telepon: string;
    alamat: string;
}

interface Transaksi {
    id: number;
    pelangganId: number;
    motorId: number;
    tanggalSewa: string;
    tanggalRencana: string;
    tanggalKembali?: string;
    durasi: number;
    hargaSewa: number;
    diskon: number;
    deposit: number;
    denda: number;
    status: string;
    kondisiKembali?: string;
    metodePembayaran: string;
    jumlahBayar: number;
}

let motor: Motor[] = [
    { id: 1, nama: "Ninja ZX-10R", merek: "Kawasaki", plat: "N 1001 SMR", harga: 1500000, deposit: 5000000, kilometer: 12000, kondisi: "Baik", tersedia: true },
    { id: 2, nama: "CBR1000RR-R", merek: "Honda", plat: "N 1002 SMR", harga: 2000000, deposit: 5000000, kilometer: 8000, kondisi: "Baik", tersedia: true },
    { id: 3, nama: "YZF-R1", merek: "Yamaha", plat: "N 1003 SMR", harga: 1800000, deposit: 4000000, kilometer: 15000, kondisi: "Baik", tersedia: true },
    { id: 4, nama: "S1000RR", merek: "BMW", plat: "N 1004 SMR", harga: 2500000, deposit: 7500000, kilometer: 5000, kondisi: "Baik", tersedia: true },
    { id: 5, nama: "Panigale V4", merek: "Ducati", plat: "N 1005 SMR", harga: 3000000, deposit: 10000000, kilometer: 6000, kondisi: "Baik", tersedia: true },
    { id: 6, nama: "Z900", merek: "Kawasaki", plat: "N 1006 SMR", harga: 1200000, deposit: 3000000, kilometer: 10000, kondisi: "Baik", tersedia: true },
    { id: 7, nama: "CB650R", merek: "Honda", plat: "N 1007 SMR", harga: 1000000, deposit: 3000000, kilometer: 9000, kondisi: "Baik", tersedia: true }
];

let pelanggan: Pelanggan[] = [];
let transaksi: Transaksi[] = [];

let idMotor = 8;
let idPelanggan = 1;
let idTransaksi = 1;

const DENDA_PER_HARI = 500000;
// ================= STUB FUNGSI (diganti pada progress berikutnya) =================

function dashboard(): void {
    const tersedia = motor.filter(m => m.tersedia).length;
    const disewa = motor.filter(m => !m.tersedia).length;
    const aktif = transaksi.filter(t => t.status === "Disewa").length;

    console.log("\n==================================");
    console.log("       SANDY MOTO RENT");
    console.log("       SEWA MOTOR GEDE");
    console.log("==================================");
    console.log("Total Armada       :", motor.length);
    console.log("Motor Tersedia    :", tersedia);
    console.log("Motor Disewa      :", disewa);
    console.log("Pelanggan         :", pelanggan.length);
    console.log("Transaksi Aktif   :", aktif);
    console.log("Total Transaksi   :", transaksi.length);
    console.log("==================================");
}

// memeriksa teks input angka dan mengembalikan angkanya, atau null jika tidak valid
// boleh0 = true berarti nilai 0 diperbolehkan (misal deposit atau kilometer)
function parseAngkaValid(teks: string, namaField: string, boleh0: boolean): number | null {
    // seleksi if: validasi input tidak boleh kosong
    if (teks === "") {
        console.log(`  [!] ${namaField} tidak boleh kosong.\n`);
        return null;
    }

    // konversi input menjadi angka
    const nilai: number = Number(teks);

    // seleksi if: validasi harus berupa angka (bukan NaN)
    if (Number.isNaN(nilai)) {
        console.log(`  [!] ${namaField} harus berupa angka.\n`);
        return null;
    }

    // seleksi if: validasi tidak boleh bernilai negatif
    if (nilai < 0) {
        console.log(`  [!] ${namaField} tidak boleh bernilai negatif.\n`);
        return null;
    }

    // seleksi if: validasi harus berupa bilangan bulat
    if (!Number.isInteger(nilai)) {
        console.log(`  [!] ${namaField} harus berupa bilangan bulat.\n`);
        return null;
    }

    // seleksi if: nilai 0 hanya boleh jika diizinkan (operator logika && dan ===)
    if (!boleh0 && nilai === 0) {
        console.log(`  [!] ${namaField} harus lebih dari 0.\n`);
        return null;
    }

    return nilai;
}
// menanyakan data motor baru, memvalidasi, lalu menyimpannya ke array motor dengan push
async function tambahMotor(): Promise<void> {
    console.log("\n=== TAMBAH MOTOR BARU ===");

    const nama: string = (await input("Nama/tipe motor: ")).trim();
    // seleksi if: validasi nama tidak boleh kosong
    if (nama === "") {
        console.log("  [!] Nama motor tidak boleh kosong.\n");
        return;
    }

    const merek: string = (await input("Merek: ")).trim();
    // seleksi if: validasi merek tidak boleh kosong
    if (merek === "") {
        console.log("  [!] Merek tidak boleh kosong.\n");
        return;
    }

    const plat: string = (await input("Nomor plat: ")).trim();
    // seleksi if: validasi plat tidak boleh kosong
    if (plat === "") {
        console.log("  [!] Nomor plat tidak boleh kosong.\n");
        return;
    }

    // seleksi if: validasi plat tidak boleh duplikat
    if (platSudahAda(plat)) {
        console.log(`  [!] Nomor plat ${plat} sudah terdaftar.\n`);
        return;
    }

    // baca dan validasi angka; null berarti input tidak valid sehingga proses dihentikan
    const harga: number | null = await bacaAngkaValid("Harga sewa per hari: ", "Harga sewa", false);
    if (harga === null) return;

    const deposit: number | null = await bacaAngkaValid("Deposit: ", "Deposit", true);
    if (deposit === null) return;

    const kilometer: number | null = await bacaAngkaValid("Kilometer: ", "Kilometer", true);
    if (kilometer === null) return;

    // susun objek motor baru dengan id unik dari penghitung idMotor
    const motorBaru: Motor = {
        id: idMotor,
        nama,
        merek,
        plat,
        harga,
        deposit,
        kilometer,
        kondisi: "Baik",
        tersedia: true
    };

    // simpan ke array dan naikkan penghitung id (operator compound +=)
    motor.push(motorBaru);
    idMotor += 1;

    console.log("\n[+] Motor berhasil ditambahkan.");
    console.log(`    ID: ${motorBaru.id} | ${merek} ${nama} | ${plat} | ${rupiah(harga)}/hari`);
}

// sub-blok 5c: menu armada (branch: feature/create-motor)


// membaca satu angka dari pengguna lalu memvalidasinya dengan parseAngkaValid
async function bacaAngkaValid(pesan: string, namaField: string, boleh0: boolean): Promise<number | null> {
    const teks: string = (await input(pesan)).trim();
    return parseAngkaValid(teks, namaField, boleh0);
}

// memeriksa apakah nomor plat sudah dipakai motor lain (tanpa membedakan huruf besar/kecil)
function platSudahAda(plat: string, kecualiId: number = -1): boolean {
    return motor.some((unit) => unit.id !== kecualiId && unit.plat.toLowerCase() === plat.toLowerCase());
}

// menanyakan data pelanggan baru, memvalidasi, lalu menyimpannya ke array pelanggan dengan push
async function tambahPelanggan(): Promise<number> {
    console.log("\n=== TAMBAH PELANGGAN BARU ===");

    const nama: string = (await input("Nama: ")).trim();
    // seleksi if: validasi nama tidak boleh kosong
    if (nama === "") {
        console.log("  [!] Nama tidak boleh kosong.\n");
        return -1;
    }

    const ktp: string = (await input("Nomor KTP: ")).trim();
    // seleksi if: validasi KTP tidak boleh kosong
    if (ktp === "") {
        console.log("  [!] Nomor KTP tidak boleh kosong.\n");
        return -1;
    }

    // seleksi if: validasi KTP harus 16 digit angka
    if (!/^\d{16}$/.test(ktp)) {
        console.log("  [!] Nomor KTP harus 16 digit angka.\n");
        return -1;
    }

    // seleksi if: validasi KTP tidak boleh duplikat
    if (pelanggan.some((p) => p.ktp === ktp)) {
        console.log("  [!] Nomor KTP sudah terdaftar.\n");
        return -1;
    }

    const telepon: string = (await input("Nomor telepon: ")).trim();
    // seleksi if: validasi telepon hanya angka, 9-15 digit (operator logika ||)
    if (!/^\d+$/.test(telepon) || telepon.length < 9 || telepon.length > 15) {
        console.log("  [!] Nomor telepon harus berupa angka 9-15 digit.\n");
        return -1;
    }

    const alamat: string = (await input("Alamat: ")).trim();
    // seleksi if: validasi alamat tidak boleh kosong
    if (alamat === "") {
        console.log("  [!] Alamat tidak boleh kosong.\n");
        return -1;
    }

    // susun objek pelanggan baru dengan id unik dari penghitung idPelanggan
    const pelangganBaru: Pelanggan = { id: idPelanggan, nama, ktp, telepon, alamat };

    // simpan ke array dan naikkan penghitung id (operator compound +=)
    pelanggan.push(pelangganBaru);
    idPelanggan += 1;

    console.log("\n[+] Pelanggan berhasil didaftarkan.");
    console.log(`    ID: ${pelangganBaru.id} | ${nama} | KTP: ${ktp} | Telp: ${telepon}`);

    return pelangganBaru.id;
}

async function menuPelanggan(): Promise<void> {
    let pilih: number;

    do {
        console.log("\n===== MENU PELANGGAN =====");
        console.log("1. Tambah pelanggan");
        console.log("0. Kembali");

        pilih = await inputAngka("Pilih: ");

        // seleksi switch: pilihan menu pelanggan (1 case + default)
        switch (pilih) {
            case 1:
                await tambahPelanggan();
                break;
            case 0:
                break;
            default:
                console.log("Pilihan tidak valid.");
        }

        if (pilih !== 0) await pause();

    } while (pilih !== 0);
}




async function sewaMotor(): Promise<void> {
    console.log("\n[Sewa Motor] Fitur dalam pengerjaan.");
}

async function pengembalian(): Promise<void> {
    console.log("\n[Pengembalian Motor] Fitur dalam pengerjaan.");
}

function riwayat(): void {
    console.log("\n[Riwayat Transaksi] Fitur dalam pengerjaan.");
}



async function hapusTransaksi(): Promise<void> {
    console.log("\n[Hapus Transaksi] Fitur dalam pengerjaan.");
}
// =====================================================================
// FITUR READ - BAGIAN ANGGOTA 3 : Sandy (M. Eri Sandy F.H)
// Tugas   : 6c format tampilan detail satu motor
// Branch  : feature/read-tampilan
// Isi     : tampilkanDetailMotor()
// Cara pakai: tempel blok di bawah ini ke src/index.ts, di atas bagian MENU UTAMA.
// Syarat  : merge PERTAMA (tidak bergantung pada bagian lain).
// =====================================================================

// sub-blok 6c: format tampilan detail motor (branch: feature/read-tampilan)

// menampilkan seluruh properti detail satu data motor secara rapi dan terstruktur
function tampilkanDetailMotor(unit: Motor): void {
    console.log("\n==================================================");
    console.log("                DETAIL MOTOR MOGE                 ");
    console.log("==================================================");
    console.log(`ID Motor         : #${unit.id}`);
    console.log(`Merek            : ${unit.merek}`);
    console.log(`Tipe             : ${unit.nama}`);
    console.log(`Nomor Plat       : ${unit.plat}`);
    console.log(`Harga per Hari   : ${rupiah(unit.harga)}`);
    console.log(`Deposit          : ${rupiah(unit.deposit)}`);
    console.log(`Kilometer        : ${unit.kilometer} km`);
    console.log(`Kondisi          : ${unit.kondisi}`);
    console.log(`Status           : ${unit.tersedia ? "Tersedia" : "Sedang Disewa"}`);

    // ambil seluruh riwayat sewa milik motor ini menggunakan filter
    const riwayatMotor: Transaksi[] = transaksi.filter((t) => t.motorId === unit.id);

    console.log("--------------------------------------------------");
    console.log(`Riwayat Sewa     : ${riwayatMotor.length} transaksi`);

    // seleksi if: tampilkan rincian hanya jika motor pernah disewa
    if (riwayatMotor.length > 0) {
        // perulangan forEach: tampilkan setiap transaksi sewa motor ini
        riwayatMotor.forEach((t) => {
            const penyewa = pelanggan.find((p) => p.id === t.pelangganId);
            console.log(
                `  - Transaksi #${t.id} | ${penyewa?.nama ?? "-"} | ${t.tanggalSewa} s/d ${t.tanggalKembali ?? t.tanggalRencana} | ${t.status}`
            );
        });
    }

    console.log("==================================================\n");
}

// mencari satu data motor berdasarkan id menggunakan operasi array find
function cariMotorById(id: number): Motor | undefined {
    return motor.find((unit) => unit.id === id);
}

// menanyakan id motor dan menampilkan detail lengkap jika ditemukan
async function tampilDetailMotor(): Promise<void> {
    // seleksi if: cek apakah data motor masih kosong
    if (motor.length === 0) {
        console.log("\n[!] Belum ada data motor yang tersimpan.");
        console.log("    Tidak dapat mencari detail motor saat data masih kosong.\n");
        return;
    }

    console.log("\n=== LIHAT DETAIL MOTOR BERDASARKAN ID ===");
    const inputId: string = (await input("Masukkan ID motor: ")).trim();

    // seleksi if: validasi input tidak boleh kosong
    if (inputId === "") {
        console.log("  [!] ID tidak boleh kosong.\n");
        return;
    }

    // konversi input menjadi angka
    const id: number = Number(inputId);

    // seleksi if: validasi harus berupa angka (bukan NaN)
    if (Number.isNaN(id)) {
        console.log("  [!] ID harus berupa angka.\n");
        return;
    }

    // seleksi if: validasi tidak boleh bernilai negatif
    if (id < 0) {
        console.log("  [!] ID tidak boleh bernilai negatif.\n");
        return;
    }

    // seleksi if: validasi harus berupa bilangan bulat
    if (!Number.isInteger(id)) {
        console.log("  [!] ID harus berupa bilangan bulat.\n");
        return;
    }

    // cari motor berdasarkan id menggunakan fungsi pembantu cariMotorById
    const unit: Motor | undefined = cariMotorById(id);

    // seleksi if: jika data tidak ditemukan pada array
    if (unit === undefined) {
        console.log(`  [!] Motor dengan ID ${id} tidak ditemukan.\n`);
        return;
    }

    // panggil fungsi tampilan detail lengkap
    tampilkanDetailMotor(unit);
}


// bentuk data baru hasil input; belum diterapkan ke array sampai seluruh input valid
interface DataMotorBaru {
    nama: string;
    merek: string;
    plat: string;
    harga: number;
    deposit: number;
    kilometer: number;
    kondisi: string;
}

// membaca nilai baru untuk setiap properti; ENTER kosong berarti nilai lama dipertahankan
// mengembalikan null jika ada input yang tidak valid
async function bacaDataBaruMotor(unit: Motor): Promise<DataMotorBaru | null> {
    console.log("Kosongkan (tekan ENTER) untuk mempertahankan nilai lama.\n");

    const namaTeks: string = (await input(`Nama baru [${unit.nama}]: `)).trim();
    const nama: string = namaTeks === "" ? unit.nama : namaTeks;

    const merekTeks: string = (await input(`Merek baru [${unit.merek}]: `)).trim();
    const merek: string = merekTeks === "" ? unit.merek : merekTeks;

    const platTeks: string = (await input(`Plat baru [${unit.plat}]: `)).trim();
    const plat: string = platTeks === "" ? unit.plat : platTeks;

    // seleksi if: plat baru tidak boleh dipakai motor lain
    if (platSudahAda(plat, unit.id)) {
        console.log(`  [!] Nomor plat ${plat} sudah dipakai motor lain.\n`);
        return null;
    }

    let harga: number = unit.harga;
    const hargaTeks: string = (await input(`Harga sewa baru [${unit.harga}]: `)).trim();
    // seleksi if: validasi hanya dijalankan jika pengguna mengisi nilai baru
    if (hargaTeks !== "") {
        const hasil: number | null = parseAngkaValid(hargaTeks, "Harga sewa", false);
        if (hasil === null) return null;
        harga = hasil;
    }

    let deposit: number = unit.deposit;
    const depositTeks: string = (await input(`Deposit baru [${unit.deposit}]: `)).trim();
    if (depositTeks !== "") {
        const hasil: number | null = parseAngkaValid(depositTeks, "Deposit", true);
        if (hasil === null) return null;
        deposit = hasil;
    }

    let kilometer: number = unit.kilometer;
    const kilometerTeks: string = (await input(`Kilometer baru [${unit.kilometer}]: `)).trim();
    if (kilometerTeks !== "") {
        const hasil: number | null = parseAngkaValid(kilometerTeks, "Kilometer", true);
        if (hasil === null) return null;
        kilometer = hasil;
    }

    // seleksi switch: pilihan kondisi motor (3 case + default)
    let kondisi: string = unit.kondisi;
    const kondisiTeks: string = (await input(`Kondisi [${unit.kondisi}] (1=Baik, 2=Perlu servis, 3=Rusak ringan): `)).trim();
    switch (kondisiTeks) {
        case "":
            break;
        case "1":
            kondisi = "Baik";
            break;
        case "2":
            kondisi = "Perlu servis";
            break;
        case "3":
            kondisi = "Rusak ringan";
            break;
        default:
            console.log("  [!] Pilihan kondisi tidak valid.\n");
            return null;
    }

    return { nama, merek, plat, harga, deposit, kilometer, kondisi };
}

// menampilkan seluruh daftar motor moge dalam format tabel rapi di terminal
// parameter opsional daftar dan judul memungkinkan fungsi ini dipakai ulang untuk hasil pencarian
function tampilSemuaMotor(daftar: Motor[] = motor, judul: string = "DAFTAR SELURUH DATA MOTOR MOGE"): void {
    // seleksi if: cek apakah data motor masih kosong
    if (daftar.length === 0) {
        console.log("\n[!] Belum ada data motor yang tersimpan.");
        console.log("    Silakan tambahkan data baru melalui Menu Armada > Tambah motor.\n");
        return;
    }

    // cetak header tabel
    console.log("\n=====================================================================================================");
    console.log(`                                     ${judul}`);
    console.log("=====================================================================================================");
    console.log(
        "ID".padEnd(5) +
        "Merek".padEnd(12) +
        "Tipe".padEnd(16) +
        "Plat".padEnd(14) +
        "Harga/Hari".padEnd(17) +
        "Deposit".padEnd(17) +
        "KM".padEnd(9) +
        "Status"
    );
    console.log("-----------------------------------------------------------------------------------------------------");

    // perulangan for...of: telusuri setiap motor untuk ditampilkan per baris
    for (const unit of daftar) {
        console.log(
            String(unit.id).padEnd(5) +
            unit.merek.padEnd(12) +
            unit.nama.padEnd(16) +
            unit.plat.padEnd(14) +
            rupiah(unit.harga).padEnd(17) +
            rupiah(unit.deposit).padEnd(17) +
            String(unit.kilometer).padEnd(9) +
            (unit.tersedia ? "Tersedia" : "Disewa")
        );
    }

    console.log("-----------------------------------------------------------------------------------------------------");
    console.log(`Total: ${daftar.length} motor tersimpan.\n`);
}

// menampilkan daftar motor, membaca id, lalu memastikan motor ada dan boleh diubah
// mengembalikan objek motor yang dipilih, atau null jika proses harus dihentikan
async function pilihMotorUntukDiubah(): Promise<Motor | null> {
    // seleksi if: cek apakah data motor masih kosong
    if (motor.length === 0) {
        console.log("\n[!] Belum ada data motor yang dapat diubah.\n");
        return null;
    }

    tampilSemuaMotor();

    const id: number | null = await bacaAngkaValid("ID motor yang akan diubah: ", "ID", true);
    if (id === null) return null;

    // cari motor berdasarkan id menggunakan fungsi pembantu cariMotorById
    const unit: Motor | undefined = cariMotorById(id);

    // seleksi if: jika data tidak ditemukan pada array
    if (unit === undefined) {
        console.log(`  [!] Motor dengan ID ${id} tidak ditemukan.\n`);
        return null;
    }

    // seleksi if: motor yang sedang disewa tidak boleh diubah
    if (!unit.tersedia) {
        console.log("  [!] Motor sedang disewa, tidak dapat diubah.\n");
        return null;
    }

    // tampilkan data saat ini sebagai acuan sebelum diubah
    tampilkanDetailMotor(unit);
    return unit;
}


// menimpa properti motor dengan data baru yang sudah tervalidasi
function terapkanPerubahanMotor(unit: Motor, dataBaru: DataMotorBaru): void {
    unit.nama = dataBaru.nama;
    unit.merek = dataBaru.merek;
    unit.plat = dataBaru.plat;
    unit.harga = dataBaru.harga;
    unit.deposit = dataBaru.deposit;
    unit.kilometer = dataBaru.kilometer;
    unit.kondisi = dataBaru.kondisi;
}

// alur lengkap update: pilih motor, baca data baru, lalu simpan perubahan
async function ubahMotor(): Promise<void> {
    const unit: Motor | null = await pilihMotorUntukDiubah();
    // seleksi if: hentikan jika motor tidak dipilih atau tidak boleh diubah
    if (unit === null) return;

    const dataBaru: DataMotorBaru | null = await bacaDataBaruMotor(unit);
    // seleksi if: hentikan jika ada input yang tidak valid (data lama tetap utuh)
    if (dataBaru === null) return;

    terapkanPerubahanMotor(unit, dataBaru);

    console.log("\n[+] Data motor berhasil diperbarui.");
    tampilkanDetailMotor(unit);
}

async function menuArmada(): Promise<void> {
    let pilih: number;

    do {
        console.log("\n===== MENU ARMADA =====");
        console.log("1. Tampilkan seluruh motor");
        console.log("2. Detail motor (by ID)");
        console.log("3. Tambah motor");
        console.log("4. Ubah motor");
        console.log("5. Hapus motor");
        console.log("6. Cari motor");
        console.log("0. Kembali");

        pilih = await inputAngka("Pilih: ");

        // seleksi switch: pilihan menu armada (6 case + default)
        switch (pilih) {
            case 1:
                tampilSemuaMotor();
                break;
            case 2:
                await tampilDetailMotor();
                break;
            case 3:
                await tambahMotor();
                break;
            case 4:
                await ubahMotor();
                break;
            case 5:
                await hapusMotor();
                break;
            case 6:
                await cariMotor();
                break;
            case 0:
                break;
            default:
                console.log("Pilihan tidak valid.");
        }

        if (pilih !== 0) await pause();

    } while (pilih !== 0);
}

// meminta ID motor, memvalidasi, lalu mengembalikan posisi (indeks) motor di array
// mengembalikan -1 jika motor tidak boleh / tidak bisa dihapus
async function pilihMotorUntukDihapus(): Promise<number> {
    // seleksi if: cek apakah data motor masih kosong
    if (motor.length === 0) {
        console.log("\n[!] Belum ada data motor yang dapat dihapus.\n");
        return -1;
    }

    tampilSemuaMotor();

    // baca dan validasi ID (kosong, NaN, negatif, desimal)
    const id: number | null = await bacaAngkaValid("ID motor yang akan dihapus: ", "ID", true);
    if (id === null) return -1;

    // cari posisi motor pada array menggunakan findIndex
    const indeks: number = motor.findIndex((unit) => unit.id === id);

    // seleksi if: jika data tidak ditemukan pada array
    if (indeks === -1) {
        console.log(`  [!] Motor dengan ID ${id} tidak ditemukan.\n`);
        return -1;
    }

    const unit: Motor = motor[indeks];

    // seleksi if: motor yang sedang disewa tidak boleh dihapus
    if (!unit.tersedia) {
        console.log("  [!] Motor sedang disewa, tidak dapat dihapus.\n");
        return -1;
    }

    // seleksi if: motor yang punya riwayat transaksi dipertahankan agar riwayat tidak rusak
    if (transaksi.some((t) => t.motorId === id)) {
        console.log("  [!] Motor tidak dapat dihapus karena masih memiliki riwayat transaksi.\n");
        return -1;
    }

    return indeks;
}

// menghapus motor dari array setelah pengguna menjawab y pada konfirmasi
async function hapusMotor(): Promise<void> {
    console.log("\n=== HAPUS MOTOR ===");

    // ambil posisi motor yang valid untuk dihapus (fungsi milik Salman)
    const indeks: number = await pilihMotorUntukDihapus();

    // seleksi if: -1 berarti proses dibatalkan oleh validasi
    if (indeks === -1) return;

    const unit: Motor = motor[indeks];

    // tampilkan detail motor agar pengguna yakin
    tampilkanDetailMotor(unit);
    const konfirmasi: string = (await input("Yakin ingin menghapus motor ini? (y/n): ")).trim().toLowerCase();

    // seleksi if: hanya huruf y yang dianggap setuju
    if (konfirmasi !== "y") {
        console.log("\n[-] Penghapusan motor dibatalkan.\n");
        return;
    }

    // hapus satu elemen dari array pada posisi indeks menggunakan splice
    motor.splice(indeks, 1);
    console.log("\n[+] Motor berhasil dihapus.\n");
}
// mencari motor berdasarkan merek, tipe, atau plat, dengan filter tambahan status ketersediaan
async function cariMotor(): Promise<void> {
    console.log("\n=== CARI MOTOR ===");

    const keyword: string = (await input("Kata kunci (merek/tipe/plat): ")).trim().toLowerCase();

    // seleksi if: validasi kata kunci tidak boleh kosong
    if (keyword === "") {
        console.log("  [!] Kata kunci tidak boleh kosong.\n");
        return;
    }

    // seleksi switch: pilihan filter status (null = semua status)
    console.log("Filter status: 1. Semua  2. Tersedia  3. Disewa");
    const pilihFilter: string = (await input("Pilih filter (ENTER = semua): ")).trim();
    let filterStatus: boolean | null = null;

    switch (pilihFilter) {
        case "":
        case "1":
            filterStatus = null;
            break;
        case "2":
            filterStatus = true;
            break;
        case "3":
            filterStatus = false;
            break;
        default:
            console.log("  [!] Pilihan filter tidak valid.\n");
            return;
    }

    const hasil: Motor[] = [];

    // perulangan for: telusuri setiap motor berdasarkan indeks
    for (let i = 0; i < motor.length; i++) {
        const unit: Motor = motor[i];

        // operator logika ||: cocok jika salah satu kolom memuat kata kunci
        const cocokKeyword: boolean =
            unit.nama.toLowerCase().includes(keyword) ||
            unit.merek.toLowerCase().includes(keyword) ||
            unit.plat.toLowerCase().includes(keyword);

        // operator logika ||: lolos filter jika filter kosong atau status sama
        const cocokStatus: boolean = filterStatus === null || unit.tersedia === filterStatus;

        // seleksi if majemuk: simpan hanya jika keduanya cocok
        if (cocokKeyword && cocokStatus) {
            hasil.push(unit);
        }
    }

    // seleksi if: jika tidak ada hasil
    if (hasil.length === 0) {
        console.log("\n[!] Hasil pencarian tidak ditemukan.\n");
        return;
    }

    // tampilkan hasil memakai kembali fungsi tabel dari fitur Read
    tampilSemuaMotor(hasil, `HASIL PENCARIAN "${keyword.toUpperCase()}"`);
}

async function cariPelanggan(): Promise<void> {
    const keyword: string = (await input("Cari nama/KTP/telepon: ")).trim().toLowerCase();

    // seleksi if: kata kunci tidak boleh kosong
    if (keyword === "") {
        console.log("  [!] Kata kunci tidak boleh kosong.\n");
        return;
    }

    // filter: simpan pelanggan yang cocok (operator logika ||)
    const hasil: Pelanggan[] = pelanggan.filter((p) =>
        p.nama.toLowerCase().includes(keyword) ||
        p.ktp.toLowerCase().includes(keyword) ||
        p.telepon.toLowerCase().includes(keyword)
    );

    // seleksi if-else: tampilkan hasil atau pesan tidak ditemukan
    if (hasil.length === 0) {
        console.log("Pelanggan tidak ditemukan.");
    } else {
        hasil.forEach((p) => {
            console.log(`ID: ${p.id} | ${p.nama} | KTP: ${p.ktp} | Telp: ${p.telepon}`);
        });
    }
}


async function cariTransaksi(): Promise<void> {
    console.log("\n===== SEARCH TRANSAKSI =====");

    const keyword: string = (await input("Masukkan merek, tipe motor, atau nama penyewa: ")).trim().toLowerCase();

    // seleksi if: kata kunci tidak boleh kosong
    if (keyword === "") {
        console.log("  [!] Kata kunci pencarian tidak boleh kosong.\n");
        return;
    }

    // filter: simpan transaksi yang cocok (operator logika ||)
    const hasil: Transaksi[] = transaksi.filter((t) => {
        const p: Pelanggan | undefined = pelanggan.find((x) => x.id === t.pelangganId);
        const m: Motor | undefined = motor.find((u) => u.id === t.motorId);

        return (
            (m?.merek.toLowerCase().includes(keyword) ?? false) ||
            (m?.nama.toLowerCase().includes(keyword) ?? false) ||
            (p?.nama.toLowerCase().includes(keyword) ?? false)
        );
    });

    // seleksi if: jika tidak ada hasil
    if (hasil.length === 0) {
        console.log("Transaksi tidak ditemukan.");
        return;
    }

    console.log("\n===== HASIL PENCARIAN =====");

    // perulangan forEach: tampilkan setiap hasil
    hasil.forEach((t) => {
        const p: Pelanggan | undefined = pelanggan.find((x) => x.id === t.pelangganId);
        const m: Motor | undefined = motor.find((u) => u.id === t.motorId);

        console.log("----------------------------------");
        console.log("ID Transaksi :", t.id);
        console.log("Nama Penyewa :", p?.nama ?? "-");
        console.log("Merek Motor  :", m?.merek ?? "-");
        console.log("Tipe Motor   :", m?.nama ?? "-");
        console.log("Nomor Plat   :", m?.plat ?? "-");
        console.log("Tanggal Sewa :", t.tanggalSewa);
        console.log("Status       :", t.status);
        console.log("Biaya Sewa   :", rupiah(t.hargaSewa));
    });
}

// menu search: pusat pencarian (motor, pelanggan, transaksi)
async function menuSearch(): Promise<void> {
    let pilih: number;

    do {
        console.log("\n===== MENU SEARCH (PENCARIAN) =====");
        console.log("1. Cari motor");
        console.log("2. Cari pelanggan");
        console.log("3. Cari transaksi");
        console.log("0. Kembali");

        pilih = await inputAngka("Pilih: ");

        // seleksi switch: pilihan menu search (3 case + default)
        switch (pilih) {
            case 1:
                await cariMotor();
                break;
            case 2:
                await cariPelanggan();
                break;
            case 3:
                await cariTransaksi();
                break;
            case 0:
                break;
            default:
                console.log("Pilihan tidak valid.");
        }

        if (pilih !== 0) await pause();

    } while (pilih !== 0);
}


// ================= MENU UTAMA =================

async function menuUtama(): Promise<void> {
    let pilih: number;

    do {
        dashboard();

        console.log("\n===== MENU UTAMA =====");
        console.log("1. Manajemen Armada");
        console.log("2. Manajemen Pelanggan");
        console.log("3. Sewa Motor");
        console.log("4. Pengembalian Motor");
        console.log("5. Riwayat Transaksi");
        console.log("6. (Pencarian (Search))");
        console.log("7. Hapus Transaksi");
        console.log("0. Keluar");

        pilih = await inputAngka("Pilih menu: ");

        // UTS: SWITCH
        switch (pilih) {
            case 1:
                await menuArmada();
                break;

            case 2:
                await menuPelanggan();
                break;

            case 3:
                await sewaMotor();
                await pause();
                break;

            case 4:
                await pengembalian();
                await pause();
                break;

            case 5:
                riwayat();
                await pause();
                break;

            case 6:
                await menuSearch();
                await pause();
                break;

            case 7:
                await hapusTransaksi();
                await pause();
                break;

            case 0:
                console.log(
                    "Terima kasih telah menggunakan SANDY MOTO RENT."
                );
                break;

            default:
                console.log("Pilihan tidak valid.");
                await pause();
        }

    } while (pilih !== 0);

    rl.close();
}

// ================= START PROGRAM =================

menuUtama();





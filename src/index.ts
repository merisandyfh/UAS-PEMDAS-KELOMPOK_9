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

async function menuArmada(): Promise<void> {
    let pilih: number;

    do {
        console.log("\n===== MENU ARMADA =====");
        console.log("1. Tambah motor");
        console.log("0. Kembali");

        pilih = await inputAngka("Pilih: ");

        // seleksi switch: pilihan menu armada (1 case + default)
        switch (pilih) {
            case 1:
                await tambahMotor();
                break;
            case 0:
                break;
            default:
                console.log("Pilihan tidak valid.");
        }

        if (pilih !== 0) await pause();

    } while (pilih !== 0);
}

// membaca satu angka dari pengguna lalu memvalidasinya dengan parseAngkaValid
async function bacaAngkaValid(pesan: string, namaField: string, boleh0: boolean): Promise<number | null> {
    const teks: string = (await input(pesan)).trim();
    return parseAngkaValid(teks, namaField, boleh0);
}

// memeriksa apakah nomor plat sudah dipakai motor lain (tanpa membedakan huruf besar/kecil)
function platSudahAda(plat: string, kecualiId: number = -1): boolean {
    return motor.some((unit) => unit.id !== kecualiId && unit.plat.toLowerCase() === plat.toLowerCase());
}

async function menuArmada(): Promise<void> {
    console.log("\n[Menu Armada] Fitur dalam pengerjaan.");
}

async function menuPelanggan(): Promise<void> {
    console.log("\n[Menu Pelanggan] Fitur dalam pengerjaan.");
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

async function cariTransaksi(): Promise<void> {
    console.log("\n[Cari Transaksi] Fitur dalam pengerjaan.");
}

async function hapusTransaksi(): Promise<void> {
    console.log("\n[Hapus Transaksi] Fitur dalam pengerjaan.");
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
        console.log("6. Cari Transaksi");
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
                await cariTransaksi();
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

// =====================================================================
// BAGIAN ANGGOTA 1 : Salman
// Tugas   : Setup repo, struktur data, menu utama (loop do...while + switch)
// Branch  : feature/menu-utama
// Isi     : helper input, interface & array data, menuUtama(), serta fungsi STUB
//           untuk setiap case menu agar file ini bisa dijalankan sendiri.
// Catatan : fungsi STUB hanya mencetak "Fitur dalam pengerjaan" dan akan
//           diganti isi aslinya oleh anggota lain pada progress berikutnya.
// =====================================================================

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
    // STUB: tampilan dashboard lengkap dikerjakan Anggota 2 (Firas)
    console.log("\n==================================");
    console.log("       SANDY MOTO RENT");
    console.log("       SEWA MOTOR GEDE");
    console.log("==================================");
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
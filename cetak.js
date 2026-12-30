/* Cetak PDF folio: desain sama dengan versi online db.
   Angka diambil dari data aplikasi hybrid (data anggota + blok laporan di data.js). */
(function () {
  const W = 215, H = 330;
  const NAMA = "KOPERASI GURU & KARYAWAN STM ISLAM BLITAR";
  const TTD = [["Pengawas 1", "Arwani Ma'ruf, S.Kom."], ["Pengawas 2", "Desinta Wulandari, S.Pd."], ["Ketua", "Erlianto Basuki, S.Pd.", "ttd.ketua"], ["Bendahara", "Fera Yesima", "ttd.bend"], ["Sekretaris", "Restu Kurniasari, S.Pd."]];

  /* ---- Angka rencana: bawaan dari sheet INPUT 2026, bisa diubah di tab Isian laporan ---- */
  const HR = [["pembina", "Pembina", 150000], ["ketua", "Ketua", 250000], ["sek", "Sekretaris", 200000], ["bend", "Bendahara", 200000], ["pbend", "Pembantu Bendahara", 100000], ["pumum", "Pembantu Umum", 300000], ["kar1", "Karyawan (I)", 500000], ["kar2", "Karyawan (II)", 500000], ["peng1", "Pengawas 1", 150000], ["peng2", "Pengawas 2", 150000]];
  const RENC = [
    ["rp.peserta", "Jumlah peserta (orang)", 170],
    ["rp.rk_trans", "RAPB: transport per peserta", 60000], ["rp.rk_kons", "RAPB: konsumsi per peserta", 40000], ["rp.rk_adm", "RAPB: administrasi/foto copy", 2000000],
    ["rp.rat_trans", "RAT: transport per peserta", 60000], ["rp.rat_kons", "RAT: konsumsi per peserta", 40000], ["rp.rat_adm", "RAT: administrasi/foto copy", 2000000], ["rp.rat_und", "RAT: transport undangan", 500000],
    ["rp.rapat", "Biaya rapat pengurus per bulan", 100000], ["rp.lembur", "Konsumsi lembur per bulan", 70000],
    ...HR.map(h => ["rp.hr_" + h[0], "HR " + h[1] + " per bulan", h[2]]),
    ["rp.thr", "THR per orang", 300000], ["rp.tat", "Tunjangan akhir tahun (total)", 25000000], ["rp.atk", "Beban ATK", 1000000],
    ["rp.dinas", "Pembinaan Dinas Koperasi dan Dekopin", 900000], ["rp.door_n", "Jumlah doorprize (buah)", 50], ["rp.door_h", "Harga satu doorprize", 60000],
    ["rl.pajak_renc", "Rencana Rugi-Laba: pajak tahun depan", 3500000],
    ["rl.jasa", "Rencana tahun berjalan: jasa simpan pinjam", 196141500], ["rl.peng", "Rencana tahun berjalan: pengeluaran", 151440000], ["rl.pajak", "Rencana tahun berjalan: pajak", 3500000]];

  /* ---- Angka riil pengeluaran: bawaan dari sheet INPUT 2026 bagian Riil ---- */
  const HRR = [["pembina", "HR Pembina", 150000], ["ketua", "HR Ketua", 250000], ["sek", "HR Sekretaris", 200000], ["bend", "HR Bendahara", 200000], ["pbend", "HR Pembantu Bendahara", 100000], ["pumum", "HR Pembantu Umum", 400000], ["peng1", "HR Pengawas 1", 500000], ["peng2", "HR Pengawas 2", 500000], ["kar1", "Karyawan 1", 100000], ["kar2", "Karyawan 2", 100000]];
  const RIIL = [
    ["rr.peserta", "Jumlah peserta (orang)", 165],
    ["rr.rk_trans", "RAB: transport per peserta", 50000], ["rr.rk_kons", "RAB: konsumsi per peserta", 40000], ["rr.rk_adm", "RAB: administrasi/foto copy", 2000000],
    ["rr.rat_trans", "RAT: transport per peserta", 50000], ["rr.rat_kons", "RAT: konsumsi per peserta", 40000], ["rr.rat_adm", "RAT: administrasi/foto copy", 2000000], ["rr.rat_und", "RAT: transport undangan", 500000],
    ["rr.rapat", "Biaya rapat pengurus per bulan", 100000], ["rr.lembur", "Konsumsi lembur per bulan", 70000],
    ...HRR.map(h => ["rr.hr_" + h[0], h[1] + " per bulan", h[2]]),
    ["rr.thr", "THR per orang", 250000], ["rr.tat", "Tunjangan akhir tahun (total)", 25000000], ["rr.atk", "Beban ATK", 1000000],
    ["rr.dinas", "Pembinaan Dinas Koperasi", 420000], ["rr.door_n", "Jumlah doorprize (buah)", 50], ["rr.door_h", "Harga satu doorprize", 60000],
    ["rr.tat_peng", "Daftar saham: TAT jasa pengurus (bagian dari total TAT)", 1250000]];

  /* ---- Alat bantu ---- */
  const num = v => { v = Math.round(Number(v) || 0); return !v ? "-" : v < 0 ? "(" + (-v).toLocaleString("en-US") + ")" : v.toLocaleString("en-US"); };
  const muat = src => new Promise((ok, no) => { const s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = () => { s.remove(); no(new Error("Gagal mengunduh pustaka PDF. Periksa sambungan internet.")); }; document.head.appendChild(s); });
  async function pustaka() {
    if (!window.jspdf) await muat("https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js");
    if (!window.jspdf.jsPDF.API.autoTable) await muat("https://cdnjs.cloudflare.com/ajax/libs/jspdf-autotable/3.8.2/jspdf.plugin.autotable.min.js");
    if (!window.logoKop) window.logoKop = await fetch("logo-kop.png").then(r => r.ok ? r.blob() : Promise.reject()).then(b => new Promise((ok, no) => { const f = new FileReader(); f.onload = () => ok(f.result); f.onerror = no; f.readAsDataURL(b); })).catch(() => null);
  }
  /* ---- Gaya laporan akuntansi: satu jenis huruf, aksen biru tua, garis tipis, total bergaris ganda ---- */
  const NAVY = [20, 45, 85], ABU = [175, 182, 194], MUDA = [228, 233, 242], SEKSI = [244, 246, 250];
  function judul(d, baris, y = 16) {
    const w = d.internal.pageSize.getWidth(), x = w / 2;
    const org = baris.find(t => t.startsWith("KOPERASI")), lain = baris.filter(t => t !== org);
    const per = lain.filter(t => t.startsWith("PER-")), nama = lain.filter(t => !t.startsWith("PER-"));
    const tulis = (t, gaya, fs, warna, maju) => { d.setFont("helvetica", gaya); d.setFontSize(fs); d.setTextColor(...warna); d.text(t, x, y, {align: "center"}); y += maju; };
    if (window.logoKop) d.addImage(window.logoKop, "PNG", 12, y - 5, 13.5, 17, "logo", "FAST");
    if (org) tulis(org, "bold", 11, NAVY, 6.2);
    nama.forEach((t, i) => tulis(t, "bold", nama.length > 1 ? 11.5 : 14, [0, 0, 0], i < nama.length - 1 ? 5 : 5.2));
    per.forEach(t => tulis(t.replace(/PER-/g, "Per "), "normal", 9.5, [0, 0, 0], 4.2));
    d.setDrawColor(...NAVY); d.setLineWidth(.8); d.line(12, y, w - 12, y); d.setLineWidth(.2); d.line(12, y + 1.1, w - 12, y + 1.1);
    d.setTextColor(0); d.setDrawColor(0);
    return y + 3.5;
  }
  /* rows: array sel; baris boleh diberi gaya lewat row.g = tebal, row.garis = total akhir.
     opt.grid = garis penuh (tabel banyak kolom); opt.sekat = nomor kolom yang diberi garis pemisah kiri */
  function tabel(d, y, head, rows, kol, opt = {}) {
    const lebar = Object.values(kol).reduce((a, k) => a + k.cellWidth, 0), kiri = (d.internal.pageSize.getWidth() - lebar) / 2;
    const akhirKol = Object.keys(kol).length - 1;
    const teks = c => String(c && typeof c === "object" ? c.content ?? "" : c ?? "").trim();
    const adaAngka = r => r.slice(1).some(c => /^\(?[\d][\d,.]*\)?$|^-$/.test(teks(c)));
    d.autoTable({
      startY: y, head, body: rows, theme: "plain", margin: {left: kiri, right: kiri, top: 14, bottom: 14}, tableWidth: lebar,
      styles: {font: "helvetica", fontSize: opt.fs || 10, textColor: 0, valign: "middle", cellPadding: opt.pad ?? {top: 1, bottom: 1, left: 1.5, right: 1.5}, lineColor: ABU, lineWidth: opt.grid ? .15 : {bottom: .1}, overflow: "linebreak"},
      headStyles: {fontStyle: "bold", halign: "center", valign: "middle", fillColor: MUDA, textColor: NAVY, lineColor: opt.grid ? ABU : NAVY, lineWidth: opt.grid ? .2 : {top: .25, bottom: .25}},
      columnStyles: kol, rowPageBreak: "avoid",
      didParseCell: h => {
        if (opt.sekat === h.column.index && !opt.grid && h.section === "body") h.cell.styles.lineWidth = {bottom: .1, left: .3};
        if (h.section !== "body") return;
        const r = h.row.raw, st = h.cell.styles;
        if (r.g) { st.fontStyle = "bold"; if (!r.garis) st.fillColor = SEKSI; }
        if (opt.merah && /^\([\d,.]+\)$/.test(h.cell.text.join(""))) st.textColor = [185, 0, 0];
        if (r.garis) st.fillColor = MUDA;
      },
      didDrawCell: h => {
        const {x, y: cy, width: w, height: t} = h.cell, garis = (yy, tebal, warna) => { d.setDrawColor(...warna); d.setLineWidth(tebal); d.line(x, yy, x + w, yy); };
        if (h.section === "head") { if (h.row.index === 0) garis(cy, .6, NAVY); if (h.row.index + h.cell.rowSpan === h.table.head.length) garis(cy + t, .45, NAVY); return; }
        const r = h.row.raw;
        if (r.garis) { garis(cy, .35, NAVY); garis(cy + t - .7, .2, NAVY); garis(cy + t, .35, NAVY); }
        else if (r.g && adaAngka(r)) garis(cy, .25, NAVY);
        else if (!opt.grid && h.column.index === akhirKol && teks(r[akhirKol]) && r.slice(0, akhirKol).every(c => !teks(c))) garis(cy, .3, [0, 0, 0]);   // jumlah per kelompok
        if (h.row.index === rows.length - 1 && !r.garis) garis(cy + t, .45, NAVY);
      }
    });
    d.setDrawColor(0); d.setTextColor(0);
    return d.lastAutoTable.finalY;
  }
  const B = (cells, o) => Object.assign(cells, o);
  const R = {halign: "right"}, C = {halign: "center"};
  const k = (cellWidth, o = {}) => ({cellWidth, ...o});
  function kaki(d, hal, th) {
    const w = d.internal.pageSize.getWidth(), h = d.internal.pageSize.getHeight();
    d.setFont("helvetica", "normal"); d.setFontSize(8); d.setTextColor(90); d.setDrawColor(...NAVY); d.setLineWidth(.3); d.line(12, h - 11, w - 12, h - 11);
    d.text(hal[0] + " Koperasi Guru dan Karyawan SMK Islam 1 Blitar Tahun " + th, 12, h - 7);
    d.text("Halaman " + hal[1], w - 12, h - 7, {align: "right"});
    if (!TAHUN_LIST.tahun[THN].kunci) d.text("Belum disahkan RAT", w / 2, h - 3, {align: "center"});
    d.setTextColor(0); d.setDrawColor(0);
  }
  function tandaTangan(d, y, D) {
    const w = d.internal.pageSize.getWidth(), h = d.internal.pageSize.getHeight();
    if (y + 46 > h - 12) { d.addPage(); y = 20; }
    d.setFont("helvetica", "normal"); d.setFontSize(9.5); d.setTextColor(0);
    d.text("Blitar, " + D.tglTtd, w * .72, y + 8, {align: "center"});
    d.text("Pengurus Koperasi Guru dan Karyawan SMK Islam 1 Blitar", w * .72, y + 13, {align: "center"});
    const lb = (w - 20) / 5;
    TTD.forEach(([jab, nama, key], i) => {
      const x = 10 + lb * i + lb / 2, n = String((key && D.I[key]) || nama);
      d.setFont("helvetica", "normal"); d.text(jab, x, y + 20, {align: "center"});
      d.setFont("helvetica", "bold");
      d.text(n, x, y + 41.5, {align: "center", maxWidth: lb - 1});
      const pj = Math.min(d.getTextWidth(n), lb - 3); d.setDrawColor(0); d.setLineWidth(.2); d.line(x - pj / 2, y + 42.5, x + pj / 2, y + 42.5);
    });
    d.setFont("helvetica", "normal");
  }

  /* ---- Hitungan bersama (sumber data: aplikasi hybrid) ---- */
  const BLN = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
function nlajur(c, g, S, u, bn, y) {
  const T = {}; for (let m = 0; m <= u; m++) for (const [j, v] of Object.entries(S[m] || {})) T[j] = (T[j] || 0) + v;
  const t = j => T[j] || 0, {Z, x, r} = c, SL = g("n.shu");
  const ds = (o, e) => { const n = e - o; return n > 0 ? [n, 0] : [0, -n]; };      // akun bersaldo debit: [E, F]
  const cr = (o, e) => { const n = e - o; return n > 0 ? [0, n] : [-n, 0]; };      // akun bersaldo kredit: [E, F]
  const pol = (o, e, p) => { const f0 = p * SL, n = e - o, E = Math.max(0, f0 - n); return [E, n + E]; };   // dana: 5% SHU lalu masuk, pemakaian keluar
  const mk = (k, nm, ty, C, D, EF) => ({k, nm, ty, C: C || 0, D: D || 0, E: EF ? EF[0] : 0, F: EF ? EF[1] : 0});
  const R = [
    mk(1000, "K A S", "A", g("n.kas"), 0), mk(1020, "Piutang Simpan Pinjam", "A", g("n.psp"), 0, [t("pinjaman_baru"), t("angsuran")]),
    mk(1052, "Piutang Toko", "A", g("n.ptoko"), 0, ds(g("n.ptoko"), x.ptoko)), mk(1053, "Investasi Toko", "A", g("n.itoko"), 0, ds(g("n.itoko"), x.itoko)),
    mk(1110, "Brankas", "A", g("n.brankas"), 0, ds(g("n.brankas"), x.brankas)), mk(1112, "Akum. Peny Brankas", "L", 0, g("n.akum"), cr(g("n.akum"), x.akum)),
    mk(2010, "Jasa Anggota", "L", 0, 0, [.5 * SL, .5 * SL]), mk(2020, "Jasa Pengurus", "L", 0, 0, [.1 * SL, .1 * SL]),
    mk(2030, "Simpanan Sukarela", "L", 0, g("n.sukarela"), [t("sukarela_ambil"), t("sukarela_setor")]), mk(2040, "Dana Kes. Karyawan", "L", 0, 0, [.05 * SL, .05 * SL]),
    mk(2050, "Dana Pendidikan", "L", 0, g("n.dpend"), pol(g("n.dpend"), x.dpend, .05)), mk(2060, "Dana Sosial", "L", 0, g("n.dsos"), pol(g("n.dsos"), x.dsos, .05)),
    mk(2070, "Dana Hibah", "L", 0, g("n.hibah"), cr(g("n.hibah"), x.dhib)), mk(2120, "Simpanan Khusus", "L", 0, g("n.khusus"), cr(g("n.khusus"), Z.k)),
    mk(3000, "Simpanan Pokok", "L", 0, g("n.pokok"), cr(g("n.pokok"), Z.pok)), mk(3010, "Simpanan Wajib", "L", 0, g("n.wajib"), cr(g("n.wajib"), Z.w)),
    mk(3020, "Cadangan", "L", 0, g("n.cad"), cr(g("n.cad"), x.cad)), mk(3030, "SHU Tahun Lalu", "L", 0, SL, [SL, 0]), mk(3040, "SHU Tahun Berjalan", "H", 0, 0),
    mk(4010, "Jasa Simpan Pinjam", "R", 0, 0, [0, c.jasa]), mk(4040, "Pendapatan Lain-lain", "R", 0, 0, [0, r.lain]),
    mk(5040, "ATK", "X", 0, 0, [r.atk, 0]), mk(5041, "Pajak", "X", 0, 0, [r.pajak, 0]), mk(5050, "Lain-lain", "X", 0, 0, [r.tak, 0]),
    mk(5060, "Pengeluaran th. berjalan", "B", 0, 0, [r.beban - x.byd, 0]), mk(5070, "Pengeluaran yg hrs dibayar", "Y", 0, g("n.byd"), [g("n.byd"), 0])];
  const kas = R[0]; kas.E = R.slice(1).reduce((a, w) => a + w.F, 0); kas.F = R.slice(1).reduce((a, w) => a + w.E, 0);   // kas = penyeimbang, seperti Excel
  R.forEach(w => { w.G = w.C + w.E; w.H = w.D + w.F; const n = w.G - w.H; w.I = n > 0 ? n : 0; w.J = n < 0 ? -n : 0; w.K = w.ty === "B" ? x.byd : 0; w.L = w.ty === "Y" ? x.byd : 0; w.M = w.N = w.O = w.P = 0;
    if (w.ty === "R") w.N = w.J; else if (w.ty === "X") w.M = w.I; else if (w.ty === "B") w.M = w.I + w.K;
    else if (w.ty === "A" || w.ty === "L") { w.O = w.I; w.P = w.J; } else if (w.ty === "Y") { w.O = w.I; w.P = w.J + w.L; } });
  const sh = R.reduce((a, w) => a + w.N - w.M, 0), H = R.find(w => w.ty === "H");
  if (sh >= 0) { H.M = sh; H.P = sh; } else { H.N = -sh; H.O = -sh; }
  const cols = "CDEFGHIJKLMNOP".split(""), tot = {}; cols.forEach(k => tot[k] = R.reduce((a, w) => a + w[k], 0));
  const pair = [["C", "D"], ["E", "F"], ["G", "H"], ["I", "J"], ["K", "L"], ["M", "N"], ["O", "P"]], bal = pair.every(([a, b]) => Math.abs(tot[a] - tot[b]) < 1);
  const kasOk = Math.abs(kas.O - c.kas) < 1, shuOk = Math.abs(sh - c.shu) < 1;
  return {R, tot};
}
  function data() {
    if (!ALL || !ALL.length || !LAPD) throw new Error("Data laporan belum tersedia. Masuk sebagai Admin lalu buka Laporan Keuangan.");
    const P0 = LAPD, y = P0.tahun, u = lapM < 0 ? ALL[0].R.length - 1 : lapM;
    const c = lapCalc(ALL, u, P0), {Z, x} = c, bn = BLN[u], q = P0.lalu.nr, T = keuData(ALL, u).akt;
    const r = {}; ["lain", "atk", "tak", "beban", "pajak"].forEach(k => r[k] = Number(P0.rl[k]) || 0);
    const I = {};
    Object.entries(q).forEach(([k, v]) => I["n." + k] = v);
    Object.entries(P0.lalu.rl).forEach(([k, v]) => I["l." + k] = v);
    const tt = P0.ttd || {}; I["ttd.ketua"] = tt.ketua; I["ttd.bend"] = tt.bend;
    const g = k => Number(I[k]) || 0, akhir = new Date(y, u + 1, 0).getDate();
    const v = {}; [...RENC, ...RIIL].forEach(([key, , def]) => v[key] = y === 2026 ? def : 0);
    const rb = P0.rapb && P0.rapb.rl;
    if (rb) Object.assign(v, {"rl.pajak_renc": rb.pajak27, "rl.jasa": rb.jasa26p, "rl.peng": rb.beban26p, "rl.pajak": rb.pajak26p});
    const S = [{pinjaman_baru: T.pb, angsuran: T.ang, sukarela_setor: T.sim, sukarela_ambil: T.amb}];
    const n = nlajur({...c, r}, g, S, u, bn, y);
    const P = {pok: g("n.pokok"), w: g("n.wajib"), k: g("n.khusus"), h: g("n.hibah"), cad: g("n.cad"), shu: g("n.shu"), kas: g("n.kas"), psp: g("n.psp"), itoko: g("n.itoko"), ptoko: g("n.ptoko"), brankas: g("n.brankas"), akum: g("n.akum"), dpend: g("n.dpend"), dsos: g("n.dsos"), suk: g("n.sukarela"), byd: g("n.byd")};
    const N = {pok: Z.pok, w: Z.w, k: Z.k, h: x.dhib, cad: x.cad, shu: c.shu, kas: c.kas, psp: Z.p, itoko: x.itoko, ptoko: x.ptoko, brankas: x.brankas, akum: x.akum, dpend: x.dpend, dsos: x.dsos, suk: Z.s, byd: x.byd};
    return {y, u, I, c, g, r, v, n, P, N, per: `PER-${akhir} ${bn.toUpperCase()} ${y}`, tglTtd: `${akhir} ${bn} ${y}`, des: `${akhir} ${bn.slice(0, 3).toUpperCase()} ${y}`, des0: `31 DES ${y - 1}`};
  }

  /* ---- 1. Rencana pengeluaran ---- */
  /* Tahun selain 2026: rincian pengeluaran dibaca dari Excel tahun itu */
  function rencanaExcel(D, a) {
    const rb = LAPD.rapb;
    if (!rb) throw new Error("Data RAPB tahun ini belum ada. Jalankan tambah_laporan.py dengan Excel tahun tersebut.");
    const G = a !== "rr" ? rb.rinci : rb.riil_rinci || rb.rinci.map(g => ({no: g.no, nama: g.nama, items: [], tot: rb.riil[g.no] || 0}));
    const rows = []; let total = 0;
    G.forEach(g => {
      total += g.tot;
      const satu = !g.items.length || (g.items.length === 1 && g.items[0][0] === g.nama);
      if (satu) { const [, s, h] = g.items[0] || []; rows.push(B([g.no, g.nama, s == null ? "" : num(s), h == null ? "" : num(h), "", num(g.tot)], {g: 1})); return; }
      rows.push(B([g.no, {content: g.nama, colSpan: 3}, "", ""], {g: 1}));
      g.items.forEach(([t, s, h, j]) => rows.push(["", t, s == null ? "" : num(s), h == null ? "" : num(h), num(j), ""]));
      rows.push(["", "", "", "", "", num(g.tot)]);
    });
    rows.push(B([{content: "JUMLAH", colSpan: 5, styles: {halign: "center"}}, num(total)], {g: 1}));
    return {rows, total};
  }

  function rencanaPeng(D, a = "rp") {
    if (D.y !== 2026) return rencanaExcel(D, a);
    const riil = a === "rr", v = {}; Object.keys(D.v).forEach(x => { if (x.startsWith(a + ".")) v["rp." + x.slice(3)] = D.v[x]; });
    const rows = [], p = v["rp.peserta"]; let total = 0, sub = 0;
    const grup = (no, t) => { rows.push(B([no, {content: t, colSpan: 3}, "", ""], {g: 1})); sub = 0; };
    const item = (t, sat, hrg, jml) => { jml = jml ?? sat * hrg; sub += jml; rows.push(["", t, sat == null ? "" : num(sat), hrg == null ? "" : num(hrg), num(jml), ""]); };
    const tutup = () => { total += sub; rows.push(["", "", "", "", "", num(sub)]); };
    const tunggal = (no, t, jml) => { total += jml; rows.push(B([no, t, "", "", "", num(jml)], {g: 1})); };
    grup(1, riil ? "Beban Rapat Rencana Anggaran Belanja (RAB)" : "Beban RK & Rapat Rencana Anggaran Belanja (RAPB)");
    item("• Transportasi Peserta", p, v["rp.rk_trans"]); item("• Konsumsi", p, v["rp.rk_kons"]); item("• Administrasi/Foto Copy", null, null, v["rp.rk_adm"]); tutup();
    grup(2, "Beban Rapat Anggota (RAT)");
    item("• Transportasi Peserta", p, v["rp.rat_trans"]); item("• Konsumsi", p, v["rp.rat_kons"]); item("• Administrasi/Foto Copy", null, null, v["rp.rat_adm"]); item("• Transportasi Undangan " + (riil ? "(Dikop+Dekop)" : "(Dinkop+Dekopinda)"), null, null, v["rp.rat_und"]); tutup();
    grup(3, "Beban Rapat Pengurus");
    item("• Biaya Rapat 1 Tahun", 12, v["rp.rapat"]); item("• Konsumsi Lembur Bulanan", 12, v["rp.lembur"]); tutup();
    grup(4, "Beban HR"); (riil ? HRR : HR).forEach(h => item("• " + (riil ? "" : "HR ") + h[1], 12, v["rp.hr_" + h[0]])); tutup();
    const thr = p * v["rp.thr"]; total += thr;
    rows.push(B([5, "Beban Tunj. Hari Raya (THR)", num(p), num(v["rp.thr"]), num(thr), num(thr)], {g: 1}));
    tunggal(6, "Beban Tunj. Akhir Tahun (TAT)", v["rp.tat"]); tunggal(7, "Beban ATK", v["rp.atk"]);
    grup(8, "Beban Lain-lain");
    item("• Pembinaan dari Dinas Koperasi" + (riil ? "" : " dan Dekopin"), null, null, v["rp.dinas"]); item("• Doorprize", v["rp.door_n"], v["rp.door_h"]); tutup();
    rows.push(B(["", {content: "JUMLAH", colSpan: 4, styles: C}, num(total)], {g: 1, garis: 1}));
    return {rows, total};
  }

  function cetakPeng(d, D, a, judulnya, th, o) {
    let y = judul(d, [judulnya, NAMA, `PER-31 DESEMBER ${th}`]);
    y = tabel(d, y, [[{content: "No.", rowSpan: 3}, {content: "URAIAN", colSpan: 4}, "Pengeluaran"], [{content: "", rowSpan: 2}, "Satuan", "Harga", "Jumlah", "Tahun " + th], ["", "Rp", "Rp", "Rp"]],
      rencanaPeng(D, a).rows, {0: k(10, C), 1: k(84), 2: k(15, C), 3: k(24, R), 4: k(29, R), 5: k(31, R)}, {fs: 9.5});
    tandaTangan(d, y, {...D, tglTtd: "31 Desember " + D.y});
    kaki(d, ["RK dan RAPB", 3], D.y);
  }

  /* ---- Daftar saham: dihitung per anggota per bulan seperti sheet ENTRY/SAHAM ---- */
  const JENIS_S = {pokok: ["pokok", 1], wajib: ["wajib", 1], khusus: ["khusus", 1], sukarela_setor: ["sukarela", 1], sukarela_ambil: ["sukarela", -1], pinjaman_baru: ["sisa_pinjaman", 1], angsuran: ["sisa_pinjaman", -1]};
  const SIMP = ["pokok", "wajib", "sukarela", "khusus"];
  /* Data anggota hybrid (per bulan) diubah ke bentuk saldo + transaksi seperti database online */
  function bacaAnggota(u) {
    const saldo = [], trx = [];
    ALL.forEach(a => {
      const z = a.R[u];
      saldo.push({anggota_id: a.n, no_anggota: a.n, nama: a.nm, pokok: a.m[u][0], wajib: z.w, sukarela: z.s, khusus: z.k, sisa_pinjaman: z.p});
      for (let b = 0; b <= u; b++) {
        const [pok, wj, sim, amb, kh, ang, pb, jp, js] = a.m[b], periode = "0000-" + String(b + 1).padStart(2, "0");
        [["pokok", pok - (b ? a.m[b - 1][0] : a.R[0].w - a.R[0].wj > 0 ? pok : 0)], ["wajib", wj], ["sukarela_setor", sim], ["sukarela_ambil", amb], ["khusus", kh], ["angsuran", ang], ["pinjaman_baru", pb], ["jasa_pinjaman", jp + js]]
          .forEach(([jenis, jumlah]) => { if (jumlah) trx.push({anggota_id: a.n, periode, jenis, jumlah}); });
      }
    });
    return {saldo, trx};
  }
  function hitungSaham(D, saldo, trx) {
    const u = D.u, F = [...SIMP, "sisa_pinjaman"];
    const M = new Map(saldo.map(s => [String(s.anggota_id), {no: s.no_anggota, nama: s.nama, akhir: s, m: {}, jasa: Array(12).fill(0)}]));
    trx.forEach(t => {
      const a = M.get(String(t.anggota_id)); if (!a) return;
      const bl = +t.periode.slice(5, 7) - 1, n = Number(t.jumlah) || 0;
      if (t.jenis === "jasa_pinjaman") a.jasa[bl] += n;
      else if (JENIS_S[t.jenis]) { const [f, tanda] = JENIS_S[t.jenis]; (a.m[f] ??= Array(12).fill(0))[bl] += tanda * n; }
    });
    const A = [...M.values()];
    A.forEach(a => {
      a.awal = {}; a.kini = {}; a.bulan = Array(12).fill(0); a.i = 0; a.k = 0;
      F.forEach(f => {   // saldo awal = saldo akhir di database dikurangi semua transaksi tahun itu
        const gerak = a.m[f] || Array(12).fill(0); let s = (Number(a.akhir[f]) || 0) - gerak.reduce((p, q) => p + q, 0);
        a.awal[f] = s;
        for (let b = 0; b <= u; b++) { s += gerak[b]; if (f !== "sisa_pinjaman" && !(f === "pokok" && !a.awal.pokok)) a.bulan[b] += s; }
        a.kini[f] = s;
      });
    });
    for (let b = 0; b <= u; b++) {
      const ts = A.reduce((t, a) => t + a.bulan[b], 0), tj = A.reduce((t, a) => t + a.jasa[b], 0);
      A.forEach(a => { if (ts) a.i += a.bulan[b] / ts * 100; if (tj) a.k += a.jasa[b] / tj * 100; });
    }
    const si = A.reduce((t, a) => t + a.i, 0), sk = A.reduce((t, a) => t + a.k, 0), bagian = .25 * D.N.shu;
    const tatPeng = D.v["rr.tat_peng"], tat = D.v["rr.tat"] - tatPeng;
    A.forEach(a => {
      const pi = si ? a.i / si : 0, pk = sk ? a.k / sk : 0;
      a.simp = SIMP.reduce((t, f) => t + a.kini[f], 0);
      a.j = pi * bagian; a.l = pk * bagian; a.shu = a.j + a.l; a.tat = (.45 * pi + .55 * pk) * tat; a.terima = a.shu + a.tat;
      a.ket = a.kini.pokok <= 0 ? "Left" : a.awal.pokok === 0 ? "New" : "";
    });
    return {A: A.filter(a => a.simp || a.kini.sisa_pinjaman || a.i || a.k), tatPeng, si, sk};
  }
  function cetakSaham(d, D) {
    if (!D.anggota) throw new Error("Data anggota belum dimuat.");
    const H_ = hitungSaham(D, D.anggota.saldo, D.anggota.trx), A = H_.A;
    const des = (v, n) => !v ? "-" : v.toLocaleString("en-US", {minimumFractionDigits: n, maximumFractionDigits: n});
    const jml = f => A.reduce((t, a) => t + f(a), 0);
    const baris = (no, nama, a, ket) => [no, nama, ...SIMP.slice(0, 2).map(f => num(a.kini[f])), num(a.kini.sukarela), num(a.kini.khusus), num(a.kini.sisa_pinjaman), num(a.simp), des(a.i, 6), num(a.j), des(a.k, 4), num(a.l), num(a.shu), num(a.tat), num(a.terima), ket];
    const rows = A.map((a, i) => baris(i + 1, a.nama, a, a.ket));
    rows.push(B(["", "Anggota Masuk", {content: "", colSpan: 13}, A.filter(a => a.ket === "New").length || "-"], {g: 1, garis: 1}));
    rows.push(["", "Anggota Keluar", {content: "", colSpan: 13}, A.filter(a => a.ket === "Left").length || "-"]);
    rows.push(["", "Jasa Pengurus", {content: "", colSpan: 11}, num(H_.tatPeng), num(H_.tatPeng), ""]);
    const tot = {kini: {}, simp: jml(a => a.simp), i: H_.si, k: H_.sk, j: jml(a => a.j), l: jml(a => a.l), shu: jml(a => a.shu), tat: jml(a => a.tat) + H_.tatPeng, terima: jml(a => a.terima) + H_.tatPeng};
    [...SIMP, "sisa_pinjaman"].forEach(f => tot.kini[f] = jml(a => a.kini[f]));
    rows.push(B(baris("", "JUMLAH", tot, ""), {g: 1, garis: 1}));
    const y = judul(d, ["DAFTAR SIMPANAN, SISA PINJAMAN, JASA SIMPANAN, JASA PARTISIPASI,", "SISA HASIL USAHA (SHU) DAN TUNJANGAN AKHIR TAHUN (TAT)", NAMA, D.per], 13);
    const lebar = [9, 47, 17, 19, 21, 19, 21, 22, 19, 17, 15, 17, 22, 19, 20, 12], kol = {};
    lebar.forEach((w, i) => kol[i] = k(w, i === 0 || i === 15 ? C : i === 1 ? {} : R));
    const akhir = tabel(d, y, [
      [{content: "NO\n[1]", rowSpan: 3}, "NAMA", {content: "S I M P A N A N", colSpan: 4}, "Sisa", "Jumlah", "Jumlah", "Jasa", "Jumlah", "Jasa", "Juml. Jasa", "Tunjangan", "Jumlah", "Ket."],
      ["ANGGOTA", "Pokok(Rp)", "Wajib(Rp)", "Sukarela(Rp)", "Khusus(Rp)", "Pinjam.(Rp)", "Simpan.(Rp)", "Sah. Simp.", "Simpanan", "Sah. Part.", "Partisipasi", "(SHU)(Rp)", "Akh. Th.(Rp)", "Penerimaan", "Masuk/"],
      ["[2]", "[3]", "[4]", "[5]", "[6]", "[7]", "[8]=[3]+..+[6]", "[9]", "[10]", "[11]", "[12]", "[13]=[10]+[12]", "[14]", "[15]=[13]+[14]", "Keluar"]],
      rows, kol, {grid: true, fs: 7.5, merah: true, pad: {top: .6, bottom: .6, left: .8, right: .8}});
    tandaTangan(d, akhir - 3, D);
  }
  /* Nomor halaman daftar saham (bisa beberapa lembar) */
  function cetakSahamBernomor(d, D) {
    const awal = d.internal.getNumberOfPages();
    cetakSaham(d, D);
    for (let p = awal, n = 12; p <= d.internal.getNumberOfPages(); p++, n++) { d.setPage(p); kaki(d, ["Laporan", n], D.y); }
  }

  const LAP = {
    peng: {nama: "Ren. Peng", judul: "Rencana Pengeluaran", o: "p", buat: (d, D) => cetakPeng(d, D, "rp", "RENCANA PENGELUARAN", D.y + 1)},
    riil: {nama: "Riil Peng", judul: "Riil Pengeluaran", o: "p", buat: (d, D) => cetakPeng(d, D, "rr", "RIIL PENGELUARAN", D.y)},
    rrl: {nama: "Rencana R-L", judul: "Rencana Rugi-Laba", o: "l", buat(d, D) {
      const y = D.y, v = D.v, real = [D.c.jasa, D.r.lain, D.r.atk, D.r.tak, D.r.beban, D.r.pajak];
      const a = real, b = [a[0], 0, 0, 0, rencanaPeng(D).total, v["rl.pajak_renc"]], c = [v["rl.jasa"], 0, 0, 0, v["rl.peng"], v["rl.pajak"]];
      const s = [a, b, c], baris = (no, t, f, o) => rows.push(B([no, t, ...s.map(f).map(num)], o));
      const rows = [B(["I.", "PENGHASILAN", "", "", ""], {g: 1})];
      baris("", "Jasa Simpan Pinjam", q => q[0]); baris("", "Pendapatan Lain-lain", q => q[1]); baris("", "Laba Kotor Usaha", q => q[0] + q[1], {g: 1});
      rows.push(B(["II.", "BEBAN OPERASIONAL", "", "", ""], {g: 1}));
      baris("", "ATK", q => q[2]); baris("", "Biaya Lain-lain", q => q[3]); baris("", "Pengeluaran th. berjalan", q => q[4]); baris("", "Total Beban Operasional", q => q[2] + q[3] + q[4], {g: 1});
      baris("III.", "SISA HASIL USAHA SEBELUM PAJAK", q => q[0] + q[1] - q[2] - q[3] - q[4], {g: 1}); baris("", "Pajak Penghasilan", q => q[5]);
      baris("", "SISA HASIL USAHA (SHU) BERSIH", q => q[0] + q[1] - q[2] - q[3] - q[4] - q[5], {g: 1, garis: 1});
      const yy = judul(d, ["RENCANA PERHITUNGAN RUGI / LABA", NAMA, `PER-31 DESEMBER ${y + 1}`], 24);
      tabel(d, yy + 2, [[{content: "U R A I A N", colSpan: 2, rowSpan: 2}, "REALISASI TH. " + y, "RENCANA TH. " + (y + 1), "RENCANA TH. " + y], ["Rp.", "Rp.", "Rp."]],
        rows, {0: k(12), 1: k(105), 2: k(55, R), 3: k(55, R), 4: k(55, R)}, {fs: 12, pad: 2});
      kaki(d, ["RK dan RAPB", 4], y);
    }},
    nl: {nama: "N Lajur", judul: "Neraca Lajur", o: "l", buat(d, D) {
      const cols = "CDEFGHIJKLMNOP".split("");
      const rows = D.n.R.map(w => [w.k, w.nm, ...cols.map(c => num(w[c]))]);
      rows.push(B(["", "J U M L A H", ...cols.map(c => num(D.n.tot[c]))], {g: 1, garis: 1}));
      const y = judul(d, ["NERACA LAJUR", NAMA, D.per], 13);
      const kol = {0: k(10, C), 1: k(44)}; cols.forEach((c, i) => kol[i + 2] = k(19.3, R));
      const hd = ["Neraca Awal", "Neraca Perubahan", "Neraca Percobaan", "Neraca Sisa", "Neraca Adjustment", "Neraca Rugi/Laba", "Neraca Akhir"];
      const akhir = tabel(d, y, [["No", "Nama", ...hd.map(h => ({content: h, colSpan: 2}))], ["Perk.", "Perkiraan", ...cols.map((c, i) => i % 2 ? "K" : "D")]],
        rows, kol, {grid: true, fs: 7, pad: {top: .7, bottom: .7, left: .8, right: .8}});
      tandaTangan(d, akhir - 3, D);
    }},
    kp: {nama: "Komparatif", judul: "Neraca Komparatif", o: "l", buat(d, D) {
      const {N, P} = D, at = q => q.brankas - q.akum, al = q => q.kas + q.psp + q.itoko + q.ptoko, kw = q => q.dpend + q.dsos + q.suk + q.byd, eq = q => q.pok + q.w + q.k + q.h + q.cad + q.shu;
      const n2 = f => [num(f(N)), num(f(P))];
      const h = t => ({content: t, styles: {fontStyle: "bold"}}), j = f => n2(f).map(h);
      const kiri = [[h("ASET LANCAR"), "", ""], ["Kas", ...n2(q => q.kas)], ["Piutang Simpan Pinjam", ...n2(q => q.psp)], ["Investasi Toko", ...n2(q => q.itoko)], ["Piutang Toko", ...n2(q => q.ptoko)], ["", "", ""], [h("Jumlah"), ...j(al)], ["", "", ""],
        [h("ASET TIDAK LANCAR"), "", ""], ["Brankas", ...n2(q => q.brankas)], ["Akumulasi Penyusutan Brankas", ...n2(q => q.akum)], [h("Jumlah"), ...j(at)]];
      const kanan = [[h("KEWAJIBAN JK PENDEK"), "", ""], ["Dana Pendidikan", ...n2(q => q.dpend)], ["Dana Sosial", ...n2(q => q.dsos)], ["Simp. Sukarela", ...n2(q => q.suk)], ["Beban Ymh Dibayar", ...n2(q => q.byd)], ["", "", ""], [h("Jumlah"), ...j(kw)], ["", "", ""],
        [h("KEWAJIBAN JK PANJANG"), "", ""], ["Hutang", "-", "-"], ["Hutang", "-", "-"], [h("Jumlah"), h("-"), h("-")], ["", "", ""], [h("EKUITAS"), "", ""],
        ["Simp. Pokok", ...n2(q => q.pok)], ["Simp. Wajib", ...n2(q => q.w)], ["Simp. Khusus", ...n2(q => q.k)], ["Dana Hibah", ...n2(q => q.h)], ["Cadangan", ...n2(q => q.cad)], ["SHU", ...n2(q => q.shu)], [h("Jumlah"), ...j(eq)]];
      const rows = kanan.map((r, i) => [...(kiri[i] || ["", "", ""]), ...r]);
      rows.push(B(["TOTAL ASET", ...n2(q => al(q) + at(q)), "TOTAL KEWAJIBAN DAN EKUITAS", ...n2(q => kw(q) + eq(q))], {g: 1, garis: 1}));
      const y = judul(d, ["NERACA KOMPARATIF", NAMA, `PER-${D.des} DAN PER-${D.des0}`], 17);
      tabel(d, y + 1, [["ASET", D.des, D.des0, "KEWAJIBAN DAN EKUITAS", D.des, D.des0], ["", "Rp.", "Rp.", "", "Rp.", "Rp."]],
        rows, {0: k(62), 1: k(39, R), 2: k(39, R), 3: k(80), 4: k(39, R), 5: k(39, R)}, {sekat: 3, fs: 10.5});
      kaki(d, ["Laporan", 8], D.y);
    }},
    rl: {nama: "Rugi-Laba", judul: "Rugi-Laba", o: "l", buat(d, D) {
      const g = D.g, a = {jasa: D.c.jasa, lain: D.r.lain, atk: D.r.atk, tak: D.r.tak, beban: D.r.beban, pajak: D.r.pajak};
      const b = {}; Object.keys(a).forEach(x => b[x] = g("l." + x));
      const rows = [], L = (no, t, f, o) => rows.push(B([no, t, num(f(a)), num(f(b))], o));
      const jp = q => q.jasa + q.lain, bo = q => q.atk + q.tak + q.beban;
      rows.push(B(["I.", "PENGHASILAN", "", ""], {g: 1})); L("", "Jasa Simpan Pinjam", q => q.jasa); L("", "Pendapatan Lain-lain", q => q.lain); rows.push(["", " ", "", ""]); L("", "Jumlah Penghasilan", jp, {g: 1});
      rows.push(B(["II.", "BEBAN OPERASIONAL", "", ""], {g: 1})); L("", "ATK", q => q.atk); L("", "Beban Piutang Tak Tertagih", q => q.tak); L("", "Pengeluaran th. berjalan", q => q.beban); L("", "Total Beban Operasional", bo, {g: 1});
      L("", "Pajak", q => q.pajak, {g: 1}); L("", "Total Pengeluaran", q => bo(q) + q.pajak, {g: 1}); L("", "SISA HASIL USAHA (SHU)", q => jp(q) - bo(q) - q.pajak, {g: 1, garis: 1});
      const y = judul(d, ["PERHITUNGAN HASIL USAHA (RUGI / LABA)", NAMA, `PER-${D.des} DAN PER-${D.des0}`], 24);
      tabel(d, y + 2, [[{content: "URAIAN", colSpan: 2, rowSpan: 2}, D.des, D.des0], ["Rp.", "Rp."]], rows, {0: k(12), 1: k(130), 2: k(70, R), 3: k(70, R)}, {fs: 12, pad: 2});
      kaki(d, ["Laporan", 9], D.y);
    }},
    ak: {nama: "Arus Kas", judul: "Arus Kas", o: "p", buat(d, D) {
      const {N, P} = D, naik = x => N[x] - P[x], rows = [];
      const bab = (no, t) => rows.push(B([no, t, "", ""], {g: 1}));
      const sub = t => rows.push(B(["", t, "", ""], {g: 1}));
      const item = a => a.forEach(([t, v]) => rows.push(["", t, num(v), ""]));
      const jml = (t, v, o) => rows.push(B(["", t, "", num(v)], o));
      const sum = a => a.reduce((s, q) => s + q[1], 0);
      const masuk = [["Perolehan SHU", N.shu], ["Piutang Simp. Pinj.", P.psp - N.psp], ["Dana Pendidikan", naik("dpend")], ["Dana Sosial", naik("dsos")], ["Simp. Sukarela", naik("suk")], ["Beban Ymh Dibayar", naik("byd")]];
      const keluar = [["Pembagian SHU", P.shu], ["Investasi Toko", naik("itoko")], ["Brankas (nilai buku setelah penyusutan)", (N.brankas - N.akum) - (P.brankas - P.akum)]];
      if (naik("ptoko")) keluar.push(["Piutang Toko", naik("ptoko")]);
      const modal = [["Simp. Pokok", naik("pok")], ["Simp. Wajib", naik("w")], ["Simp. Khusus", naik("k")], ["Dana Hibah", naik("h")], ["Cadangan", naik("cad")]];
      const op = sum(masuk) - sum(keluar), dana = sum(modal);
      bab("I.", "ARUS KAS DARI AKTIVITAS OPERASI"); sub("Penerimaan"); item(masuk); jml("", sum(masuk)); sub("Pengeluaran"); item(keluar); jml("", sum(keluar)); jml("Jumlah Arus Kas dari Aktivitas Operasi", op, {g: 1});
      rows.push(["", " ", "", ""]); bab("II.", "ARUS KAS DARI AKTIVITAS INVESTASI"); sub("Penerimaan"); rows.push(["", " ", "", ""]); sub("Pengeluaran"); rows.push(["", " ", "", ""]); jml("Jumlah Arus Kas dari Aktivitas Investasi", 0, {g: 1});
      rows.push(["", " ", "", ""]); bab("III.", "ARUS KAS DARI AKTIVITAS PENDANAAN"); sub("Penerimaan"); item(modal); jml("", dana); sub("Pengeluaran"); rows.push(["", " ", "", ""]); jml("Jumlah Arus Kas dari Aktivitas Pendanaan", dana, {g: 1});
      rows.push(B([{content: "TOTAL ARUS KAS (I + II + III)", colSpan: 3}, num(op + dana)], {g: 1, garis: 1}));
      rows.push(B([{content: "SALDO AWAL KAS DAN SETARA KAS", colSpan: 3}, num(P.kas)], {g: 1}));
      rows.push(B([{content: "SALDO AKHIR KAS DAN SETARA KAS", colSpan: 3}, num(P.kas + op + dana)], {g: 1, garis: 1}));
      const y = judul(d, ["ARUS KAS", NAMA, D.per], 18);
      tabel(d, y + 2, [[{content: "URAIAN", colSpan: 2, rowSpan: 2}, {content: "TAHUN " + D.y, colSpan: 2}], ["Rp.", "Rp."]], rows, {0: k(11), 1: k(108), 2: k(35, R), 3: k(37, R)}, {fs: 10.5, pad: 1});
      kaki(d, ["Laporan", 10], D.y);
    }},
    ek: {nama: "Ekuitas", judul: "Perubahan Ekuitas", o: "p", buat(d, D) {
      const {N, P} = D, a = [["Simp. Pokok", "pok"], ["Simp. Wajib", "w"], ["Simp. Khusus", "k"], ["Dana Hibah", "h"], ["Cadangan", "cad"]]
        .map(([t, x]) => [t, P[x], Math.max(N[x] - P[x], 0), Math.max(P[x] - N[x], 0), N[x]]);
      a.push(["SHU", P.shu, N.shu, P.shu, N.shu]);
      const rows = a.map(q => [q[0], ...q.slice(1).map(num)]);
      rows.push(B(["JUMLAH", ...[1, 2, 3, 4].map(i => num(a.reduce((s, q) => s + q[i], 0)))], {g: 1, garis: 1}));
      const y = judul(d, ["PERUBAHAN EKUITAS", NAMA, D.per], 22);
      tabel(d, y + 3, [["URAIAN", "SALDO AWAL", "( + )", "( - )", "SALDO AKHIR"], ["", "Rp.", "Rp.", "Rp.", "Rp."]], rows, {0: k(43), 1: k(37, R), 2: k(35, R), 3: k(35, R), 4: k(37, R)}, {fs: 11.5, pad: 1.8});
      kaki(d, ["Laporan", 11], D.y);
    }},
    shu: {nama: "Pemb. SHU", judul: "Pembagian SHU", o: "p", buat(d, D) {
      const a = [["Cadangan", 25], ["Jasa Anggota (Simpanan)", 25], ["Jasa Anggota (Partisipasi)", 25], ["Pengurus", 10], ["Karyawan", 5], ["Pendidikan", 5], ["Sosial", 5]];
      const rows = a.map(([t, p], i) => [i + 1, t, p, num(p / 100 * D.N.shu), num(p / 100 * D.P.shu)]);
      rows.push(B(["", "JUMLAH", 100, num(D.N.shu), num(D.P.shu)], {g: 1, garis: 1}));
      const y = judul(d, ["PROSENTASE SISA HASIL USAHA (SHU)", NAMA, D.per], 40);
      tabel(d, y + 4, [["No.", "DANA", "%", "TH. " + D.y, "TH. " + (D.y - 1)], ["", "", "", "Rp.", "Rp."]], rows, {0: k(13, C), 1: k(72), 2: k(19, C), 3: k(40, R), 4: k(40, R)}, {fs: 11.5, pad: 1.8});
    }}
  };

  LAP.saham = {nama: "Saham", judul: "Daftar Saham", o: "l", buat: cetakSahamBernomor};

  function buatPdf(kunci, D) {
    const {jsPDF} = window.jspdf, daftar = kunci === "semua" ? Object.keys(LAP) : [kunci];
    const d = new jsPDF({unit: "mm", format: [W, H], orientation: LAP[daftar[0]].o});
    daftar.forEach((x, i) => { if (i) d.addPage([W, H], LAP[x].o); LAP[x].buat(d, D); });
    return d;
  }

  /* ---- Tombol di menu Laporan Keuangan ---- */
  const gaya = document.createElement("style");
  gaya.textContent = ".cf{margin:10px 0 4px}.cf b{display:block;font-size:13px;margin-bottom:6px}.cf div{display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:6px}.cf button{margin:0!important;width:100%}";
  document.head.appendChild(gaya);
  const kotak = () => '<div class="cf noprint"><b>Cetak PDF (kertas folio)</b><div>' + Object.entries(LAP).map(([x, q]) => `<button type="button" class="chip" data-cf="${x}">${q.judul}</button>`).join("") + "</div></div>";
  async function cetak(b, x) {
    if (b.disabled) return;
    const isi = b.innerHTML; b.disabled = true; b.textContent = "Membuat PDF…";
    try {
      await pustaka();
      const D = data();
      if (x === "saham" || x === "semua") D.anggota = bacaAnggota(D.u);
      const d = buatPdf(x, D);
      d.save(`${x === "semua" ? "Laporan Lengkap" : LAP[x].nama} ${D.y}.pdf`);
      const catatan = [], rb = LAPD.rapb;
      const cek = (a, t, excel) => { if (excel && Math.abs(t - excel) > 1) catatan.push(`Jumlah ${a} di PDF (${num(t)}) berbeda dari Excel (${num(excel)}).`); };
      if (rb && (x === "peng" || x === "semua")) cek("Rencana Pengeluaran", rencanaPeng(D).total, rb.tot27);
      if (x === "riil" || x === "semua") cek("Riil Pengeluaran", rencanaPeng(D, "rr").total, D.r.beban);
      if (x === "nl" || x === "semua") { const K = D.n.R[0]; if (Math.abs(K.O - K.P - D.N.kas) > 1) catatan.push("Kas di Neraca Lajur berbeda dari kas di Neraca."); }
      if (catatan.length) alert("PDF dibuat. Periksa: " + catatan.join(" "));
    } catch (err) { alert("Gagal membuat PDF: " + (err.message || err)); }
    b.disabled = false; b.innerHTML = isi;
  }
  /* menu di layar -> laporan PDF */
  const PETA = {nl: "nl", nx: "nl", kp: "kp", nr: "kp", rl: "rl", ak: "ak", ek: "ek", shu: "shu", rk: "rrl", rp: "peng"};
  document.addEventListener("click", e => {
    const b = e.target.closest("[data-cf],#pr,#cl");
    if (!b) return;
    const x = b.dataset.cf || (b.id === "pr" || !lapV ? "semua" : PETA[lapV]);
    if (!x) return;   // rekonsiliasi & pemeriksaan silang tetap dicetak lewat browser
    e.stopPropagation(); e.preventDefault(); cetak(b, x);
  }, true);
  window.cetakFolio = {kotak, data, buatPdf, bacaAnggota};
})();

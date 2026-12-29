/* Pilihan tahun buku. Harus dimuat setelah tahun.js dan sebelum skrip utama. */
let DB, ADM, ROSTER, LAP, RWY, THN, AKUN = null, SANDI = null;

function uraiData(teks) {
  const o = {};
  for (const m of teks.matchAll(/^const (DB|ADM|ROSTER|LAP|RWY)=(.*);\r?$/gm)) o[m[1]] = JSON.parse(m[2]);
  if (!o.DB) throw new Error("File data tidak berisi data anggota.");
  return o;
}
function pakaiData(o, t) { DB = o.DB; ADM = o.ADM; ROSTER = o.ROSTER; LAP = o.LAP; RWY = o.RWY; THN = t; }
const statusTahun = () => TAHUN_LIST.tahun[THN].kunci ? "Terkunci (disahkan RAT)" : "Belum disahkan RAT";

(() => {
  let t = TAHUN_LIST.aktif;
  try { const s = +sessionStorage.getItem("thn"); if (TAHUN_LIST.tahun[s]) t = s; } catch (e) {}
  const muat = th => { const x = new XMLHttpRequest(); x.open("GET", TAHUN_LIST.tahun[th].file, false); x.send(); if (x.status && x.status !== 200) throw new Error(x.status); return uraiData(x.responseText); };
  try { pakaiData(muat(t), t); } catch (e) { pakaiData(muat(TAHUN_LIST.aktif), TAHUN_LIST.aktif); }
})();

async function gantiTahun(t) {
  const lama = {DB, ADM, ROSTER, LAP, RWY}, thLama = THN;
  try {
    const r = await fetch(TAHUN_LIST.tahun[t].file);
    if (!r.ok) throw new Error("File data tahun " + t + " tidak bisa diambil.");
    const baru = uraiData(await r.text());
    if (AKUN === AD) {
      pakaiData(baru, t);
      let k;
      try { k = await admKey(SANDI); } catch (e) { throw new Error("Kata sandi admin tahun " + t + " berbeda. Keluar lalu pilih tahun itu di halaman masuk."); }
      ADMK = k; D = null; lastNo = null; lapM = -1; LAPD = null; RWYD = null;
      if (view === "m") view = "rekap";
      await loadAll(); draw();
    } else if (AKUN) {
      if (!baru.DB[AKUN]) throw new Error("Tidak ada data Anda di tahun " + t + ".");
      let d;
      try { d = await dec(baru.DB[AKUN], AKUN, SANDI); } catch (e) { throw new Error("PIN tahun " + t + " berbeda. Hubungi pengurus."); }
      pakaiData(baru, t); D = d; R = calc(D); sel = 11; draw();
    } else pakaiData(baru, t);
    try { sessionStorage.setItem("thn", t); } catch (e) {}
  } catch (e) { pakaiData(lama, thLama); alert(e.message || e); }
  isiTahun();
}

function isiTahun() {
  document.querySelectorAll("select.thn").forEach(s => { s.value = THN; });
  document.querySelectorAll(".thst").forEach(s => { s.textContent = statusTahun(); });
}

addEventListener("DOMContentLoaded", () => {
  const daftar = Object.keys(TAHUN_LIST.tahun).sort((a, b) => b - a);
  const gaya = document.createElement("style");
  gaya.textContent = ".thb{display:flex;gap:10px;align-items:center;justify-content:center;margin:8px auto;font-size:13px}.thb select{width:auto;padding:4px 10px;font:inherit}.thb.hide{display:none}@media print{.thb{display:none}}";
  document.head.appendChild(gaya);
  const buat = () => {
    const b = document.createElement("div"); b.className = "thb";
    b.innerHTML = 'Tahun buku <select class="thn">' + daftar.map(t => `<option>${t}</option>`).join("") + '</select><span class="thst"></span>';
    b.querySelector("select").onchange = e => gantiTahun(+e.target.value);
    return b;
  };
  const lg = document.querySelector("#lg"), ap = document.querySelector("#ap");
  lg.prepend(buat());
  const atas = buat(); ap.before(atas);
  const lihat = () => atas.classList.toggle("hide", ap.classList.contains("hide"));
  new MutationObserver(lihat).observe(ap, {attributes: true, attributeFilter: ["class"]});
  lihat(); isiTahun();
});

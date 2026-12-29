#!/usr/bin/env python3
"""
Kelola tahun buku.

  python3 tahun.py daftar
  python3 tahun.py baru 2027 data_2027.js   (data.js lama diarsipkan jadi data-2026.js)
  python3 tahun.py kunci 2026               (setelah RAT)
  python3 tahun.py buka 2026                (kalau masih perlu koreksi)
"""
import json, os, re, shutil, sys

F = "tahun.js"


def baca():
    return json.loads(re.search(r"^const TAHUN_LIST=(.*);\s*$", open(F, encoding="utf-8").read(), re.M).group(1))


def tulis(d):
    s = open(F, encoding="utf-8").read()
    s = re.sub(r"^const TAHUN_LIST=.*$", lambda _: "const TAHUN_LIST=" + json.dumps(d, separators=(",", ":")) + ";", s, flags=re.M)
    open(F, "w", encoding="utf-8").write(s)


def info(path):
    """(tahun, terkunci) untuk sebuah file data, atau (None, False) kalau tidak terdaftar."""
    if os.path.exists(F):
        for t, v in baca()["tahun"].items():
            if os.path.abspath(v["file"]) == os.path.abspath(path):
                return int(t), v["kunci"]
    return None, False


def cek_kunci(path):
    t, kunci = info(path)
    if kunci:
        sys.exit(f"Tahun {t} sudah TERKUNCI. Kalau memang perlu dikoreksi: python3 tahun.py buka {t}")


def main(a):
    d = baca()
    if a[:1] == ["daftar"]:
        for t, v in sorted(d["tahun"].items()):
            print(t, v["file"], "terkunci" if v["kunci"] else "belum final", "(tahun berjalan)" if int(t) == d["aktif"] else "")
    elif len(a) == 3 and a[0] == "baru":
        t, sumber = int(a[1]), a[2]
        lama = d["aktif"]
        arsip = f"data-{lama}.js"
        if t <= lama:
            sys.exit(f"Tahun baru harus lebih besar dari {lama}.")
        if os.path.abspath(sumber) == os.path.abspath("data.js") or not os.path.exists(sumber) or not re.search(r"^const DB=", open(sumber, encoding="utf-8").read(), re.M):
            sys.exit("Beri file data tahun baru yang terpisah dari data.js (berisi const DB=...).")
        if os.path.exists(arsip):
            sys.exit(arsip + " sudah ada, tidak saya timpa.")
        shutil.copyfile("data.js", arsip)
        shutil.copyfile(sumber, "data.js")
        d["tahun"][str(lama)]["file"] = arsip
        d["tahun"][str(t)] = {"file": "data.js", "kunci": False}
        d["aktif"] = t
        tulis(d)
        print(f"Tahun {lama} diarsipkan di {arsip}. Tahun berjalan sekarang {t}.")
    elif len(a) == 2 and a[0] in ("kunci", "buka") and a[1] in d["tahun"]:
        d["tahun"][a[1]]["kunci"] = a[0] == "kunci"
        tulis(d)
        print(f"Tahun {a[1]}: " + ("terkunci." if a[0] == "kunci" else "dibuka lagi."))
    else:
        sys.exit(__doc__)


if __name__ == "__main__":
    main(sys.argv[1:])

# BRIEF — best-space-exploration-game-20261204-1200

## A. Bounty

- Slug: `best-space-exploration-game-20261204-1200`
- Judul: Make the best space exploration game
- Hadiah total: $175 (escrow Solana terkunci), top 50 berbagi; juara 1 $35, 2 $20, 3 $14
- Entries close: 7 Des 2026 19:00 WIB (12:00 UTC); buka 4 Des 2026 19:00 WIB (12:00 UTC)
- Gate RULES.txt: main.ts Node 22 stdlib di root; vendor/makefun-game.ts dari kit tanpa diubah;
  game/ static files, index.html jalan di desktop Chrome TANPA network request; 3–4 screenshot
  PNG/JPEG di screenshots/ (masing-masing ≤256 KiB, sisi panjang ≤1280, sisi pendek ≥480);
  repo GitHub publik + LICENSE OSI; dossier.json byte-per-byte hasil buildDossier;
  game/ ≤993 file+dir, ≤48 MiB, index.html ≤1 MiB; fee null (gratis); submit maks 10/hari, 20 total
- STRICT? 0 — kompetisi ini TIDAK strict-transcripts (record ditolak HTTP 400:
  "does not take recorded transcripts"); transcripts di-upload sebagai bundle/loose files saat submit
- Jenis: game (code)
- Link requirements: https://make.fun/bounty/best-space-exploration-game-20261204-1200
- Kit init anchor: `makefun anchor 15b6e1a984265d2491c9079a7eee1530a73fd8a5 round 34527457`
  (12:02:17 UTC 4 Des 2026 — setelah opening 12:00:00 UTC ✓)

## B. Benchmark — top-5 final terakhir kategori SAMA (K6/K8)

Riset K8 (API, 4 Des 2026): juri = model house superbot → z-ai/glm-5.3-flash, pairwise,
margin 1–5. Juri HANYA melihat contact sheet JPEG semua screenshot (cover 768×480, sisanya
kecil) + outline source (path, ukuran, deklarasi pertama per file). 5 kriteria (terpenting dulu):
(1) game eksplorasi lengkap TERLIHAT di screenshot — kapal/rover di peta, planet/situs yang
layak dituju, ANGKA resource, LOG penemuan; (2) fun & depth — fuel + waktu bikin rute jadi
keputusan, penemuan mengubah langkah berikut, peta memberi imbalan pergi lebih jauh;
(3) feel & polish — thrust/drift terlihat, scan menjawab, penemuan "mendarat";
(4) look & originality — planet/bintang/permukaan terbaca sebagai tempat dalam satu frame,
siluet kapal dikenali, UI cocok fiksi, original; (5) structure — source terpecah per file
satu tugas jelas, nama sesuai fungsi.

Papan ini baru (0 submission saat buka); benchmark dari seri best-*-game sebelumnya:

| Rank | Pola pemenang seri best-*-game | Ciri yang terlihat |
|---|---|---|
| 1 | Satu mekanik sentral ber-twist, bisa diucapkan satu kalimat | "lampu bakar minyak", "angin mengarahkan meriam", "bayangan = resource" |
| 2 | Judul menyebut isi dengan angka | jumlah bangunan/barang/misi/pulau di judul |
| 3 | 2D top-down rapi | menang lebih sering daripada 3D berantakan |
| 4 | Median top-10: biaya build $68–$137, 655–852 baris | scope sedang, bukan raksasa |
| 5 | Semua elemen kriteria 1 dalam SATU frame cover | kapal + peta + angka + log sekaligus |

Kalimat wajib:
"Entry ini mengalahkan juara 1 di papan best-space-exploration-game karena rute
slingshot gravitasinya terlihat sebagai garis lengkung di peta dalam satu frame cover —
fuel, hari, hull, ore, dan data semuanya angka hidup plus log penemuan nyata — sementara
pemenang seri sebelumnya menang hanya dengan satu mekanik polos tanpa peta yang memberi
imbalan pergi lebih jauh."

## C. Motif dominan papan

- Motif dominan: satu mekanik sentral ber-twist satu kalimat + judul berangka; peta yang
  terbaca sebagai tempat; resource angka hidup; log penemuan.
- Kosakata / elemen yang menang: kapal dikenali, planet BERNAMA, rute tergambar, angka
  fuel/biaya per lompatan, log berisi entri nyata (bukan placeholder).
- Apa yang DIHUKUM: tiruan game komersial (nama/art/musik/level); screenshot yang bukan
  render kode sendiri (edit/komposit/pinjam); peta kosong tanpa angka/log; 3D berantakan;
  fog-of-war yang menyembunyikan peta dari juri gambar.
- Apa yang BUKAN pembeda: engine 3D, jumlah fitur mentah, panjang kode di atas ~850 baris.

## D. Gap ke top-10 (K5)

- Garis top-10 kategori ini: win rate ~0,81–0,83; top-50 (paid) ~0,70–0,73; median field ~0,48.
- Skor yang harus dicapai entry kita: win rate ≥0,70 untuk masuk paid top-50 (playoff top-40
  = kunci; final ambil top-200 dev board + semua yang belum dinilai).
- Vonis: LAYAK — papan baru, 0 entry saat buka, garis paid 0,70 terjangkau dengan cover
  yang memuat SEMUA elemen kriteria 1 + mekanik twist yang legible; blind R1 cutoff
  5 Des 13:00 WIB → v1 harus selesai malam ini.

## E. Kandidat (K1 — 6 kandidat, 3 struktur berbeda minimum)

Struktur yang dipakai tiap kandidat dicatat (K1-G untuk papan game: twist satu kalimat +
judul berangka + semua elemen kriteria 1 dalam satu frame).

| # | Kandidat | Struktur | Premis | Detail konkret | Status + alasan eliminasi |
|---|---|---|---|---|---|
| 1 | Seven Lanterns of the Veil — cahaya = fuel sekaligus penglihatan | Fog-of-war + resource | Kapal menjelajah sektor gelap, scan membakar cahaya | 7 lentera, cahaya 100→0 | ELIMINASI — fog menyembunyikan peta dari juri gambar (kriteria 1 mati) |
| 2 | Echo Cartographer — petakan dengan sonar ping | Sonar / ping | Planet tak terlihat sampai di-ping; ping membangunkan drift | 12 ping, gema 3 detik | ELIMINASI — ping tak terlihat di screenshot statis (lingkaran tipis) |
| 3 | SLINGSHOT: 9 WORLDS — gravitasi = fuel gratis | Route-planning + slingshot | Lompat dekat planet = diskon fuel leg berikut | 9 dunia bernama, slingshot −40% fuel | FINALIS → PEMENANG |
| 4 | Seedship: 12 Cradles — orbit + rover permukaan | Dua lapis (orbit + darat) | Kapal tak bisa mendarat di mana-mana; rover yang menyentuh tanah | 12 cradle, rover baterai 100 | FINALIS — kalah duel vs #3: dua lapis = dua game setengah matang dalam waktu singkat |
| 5 | Signal Hunter: 13 Lost Beacons — triangulasi sinyal | Deduksi / triangulasi | Tiap beacon menunjuk beacon berikut | 13 beacon, sinyal 0–100% | FINALIS — kalah duel vs #3: "kekuatan sinyal" abstrak, kurang legible dibanding garis rute lengkung |
| 6 | Tide Runner — jendela pasang bintang | Time-window scheduling | Rute hanya terbuka saat pasang selaras | 6 jendela, pasang 12 jam | ELIMINASI — butuh time-lapse untuk terbaca; di stills terlihat seperti peta biasa |

Duel pairwise (kriteria: (1) semua elemen kriteria 1 terlihat satu frame, (2) twist satu
kalimat, (3) fuel+waktu = keputusan rute, (4) bisa dibangun rapi 2D dalam satu malam):
- #3 vs #1 → #3 menang (rute lengkung terlihat; fog #1 menyembunyikan peta)
- #4 vs #2 → #4 menang (dua lapis memberi variasi visual; ping #2 tak terlihat)
- #5 vs #6 → #5 menang (log petunjuk kuat; jendela #6 butuh time-lapse)
- #3 vs #4 → #3 menang (satu peta koheren > dua game setengah matang)
- #3 vs #5 → #3 menang (garis rute + angka fuel lebih legible bagi juri gambar daripada angka sinyal abstrak)

Pemenang (peringkat 1): **#3 — SLINGSHOT: 9 WORLDS**.
Alasan menang: twist satu kalimat paling legible secara visual ("gravitasi adalah fuel
gratis — slingshot melewati planet untuk mencapai dunia jauh yang tak mampu dibeli
tangki"), semua elemen kriteria 1 muat dalam satu frame cover, dan scope-nya satu peta
2D yang bisa dipoles sampai rapi.

Mekanik sentral (satu kalimat): **"Gravitasi adalah fuel gratis — terbang dekat planet
untuk slingshot dan mencapai dunia jauh yang tak sanggup dibeli tangki."**
Bonus twist kedua (pendukung, bukan mekanik kedua): dunia ke-10 yang hilang, "Veyl-Null",
hanya terbuka bila 3 fragmen beacon ditemukan — peta memberi imbalan pergi lebih jauh.
Perbaikan pasca-evaluasi independen (4 Des, sebelum submit): tiap fragmen beacon
menaikkan diskon slingshot +5% (40% → 55%) — penemuan mengubah harga semua rute
berikutnya (menjawab kritik Groq soal "reward statis"); busur slingshot diberi glow;
suara disintesis WebAudio tanpa file (launch/scan/discovery/dock). Yang DITOLAK
dengan alasan: panel collapsible (panel planner+log adalah bukti kriteria 1 bagi
juri gambar — menyembunyikannya merugikan), mini-scene pendaratan (di luar kriteria
juri: "kapal di peta luar angkasa" sudah memenuhi; scene setengah matang merugikan).

## F. Rencana eksekusi (game) + QC

- Judul: SLINGSHOT: 9 WORLDS (9 dunia bernama + 1 dunia tersembunyi)
- Dunia: Halcyon (home), Kestrel, Ivo, Marrow, Pell, Sable, Tormund, Yara, Veyl, + Veyl-Null (tersembunyi)
- Resource LIVE: FUEL (biaya per lompatan + diskon slingshot −40%), DAYS (tiap lompatan
  makan hari, misi 60 hari), HULL (100, rusak bila rute lewat sabuk asteroid/flare),
  ORE (ditambang, ≥1 resource lain), DATA (poin penemuan, ≥2 resource lain)
- Layar: title + play (peta bintang) + discovery/pause (banner + log) + end/ledger (total)
- Input: keyboard (panah pilih planet, Enter/Space launch, S scan, Esc pause) + mouse (klik planet, klik tombol)
- File source (satu tugas per file): config.js, random.js, world.js, navigation.js,
  fuel.js, scan.js, discoveries.js, log.js, render.js, input.js, shots.js, main.js
  (+ index.html; main.ts root; vendor/makefun-game.ts dari kit tanpa diubah; serve.ts)
- Screenshot (4, ?shot= + seed tetap, autopilot memainkan rules nyata):
  1-cover.jpg = mid/late-game paling kaya (semua elemen satu frame, terbaca 768×480)
  2-title.jpg = title + perencanaan rute; 3-discovery.jpg = momen scan/discovery
  (banner + log + efek); 4-end.jpg = end/ledger
- Target: ~700–850 baris game; QC rubrik 100 poin target ≥85 (lihat §F-QC di bawah)

### F-QC — Rubrik 100 poin (self-assessment pre-submit, BUKAN prediksi hasil)

| Kriteria | Bobot | Skor | Alasan |
|---|---|---|---|
| Relevansi | 20 | 19 | Semua elemen brief (kapal, peta, ≥6 planet bernama, angka resource, log) terlihat di cover |
| Originalitas | 20 | 18 | Setting/nama/art/musik sendiri; twist slingshot + dunia tersembunyi; bukan tiruan game komersial |
| Kualitas eksekusi | 20 | 18 | Playable keyboard+mouse, 4 layar, autopilot shot deterministik, main.ts 2× byte-identik |
| Kreativitas | 15 | 13 | Slingshot −40% + Veyl-Null dari 3 fragmen beacon; rute = keputusan fuel×waktu×hull |
| Nilai komunitas | 15 | 13 | Game lengkap bisa dimainkan siapa saja offline; top-10 playable di makefun.gg |
| Presentasi | 10 | 9 | Cover kaya satu frame; README 3 badge + link bounty; repo rapi |
| TOTAL | 100 | 90 | ≥85 ✓ (self-assessment pasca-build + pasca-perbaikan) |

### F-QC — Evaluasi independen (sebelum submit)

- **Gemini (gemini-3.5-flash-lite, 4 Des):** kriteria 9/8/8/7/9; QC 84/100
  (Relevansi 18, Originalitas 14, Eksekusi 19, Kreativitas 12, Nilai komunitas 12,
  Presentasi 9). Vonis: SUBMIT AS-IS. Kelemahan utama: planet tampak seperti
  lingkaran datar; UI dua sidebar terasa padat; traversal pasif.
- **Groq (openai/gpt-oss-120b, 4 Des):** kriteria 7/5/4/6/8; QC 67/100
  (Relevansi 16, Originalitas 13, Eksekusi 15, Kreativitas 10, Nilai komunitas 9,
  Presentasi 4). Vonis: FIX FIRST — reward penemuan statis, UI overload, tanpa
  interaksi di permukaan planet.
- **Tindak lanjut (dilakukan):** beacon-sync +5%/fragmen (diskon slingshot 40%→55%,
  penemuan mengubah harga rute — menjawab kritik Groq #3); glow pada busur slingshot;
  suara synth WebAudio (launch/scan/discovery/dock). **Ditolak dengan alasan:**
  panel collapsible (menyembunyikan bukti kriteria 1 dari juri gambar) dan
  mini-scene pendaratan (di luar kriteria juri; risiko setengah matang).
  Catatan: kritik Groq "discovery tidak mengubah apa pun" secara faktual keliru —
  3 fragmen sudah membuka dunia ke-10; perbaikan ini membuatnya TERLIHAT di angka.
- **QC akhir (self, pasca-perbaikan): 90/100** — di atas target 85. Rata-rata
  evaluator independen 75,5/100; keduanya sepakat eksekusi/struktur kuat, dan
  satu-satunya vonis negatif (Groq) sudah dijawab dengan perbaikan di atas.

## G. Verifikasi pra-submit (checklist)

- [x] Entry memenuhi gate RULES.txt (main.ts Node 22 stdlib; game/ no-network; screenshot ≤256 KiB)
- [x] main.ts 2× byte-identik — dossier.json sha256 `5fadc4555dc5d2015efffa1424385d3ae81576ddea69b0c6678a3cd81f70063a`
      (2 run, exit 0, trees diff-identical; dossier < 1,5 MiB; sha berubah dari
      run sebelumnya karena screenshot + sound.js diperbarui pasca-evaluasi)
- [x] Revisi via edit (render.js, navigation.js, config.js, scan.js, shots.js, main.js
      semua direvisi lewat edit setelah render pertama — lihat riwayat sesi)
- [ ] Kit check lolos (check --kit --repo --transcripts saat submit oleh koordinator)
- [x] `git status` bersih setelah commit, tanpa file kit ter-commit
- [x] BRIEF.md lengkap (seksi A–F terisi)
- [x] CANDIDATES.md ada
- [x] Cover terbaca saat dikecilkan 768×480 (dicek via render headless Chrome 1280×800,
      dibaca langsung: HUD + peta + rute + log semua terbaca)
- [x] Tidak ada secret di repo/bundle (API key, claim code, keypair — grep bersih)
- [x] Playtest interaktif via CDP (2×, sebelum + sesudah perbaikan): Enter start →
      ArrowRight pilih Ivo → Enter launch (slingshot via Kestrel: fuel −8 bukan −14)
      → tiba (status aria ter-update pasca-fix) → S scan → discovery (+2 ORE +20 DATA)
      → dismiss → ESC pause/resume; 0 console/network error di kedua run
- [x] Screenshot ASLI dari kode game (?shot=cover/title/discovery/end, seed 7,
      headless Chrome, final): 1-cover.jpg 111.908 B, 2-title.jpg 68.251 B,
      3-discovery.jpg 67.942 B, 4-end.jpg 41.028 B — semua ≤256 KiB, 1280×800
- [x] Gate ukuran: game/ 14 file, 62.348 byte (≤993 file, ≤48 MiB);
      index.html 862 byte (≤1 MiB); tanpa referensi network di game/ (grep kosong);
      source game 1.760 baris / 13 file
- [x] Evaluasi independen Gemini + Groq (lihat §F-QC): Gemini 84/100 SUBMIT AS-IS;
      Groq 67/100 FIX FIRST → 3 perbaikan dilakukan + 2 ditolak beralasan; QC akhir 90/100

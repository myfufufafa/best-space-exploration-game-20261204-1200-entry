# CANDIDATES — best-space-exploration-game-20261204-1200 (K1 audit)

Bounty: Make the best space exploration game ($175, top 50). Juri gambar pairwise
(z-ai/glm-5.3-flash): hanya contact sheet screenshot + outline source. Pemenang seri
best-*-game selalu punya SATU mekanik sentral ber-twist satu kalimat + judul berangka.

## Kandidat (6 — 4 struktur berbeda)

### 1. Seven Lanterns of the Veil — ELIMINASI
- Struktur: fog-of-war + resource. Twist: "cahaya adalah fuel sekaligus penglihatan —
  tiap scan membakar cahaya yang kau butuhkan untuk pulang."
- Detail: 7 lentera, cahaya 100→0, sektor gelap.
- Alasan eliminasi: fog menyembunyikan peta dari juri gambar. Kriteria 1 (game lengkap
  TERLIHAT) mati — frame cover akan terlihat kosong/gelap. Kalah duel vs #3.

### 2. Echo Cartographer — ELIMINASI
- Struktur: sonar / ping. Twist: "kau memetakan dengan berteriak — tiap ping mengungkap
  peta tapi membangunkan drift."
- Detail: 12 ping, gema 3 detik, planet tak terlihat sebelum di-ping.
- Alasan eliminasi: ping tak terlihat di screenshot statis (cuma lingkaran tipis).
  Kalah duel vs #4.

### 3. SLINGSHOT: 9 WORLDS — PEMENANG (peringkat 1)
- Struktur: route-planning + gravity slingshot. Twist: "gravitasi adalah fuel gratis —
  terbang dekat planet untuk slingshot dan mencapai dunia jauh yang tak sanggup dibeli tangki."
- Detail: 9 dunia bernama (Halcyon, Kestrel, Ivo, Marrow, Pell, Sable, Tormund, Yara,
  Veyl) + dunia ke-10 tersembunyi Veyl-Null (terbuka oleh 3 fragmen beacon); slingshot
  −40% fuel leg berikut; fuel + hari + hull + ore + data semua angka hidup.
- Alasan menang: twist paling legible secara visual (garis rute lengkung di peta),
  semua elemen kriteria 1 muat satu frame cover, scope satu peta 2D yang bisa dipoles rapi.
  Menang duel vs #1, vs #4 (satu game koheren > dua lapis setengah matang), vs #5
  (garis rute + angka fuel lebih legible daripada angka sinyal abstrak).

### 4. Seedship: 12 Cradles — FINALIS (kalah vs #3)
- Struktur: dua lapis (orbit + rover permukaan). Twist: "kapalmu tak bisa mendarat di
  mana-mana — rover yang kau jatuhkan adalah satu-satunya yang bisa menyentuh tanah."
- Detail: 12 cradle, rover baterai 100, kapal vs rover tradeoff fuel/baterai.
- Alasan eliminasi: dua lapis = dua game yang masing-masing berisiko setengah matang
  dalam satu malam; permukaan butuh tileset sendiri. Kalah duel vs #3.

### 5. Signal Hunter: 13 Lost Beacons — FINALIS (kalah vs #3)
- Struktur: deduksi / triangulasi. Twist: "peta adalah teka-teki — tiap beacon
  menunjuk beacon berikutnya."
- Detail: 13 beacon, sinyal 0–100%, log penuh petunjuk.
- Alasan eliminasi: "kekuatan sinyal" abstrak dan kurang legible bagi juri gambar
  dibanding garis rute lengkung + angka fuel. Kalah duel vs #3.

### 6. Tide Runner — ELIMINASI
- Struktur: time-window scheduling. Twist: "bintang-bintang bergerak — rute yang
  bekerja hari ini tertutup besok."
- Detail: 6 jendela pasang, siklus 12 jam, planet hanya terjangkau saat pasang selaras.
- Alasan eliminasi: butuh time-lapse untuk terbaca; di stills terlihat seperti peta
  biasa tanpa twist. Kalah duel vs #5.

## Hasil duel (ringkas)
- #3 > #1 (rute terlihat vs fog menyembunyikan peta)
- #4 > #2 (variasi visual dua lapis vs ping tak terlihat)
- #5 > #6 (log petunjuk vs jendela butuh time-lapse)
- #3 > #4 (satu game koheren vs dua setengah matang)
- #3 > #5 (rute lengkung + fuel legible vs sinyal abstrak)

Dibangun: hanya #3. File kandidat ini + BRIEF.md §E adalah audit K1.

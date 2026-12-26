// "Siapa yang Makan Puding Gue?" - 176.6 detik, 1080x1920, 60 fps
import {makeLook} from '/cartoon/look.js';
import {drawPerson} from '/cartoon/person.js';

const L = makeLook({bg: '#e9dcc4', fog: '#eadbc0', fogDensity: 0.012, exposure: 0.92, bloom: [0.25, 0.45, 0.95]});
const {THREE, scene, camera, tex, line, paint, add, box, mix, smooth, at} = L;
const FONT = '900 %px "Nunito", "Arial Black", "DejaVu Sans", sans-serif';

// ---------- set: dapur kos ----------
const flat = c => paint({color: c});
add(new THREE.PlaneGeometry(10, 14), flat('#b9a58a'), [0, 0, 0], [-Math.PI / 2, 0, 0], false);
box(9, 3.6, 0.2, flat('#efe2c8'), [0, 1.8, -2.4]);
box(0.85, 1.75, 0.6, flat('#9fc4c9'), [-1.35, 0.88, -1.8]);      // kulkas
box(0.04, 0.45, 0.04, flat('#5b6668'), [-1.05, 1.15, -1.47]);
box(1.1, 0.75, 0.5, flat('#a9764a'), [1.35, 0.38, -1.9]);        // meja
scene.add(new THREE.HemisphereLight('#fff3df', '#8a7a64', 1.0));
const sun = new THREE.DirectionalLight('#ffe7c2', 1.2); sun.position.set(2.5, 5, 4); sun.castShadow = true; scene.add(sun);

// papan kertas bertulisan
function sign(lines, w, h, pos, bg = '#fff6d8') {
  const map = tex(512, Math.round(512 * h / w), (g, W, H) => {
    g.fillStyle = bg; g.fillRect(0, 0, W, H);
    g.fillStyle = '#43291c'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = FONT.replace('%', 58);
    lines.forEach((s, i) => g.fillText(s, W / 2, H * (i + 1) / (lines.length + 1), W - 30));
    line(g, 4, 4, W - 4, 4, 8); line(g, W - 4, 4, W - 4, H - 4, 8); line(g, W - 4, H - 4, 4, H - 4, 8); line(g, 4, H - 4, 4, 4, 8);
  });
  return add(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({map, toneMapped: false}), pos, [0, 0, 0], false);
}
sign(['KOS MAWAR', 'Makanan = Amanah'], 0.9, 0.45, [0.1, 2.05, -2.27]);
const props = {
  receipt: sign(['STRUK', 'Puding cokelat', 'x 2'], 0.5, 0.6, [0.32, 1.0, 0.45], '#ffffff'),
  bin: sign(['TEMPAT', 'SAMPAH'], 0.45, 0.5, [0.45, 0.55, 0.3], '#9aa5a0'),
  cup: sign(['PUDING', 'PUNYA RANI', '(KOSONG)'], 0.46, 0.36, [0.3, 1.0, 0.45]),
  board: sign(['PAPAN BUKTI', 'Dito: sendok', 'Sari: lipstik', 'Bu Kos: punya kunci'], 1.3, 0.95, [0.75, 1.55, -2.25]),
  phone: sign(['REC ● 02.00', 'RANI + PUDING', 'nyam... nyam...'], 0.6, 0.9, [0, 1.3, 0.7], '#cfe3ff'),
};

// ---------- pemain ----------
const person = (seed, hair, top, topShade, extra = {}) => L.person({seed, hair, top, topShade, hat: false, apron: null,
  buttons: false, zip: false, face: 'smirk', holding: 'none', ...extra}, [0, 0, 0]);
const cast = {
  rani: person(4, '#2b211c', '#ec6f8e', '#c4506e'),
  dito: person(9, '#1f1a17', '#4f8fd0', '#37699c', {zip: true}),
  sari: person(12, '#5a3a24', '#6fb58a', '#4e8c68'),
  ibu:  person(21, '#4a4a4a', '#b08ac4', '#8a67a0', {buttons: true}),
};

// Rani: rambut panjang di belakang badan, plus noda puding di pipi (opsional)
function actRani(pose, stain) {
  L.redraw(cast.rani, c => {
    drawPerson({...cast.rani.userData.looks, ...pose, into: c});
    const g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalCompositeOperation = 'destination-over';
    g.fillStyle = '#2b211c'; g.beginPath(); g.ellipse(700, 990, 300, 390, 0, 0, Math.PI * 2); g.fill();
    g.globalCompositeOperation = 'source-over';
    if (stain) { g.fillStyle = '#d99a32'; g.beginPath(); g.ellipse(845, 940, 42, 28, 0.4, 0, Math.PI * 2); g.fill(); }
  });
}

// ---------- naskah: [durasi, kamera, pemain {nama: [x, wajah, gerak]}, teks[], properti[], noda] ----------
const S = [
  [4.674, "close", {"rani": [0, "tired"]}, ["Tanggal tua.", "Dompet Rani", "tinggal dua", "ribu, sama", "struk parkir."], [], false],
  [4.148, "mid", {"rani": [0, "smirk"]}, ["Malam itu, dia", "cuma punya satu", "alasan buat", "bertahan hidup."], [], false],
  [2.309, "mid", {"rani": [0, "happy"]}, ["Puding cokelat", "di kulkas kos."], [], false],
  [4.315, "close", {"rani": [0, "happy"]}, ["Seharian di", "kampus, yang", "dia pikirin", "cuma puding", "itu."], [], false],
  [2.957, "mid", {"rani": [0, "shock"]}, ["Pas kulkas", "dibuka...", "kosong!"], ["cup"], false],
  [2.805, "mid", {"rani": [0, "shock", "wave"]}, ["Siapa yang", "makan puding", "gue?!"], [], false],
  [3.13, "close", {"rani": [0, "angry"]}, ["Padahal udah", "gue tulisin", "nama, gede", "banget!"], ["cup"], false],
  [2.889, "mid", {"rani": [0, "angry", "wave"]}, ["Gue kasih", "gambar", "tengkorak juga!"], ["cup"], false],
  [2.564, "mid", {"rani": [0, "angry", "lean"]}, ["Oke. Gue usut", "sampai tuntas."], [], false],
  [4.711, "close", {"dito": [0, "happy"]}, ["Tersangka", "pertama: Dito.", "Lagi di dapur,", "pegang sendok."], [], false],
  [1.55, "two", {"rani": [-0.42, "angry", "lean"], "dito": [0.42, "shock"]}, ["Itu sendok buat", "apa?!"], [], false],
  [2.334, "mid", {"dito": [0, "shock"]}, ["Buat mi, Ran!", "Sumpah!"], [], false],
  [1.15, "close", {"rani": [0, "smirk"]}, ["Mana mi-nya?"], [], false],
  [1.114, "mid", {"dito": [0, "down"]}, ["Udah abis."], [], false],
  [1.171, "two", {"rani": [-0.42, "angry"], "dito": [0.42, "shock"]}, ["Mana", "mangkuknya?"], [], false],
  [2.895, "close", {"dito": [0, "happy", "wave"]}, ["Gue makan dari", "panci. Biar", "nggak usah", "nyuci."], [], false],
  [3.551, "mid", {"rani": [0, "tired"]}, ["Rani mencium", "sendoknya. Bau", "bawang."], [], false],
  [2.462, "two", {"rani": [-0.42, "smirk"], "dito": [0.42, "tired"]}, ["Lo jorok, tapi", "lo nggak", "bersalah."], [], false],
  [3.323, "close", {"dito": [0, "shock"]}, ["Makasih... eh,", "itu pujian", "bukan?"], [], false],
  [4.185, "mid", {"sari": [0, "happy", "wave"]}, ["Tersangka", "kedua: Sari.", "Bibirnya", "cokelat."], [], false],
  [1.543, "two", {"rani": [-0.42, "angry"], "sari": [0.42, "smirk"]}, ["Bibir lo", "kenapa?"], [], false],
  [1.913, "close", {"sari": [0, "shock"]}, ["Ini lipstik", "baru!"], [], false],
  [1.381, "mid", {"rani": [0, "smirk"]}, ["Warnanya apa?"], [], false],
  [1.552, "mid", {"sari": [0, "smirk"]}, ["Puding Sunset."], [], false],
  [2.577, "two", {"rani": [-0.42, "shock", "wave"], "sari": [0.42, "shock"]}, ["Nah! Ngaku juga", "lo!"], [], false],
  [2.096, "mid", {"sari": [0, "angry", "wave"]}, ["Itu nama", "warnanya, Ran!"], [], false],
  [2.672, "two", {"rani": [-0.42, "angry", "lean"], "sari": [0.42, "shock"]}, ["Coba gue cium", "baunya."], [], false],
  [2.821, "close", {"sari": [0, "shock"]}, ["Jangan", "deket-deket,", "gue teriak nih!"], [], false],
  [5.781, "mid", {"rani": [0, "smirk"]}, ["Sari lolos.", "Tapi Rani", "curiga sama", "semua orang,", "termasuk cicak."], [], false],
  [4.025, "mid", {"rani": [0, "down"]}, ["Rani pakai", "sarung tangan,", "lalu bongkar", "tempat sampah."], ["bin"], false],
  [5.521, "close", {"rani": [0, "tired"]}, ["Ada bungkus mi,", "tisu, dan surat", "cinta nggak", "jadi dikirim."], ["bin"], false],
  [3.339, "mid", {"rani": [0, "shock"]}, ["Terus, di", "paling bawah,", "ada struk", "belanja."], ["bin"], false],
  [2.981, "mid", {"rani": [0, "shock"]}, ["Puding", "cokelat... dua", "buah?"], ["receipt"], false],
  [2.975, "close", {"rani": [0, "angry"]}, ["Berarti", "pelakunya", "ngincer", "dua-duanya!"], ["receipt"], false],
  [3.518, "mid", {"rani": [0, "smirk"]}, ["Ini bukan", "pencurian", "biasa. Ini", "sindikat."], ["receipt"], false],
  [4.06, "mid", {"rani": [0, "angry", "lean"]}, ["Cuma satu orang", "yang punya", "kunci semua", "pintu."], [], false],
  [3.923, "group", {"rani": [-0.75, "smirk"], "dito": [0, "tired"], "sari": [0.75, "tired"]}, ["Jam sembilan", "malam, Rani", "kumpulin semua", "penghuni."], [], false],
  [3.638, "board", {"rani": [-0.55, "smirk", "wave"]}, ["Papan bukti", "udah siap,", "lengkap pakai", "benang merah."], ["board"], false],
  [3.435, "board", {"rani": [-0.55, "angry", "lean"]}, ["Pelakunya", "adalah... Ibu", "Kos!"], ["board"], false],
  [3.28, "group", {"dito": [-0.75, "shock"], "sari": [0, "shock"], "ibu": [0.75, "shock"]}, ["Semua langsung", "tahan napas."], [], false],
  [2.097, "two", {"rani": [-0.42, "angry"], "ibu": [0.42, "angry", "wave"]}, ["Saya?! Saya ini", "diabetes!"], [], false],
  [2.281, "mid", {"rani": [0, "shock"]}, ["Waduh... maaf,", "Bu."], [], false],
  [3.203, "close", {"ibu": [0, "angry"]}, ["Terus benang", "jahit saya", "kenapa dipakai?"], [], false],
  [1.914, "two", {"rani": [-0.42, "tired"], "ibu": [0.42, "smirk"]}, ["Buat bukti, Bu."], [], false],
  [2.341, "mid", {"ibu": [0, "smirk", "wave"]}, ["Uang kos bulan", "ini mana", "buktinya?"], [], false],
  [2.616, "close", {"rani": [0, "tired"]}, ["Rani mendadak", "pengin pindah", "planet."], [], false],
  [2.579, "two", {"rani": [-0.42, "tired"], "dito": [0.42, "smirk"]}, ["Ran, gue punya", "rekaman", "semalam."], [], false],
  [3.898, "phone", {}, ["Jam dua pagi.", "Lampu dapur", "mati."], ["phone"], false],
  [3.829, "phone", {}, ["Ada sosok buka", "kulkas sambil", "merem."], ["phone"], false],
  [4.051, "phone", {}, ["Rambutnya", "panjang.", "Bajunya pink."], ["phone"], false],
  [1.365, "mid", {"rani": [0, "shock"]}, ["Itu... GUE?!"], [], true],
  [6.113, "two", {"rani": [-0.42, "down"], "dito": [0.42, "happy", "wave"]}, ["Lo makan lahap", "banget. Sampai", "bilang, enak,", "makasih, Rani."], [], true],
  [3.805, "group", {"dito": [-0.75, "smirk"], "rani": [0, "down"], "sari": [0.75, "smirk"]}, ["Semua diam.", "Rani lebih diam", "lagi."], [], true],
  [3.147, "two", {"sari": [-0.42, "angry"], "rani": [0.42, "shock"]}, ["Terus... puding", "yang kedua", "mana?"], [], true],
  [4.106, "close", {"rani": [0, "down"]}, ["Rani", "pelan-pelan", "ngelap", "mulutnya."], [], true],
  [2.785, "mid", {"rani": [0, "happy"]}, ["Yang itu...", "buat sahur."], [], true],
  [1.508, "two", {"rani": [-0.42, "smirk"], "dito": [0.42, "tired"]}, ["Lo nggak puasa,", "Ran."], [], true],
  [3.662, "close", {"rani": [0, "happy"]}, ["Ya udah, buat", "latihan."], ["cup"], true]
];

const CAMS = {close: [1.25, 1.75], mid: [1.15, 2.7], two: [1.2, 3.3], group: [1.2, 4.8], wide: [1.3, 4.2], board: [1.35, 3.9], phone: [1.3, 2.6]};
const shots = [], captions = [];
let start = 0;
S.forEach(([dur, cam, who, texts, show = [], stain = false], n) => {
  const from = start, to = start += dur;
  texts.forEach((s, i) => captions.push([from + i * dur / texts.length, from + (i + 1) * dur / texts.length, s]));
  shots.push({from, to, fade: 0, zoom: {punches: [[0, 0.1]]}, camera(t, k) {
    const [y, z] = CAMS[cam], side = n % 2 ? 0.08 : -0.08;
    camera.position.set(side * (1 - smooth(k)), y, z); camera.lookAt(0, y - 0.1, 0);
    L.setFocus(z);
    for (const [name, m] of Object.entries(props)) m.visible = show.includes(name);
    for (const [name, m] of Object.entries(cast)) {
      m.visible = name in who;
      if (!m.visible) continue;
      const [x, face, move] = who[name];
      m.position.x = x; L.face(m);
      const local = t - from, pose = {face, blink: (t + x + 1) % 2.6 < 0.1, bob: 6 * Math.sin(t * 3 + x * 4), tilt: 4 * Math.sin(t * 1.7 + x),
        lean: move === 'lean' ? 9 * smooth(at(local, 0, 0.4)) : 0, wave: move === 'wave' ? 30 + 14 * Math.sin(t * 12) : undefined};
      if (name === 'rani') actRani(pose, stain); else L.act(m, pose);
    }
  }});
});

L.play({seconds: 176.570, fps: 60, shots, captions, world() {}});

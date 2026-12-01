import { blockSize, intToIp, ipToInt, isIp, prefixToMask } from './ip';

/*
 * Pembuat soal subnetting beserta pembahasannya.
 *
 * Pembahasan memakai metode "kelipatan blok":
 * 1. Cari oktet yang "menarik", yaitu oktet tempat batas prefix berada.
 * 2. Ukuran blok di oktet itu = 256 - nilai mask di oktet itu.
 * 3. Network = kelipatan blok terdekat yang <= nilai oktet IP.
 * 4. Broadcast = kelipatan berikutnya dikurangi 1, oktet setelahnya 255.
 */

export const LEVELS = {
  mudah: { label: 'Mudah', min: 24, max: 30, note: 'Prefix /24 sampai /30, alamat 192.168.x.x' },
  sedang: { label: 'Sedang', min: 16, max: 30, note: 'Prefix /16 sampai /30, alamat 172.16.x.x sampai 172.31.x.x' },
  sulit: { label: 'Sulit', min: 8, max: 30, note: 'Prefix /8 sampai /30, alamat 10.x.x.x' },
};

export const TYPES = {
  network: 'Network address',
  broadcast: 'Broadcast address',
  first: 'Host pertama',
  last: 'Host terakhir',
  hosts: 'Jumlah host',
  mask: 'Prefix ke subnet mask',
  prefix: 'Subnet mask ke prefix',
  same: 'Satu subnet atau tidak',
};

const OCTET_NAME = ['pertama', 'kedua', 'ketiga', 'keempat'];
const octets = (n) => intToIp(n).split('.').map(Number);
const randInt = (rng, a, b) => a + Math.floor(rng() * (b - a + 1));

function randomIp(level, rng) {
  if (level === 'mudah') return ipToInt(`192.168.${randInt(rng, 0, 255)}.${randInt(rng, 1, 254)}`);
  if (level === 'sedang') return ipToInt(`172.${randInt(rng, 16, 31)}.${randInt(rng, 0, 255)}.${randInt(rng, 1, 254)}`);
  return ipToInt(`10.${randInt(rng, 0, 255)}.${randInt(rng, 0, 255)}.${randInt(rng, 1, 254)}`);
}

// Fakta-fakta satu subnet yang dipakai untuk menjawab dan menjelaskan.
export function subnetFacts(ip, prefix) {
  const size = blockSize(prefix);
  const network = Math.floor(ip / size) * size;
  const broadcast = network + size - 1;
  // Oktet menarik (0-based): tempat batas prefix. Untuk prefix kelipatan 8, bloknya 256 di oktet berikutnya.
  const k = prefix % 8 === 0 ? prefix / 8 : Math.floor(prefix / 8);
  const maskOctet = prefix % 8 === 0 ? 0 : octets(ipToInt(prefixToMask(prefix)))[k];
  const block = 256 - maskOctet;
  return { ip, prefix, size, network, broadcast, k, block, mask: prefixToMask(prefix) };
}

function blockSteps(f) {
  const o = octets(f.ip);
  const v = o[f.k];
  const start = Math.floor(v / f.block) * f.block;
  const steps = [
    `Prefix /${f.prefix} berarti subnet mask ${f.mask}.`,
    f.prefix % 8 === 0
      ? `Batas prefix tepat di antara oktet, jadi oktet ${OCTET_NAME[f.k]} dan setelahnya bebas: blok 256 di oktet ${OCTET_NAME[f.k]}.`
      : `Oktet yang menarik adalah oktet ${OCTET_NAME[f.k]} (mask ${256 - f.block}). Ukuran blok = 256 − ${256 - f.block} = ${f.block}.`,
    `Kelipatan ${f.block} di oktet ${OCTET_NAME[f.k]}: ${start}, ${start + f.block}, ... Nilai IP di oktet itu ${v}, jadi masuk blok mulai ${start}.`,
    `Network address: ${intToIp(f.network)} (oktet ${OCTET_NAME[f.k]} = ${start}, oktet setelahnya 0).`,
    `Broadcast address: ${intToIp(f.broadcast)} (kelipatan berikutnya ${start + f.block} dikurangi 1, oktet setelahnya 255).`,
  ];
  return steps;
}

const normIp = (s) => String(s).trim().replace(/\s+/g, '');

function ipQuestion(type, f) {
  const answers = {
    network: f.network,
    broadcast: f.broadcast,
    first: f.network + 1,
    last: f.broadcast - 1,
  };
  const answer = intToIp(answers[type]);
  const steps = blockSteps(f);
  if (type === 'first') steps.push(`Host pertama = network + 1 = ${answer}.`);
  if (type === 'last') steps.push(`Host terakhir = broadcast − 1 = ${answer}.`);
  const ask = {
    network: 'Berapa network address-nya?',
    broadcast: 'Berapa broadcast address-nya?',
    first: 'Berapa alamat host pertama yang bisa dipakai?',
    last: 'Berapa alamat host terakhir yang bisa dipakai?',
  }[type];
  return {
    type,
    prompt: `${intToIp(f.ip)}/${f.prefix}`,
    ask,
    input: 'ip',
    answer,
    check: (s) => isIp(normIp(s)) && ipToInt(normIp(s)) === answers[type],
    steps,
  };
}

export function makeQuestion(level, type, rng = Math.random) {
  const { min, max } = LEVELS[level];
  const prefix = randInt(rng, min, max);
  const ip = randomIp(level, rng);
  const f = subnetFacts(ip, prefix);

  if (type in { network: 1, broadcast: 1, first: 1, last: 1 }) return ipQuestion(type, f);

  if (type === 'hosts') {
    const answer = f.size - 2;
    return {
      type,
      prompt: `/${prefix}`,
      ask: 'Berapa jumlah host yang bisa dipakai dalam satu subnet?',
      input: 'number',
      answer: String(answer),
      check: (s) => Number(String(s).replace(/[.\s,]/g, '')) === answer,
      steps: [
        `Bit host = 32 − ${prefix} = ${32 - prefix}.`,
        `Total alamat = 2^${32 - prefix} = ${f.size}.`,
        `Dikurangi network dan broadcast: ${f.size} − 2 = ${answer}.`,
      ],
    };
  }

  if (type === 'mask') {
    const full = Math.floor(prefix / 8);
    const rest = prefix % 8;
    return {
      type,
      prompt: `/${prefix}`,
      ask: 'Tulis subnet mask-nya.',
      input: 'ip',
      answer: f.mask,
      check: (s) => normIp(s) === f.mask,
      steps: [
        `/${prefix} = ${prefix} bit bernilai 1 dari kiri.`,
        `${full} oktet penuh (${full} × 8 = ${full * 8} bit) bernilai 255.`,
        rest
          ? `Sisa ${rest} bit di oktet berikutnya: ${'1'.repeat(rest)}${'0'.repeat(8 - rest)} = ${256 - 2 ** (8 - rest)}.`
          : 'Tidak ada sisa bit, oktet berikutnya 0.',
        `Hasilnya ${f.mask}.`,
      ],
    };
  }

  if (type === 'prefix') {
    const parts = f.mask.split('.').map(Number);
    const bits = parts.map((p) => p.toString(2).replace(/0/g, '').length);
    return {
      type,
      prompt: f.mask,
      ask: 'Mask ini sama dengan prefix berapa?',
      input: 'prefix',
      answer: `/${prefix}`,
      check: (s) => Number(String(s).trim().replace(/^\//, '')) === prefix,
      steps: [
        `Hitung bit 1 di tiap oktet: ${parts.map((p, i) => `${p} = ${bits[i]}`).join(', ')}.`,
        `Jumlahnya ${bits.join(' + ')} = ${prefix}, jadi /${prefix}.`,
      ],
    };
  }

  // same: dua alamat, satu subnet atau tidak.
  const sameSubnet = rng() < 0.5;
  let other;
  if (sameSubnet) {
    other = f.network + randInt(rng, 1, f.size - 2);
  } else {
    const shift = rng() < 0.5 ? -f.size : f.size;
    const neighbor = f.network + shift;
    const base = neighbor < 0 || neighbor + f.size > 2 ** 32 ? f.network + f.size : neighbor;
    other = base + randInt(rng, 1, f.size - 2);
  }
  const g = subnetFacts(other, prefix);
  const answer = f.network === g.network ? 'ya' : 'tidak';
  return {
    type,
    prompt: `${intToIp(f.ip)} dan ${intToIp(other)}, prefix /${prefix}`,
    ask: 'Apakah kedua alamat ini ada di subnet yang sama?',
    input: 'yesno',
    answer,
    check: (s) => String(s).toLowerCase() === answer,
    steps: [
      `Ukuran blok di oktet ${OCTET_NAME[f.k]} adalah ${f.block}.`,
      `${intToIp(f.ip)} masuk subnet ${intToIp(f.network)}/${prefix}.`,
      `${intToIp(other)} masuk subnet ${intToIp(g.network)}/${prefix}.`,
      answer === 'ya' ? 'Network address-nya sama, jadi satu subnet.' : 'Network address-nya berbeda, jadi beda subnet.',
    ],
  };
}

// Generator acak dengan seed, supaya test bisa diulang.
export function seeded(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

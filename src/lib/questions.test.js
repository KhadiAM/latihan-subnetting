import { describe, expect, it } from 'vitest';
import { ipToInt, intToIp } from './ip';
import { LEVELS, TYPES, makeQuestion, seeded, subnetFacts } from './questions';

describe('subnetFacts', () => {
  it('menghitung network, broadcast, dan blok', () => {
    const f = subnetFacts(ipToInt('192.168.10.77'), 26);
    expect(intToIp(f.network)).toBe('192.168.10.64');
    expect(intToIp(f.broadcast)).toBe('192.168.10.127');
    expect(f.block).toBe(64);
    expect(f.k).toBe(3);
  });

  it('menangani prefix kelipatan 8', () => {
    const f = subnetFacts(ipToInt('172.20.130.9'), 16);
    expect(intToIp(f.network)).toBe('172.20.0.0');
    expect(intToIp(f.broadcast)).toBe('172.20.255.255');
    expect(f.k).toBe(2);
    expect(f.block).toBe(256);
  });

  it('menangani blok di oktet kedua', () => {
    const f = subnetFacts(ipToInt('10.77.3.4'), 12);
    expect(intToIp(f.network)).toBe('10.64.0.0');
    expect(intToIp(f.broadcast)).toBe('10.79.255.255');
    expect(f.block).toBe(16);
  });
});

describe('makeQuestion', () => {
  const levels = Object.keys(LEVELS);
  const types = Object.keys(TYPES);

  it('jawaban sendiri selalu dinilai benar, untuk ribuan soal acak', () => {
    const rng = seeded(42);
    for (let i = 0; i < 3000; i++) {
      const q = makeQuestion(levels[i % 3], types[i % types.length], rng);
      expect(q.check(q.answer), `${q.type} ${q.prompt}`).toBe(true);
      expect(q.steps.length).toBeGreaterThan(0);
    }
  });

  it('prefix tetap dalam rentang level', () => {
    const rng = seeded(7);
    for (const level of levels) {
      for (let i = 0; i < 300; i++) {
        const q = makeQuestion(level, 'hosts', rng);
        const p = Number(q.prompt.slice(1));
        expect(p).toBeGreaterThanOrEqual(LEVELS[level].min);
        expect(p).toBeLessThanOrEqual(LEVELS[level].max);
      }
    }
  });

  it('jawaban network cocok dengan perhitungan bitwise', () => {
    const rng = seeded(99);
    for (let i = 0; i < 500; i++) {
      const q = makeQuestion('sulit', 'network', rng);
      const [ip, p] = q.prompt.split('/');
      const mask = Number(p) === 0 ? 0 : (0xffffffff << (32 - Number(p))) >>> 0;
      expect(q.answer).toBe(intToIp((ipToInt(ip) & mask) >>> 0));
    }
  });

  it('menerima variasi penulisan jawaban', () => {
    const rng = seeded(3);
    const hosts = makeQuestion('mudah', 'hosts', rng);
    expect(hosts.check(` ${hosts.answer} `)).toBe(true);
    const prefix = makeQuestion('sedang', 'prefix', rng);
    expect(prefix.check(prefix.answer.slice(1))).toBe(true);
    const net = makeQuestion('mudah', 'network', rng);
    expect(net.check(` ${net.answer}`)).toBe(true);
    expect(net.check('1.2.3')).toBe(false);
  });

  it('soal "satu subnet" punya jawaban ya dan tidak', () => {
    const rng = seeded(11);
    const seen = new Set();
    for (let i = 0; i < 200; i++) seen.add(makeQuestion('sedang', 'same', rng).answer);
    expect([...seen].sort()).toEqual(['tidak', 'ya']);
  });
});

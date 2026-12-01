import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Check, RotateCcw, X } from 'lucide-react';
import { LEVELS, TYPES, makeQuestion } from './lib/questions';
import { blockSize, prefixToMask } from './lib/ip';

const REPO = 'https://github.com/KhadiAM/latihan-subnetting';
const AUTHOR = 'https://khadiam.netlify.app';
const STORE = 'latihan-subnetting:v1';

function load() {
  try {
    return JSON.parse(localStorage.getItem(STORE) || 'null');
  } catch {
    return null;
  }
}

function save(data) {
  try {
    localStorage.setItem(STORE, JSON.stringify(data));
  } catch {
    /* storage diblokir */
  }
}

const ALL_TYPES = Object.keys(TYPES);

function pickType(types) {
  return types[Math.floor(Math.random() * types.length)];
}

/* ---------- Tabel bantu ---------- */

function CheatSheet() {
  const rows = [];
  for (let p = 16; p <= 30; p++) rows.push(p);
  return (
    <details className="card p-5 sm:p-6">
      <summary className="cursor-pointer font-medium">Tabel bantu /16 sampai /30</summary>
      <div className="mt-4 overflow-x-auto">
        <table className="w-full min-w-[26rem] text-left font-mono text-[13px]">
          <thead className="text-[11px] text-muted">
            <tr className="border-b border-rule">
              <th className="py-2 pr-4 font-normal">Prefix</th>
              <th className="py-2 pr-4 font-normal">Subnet mask</th>
              <th className="py-2 pr-4 font-normal">Blok</th>
              <th className="py-2 font-normal">Host</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((p) => {
              const size = blockSize(p);
              const block = p % 8 === 0 ? 256 : 256 - Number(prefixToMask(p).split('.')[Math.floor(p / 8)]);
              const octet = ['', 'kedua', 'ketiga', 'keempat'][p % 8 === 0 ? p / 8 : Math.floor(p / 8)] ?? '';
              return (
                <tr key={p} className="border-b border-rule last:border-0">
                  <td className="py-1.5 pr-4 text-signal">/{p}</td>
                  <td className="py-1.5 pr-4">{prefixToMask(p)}</td>
                  <td className="py-1.5 pr-4 text-muted">
                    {block} <span className="text-[11px]">(oktet {octet})</span>
                  </td>
                  <td className="py-1.5">{(size - 2).toLocaleString('id-ID')}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </details>
  );
}

/* ---------- Aplikasi ---------- */

export default function App() {
  const saved = load();
  const [level, setLevel] = useState(saved?.level ?? 'mudah');
  const [types, setTypes] = useState(saved?.types?.length ? saved.types : ALL_TYPES);
  const [q, setQ] = useState(() => makeQuestion(saved?.level ?? 'mudah', pickType(saved?.types?.length ? saved.types : ALL_TYPES)));
  const [value, setValue] = useState('');
  const [result, setResult] = useState(null); // null | 'right' | 'wrong'
  const [stats, setStats] = useState(saved?.stats ?? { right: 0, total: 0, streak: 0, best: 0 });
  const inputRef = useRef(null);
  const nextRef = useRef(null);

  useEffect(() => save({ level, types, stats }), [level, types, stats]);

  useEffect(() => {
    if (result) nextRef.current?.focus();
    else inputRef.current?.focus();
  }, [result, q]);

  const next = (lv = level, ty = types) => {
    setQ(makeQuestion(lv, pickType(ty)));
    setValue('');
    setResult(null);
  };

  const submit = (answer = value) => {
    if (result || String(answer).trim() === '') return;
    const ok = q.check(answer);
    setResult(ok ? 'right' : 'wrong');
    setStats((s) => {
      const streak = ok ? s.streak + 1 : 0;
      return { right: s.right + (ok ? 1 : 0), total: s.total + 1, streak, best: Math.max(s.best, streak) };
    });
  };

  const toggleType = (t) => {
    const nextTypes = types.includes(t) ? types.filter((x) => x !== t) : [...types, t];
    if (!nextTypes.length) return;
    setTypes(nextTypes);
    next(level, nextTypes);
  };

  const accuracy = stats.total ? Math.round((stats.right / stats.total) * 100) : 0;

  return (
    <div className="min-h-screen">
      <header className="border-b border-rule">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4 sm:px-6">
          <p className="flex items-center gap-2 font-medium">
            <span aria-hidden className="block h-2 w-2 rotate-45 bg-signal" />
            Latihan Subnetting
          </p>
          <nav className="flex items-center gap-4 text-sm text-muted">
            <a href={REPO} target="_blank" rel="noreferrer" className="hover:text-ink">
              Kode sumber
            </a>
            <a href={AUTHOR} target="_blank" rel="noreferrer" className="hover:text-ink">
              Pembuat
            </a>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6 md:py-14">
        <h1 className="max-w-2xl text-3xl font-medium tracking-tight sm:text-4xl">
          Latih subnetting dengan soal acak dan pembahasan langkah demi langkah.
        </h1>
        <p className="mt-3 max-w-2xl text-muted">
          Pembahasan memakai metode kelipatan blok, cara cepat yang tidak perlu menulis bilangan biner. Skor tersimpan di
          browser ini.
        </p>

        <div className="mt-10 grid gap-6 lg:grid-cols-[minmax(0,1fr)_18rem]">
          {/* ---------- Soal ---------- */}
          <section className="card h-fit p-5 sm:p-7" aria-live="polite">
            <p className="flex flex-wrap items-center gap-2 font-mono text-xs text-muted">
              <span className="rounded-full border border-rule px-2.5 py-0.5">{LEVELS[level].label}</span>
              <span>{TYPES[q.type]}</span>
            </p>
            <p className="mt-5 break-words font-mono text-2xl sm:text-3xl">{q.prompt}</p>
            <p className="mt-2 text-muted">{q.ask}</p>

            {q.input === 'yesno' ? (
              <div className="mt-6 flex gap-3">
                {['ya', 'tidak'].map((v) => (
                  <button
                    key={v}
                    ref={v === 'ya' ? inputRef : undefined}
                    onClick={() => submit(v)}
                    disabled={Boolean(result)}
                    className="rounded-xl border border-rule px-6 py-3 font-medium capitalize hover:border-ink/40 disabled:opacity-60"
                  >
                    {v}
                  </button>
                ))}
              </div>
            ) : (
              <form
                className="mt-6 flex flex-wrap gap-3"
                onSubmit={(e) => {
                  e.preventDefault();
                  submit();
                }}
              >
                <input
                  ref={inputRef}
                  value={value}
                  onChange={(e) => setValue(e.target.value)}
                  readOnly={Boolean(result)}
                  inputMode={q.input === 'ip' ? 'decimal' : 'numeric'}
                  autoComplete="off"
                  spellCheck={false}
                  placeholder={q.input === 'ip' ? 'contoh: 192.168.1.0' : q.input === 'prefix' ? 'contoh: /24' : 'contoh: 254'}
                  aria-label="Jawaban"
                  className="field min-w-0 flex-1 text-base"
                />
                {!result && (
                  <button type="submit" className="rounded-xl bg-ink px-5 py-3 text-sm font-medium text-paper hover:bg-signal">
                    Periksa
                  </button>
                )}
              </form>
            )}

            {result && (
              <div className="mt-6 border-t border-rule pt-6">
                <p className={`flex items-center gap-2 font-medium ${result === 'right' ? 'text-ok' : 'text-signal'}`}>
                  {result === 'right' ? <Check className="h-5 w-5" /> : <X className="h-5 w-5" />}
                  {result === 'right' ? 'Benar.' : 'Belum tepat.'}
                  <span className="font-normal text-muted">
                    Jawaban: <span className="font-mono text-ink">{q.answer}</span>
                  </span>
                </p>
                <ol className="mt-4 space-y-2 text-sm leading-relaxed">
                  {q.steps.map((s, i) => (
                    <li key={i} className="flex gap-3">
                      <span className="font-mono text-xs leading-6 text-muted">{i + 1}</span>
                      <span>{s}</span>
                    </li>
                  ))}
                </ol>
                <button
                  ref={nextRef}
                  onClick={() => next()}
                  className="mt-6 inline-flex items-center gap-2 rounded-xl bg-ink px-5 py-3 text-sm font-medium text-paper hover:bg-signal"
                >
                  Soal berikutnya <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            )}
          </section>

          {/* ---------- Pengaturan & skor ---------- */}
          <aside className="space-y-6">
            <div className="card p-5">
              <h2 className="font-mono text-xs text-muted">Skor</h2>
              <dl className="mt-3 grid grid-cols-2 gap-3">
                {[
                  ['Benar', `${stats.right}/${stats.total}`],
                  ['Akurasi', `${accuracy}%`],
                  ['Beruntun', stats.streak],
                  ['Terbaik', stats.best],
                ].map(([k, v]) => (
                  <div key={k}>
                    <dt className="text-xs text-muted">{k}</dt>
                    <dd className="text-xl font-medium">{v}</dd>
                  </div>
                ))}
              </dl>
              <button
                onClick={() => setStats({ right: 0, total: 0, streak: 0, best: 0 })}
                className="mt-4 inline-flex items-center gap-1.5 text-xs text-muted hover:text-signal"
              >
                <RotateCcw className="h-3.5 w-3.5" /> Atur ulang skor
              </button>
            </div>

            <div className="card p-5">
              <h2 className="font-mono text-xs text-muted">Tingkat</h2>
              <div className="mt-3 grid grid-cols-3 gap-1 rounded-xl border border-rule p-1">
                {Object.entries(LEVELS).map(([k, l]) => (
                  <button
                    key={k}
                    onClick={() => {
                      setLevel(k);
                      next(k);
                    }}
                    aria-pressed={level === k}
                    className={`rounded-lg py-1.5 text-sm ${level === k ? 'bg-ink text-paper' : 'text-muted hover:text-ink'}`}
                  >
                    {l.label}
                  </button>
                ))}
              </div>
              <p className="mt-2 text-xs text-muted">{LEVELS[level].note}</p>

              <h2 className="mt-5 font-mono text-xs text-muted">Jenis soal</h2>
              <ul className="mt-2 space-y-1.5">
                {ALL_TYPES.map((t) => (
                  <li key={t}>
                    <label className="flex items-center gap-2 text-sm">
                      <input
                        type="checkbox"
                        checked={types.includes(t)}
                        onChange={() => toggleType(t)}
                        className="h-4 w-4 accent-[var(--signal)]"
                      />
                      {TYPES[t]}
                    </label>
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        </div>

        <div className="mt-6">
          <CheatSheet />
        </div>
      </main>

      <footer className="border-t border-rule">
        <div className="mx-auto flex max-w-5xl flex-wrap justify-between gap-2 px-4 py-5 font-mono text-xs text-muted sm:px-6">
          <span>Latihan Subnetting · Khadi Akbar Mulyadi</span>
          <span>Soal dibuat acak di browser, tidak ada data yang dikirim.</span>
        </div>
      </footer>
    </div>
  );
}

import { useEffect, useRef, useState } from 'react';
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
const pickType = (types) => types[Math.floor(Math.random() * types.length)];

// Komentar guru setelah jawaban benar, bergantian supaya tidak monoton.
const PRAISE = ['Bagus!', 'Tepat.', 'Betul!', 'Mantap.', 'Rapi sekali.'];

/* ---------- Lampiran: tabel bantu ---------- */

function CheatSheet() {
  const rows = [];
  for (let p = 16; p <= 30; p++) rows.push(p);
  return (
    <details className="sheet mt-6 py-6 pr-6 sm:pr-10">
      <summary className="cursor-pointer text-lg font-semibold leading-8">Lampiran: tabel bantu /16 sampai /30</summary>
      <div className="mt-2 overflow-x-auto">
        <table className="w-full min-w-[24rem] text-left leading-8">
          <thead className="text-sm italic text-faint">
            <tr>
              <th className="pr-4 font-normal">Prefix</th>
              <th className="pr-4 font-normal">Subnet mask</th>
              <th className="pr-4 font-normal">Blok</th>
              <th className="font-normal">Host</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((p) => {
              const block = p % 8 === 0 ? 256 : 256 - Number(prefixToMask(p).split('.')[Math.floor(p / 8)]);
              const octet = ['', 'ke-2', 'ke-3', 'ke-4'][p % 8 === 0 ? p / 8 : Math.floor(p / 8)] ?? '';
              return (
                <tr key={p}>
                  <td className="pr-4 font-semibold">/{p}</td>
                  <td className="pr-4">{prefixToMask(p)}</td>
                  <td className="pr-4">
                    {block} <span className="text-sm italic text-faint">oktet {octet}</span>
                  </td>
                  <td>{(blockSize(p) - 2).toLocaleString('id-ID')}</td>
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
    setValue(String(answer));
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

  const number = stats.total + (result ? 0 : 1);
  const score = stats.total ? Math.round((stats.right / stats.total) * 100) : null;

  return (
    <div className="min-h-screen px-3 py-6 sm:py-10">
      <div className="mx-auto max-w-3xl">
        <p className="mb-3 text-right text-sm italic text-faint">
          <a href={REPO} target="_blank" rel="noreferrer" className="hover:text-ink hover:underline">
            kode sumber
          </a>
          {' · '}
          <a href={AUTHOR} target="_blank" rel="noreferrer" className="hover:text-ink hover:underline">
            pembuat
          </a>
        </p>

        <article className="sheet py-8 pr-5 sm:pr-10">
          {/* ---------- Kepala lembar ---------- */}
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs uppercase leading-8 tracking-[0.3em] text-faint">Lembar latihan</p>
              <h1 className="text-3xl font-semibold leading-8 sm:text-4xl">Subnetting IPv4</h1>
              <p className="mt-2 leading-8">
                Tingkat:{' '}
                {Object.entries(LEVELS).map(([k, l], i) => (
                  <span key={k}>
                    {i > 0 && <span className="text-faint"> / </span>}
                    <button
                      onClick={() => {
                        setLevel(k);
                        next(k);
                      }}
                      aria-pressed={level === k}
                      className={level === k ? 'hand rounded-full border-2 border-pen px-2 text-lg text-pen' : 'text-faint hover:text-ink'}
                    >
                      {l.label}
                    </button>
                  </span>
                ))}
              </p>
              <p className="text-sm italic leading-8 text-faint">{LEVELS[level].note}</p>
            </div>
            <div className="grade shrink-0" aria-label={score === null ? 'Belum ada nilai' : `Nilai ${score}`}>
              <span className="hand text-center leading-none">
                <span className="block text-2xl font-bold">{score ?? '–'}</span>
                <span className="text-xs">{stats.right}/{stats.total}</span>
              </span>
            </div>
          </div>

          <p className="mt-2 text-sm italic leading-8 text-faint">
            Petunjuk: tulis jawaban lalu tekan Enter. Pembahasan muncul setelah dijawab.
          </p>

          {/* ---------- Soal ---------- */}
          <section className="mt-8" aria-live="polite">
            <p className="leading-8">
              <span className="font-semibold">Soal {number}.</span>{' '}
              <span className="italic text-faint">{TYPES[q.type]}</span>
            </p>
            <p className="mt-2 break-words text-2xl leading-8 sm:text-3xl sm:leading-[4rem]">{q.prompt}</p>
            <p className="leading-8">{q.ask}</p>

            <div className="relative mt-6 flex flex-wrap items-end gap-x-3 gap-y-2 leading-8">
              <span>Jawab:</span>
              {q.input === 'yesno' ? (
                ['ya', 'tidak'].map((v, i) => (
                  <button
                    key={v}
                    ref={i === 0 ? inputRef : undefined}
                    onClick={() => submit(v)}
                    disabled={Boolean(result)}
                    className={`px-2 ${result && value === v ? 'hand rounded-full border-2 border-pen text-xl text-pen' : 'hover:text-pen'}`}
                  >
                    {'ab'[i]}. {v}
                  </button>
                ))
              ) : (
                <form
                  className="min-w-0 flex-1"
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
                    aria-label="Jawaban"
                    className={`answer w-full max-w-sm ${result === 'wrong' ? 'line-through decoration-red decoration-2' : ''}`}
                  />
                </form>
              )}

              {result === 'right' && (
                <span className="hand -rotate-6 text-4xl font-bold leading-none text-red" aria-label="Benar">
                  ✓ <span className="text-xl">{PRAISE[stats.total % PRAISE.length]}</span>
                </span>
              )}
              {result === 'wrong' && (
                <span className="hand -rotate-2 text-xl leading-tight text-red">
                  ✗ seharusnya <span className="text-2xl font-bold">{q.answer}</span>
                </span>
              )}
            </div>

            {!result && q.input !== 'yesno' && (
              <button onClick={() => submit()} className="mt-4 leading-8 text-pen underline underline-offset-4 hover:no-underline">
                Periksa jawaban
              </button>
            )}

            {result && (
              <div className="mt-8">
                <p className="hand text-xl leading-8 text-red">Pembahasan:</p>
                <ol className="leading-8">
                  {q.steps.map((s, i) => (
                    <li key={i} className="flex gap-3">
                      <span className="text-faint">{i + 1})</span>
                      <span>{s}</span>
                    </li>
                  ))}
                </ol>
                <button
                  ref={nextRef}
                  onClick={() => next()}
                  className="mt-6 rounded-sm bg-pen px-5 py-2 leading-6 text-paper hover:bg-ink"
                >
                  Soal berikutnya →
                </button>
              </div>
            )}
          </section>

          {/* ---------- Catatan nilai & pilihan soal ---------- */}
          <section className="mt-12 grid gap-8 sm:grid-cols-2">
            <div>
              <h2 className="font-semibold leading-8">Catatan nilai</h2>
              <p className="leading-8">
                Benar {stats.right} dari {stats.total} soal.
              </p>
              <p className="leading-8">
                Beruntun sekarang {stats.streak}, terbaik {stats.best}.
              </p>
              <button
                onClick={() => setStats({ right: 0, total: 0, streak: 0, best: 0 })}
                className="text-sm italic leading-8 text-faint underline-offset-4 hover:text-red hover:underline"
              >
                hapus nilai
              </button>
            </div>
            <fieldset>
              <legend className="font-semibold leading-8">Jenis soal yang keluar</legend>
              {ALL_TYPES.map((t) => (
                <label key={t} className="flex items-center gap-2 leading-8">
                  <input type="checkbox" checked={types.includes(t)} onChange={() => toggleType(t)} className="h-4 w-4 accent-[var(--pen)]" />
                  {TYPES[t]}
                </label>
              ))}
            </fieldset>
          </section>
        </article>

        <CheatSheet />

        <p className="mt-6 text-center text-sm italic text-faint">Latihan Subnetting, disusun oleh Khadi Akbar Mulyadi</p>
      </div>
    </div>
  );
}

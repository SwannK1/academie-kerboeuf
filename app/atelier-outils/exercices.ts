export const operations = ["+", "−", "×"] as const;
export type Operation = typeof operations[number];

export function serie(op: Operation, max: number, count: number, seed: number) {
  const pool = [];
  for (let a = 1; a <= max; a++) {
    for (let b = 1; b <= a; b++) {
      const result = op === "+" ? a + b : op === "−" ? a - b : a * b;
      if (op === "+" && result > max) continue;
      pool.push({ a, b, result });
    }
  }
  if (pool.length < count) throw new RangeError("Série trop longue");
  // A fixed seed keeps the first render identical on the server and in the browser.
  let state = seed;
  for (let i = 0; i < count; i++) {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    const j = i + Math.floor((state / 4294967296) * (pool.length - i));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, count);
}

export function score(attempts: string, errors: string, seconds: string) {
  if (![attempts, errors, seconds].every(v => /^\d{1,4}$/.test(v))) return null;
  if (+errors > +attempts || +seconds < 1) return null;
  return Math.round((+attempts - +errors) * 60 / +seconds);
}

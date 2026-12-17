// Rules only: no page code, no loops.
function sumDigits(n, self = sumDigits) {
  return n < 10 ? n : (n % 10) + self(Math.floor(n / 10));
}
function power(x, e, self = power) {
  return e === 0 ? 1 : x * self(x, e - 1);
}
const FUNCS = { sumDigits, power };

// Wraps every recursive call to count calls, depth and trace.
function run(name, args, cache) {
  const stats = { calls: 0, maxDepth: 0, trace: [] };
  let depth = 0;
  const call = (...a) => {
    stats.calls++;
    depth++;
    stats.maxDepth = Math.max(stats.maxDepth, depth);
    const key = a.join(",");
    const pad = "  ".repeat(Math.min(depth - 1, 30));
    const label = `${pad}${name}(${key})`;
    let result;
    if (cache && cache.has(key)) {
      result = cache.get(key);
      stats.trace.push(`${label} = ${result} (from cache)`);
    } else {
      stats.trace.push(label);
      result = FUNCS[name](...a, call);
      if (cache) cache.set(key, result);
      stats.trace.push(`${pad}returns ${result}`);
    }
    depth--;
    return result;
  };
  const start = performance.now();
  const result = call(...args);
  return { result, time: performance.now() - start, ...stats };
}

// Closure: the caches stay private and live between runs.
function createMemo() {
  const caches = { sumDigits: new Map(), power: new Map() };
  return (name, args) => run(name, args, caches[name]);
}

function validate(name, a, b) {
  if (name === "sumDigits") {
    if (!/^\d+$/.test(a)) return { error: "Enter a whole number, 0 or more." };
    if (!Number.isSafeInteger(Number(a))) return { error: "Too big. Use up to 15 digits." };
    return { args: [Number(a)] };
  }
  if (!/^-?\d+$/.test(a) || !/^\d+$/.test(b)) return { error: "Enter a whole base and an exponent of 0 or more." };
  if (Math.abs(a) > 1000 || b > 1000) return { error: "Too big. Base and exponent must be at most 1000." };
  if (!Number.isFinite(Number(a) ** Number(b))) return { error: "The result is too big. Try a smaller exponent." };
  return { args: [Number(a), Number(b)] };
}

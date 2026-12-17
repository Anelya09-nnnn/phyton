// Paste your values. Use the anon (public) key only.
const SUPABASE_URL = "https://kgptdswsflddhjjmdtnh.supabase.co";
const SUPABASE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImtncHRkc3dzZmxkZGhqam1kdG5oIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTc0NzcyODEsImV4cCI6MjExMzA1MzI4MX0.3d9hPwpHHXdbqM0lau1OxjSPe5qGCdSX2lKwhhqw27Y";

const $ = (id) => document.getElementById(id);
const memo = createMemo();
let db = null;
try { db = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY); } catch (e) {}

function say(text, type = "") {
  $("message").textContent = text;
  $("message").className = type;
}
function addCells(values) {
  const tr = document.createElement("tr");
  tr.append(...values.map((v) => Object.assign(document.createElement("td"), { textContent: v })));
  $("compare").append(tr);
}
async function loadHistory() {
  const state = $("historyState");
  if (!db) { state.textContent = "Database is not connected. Add the URL and key in app.js."; return; }
  state.textContent = "Loading…";
  const { data, error } = await db.from("runs").select("*").order("created_at", { ascending: false }).limit(20);
  if (error) { state.textContent = "Could not load history: " + error.message; return; }
  state.textContent = data.length ? "" : "No runs yet. Your first run will appear here.";
  $("history").replaceChildren(...data.map((r) => Object.assign(document.createElement("li"), {
    textContent: `${r.fn}(${r.input}) = ${r.result}, calls ${r.calls} / memo ${r.memo_calls}, depth ${r.max_depth}`
  })));
}

$("fn").onchange = () => {
  const isPower = $("fn").value === "power";
  $("bBox").hidden = !isPower;
  $("aLabel").textContent = isPower ? "Base" : "Number";
  $("output").hidden = true;
  say("Enter a number and press Run.");
};

$("form").onsubmit = async (event) => {
  event.preventDefault();
  const name = $("fn").value;
  const { args, error } = validate(name, $("a").value.trim(), $("b").value.trim());
  if (error) { $("output").hidden = true; say(error, "error"); return; }
  const plain = run(name, args);
  const cached = memo(name, args);
  $("output").hidden = false;
  $("result").textContent = `Result: ${plain.result}` + (plain.result > Number.MAX_SAFE_INTEGER ? " (approximate)" : "");
  $("compare").replaceChildren();
  addCells(["Plain", plain.calls, plain.maxDepth, plain.time.toFixed(3)]);
  addCells(["Memoized", cached.calls, cached.maxDepth, cached.time.toFixed(3)]);
  $("trace").textContent = plain.trace.join("\n");
  if (!db) { say("Done. Not saved: database is not connected.", "error"); return; }
  say("Saving…");
  const saved = await db.from("runs").insert({
    fn: name, input: args.join(", "), result: String(plain.result),
    calls: plain.calls, max_depth: plain.maxDepth, memo_calls: cached.calls,
    time_ms: plain.time, memo_ms: cached.time
  });
  if (saved.error) say("Not saved: " + saved.error.message, "error");
  else { say("Run saved.", "success"); loadHistory(); }
};
loadHistory();

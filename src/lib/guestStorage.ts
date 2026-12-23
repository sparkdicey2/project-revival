import type { History, Preferences } from "@/store/useFitFlowStore";

// Only a random device credential lives locally; workout data lives in Cloud.
const key = "fitflow-device-session";
async function credential() {
  let token = localStorage.getItem(key);
  if (!token || !/^[a-f0-9]{64}$/.test(token)) {
    token = Array.from(crypto.getRandomValues(new Uint8Array(32)), (b) =>
      b.toString(16).padStart(2, "0"),
    ).join("");
    localStorage.setItem(key, token);
  }
  const hash = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(token));
  const id = Array.from(new Uint8Array(hash), (b) => b.toString(16).padStart(2, "0")).join("");
  return { token, id };
}
async function request(table: string, query: string, method = "GET", data?: unknown, accessToken?: string) {
  const { token, id } = await credential();
  const headers: Record<string, string> = {
    apikey: import.meta.env["VITE_SUPABASE_PUBLISHABLE_KEY"],
    "x-fitflow-guest": token,
    "Content-Type": "application/json",
    Prefer: "resolution=merge-duplicates,return=minimal",
    ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
  };
  const response = await fetch(`${import.meta.env["VITE_SUPABASE_URL"]}/rest/v1/${table}?${query}`, {
    method,
    headers,
    ...(data === undefined ? {} : { body: JSON.stringify(typeof data === "function" ? data(id) : data) }),
  });
  if (!response.ok) throw new Error("Your device progress could not be saved or loaded. Please try again.");
  return method === "GET" ? response.json() : null;
}
export async function loadGuest(): Promise<{ prefs: Partial<Preferences> | null; history: History[] }> {
  const profiles = await request("guest_profiles", "select=preferences");
  const history: History[] = [];
  let offset = 0;
  while (true) {
    const rows = await request("guest_workout_sessions", `select=*&order=created_at.desc,id.desc&offset=${offset}&limit=200`);
    if (!rows.length) break;
    history.push(...rows.map((row: { id: string; created_at: string; completed_sets: History["queue"]; duration_seconds: number; kcal: number; volume_kg: number }) => ({
      id: row.id, date: row.created_at, queue: row.completed_sets,
      duration: row.duration_seconds, kcal: row.kcal, volume: row.volume_kg,
    })));
    offset += rows.length;
  }
  return { prefs: profiles[0]?.preferences ?? null, history };
}
let writes: Promise<unknown> = Promise.resolve();
function enqueue<T>(write: () => Promise<T>): Promise<T> {
  const result = writes.then(write, write);
  writes = result.catch(() => undefined);
  return result;
}
export async function saveGuestPreferences(prefs: Preferences) {
  await enqueue(() => request("guest_profiles", "on_conflict=id", "POST", (id: string) => ({ id, preferences: prefs })));
}
export async function saveGuestHistory(entry: History, prefs: Preferences) {
  await enqueue(async () => {
  await request("guest_profiles", "on_conflict=id", "POST", (id: string) => ({ id, preferences: prefs }));
  await request("guest_workout_sessions", "on_conflict=id", "POST", (id: string) => ({
    id: entry.id, guest_id: id, completed_sets: entry.queue,
    duration_seconds: Math.round(entry.duration), kcal: entry.kcal,
    volume_kg: entry.volume, created_at: entry.date,
  }));
  });
}
export async function deleteGuestProgress() {
  await enqueue(() => request("rpc/reset_fitflow_device", "", "POST", {}));
  clearGuestCredential();
}
export async function transferGuestProgress(accessToken: string) {
  if (!localStorage.getItem(key)) return;
  await enqueue(() => request("rpc/transfer_fitflow_device", "", "POST", {}, accessToken));
  clearGuestCredential();
}
export function clearGuestCredential() {
  localStorage.removeItem(key);
}
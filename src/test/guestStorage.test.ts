import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { webcrypto } from "node:crypto";
import { loadGuest, saveGuestHistory, deleteGuestProgress, transferGuestProgress } from "@/lib/guestStorage";
import type { History, Preferences } from "@/store/useFitFlowStore";

beforeEach(() => {
  localStorage.clear();
  vi.stubGlobal("crypto", webcrypto);
});
afterEach(() => vi.unstubAllGlobals());
describe("private device progress", () => {
  it("stores only the device credential locally, and sends history to Cloud under its hashed identity", async () => {
    const fetcher = vi.fn().mockResolvedValue(new Response(null, { status: 204 }));
    vi.stubGlobal("fetch", fetcher);
    const prefs: Preferences = { selected: ["pushup"], level: "Beginner", baselines: {}, theme: "light", displayName: "Test", avatar: "💪", bodyMass: 70, onboarded: true, installDismissed: false };
    const entry: History = { id: "00000000-0000-4000-8000-000000000001", date: "2026-12-22T00:00:00Z", queue: [], duration: 12.8, kcal: 2, volume: 0 };
    await saveGuestHistory(entry, prefs);
    expect(localStorage.length).toBe(1);
    const credential = localStorage.getItem("fitflow-device-session");
    expect(credential).toMatch(/^[a-f0-9]{64}$/);
    const profile = JSON.parse(fetcher.mock.calls[0]?.[1]?.body ?? "{}");
    const session = JSON.parse(fetcher.mock.calls[1]?.[1]?.body ?? "{}");
    expect(profile.id).not.toBe(credential);
    expect(session.guest_id).toBe(profile.id);
    expect(session.duration_seconds).toBe(13);
    expect(profile.preferences.selected).toEqual(["pushup"]);
  });
  it("continues loading history until an empty page, even when Cloud returns a short page", async () => {
    const row = { id: "session", created_at: "2026-12-22T00:00:00Z", completed_sets: [], duration_seconds: 13, kcal: 2, volume_kg: 0 };
    const fetcher = vi.fn()
      .mockResolvedValueOnce(Response.json([{ preferences: { selected: ["pushup"] } }]))
      .mockResolvedValueOnce(Response.json([row]))
      .mockResolvedValueOnce(Response.json([]));
    vi.stubGlobal("fetch", fetcher);
    const loaded = await loadGuest();
    expect(loaded.history).toHaveLength(1);
    expect(loaded.prefs?.selected).toEqual(["pushup"]);
    expect(fetcher.mock.calls[2]?.[0]).toContain("offset=1");
  });
});
describe("device deletion and account transfer", () => {
  it("deletes saved data before clearing the credential", async () => {
    localStorage.setItem("fitflow-device-session", "a".repeat(64));
    const fetcher = vi.fn().mockImplementation(async () => {
      expect(localStorage.getItem("fitflow-device-session")).not.toBeNull();
      return new Response(null, {status:204});
    });
    vi.stubGlobal("fetch", fetcher);
    await deleteGuestProgress();
    expect(fetcher.mock.calls[0]?.[0]).toContain("rpc/reset_fitflow_device");
    expect(localStorage.getItem("fitflow-device-session")).toBeNull();
  });
  it("keeps the credential when deletion fails", async () => {
    localStorage.setItem("fitflow-device-session", "a".repeat(64));
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(null,{status:500})));
    await expect(deleteGuestProgress()).rejects.toThrow();
    expect(localStorage.getItem("fitflow-device-session")).toBe("a".repeat(64));
  });
  it("requires both account and device credentials for transfer", async () => {
    localStorage.setItem("fitflow-device-session", "a".repeat(64));
    const fetcher = vi.fn().mockResolvedValue(new Response(null,{status:204}));
    vi.stubGlobal("fetch", fetcher);
    await transferGuestProgress("test-session");
    expect(fetcher.mock.calls[0]?.[0]).toContain("rpc/transfer_fitflow_device");
    expect(fetcher.mock.calls[0]?.[1]?.headers).toMatchObject({Authorization: "Bearer test-session", "x-fitflow-guest": "a".repeat(64)});
    expect(localStorage.getItem("fitflow-device-session")).toBeNull();
  });
  it("preserves device data access on transfer failure", async () => {
    localStorage.setItem("fitflow-device-session", "a".repeat(64));
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(null,{status:401})));
    await expect(transferGuestProgress("test-session")).rejects.toThrow();
    expect(localStorage.getItem("fitflow-device-session")).not.toBeNull();
  });
});

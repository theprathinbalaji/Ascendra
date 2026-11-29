import { AIAction, getFallbackForAction } from "@/lib/fallbacks";

/**
 * Call the /api/ai route. If the route is unreachable or errors, generate the
 * result in the browser with the same offline engine so the UI never stalls.
 */
export async function callAI<T = unknown>(action: AIAction, payload: Record<string, unknown>): Promise<T> {
  const body = { action, payload: { nonce: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`, ...payload } };
  try {
    const res = await fetch("/api/ai", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (!res.ok) throw new Error(`AI route responded ${res.status}`);
    const json = await res.json();
    if (json && json.data && typeof json.data === "object") return json.data as T;
    throw new Error("AI route returned no data");
  } catch (err) {
    console.warn(`[Ascendra] ${action} fell back to the offline engine:`, err);
    return getFallbackForAction(action, body.payload) as T;
  }
}

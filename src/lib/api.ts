export type ServerStatus = {
  configured: boolean;
  online: boolean;
  players?: { online: number; max: number };
  version?: string | null;
  latency?: number | null;
  sampledAt?: string;
};

const apiBase = (import.meta.env.VITE_API_URL as string | undefined)?.replace(/\/$/, "");
export const serverAddress = (import.meta.env.VITE_MINECRAFT_SERVER_IP as string | undefined)?.trim() || "MC.ZentrixCraft.iR";

export async function getServerStatus(): Promise<ServerStatus | null> {
  if (!apiBase) return null;
  const response = await fetch(`${apiBase}/api/status`, {
    headers: { Accept: "application/json" },
    signal: AbortSignal.timeout(6_000),
  });
  if (!response.ok) throw new Error("Server status is temporarily unavailable.");
  return (await response.json()) as ServerStatus;
}

export async function submitFeedback(message: string): Promise<void> {
  if (!apiBase) throw new Error("The feedback service has not been connected yet.");
  const response = await fetch(`${apiBase}/api/feedback`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({ message }),
    signal: AbortSignal.timeout(8_000),
  });
  if (!response.ok) {
    const payload = (await response.json().catch(() => null)) as { error?: string } | null;
    throw new Error(payload?.error ?? "Your message could not be sent.");
  }
}

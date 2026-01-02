import { SPOTIFY_API_BASE } from "@/constants/spotify";

export type FetchOptions = {
  token: string;
  method?: "GET" | "POST" | "PUT" | "DELETE";
  body?: any;
};

async function apiFetch<T>(path: string, options: FetchOptions): Promise<T> {
  const url = `${SPOTIFY_API_BASE}${path}`;
  const res = await fetch(url, {
    method: options.method ?? "GET",
    headers: {
      Authorization: `Bearer ${options.token}`,
      "Content-Type": "application/json",
    },
    body: options.body ? JSON.stringify(options.body) : undefined,
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Spotify API error ${res.status}: ${text}`);
  }
  return res.json();
}

export async function getMe(token: string) {
  return apiFetch<{ id: string; display_name?: string }>("/me", { token });
}

export async function getMyPlaylists(token: string, limit = 20) {
  return apiFetch<{ items: Array<{ id: string; name: string }> }>(
    `/me/playlists?limit=${limit}`,
    { token }
  );
}

export async function getMySavedTracks(token: string, limit = 20) {
  return apiFetch<{ items: Array<{ track: { id: string; name: string } }> }>(
    `/me/tracks?limit=${limit}`,
    { token }
  );
}

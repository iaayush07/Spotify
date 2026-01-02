import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { useSpotifyAuth } from "@/hooks/useSpotifyAuth";
import { getMyPlaylists } from "@/services/spotifyApi";
import { useAppSelector } from "@/store/store";
import { useEffect, useState } from "react";
import { FlatList, Pressable } from "react-native";

export default function LibraryScreen() {
  const accessToken = useAppSelector((s) => s.auth.accessToken);
  const { login } = useSpotifyAuth();
  const [playlists, setPlaylists] = useState<
    Array<{ id: string; name: string }>
  >([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      if (!accessToken) return;
      try {
        const res = await getMyPlaylists(accessToken, 20);
        setPlaylists(res.items ?? []);
      } catch (e: any) {
        setError(e?.message ?? "Failed to load playlists");
      }
    };
    load();
  }, [accessToken]);

  if (!accessToken) {
    return (
      <ThemedView
        style={{
          flex: 1,
          alignItems: "center",
          justifyContent: "center",
          gap: 12,
        }}
      >
        <ThemedText type="title">Connect your Spotify</ThemedText>
        <Pressable
          onPress={login}
          style={{
            paddingHorizontal: 16,
            paddingVertical: 10,
            backgroundColor: "#1DB954",
            borderRadius: 8,
          }}
        >
          <ThemedText type="defaultSemiBold" style={{ color: "white" }}>
            Connect Spotify
          </ThemedText>
        </Pressable>
      </ThemedView>
    );
  }

  return (
    <ThemedView style={{ flex: 1, padding: 16 }}>
      <ThemedText type="title" style={{ marginBottom: 12 }}>
        My Playlists
      </ThemedText>
      {error ? (
        <ThemedText style={{ color: "red" }}>{error}</ThemedText>
      ) : (
        <FlatList
          data={playlists}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <ThemedText style={{ paddingVertical: 8 }}>{item.name}</ThemedText>
          )}
        />
      )}
    </ThemedView>
  );
}

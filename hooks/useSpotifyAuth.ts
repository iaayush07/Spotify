import {
  SPOTIFY_AUTHORIZATION_ENDPOINT,
  SPOTIFY_CLIENT_ID,
  SPOTIFY_SCOPES,
  SPOTIFY_TOKEN_ENDPOINT,
} from "@/constants/spotify";
import { clearTokens, setTokens } from "@/store/authSlice";
import { useAppDispatch } from "@/store/store";
import * as AuthSession from "expo-auth-session";
import { useCallback, useEffect, useMemo, useState } from "react";

const discovery = {
  authorizationEndpoint: SPOTIFY_AUTHORIZATION_ENDPOINT,
  tokenEndpoint: SPOTIFY_TOKEN_ENDPOINT,
};

export function useSpotifyAuth() {
  const dispatch = useAppDispatch();
  const [error, setError] = useState<string | null>(null);

  const redirectUri = useMemo(
    () => AuthSession.makeRedirectUri({ scheme: "spotify" }),
    []
  );

  const [request, response, promptAsync] = AuthSession.useAuthRequest(
    {
      clientId: SPOTIFY_CLIENT_ID,
      scopes: SPOTIFY_SCOPES,
      usePKCE: true,
      redirectUri,
      responseType: AuthSession.ResponseType.Code,
    },
    discovery
  );

  useEffect(() => {
    const handleResponse = async () => {
      if (response?.type === "success") {
        try {
          const code = response.params.code;
          const tokenResponse = await AuthSession.exchangeCodeAsync(
            {
              clientId: SPOTIFY_CLIENT_ID,
              code,
              redirectUri,
              extraParams: {
                code_verifier: request?.codeVerifier ?? "",
              },
            },
            discovery
          );

          dispatch(
            setTokens({
              accessToken: tokenResponse.accessToken,
              refreshToken: tokenResponse.refreshToken ?? null,
              tokenType: tokenResponse.tokenType ?? "Bearer",
              scope: tokenResponse.scope ?? null,
              expiresIn: tokenResponse.expiresIn ?? null,
              now: Date.now(),
            })
          );
        } catch (err: any) {
          setError(err?.message ?? "Failed to authenticate with Spotify");
        }
      } else if (response?.type === "error") {
        setError(response.error?.message ?? "Authentication error");
      }
    };

    handleResponse();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [response]);

  const login = useCallback(async () => {
    setError(null);
    await promptAsync();
  }, [promptAsync]);

  const logout = useCallback(() => {
    dispatch(clearTokens());
  }, [dispatch]);

  return {
    request,
    login,
    logout,
    error,
  } as const;
}

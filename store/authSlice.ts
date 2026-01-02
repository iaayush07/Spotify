import { createSlice, PayloadAction } from "@reduxjs/toolkit";

export type AuthState = {
  accessToken: string | null;
  refreshToken: string | null;
  tokenType: string | null;
  expiresAt: number | null; // epoch ms
  scope: string | null;
};

const initialState: AuthState = {
  accessToken: null,
  refreshToken: null,
  tokenType: null,
  expiresAt: null,
  scope: null,
};

export const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setTokens: (
      state,
      action: PayloadAction<{
        accessToken: string;
        refreshToken?: string | null;
        tokenType?: string | null;
        expiresIn?: number | null; // seconds
        scope?: string | null;
        now?: number; // epoch ms to compute expiresAt
      }>
    ) => {
      const now = action.payload.now ?? Date.now();
      state.accessToken = action.payload.accessToken;
      state.refreshToken = action.payload.refreshToken ?? null;
      state.tokenType = action.payload.tokenType ?? "Bearer";
      state.scope = action.payload.scope ?? null;
      state.expiresAt = action.payload.expiresIn
        ? now + action.payload.expiresIn * 1000
        : null;
    },
    clearTokens: (state) => {
      state.accessToken = null;
      state.refreshToken = null;
      state.tokenType = null;
      state.expiresAt = null;
      state.scope = null;
    },
  },
});

export const { setTokens, clearTokens } = authSlice.actions;
export const authReducer = authSlice.reducer;

// Selectors
export const selectAccessToken = (state: { auth: AuthState }) =>
  state.auth.accessToken;
export const selectIsAuthenticated = (state: { auth: AuthState }) =>
  !!state.auth.accessToken;

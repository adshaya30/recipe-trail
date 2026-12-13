import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export type SessionUser = {
  id: number;
  name: string;
  username: string;
  email: string;
};

export type SessionStatus = 'checking' | 'signedOut' | 'signedIn' | 'restoreError';

type SessionState = {
  status: SessionStatus;
  user: SessionUser | null;
};

const initialState: SessionState = { status: 'checking', user: null };

const sessionSlice = createSlice({
  name: 'session',
  initialState,
  reducers: {
    restoreStarted(state) {
      state.status = 'checking';
    },
    restoreFailed(state) {
      state.status = 'restoreError';
      state.user = null;
    },
    sessionStarted(state, action: PayloadAction<SessionUser>) {
      state.status = 'signedIn';
      state.user = action.payload;
    },
    sessionEnded(state) {
      state.status = 'signedOut';
      state.user = null;
    },
  },
});

export const { restoreStarted, restoreFailed, sessionStarted, sessionEnded } = sessionSlice.actions;
export default sessionSlice.reducer;

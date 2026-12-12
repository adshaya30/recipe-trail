import { useEffect, useState } from 'react';
import { Redirect } from 'expo-router';
import { AuthRequestError, fetchCurrentUser } from './authService';
import { clearAccessToken, readAccessToken } from './sessionStorage';
import { restoreFailed, restoreStarted, sessionEnded, sessionStarted } from './sessionSlice';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { ErrorState, LoadingState } from '../../components/Shared';
import { Page } from '../../components/Page';

export default function SessionGate() {
  const dispatch = useAppDispatch();
  const status = useAppSelector((state) => state.session.status);
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    let active = true;

    async function restoreSession() {
      dispatch(restoreStarted());
      try {
        const token = await readAccessToken();
        if (!active) return;
        if (!token) {
          dispatch(sessionEnded());
          return;
        }

        const user = await fetchCurrentUser(token);
        if (active) dispatch(sessionStarted(user));
      } catch (error) {
        if (!active) return;
        if (error instanceof AuthRequestError && (error.status === 401 || error.status === 403)) {
          try {
            await clearAccessToken();
            if (active) dispatch(sessionEnded());
          } catch {
            if (active) dispatch(restoreFailed());
          }
        } else {
          dispatch(restoreFailed());
        }
      }
    }

    void restoreSession();
    return () => { active = false; };
  }, [dispatch, retryCount]);

  if (status === 'checking') {
    return <Page><LoadingState message="Checking your session…" /></Page>;
  }
  if (status === 'restoreError') {
    return (
      <Page>
        <ErrorState
          title="Couldn’t restore your session"
          message="Your saved sign-in is still on this device. Check your connection and retry."
          onRetry={() => setRetryCount((count) => count + 1)}
        />
      </Page>
    );
  }
  if (status === 'signedIn') return <Redirect href="/(tabs)/(home)" />;
  return <Redirect href="/(auth)" />;
}

import { useEffect, useRef } from 'react';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { loadUserData, userDataPersistenceFailed } from './userDataSlice';
import { persistUserData } from './userDataStorage';

export function UserDataPersistence() {
  const dispatch = useAppDispatch();
  const sessionStatus = useAppSelector((state) => state.session.status);
  const userId = useAppSelector((state) => state.session.user?.id ?? null);
  const data = useAppSelector((state) => state.userData);
  const requestedUserId = useRef<number | null>(null);

  useEffect(() => {
    if (sessionStatus !== 'signedIn' || userId === null) {
      requestedUserId.current = null;
      return;
    }
    if (data.userId === userId && data.status === 'loading' && requestedUserId.current !== userId) {
      requestedUserId.current = userId;
      void dispatch(loadUserData(userId));
    }
  }, [data.status, data.userId, dispatch, sessionStatus, userId]);

  useEffect(() => {
    if (data.status !== 'ready' || data.userId === null) return;
    const activeUserId = data.userId;
    void persistUserData(activeUserId, {
      shoppingGroups: data.shoppingGroups,
      defaultHomeCategory: data.defaultHomeCategory,
      recentlyViewed: data.recentlyViewed,
    }).catch(() => dispatch(userDataPersistenceFailed(activeUserId)));
  }, [data.defaultHomeCategory, data.recentlyViewed, data.shoppingGroups, data.status, data.userId, dispatch]);

  return null;
}

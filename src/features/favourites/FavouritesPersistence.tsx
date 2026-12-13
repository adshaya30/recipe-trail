import { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { persistFavourites } from './favouritesStorage';
import { favouritesPersistenceFailed, loadFavouritesForUser } from './favouritesSlice';

export function FavouritesPersistence() {
  const dispatch = useAppDispatch();
  const sessionStatus = useAppSelector((state) => state.session.status);
  const userId = useAppSelector((state) => state.session.user?.id ?? null);
  const favourites = useAppSelector((state) => state.favourites);

  useEffect(() => {
    if (sessionStatus === 'signedIn' && userId !== null && favourites.userId === userId && favourites.status === 'loading') {
      void dispatch(loadFavouritesForUser(userId));
    }
  }, [dispatch, favourites.status, favourites.userId, sessionStatus, userId]);

  useEffect(() => {
    if (favourites.status !== 'ready' || favourites.userId === null) return;
    const activeUserId = favourites.userId;
    void persistFavourites(activeUserId, favourites.items).catch(() => {
      dispatch(favouritesPersistenceFailed(activeUserId));
    });
  }, [dispatch, favourites.items, favourites.status, favourites.userId]);

  return null;
}

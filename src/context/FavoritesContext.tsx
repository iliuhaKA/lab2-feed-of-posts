import { Post } from '@/types/posts';
import {
  createContext,
  PropsWithChildren,
  useContext,
  useReducer,
} from 'react';

export type FavoritesState = {
  favorites: Post[];
};

export type FavoritesAction =
  | { type: 'add'; post: Post }
  | { type: 'remove'; postId: number };

export type FavoritesContextValue = FavoritesState & {
  addFavorite: (post: Post) => void;
  removeFavorite: (postId: number) => void;
  isFavorite: (postId: number) => boolean;
};

export function favoritesReducer(
  state: FavoritesState,
  action: FavoritesAction,
): FavoritesState {
  switch (action.type) {
    case 'add':
      if (state.favorites.some((post) => post.id === action.post.id)) {
        return state;
      }

      return {
        favorites: [...state.favorites, action.post],
      };

    case 'remove':
      return {
        favorites: state.favorites.filter((post) => post.id !== action.postId),
      };
  }
}

const FavoritesContext =
  createContext<FavoritesContextValue | null>(null);

export function FavoritesProvider({ children }: PropsWithChildren) {
  const [state, dispatch] = useReducer(favoritesReducer, { favorites: [] });

  const value: FavoritesContextValue = {
    favorites: state.favorites,
    addFavorite: (post) => dispatch({ type: 'add', post }),
    removeFavorite: (postId) => dispatch({ type: 'remove', postId }),
    isFavorite: (postId) =>
      state.favorites.some((post) => post.id === postId),
  };

  return (
    <FavoritesContext.Provider value={value}>
      {children}
    </FavoritesContext.Provider>
  );
}

export function useFavorites() {
  const context = useContext(FavoritesContext);

  if (!context) {
    throw new Error('useFavorites must be used within FavoritesProvider');
  }

  return context;
}

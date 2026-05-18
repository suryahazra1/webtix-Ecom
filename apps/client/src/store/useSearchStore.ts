import { create } from 'zustand';

interface SearchStore {
  query: string;
  isOpen: boolean;
  results: SearchResult[];
  isLoading: boolean;
  setQuery: (query: string) => void;
  setResults: (results: SearchResult[]) => void;
  setLoading: (loading: boolean) => void;
  openSearch: () => void;
  closeSearch: () => void;
  clearSearch: () => void;
}

export interface SearchResult {
  id: string;
  name: string;
  image: string;
  price: number;
  salePrice?: number;
  category: string;
  slug: string;
}

export const useSearchStore = create<SearchStore>((set) => ({
  query: '',
  isOpen: false,
  results: [],
  isLoading: false,
  setQuery: (query) => set({ query }),
  setResults: (results) => set({ results }),
  setLoading: (isLoading) => set({ isLoading }),
  openSearch: () => set({ isOpen: true }),
  closeSearch: () => set({ isOpen: false, query: '', results: [] }),
  clearSearch: () => set({ query: '', results: [] }),
}));

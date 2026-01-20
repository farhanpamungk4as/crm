// hooks/useSearchAPI.ts
import { useState, useCallback } from 'react';
import debounce from 'lodash/debounce';

export const useSearchAPI = (fetchAction: any, dispatch: any) => {
  const [searchLoading, setSearchLoading] = useState(false);

  const debouncedSearch = useCallback(
    debounce((searchValue: string) => {
      if (searchValue) {
        setSearchLoading(true);
        dispatch(fetchAction({ limit: 50, name: searchValue }))
          .finally(() => setSearchLoading(false));
      } else {
        setSearchLoading(true);
        dispatch(fetchAction({ limit: 50 }))
          .finally(() => setSearchLoading(false));
      }
    }, 500),
    [dispatch, fetchAction]
  );

  const handleSearch = (value: string) => {
    debouncedSearch(value);
  };

  return { handleSearch, searchLoading };
};
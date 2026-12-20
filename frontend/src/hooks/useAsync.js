import { useState, useCallback, useEffect } from 'react';
import { useUI } from '../context/UIContext';

export const useAsync = (asyncFunction, immediate = true) => {
  const [state, setState] = useState({ loading: immediate, data: null, error: null });
  const { showToast } = useUI();

  const execute = useCallback(async (...args) => {
    setState({ loading: true, data: null, error: null });
    try {
      const response = await asyncFunction(...args);
      setState({ loading: false, data: response.data, error: null });
      return response.data;
    } catch (error) {
      const message = error.response?.data?.error || 'An error occurred';
      setState({ loading: false, data: null, error: message });
      showToast(message, 'error');
      throw error;
    }
  }, [asyncFunction, showToast]);

  return { ...state, execute };
};

export const usePagination = (initialPage = 1, initialLimit = 10) => {
  const [page, setPage] = useState(initialPage);
  const [limit, setLimit] = useState(initialLimit);

  const goToPage = (newPage) => setPage(newPage);
  const nextPage = () => setPage(p => p + 1);
  const prevPage = () => setPage(p => Math.max(1, p - 1));

  return { page, limit, setLimit, goToPage, nextPage, prevPage };
};

export const useDebounce = (value, delay = 500) => {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const handler = setTimeout(() => setDebouncedValue(value), delay);
    return () => clearTimeout(handler);
  }, [value, delay]);

  return debouncedValue;
};

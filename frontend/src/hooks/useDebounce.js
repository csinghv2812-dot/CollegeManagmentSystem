import { useEffect, useState } from "react";

// Debounces a fast-changing value (e.g. a search input) so consumers
// only re-render/re-filter after the user pauses typing.
export const useDebounce = (value, delay = 300) => {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedValue(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debouncedValue;
};

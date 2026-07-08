import { useCallback, useEffect, useState } from "react";

/**
 * Generic data-fetching hook for GET requests.
 *
 * @param {Function} apiCall - a function returning an axios promise, e.g. () => studentApi.getAll()
 * @param {Array} deps - dependency array; the request re-runs when these change
 * @param {Object} options - { enabled?: boolean, transform?: (data) => any }
 *
 * Returns { data, loading, error, refetch }
 */
export const useFetch = (apiCall, deps = [], options = {}) => {
  const { enabled = true, transform } = options;
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(enabled);
  const [error, setError] = useState(null);

  const fetchData = useCallback(async () => {
    if (!enabled) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const response = await apiCall();
      const payload = response.data;
      // Backend responses are usually { success, data } but Dashboard routes
      // return the raw stats object with no wrapper — handle both.
      const resolved = payload && Object.prototype.hasOwnProperty.call(payload, "data")
        ? payload.data
        : payload;
      setData(transform ? transform(resolved) : resolved);
    } catch (err) {
      setError(err.response?.data?.message || err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  useEffect(() => {
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fetchData]);

  return { data, loading, error, refetch: fetchData, setData };
};

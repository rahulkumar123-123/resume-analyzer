import { useCallback, useEffect, useState } from "react";
import { errorMessage } from "../api/client";

export function useAsync<T>(load: () => Promise<T>, deps: unknown[]) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState("");

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const reload = useCallback(() => {
    setError("");
    return load().then(setData).catch((err) => setError(errorMessage(err)));
  }, deps);

  useEffect(() => {
    setData(null);
    void reload();
  }, [reload]);

  return { data, setData, error, reload };
}

import { useEffect, useState } from "react";
import {
  emptyCodingStats,
  fetchCodingStats,
  normalizeCodingStats,
  readCodingCache,
  writeCodingCache,
} from "../lib/coding";

const getInitialState = (codingProfiles) => {
  const cached = readCodingCache(codingProfiles);
  if (cached) return cached;

  return {
    stats: emptyCodingStats(codingProfiles),
    status: "loading",
    fetchedAt: null,
    savedAt: null,
  };
};

/**
 * Handles come from the backend portfolio document, so changing a username in
 * the admin re-runs this hook instead of requiring a frontend rebuild.
 */
export default function useCodingStats(codingProfiles) {
  const [state, setState] = useState(() => getInitialState(codingProfiles));
  const signature = JSON.stringify(codingProfiles || {});

  useEffect(() => {
    const controller = new AbortController();
    let cancelled = false;
    const profiles = JSON.parse(signature);

    const load = async () => {
      const cached = readCodingCache(profiles);
      if (!cancelled) {
        setState(
          cached || {
            stats: emptyCodingStats(profiles),
            status: "loading",
            fetchedAt: null,
            savedAt: null,
          }
        );
      }

      try {
        const payload = await fetchCodingStats(profiles, controller.signal);
        if (cancelled) return;

        writeCodingCache(payload, profiles);
        setState({
          stats: normalizeCodingStats(payload, profiles),
          status: "live",
          fetchedAt: payload.fetchedAt,
          savedAt: Date.now(),
        });
      } catch (error) {
        if (error?.name === "AbortError" || cancelled) return;
        setState((current) => ({
          ...current,
          stats: normalizeCodingStats(null, profiles),
          status: "fallback",
        }));
      }
    };

    load();

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [signature]);

  return state;
}

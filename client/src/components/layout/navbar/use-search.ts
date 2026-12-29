"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";

import { runMockSearch } from "./search-mock";
import type { SearchFilterType, SearchResponse } from "./types";

const RECENT_KEY = "gp-recent-searches";
const RECENT_EVENT = "gp:recent-searches-updated";
const MAX_RECENT = 5;
const MAX_QUERY = 80;

const EMPTY_RESPONSE: SearchResponse = {
  q: "",
  suggestions: [],
  groups: { productsServices: [], shop: [], projects: [] },
  total: 0,
};

const EMPTY_ARRAY: string[] = [];
let cachedRaw: string | null = null;
let cachedList: string[] = EMPTY_ARRAY;

function readRecentSnapshot(): string[] {
  if (typeof window === "undefined") return EMPTY_ARRAY;
  try {
    const raw = window.localStorage.getItem(RECENT_KEY);
    if (raw === cachedRaw) return cachedList;
    cachedRaw = raw;
    if (!raw) {
      cachedList = EMPTY_ARRAY;
      return cachedList;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      cachedList = EMPTY_ARRAY;
      return cachedList;
    }
    cachedList = parsed
      .filter((item): item is string => typeof item === "string")
      .map((s) => s.trim().slice(0, MAX_QUERY))
      .filter(Boolean)
      .slice(0, MAX_RECENT);
    return cachedList;
  } catch {
    return EMPTY_ARRAY;
  }
}

function subscribeRecent(cb: () => void) {
  window.addEventListener("storage", cb);
  window.addEventListener(RECENT_EVENT, cb);
  return () => {
    window.removeEventListener("storage", cb);
    window.removeEventListener(RECENT_EVENT, cb);
  };
}

function writeRecentSearches(items: string[]) {
  try {
    const next = JSON.stringify(items.slice(0, MAX_RECENT));
    window.localStorage.setItem(RECENT_KEY, next);
    cachedRaw = null;
    window.dispatchEvent(new Event(RECENT_EVENT));
  } catch {
    // Ignore storage quota/privacy errors
  }
}

export function useNavbarSearch(initialType: SearchFilterType = "all") {
  const [query, setQueryRaw] = useState("");
  const [filterType, setFilterType] = useState<SearchFilterType>(initialType);
  const [results, setResults] = useState<SearchResponse>(EMPTY_RESPONSE);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [retryTick, setRetryTick] = useState(0);

  const recent = useSyncExternalStore(
    subscribeRecent,
    readRecentSnapshot,
    () => EMPTY_ARRAY,
  );

  const abortRef = useRef<AbortController | null>(null);
  const loadTimerRef = useRef<number>(0);

  const setQuery = useCallback((next: string) => {
    const sliced = next.slice(0, MAX_QUERY);
    setQueryRaw(sliced);
    setActiveIndex(-1);
    if (sliced.trim().length < 2) {
      abortRef.current?.abort();
      window.clearTimeout(loadTimerRef.current);
      setLoading(false);
      setError(null);
      setResults(EMPTY_RESPONSE);
    }
  }, []);

  const saveRecent = useCallback((value: string) => {
    const trimmed = value.trim().slice(0, MAX_QUERY);
    if (trimmed.length < 2) return;
    const prev = readRecentSnapshot();
    const next = [
      trimmed,
      ...prev.filter((item) => item.toLowerCase() !== trimmed.toLowerCase()),
    ].slice(0, MAX_RECENT);
    writeRecentSearches(next);
  }, []);

  const removeRecent = useCallback((value: string) => {
    const prev = readRecentSnapshot();
    const next = prev.filter((item) => item !== value);
    writeRecentSearches(next);
  }, []);

  const retry = useCallback(() => {
    setRetryTick((n) => n + 1);
  }, []);

  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) return;

    const timer = window.setTimeout(async () => {
      abortRef.current?.abort();
      const ctrl = new AbortController();
      abortRef.current = ctrl;
      setError(null);

      // Show thin loading bar only if request takes > 300ms (no flash).
      window.clearTimeout(loadTimerRef.current);
      loadTimerRef.current = window.setTimeout(() => {
        if (!ctrl.signal.aborted) setLoading(true);
      }, 300);

      try {
        const params = new URLSearchParams({
          q: trimmed,
          type: filterType,
          limit: "8",
        });
        const res = await fetch(`/api/search?${params.toString()}`, {
          signal: ctrl.signal,
          headers: { Accept: "application/json" },
        });
        if (!res.ok) {
          // Until FastAPI /api/search exists (404), fall back cleanly to local mock.
          if (res.status === 404 || res.status === 501) {
            if (!ctrl.signal.aborted) {
              setResults(runMockSearch(trimmed, filterType, 8));
            }
            return;
          }
          throw new Error(`HTTP ${res.status}`);
        }
        const data = (await res.json()) as SearchResponse;
        if (!ctrl.signal.aborted) {
          setResults(data);
        }
      } catch (err) {
        if (ctrl.signal.aborted) return;
        // Network error / endpoint missing in local frontend dev -> mock fallback.
        if (err instanceof TypeError) {
          setResults(runMockSearch(trimmed, filterType, 8));
        } else {
          setError("Search is not working right now. Try again.");
        }
      } finally {
        window.clearTimeout(loadTimerRef.current);
        if (!ctrl.signal.aborted) setLoading(false);
      }
    }, 200);

    return () => {
      window.clearTimeout(timer);
      window.clearTimeout(loadTimerRef.current);
    };
  }, [query, filterType, retryTick]);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
      window.clearTimeout(loadTimerRef.current);
    };
  }, []);

  return {
    query,
    setQuery,
    filterType,
    setFilterType,
    results,
    loading,
    error,
    recent,
    saveRecent,
    removeRecent,
    activeIndex,
    setActiveIndex,
    retry,
    hasQuery: query.trim().length >= 2,
  };
}

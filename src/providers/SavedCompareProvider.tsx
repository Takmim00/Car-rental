"use client";

import axios from "axios";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { carolaToast } from "@/components/ui";
import { useAuth } from "@/providers/AuthProvider";

interface SavedCompareContextValue {
  savedIds: string[];
  compareIds: string[];
  toggleSave: (carId: string) => void;
  toggleCompare: (carId: string) => void;
  clearCompare: () => void;
}

const SavedCompareContext = createContext<SavedCompareContextValue>({
  savedIds: [],
  compareIds: [],
  toggleSave: () => {},
  toggleCompare: () => {},
  clearCompare: () => {},
});

const SAVED_STORAGE_KEY = "carola-saved-ids";
const COMPARE_STORAGE_KEY = "carola-compare-ids";

export function SavedCompareProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [compareIds, setCompareIds] = useState<string[]>([]);

  useEffect(() => {
    try {
      const s = JSON.parse(localStorage.getItem(SAVED_STORAGE_KEY) || "[]");
      if (Array.isArray(s)) setSavedIds(s.map(String));
      const c = JSON.parse(localStorage.getItem(COMPARE_STORAGE_KEY) || "[]");
      if (Array.isArray(c)) setCompareIds(c.map(String).slice(0, 3));
    } catch {
      // ignore storage errors
    }

    const onCompareEvent = () => {
      try {
        const c = JSON.parse(localStorage.getItem(COMPARE_STORAGE_KEY) || "[]");
        if (Array.isArray(c)) setCompareIds(c.map(String).slice(0, 3));
      } catch {
        // ignore
      }
    };
    const onSavedEvent = () => {
      try {
        const s = JSON.parse(localStorage.getItem(SAVED_STORAGE_KEY) || "[]");
        if (Array.isArray(s)) setSavedIds(s.map(String));
      } catch {
        // ignore
      }
    };

    window.addEventListener("carola-compare-change", onCompareEvent);
    window.addEventListener("carola-saved-change", onSavedEvent);
    return () => {
      window.removeEventListener("carola-compare-change", onCompareEvent);
      window.removeEventListener("carola-saved-change", onSavedEvent);
    };
  }, []);

  useEffect(() => {
    if (!user?.email) return;
    let active = true;
    axios
      .get<{ savedCarIds: string[] }>("/api/saved-cars")
      .then((res) => {
        if (!active) return;
        const serverIds = Array.isArray(res.data?.savedCarIds)
          ? res.data.savedCarIds
          : [];
        setSavedIds(serverIds);
        try {
          localStorage.setItem(SAVED_STORAGE_KEY, JSON.stringify(serverIds));
        } catch {
          // ignore
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [user?.email]);

  const toggleSave = useCallback(
    (carId: string) => {
      setSavedIds((prev) => {
        const next = prev.includes(carId)
          ? prev.filter((id) => id !== carId)
          : [...prev, carId];
        try {
          localStorage.setItem(SAVED_STORAGE_KEY, JSON.stringify(next));
        } catch {
          // ignore
        }
        return next;
      });

      if (user?.email) {
        axios
          .post<{ savedCarIds: string[]; saved: boolean }>("/api/saved-cars", {
            carId,
          })
          .then((res) => {
            if (Array.isArray(res.data?.savedCarIds)) {
              setSavedIds(res.data.savedCarIds);
              try {
                localStorage.setItem(
                  SAVED_STORAGE_KEY,
                  JSON.stringify(res.data.savedCarIds)
                );
              } catch {
                // ignore
              }
            }
            carolaToast.success(
              res.data.saved ? "Saved to your fleet" : "Removed from saved"
            );
          })
          .catch(() => {
            carolaToast.error("Failed to sync saved vehicle");
          });
      } else {
        carolaToast.success("Saved vehicles updated");
      }
    },
    [user?.email]
  );

  const toggleCompare = useCallback((carId: string) => {
    setCompareIds((prev) => {
      let next: string[];
      if (prev.includes(carId)) {
        next = prev.filter((id) => id !== carId);
        carolaToast.info("Removed from comparison");
      } else {
        if (prev.length >= 3) {
          carolaToast.info("Comparing up to 3 vehicles — oldest replaced");
        } else {
          carolaToast.success("Added to side-by-side comparison");
        }
        next = [...prev.slice(-2), carId];
      }
      try {
        localStorage.setItem(COMPARE_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  const clearCompare = useCallback(() => {
    setCompareIds([]);
    try {
      localStorage.removeItem(COMPARE_STORAGE_KEY);
    } catch {
      // ignore
    }
  }, []);

  return (
    <SavedCompareContext.Provider
      value={{
        savedIds,
        compareIds,
        toggleSave,
        toggleCompare,
        clearCompare,
      }}
    >
      {children}
    </SavedCompareContext.Provider>
  );
}

export function useSavedCompare() {
  return useContext(SavedCompareContext);
}

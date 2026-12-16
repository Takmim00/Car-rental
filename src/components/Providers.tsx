"use client";

import type { ReactNode } from "react";
import { Toaster } from "react-hot-toast";
import CompareTray from "@/components/fleet/CompareTray";
import AuthProvider from "@/providers/AuthProvider";
import { SavedCompareProvider } from "@/providers/SavedCompareProvider";
import { ThemeProvider } from "@/providers/ThemeProvider";

export default function Providers({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider>
      <AuthProvider>
        <SavedCompareProvider>
          {children}
          <CompareTray />
          <Toaster
            position="top-right"
            reverseOrder={false}
            toastOptions={{
              duration: 4200,
            }}
          />
        </SavedCompareProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}

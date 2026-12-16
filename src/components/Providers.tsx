"use client";

import type { ReactNode } from "react";
import { Toaster } from "react-hot-toast";
import AuthProvider from "@/providers/AuthProvider";
import { ThemeProvider } from "@/providers/ThemeProvider";

export default function Providers({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider>
      <AuthProvider>
        {children}
        <Toaster
          position="top-right"
          reverseOrder={false}
          toastOptions={{
            duration: 4200,
          }}
        />
      </AuthProvider>
    </ThemeProvider>
  );
}

"use client";

import type { ReactNode } from "react";
import { Toaster } from "react-hot-toast";
import AuthProvider from "@/providers/AuthProvider";

export default function Providers({ children }: { children: ReactNode }) {
  return (
    <AuthProvider>
      {children}
      <Toaster position="top-right" reverseOrder={false} />
    </AuthProvider>
  );
}

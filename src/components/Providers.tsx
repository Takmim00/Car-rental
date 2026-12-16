"use client";

import { MotionConfig } from "motion/react";
import type { ReactNode } from "react";
import { Toaster } from "react-hot-toast";
import SmoothScroll from "@/components/motion/SmoothScroll";
import AuthProvider from "@/providers/AuthProvider";

export default function Providers({ children }: { children: ReactNode }) {
  return (
    <MotionConfig reducedMotion="user">
      <AuthProvider>
        <SmoothScroll>{children}</SmoothScroll>
        <Toaster
          position="top-center"
          toastOptions={{
            style: {
              background: "#121215",
              color: "#F4EFE6",
              border: "1px solid rgba(255,255,255,0.08)",
              borderRadius: "999px",
              padding: "12px 20px",
              fontSize: "14px",
            },
            success: { iconTheme: { primary: "#C9A96E", secondary: "#070708" } },
          }}
        />
      </AuthProvider>
    </MotionConfig>
  );
}

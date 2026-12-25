/**
 * Translates Firebase Auth error codes into clear, friendly user-facing messages.
 */
export function getFriendlyAuthError(error: unknown, fallback = "Authentication failed. Please try again."): string {
  if (!error || typeof error !== "object") return fallback;

  const code = "code" in error ? String((error as { code?: unknown }).code || "") : "";
  const message = "message" in error ? String((error as { message?: unknown }).message || "") : "";

  switch (code) {
    case "auth/invalid-credential":
    case "auth/wrong-password":
    case "auth/user-not-found":
      return "Incorrect email or password. Please double-check and try again.";
    case "auth/invalid-email":
      return "Please enter a valid email address.";
    case "auth/email-already-in-use":
      return "An account with this email already exists. Try signing in instead.";
    case "auth/weak-password":
      return "Password is too weak. Use at least 6 characters with uppercase and lowercase letters.";
    case "auth/popup-closed-by-user":
    case "auth/cancelled-popup-request":
      return "Google sign-in popup was closed before completing.";
    case "auth/popup-blocked":
      return "Your browser blocked the sign-in popup. Please allow popups and retry.";
    case "auth/too-many-requests":
      return "Too many attempts. Please wait a moment before trying again.";
    case "auth/network-request-failed":
      return "Network connection error. Please check your internet and retry.";
    case "auth/user-disabled":
      return "This account has been disabled. Please contact Carola concierge.";
    default:
      if (message && !message.includes("Firebase:")) return message;
      return fallback;
  }
}

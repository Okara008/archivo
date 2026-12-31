import { useState } from "react";

export function useForgotPasswordViewModel() {
  const [email, setEmail] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  function submit() {
    const normalizedEmail = email.trim();
    if (!normalizedEmail) {
      setErrorMessage("Enter your email address.");
      return null;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      setErrorMessage("Enter a valid email address.");
      return null;
    }
    setErrorMessage(null);
    return normalizedEmail;
  }
  return { email, setEmail, errorMessage, submit };
}

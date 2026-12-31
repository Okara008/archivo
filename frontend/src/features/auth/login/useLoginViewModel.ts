import { useState } from "react";

/** Screen state and form behavior for the login feature. */
export function useLoginViewModel() {
  const [email, setEmailValue] = useState("");
  const [password, setPasswordValue] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  function setEmail(value: string) {
    setEmailValue(value);
    setErrorMessage(null);
  }

  function setPassword(value: string) {
    setPasswordValue(value);
    setErrorMessage(null);
  }

  async function submitLogin() {
    if (isSubmitting) return;

    if (!email.trim()) {
      setErrorMessage("Enter your email address.");
      return;
    }

    if (!password) {
      setErrorMessage("Enter your password.");
      return;
    }

    setIsSubmitting(true);
    try {
      // Replace this line with your real sign-in call, for example:
      // await authRepository.signIn(email.trim(), password);
      throw new Error("Sign in is not connected yet.");
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Something went wrong.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return {
    email,
    password,
    errorMessage,
    isSubmitting,
    setEmail,
    setPassword,
    submitLogin,
  };
}
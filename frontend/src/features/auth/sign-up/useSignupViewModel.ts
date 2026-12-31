import { useState } from "react";

/** Screen state and validation for account creation. */
export function useSignupViewModel() {
  const [fullName, setFullName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  function update(setter: (value: string) => void, value: string) {
    setter(value);
    setErrorMessage(null);
  }

  async function submitSignup() {
    if (isSubmitting) return;

    if (!fullName.trim()) {
      setErrorMessage("Enter your full name.");
      return;
    }
    if (!username.trim()) {
      setErrorMessage("Choose a username.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setErrorMessage("Enter a valid email address.");
      return;
    }
    if (password.length < 8 || !/[a-z]/i.test(password) || !/\d/.test(password)) {
      setErrorMessage("Use at least 8 characters with a letter and a number.");
      return;
    }

    setIsSubmitting(true);
    try {
      // Connect this to the auth service when account registration is available.
      throw new Error("Account creation is not connected yet.");
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Something went wrong.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return {
    fullName,
    username,
    email,
    password,
    errorMessage,
    isSubmitting,
    setFullName: (value: string) => update(setFullName, value),
    setUsername: (value: string) => update(setUsername, value),
    setEmail: (value: string) => update(setEmail, value),
    setPassword: (value: string) => update(setPassword, value),
    submitSignup,
  };
}

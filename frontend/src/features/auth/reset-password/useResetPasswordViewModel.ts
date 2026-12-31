import { useState } from "react";

export function useResetPasswordViewModel() {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  function submit() {
    if (password.length < 8 || !/[A-Za-z]/.test(password) || !/\d/.test(password)) {
      setErrorMessage("Use at least 8 characters with a letter and a number.");
      return false;
    }
    if (password !== confirmPassword) {
      setErrorMessage("Your passwords do not match.");
      return false;
    }
    setErrorMessage(null);
    return true;
  }
  return { password, setPassword, confirmPassword, setConfirmPassword, errorMessage, submit };
}

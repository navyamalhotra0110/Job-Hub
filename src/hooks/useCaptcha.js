import { useState, useCallback } from "react";

const CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

function createCaptchaCode() {
  let code = "";
  for (let i = 0; i < 5; i++) {
    code += CHARS[Math.floor(Math.random() * CHARS.length)];
  }
  return code;
}

export function useCaptcha() {
  const [captchaCode, setCaptchaCode] = useState(() => createCaptchaCode());
  const [userInput, setUserInput] = useState("");

  const refreshCaptcha = useCallback(() => {
    setCaptchaCode(createCaptchaCode());
    setUserInput("");
  }, []);

  const isCaptchaValid = useCallback(() => {
    return userInput.trim().toUpperCase() === captchaCode;
  }, [userInput, captchaCode]);

  return {
    captchaCode,
    userInput,
    setUserInput,
    refreshCaptcha,
    isCaptchaValid,
  };
}
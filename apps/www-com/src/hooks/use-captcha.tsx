import { useCallback, useState } from "react";

export const useCaptcha = () => {
  const [captchaTimer, setCaptchaTimer] = useState<number>(0);
  const startTimer = useCallback(() => {
    setCaptchaTimer(60);
    const timer = setInterval(() => {
      setCaptchaTimer((prev) => (prev > 0 ? prev - 1 : prev));
    }, 1000);
    setTimeout(() => {
      clearInterval(timer);
    }, 60000);
  }, []);
  return {
    captchaTimer,
    startTimer,
  };
};

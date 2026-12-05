import { useEffect, useState } from 'react';
import { getOfferEndTimestamp } from '../utils/storage.js';

function computeTimeLeft(endTimestamp) {
  const diff = Math.max(0, endTimestamp - Date.now());
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);

  return {
    days: String(days).padStart(2, '0'),
    hours: String(hours).padStart(2, '0'),
    minutes: String(minutes).padStart(2, '0'),
    seconds: String(seconds).padStart(2, '0'),
    expired: diff <= 0,
  };
}

export function useCountdown() {
  const [endTs] = useState(() => getOfferEndTimestamp());
  const [timeLeft, setTimeLeft] = useState(() => computeTimeLeft(endTs));

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(computeTimeLeft(endTs));
    }, 1000);
    return () => clearInterval(timer);
  }, [endTs]);

  return timeLeft;
}

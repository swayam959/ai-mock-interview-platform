import { useState, useEffect, useRef, useCallback } from 'react';

interface PoseMetrics {
  postureScore: number;
  eyeContactScore: number;
  gestureScore: number;
  overallScore: number;
  feedback: string;
}

export const usePoseDetection = (isActive: boolean): PoseMetrics => {
  const [metrics, setMetrics] = useState<PoseMetrics>({
    postureScore: 75,
    eyeContactScore: 70,
    gestureScore: 65,
    overallScore: 70,
    feedback: 'Maintain upright posture and look at the camera',
  });

  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const frameRef = useRef(0);

  const generateSimulatedMetrics = useCallback((): PoseMetrics => {
    frameRef.current += 1;

    // Simulate realistic fluctuating scores
    const base = 70;
    const noise = () => (Math.random() - 0.5) * 10;
    const trend = Math.sin(frameRef.current / 20) * 5;

    const postureScore = Math.max(40, Math.min(95, base + trend + noise()));
    const eyeContactScore = Math.max(40, Math.min(95, base + 3 + trend + noise()));
    const gestureScore = Math.max(40, Math.min(95, base - 5 + trend + noise()));
    const overallScore = Math.round((postureScore + eyeContactScore + gestureScore) / 3);

    let feedback = '';
    if (postureScore < 60) feedback = 'Sit up straight and maintain better posture';
    else if (eyeContactScore < 60) feedback = 'Look directly at the camera for better eye contact';
    else if (gestureScore < 60) feedback = 'Use natural hand gestures while speaking';
    else feedback = 'Good body language! Keep it up';

    return {
      postureScore: Math.round(postureScore),
      eyeContactScore: Math.round(eyeContactScore),
      gestureScore: Math.round(gestureScore),
      overallScore,
      feedback,
    };
  }, []);

  useEffect(() => {
    if (isActive) {
      intervalRef.current = setInterval(() => {
        setMetrics(generateSimulatedMetrics());
      }, 2000);
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isActive, generateSimulatedMetrics]);

  return metrics;
};

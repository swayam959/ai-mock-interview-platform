import { useEffect, useRef } from 'react';
import { Camera, CameraOff } from 'lucide-react';
import { useWebcam } from '../../hooks/useWebcam';

interface Props {
  onStreamReady?: (stream: MediaStream) => void;
}

export default function WebcamAnalysis({ onStreamReady }: Props) {
  const { videoRef, isActive, error, startWebcam, stopWebcam } = useWebcam();
  const hasStarted = useRef(false);

  useEffect(() => {
    if (!hasStarted.current) {
      hasStarted.current = true;
      startWebcam().then(() => {
        if (videoRef.current?.srcObject && onStreamReady) {
          onStreamReady(videoRef.current.srcObject as MediaStream);
        }
      });
    }
    return () => {
      stopWebcam();
    };
  }, []);

  return (
    <div className="relative w-full aspect-video bg-gray-900 rounded-2xl overflow-hidden">
      {isActive ? (
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className="w-full h-full object-cover scale-x-[-1]"
        />
      ) : (
        <div className="w-full h-full flex flex-col items-center justify-center text-gray-500 gap-3">
          <CameraOff className="w-12 h-12" />
          <p className="text-sm">{error || 'Camera not available'}</p>
        </div>
      )}

      {/* Overlay indicators */}
      {isActive && (
        <>
          <div className="absolute top-3 left-3 flex items-center gap-1.5 bg-black/60 rounded-full px-3 py-1.5">
            <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
            <span className="text-xs text-white font-medium">LIVE</span>
          </div>
          <div className="absolute top-3 right-3 p-1.5 bg-black/60 rounded-full">
            <Camera className="w-4 h-4 text-white" />
          </div>
        </>
      )}
    </div>
  );
}

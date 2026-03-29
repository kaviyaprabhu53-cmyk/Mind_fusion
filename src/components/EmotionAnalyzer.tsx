import React, { useState, useRef, useEffect } from "react";
import { Camera, Upload, RefreshCcw, Smile, Frown, Meh, AlertCircle, CheckCircle, X } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { analyzeEmotionFromImage } from "../lib/gemini";
import { EmotionResult } from "../types";
import { cn } from "../lib/utils";

interface EmotionAnalyzerProps {
  onResult: (result: EmotionResult) => void;
}

export default function EmotionAnalyzer({ onResult }: EmotionAnalyzerProps) {
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [isLiveMode, setIsLiveMode] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [result, setResult] = useState<EmotionResult | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const analysisIntervalRef = useRef<NodeJS.Timeout | null>(null);

  const startCamera = async () => {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      alert("Your browser does not support camera access or it is blocked by security settings.");
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { 
          facingMode: "user",
          width: { ideal: 1280 },
          height: { ideal: 720 }
        } 
      });
      streamRef.current = stream;
      setIsCameraActive(true);
      setCapturedImage(null);
      setResult(null);
    } catch (err) {
      console.error("Error accessing camera:", err);
      if (err instanceof Error && (err.name === "NotAllowedError" || err.name === "PermissionDeniedError")) {
        alert("Camera access was denied. Please allow camera permissions in your browser settings.");
      } else {
        alert("Could not access camera. Please ensure no other app is using it and try again.");
      }
    }
  };

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isCameraActive && streamRef.current) {
      // Use an interval to check for videoRef.current availability 
      // as conditional rendering might delay its attachment
      interval = setInterval(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = streamRef.current;
          clearInterval(interval);
        }
      }, 100);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isCameraActive]);

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (analysisIntervalRef.current) {
      clearInterval(analysisIntervalRef.current);
      analysisIntervalRef.current = null;
    }
    setIsCameraActive(false);
    setIsLiveMode(false);
  };

  const toggleLiveMode = () => {
    if (!isLiveMode) {
      setIsLiveMode(true);
      setCapturedImage(null);
      // Start continuous analysis
      analysisIntervalRef.current = setInterval(() => {
        if (videoRef.current && !isAnalyzing) {
          captureAndAnalyze();
        }
      }, 5000); // Analyze every 5 seconds for real-time feel without hitting limits
    } else {
      setIsLiveMode(false);
      if (analysisIntervalRef.current) {
        clearInterval(analysisIntervalRef.current);
        analysisIntervalRef.current = null;
      }
    }
  };

  const captureAndAnalyze = () => {
    if (videoRef.current && canvasRef.current) {
      const context = canvasRef.current.getContext("2d");
      if (context) {
        canvasRef.current.width = videoRef.current.videoWidth;
        canvasRef.current.height = videoRef.current.videoHeight;
        context.drawImage(videoRef.current, 0, 0);
        const dataUrl = canvasRef.current.toDataURL("image/jpeg");
        if (!isLiveMode) setCapturedImage(dataUrl);
        analyzeImage(dataUrl.split(",")[1]);
      }
    }
  };

  const captureFrame = () => {
    setIsLiveMode(false);
    if (analysisIntervalRef.current) {
      clearInterval(analysisIntervalRef.current);
      analysisIntervalRef.current = null;
    }
    captureAndAnalyze();
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const dataUrl = event.target?.result as string;
        setCapturedImage(dataUrl);
        analyzeImage(dataUrl.split(",")[1]);
      };
      reader.readAsDataURL(file);
    }
  };

  const analyzeImage = async (base64: string) => {
    setIsAnalyzing(true);
    try {
      const responseStr = await analyzeEmotionFromImage(base64);
      const parsed = JSON.parse(responseStr);
      const emotionResult: EmotionResult = {
        emotion: parsed.emotion,
        explanation: parsed.explanation,
        timestamp: new Date().toISOString(),
      };
      setResult(emotionResult);
      onResult(emotionResult);
    } catch (err) {
      console.error("Error analyzing emotion:", err);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const reset = () => {
    setCapturedImage(null);
    setResult(null);
    if (!isCameraActive) startCamera();
  };

  useEffect(() => {
    return () => stopCamera();
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h2 className="text-2xl font-bold text-gray-900">Facial Emotion Detection</h2>
        <div className="flex flex-wrap gap-2">
          {!isCameraActive && !capturedImage ? (
            <button
              onClick={startCamera}
              className="flex items-center gap-2 px-4 py-2 bg-sage-600 text-white rounded-lg hover:bg-sage-700 transition-colors"
            >
              <Camera size={18} />
              Start Camera
            </button>
          ) : isCameraActive && (
            <button
              onClick={stopCamera}
              className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
            >
              <X size={18} />
              Stop Camera
            </button>
          )}
          {isCameraActive && (
            <button
              onClick={toggleLiveMode}
              className={cn(
                "flex items-center gap-2 px-4 py-2 rounded-lg transition-colors",
                isLiveMode 
                  ? "bg-blue-600 text-white hover:bg-blue-700" 
                  : "bg-white border border-gray-300 text-gray-700 hover:bg-gray-50"
              )}
            >
              <RefreshCcw size={18} className={isLiveMode ? "animate-spin" : ""} />
              {isLiveMode ? "Live Mode: ON" : "Start Live Mode"}
            </button>
          )}
          <label className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 cursor-pointer transition-colors">
            <Upload size={18} />
            Upload Image
            <input type="file" className="hidden" accept="image/*" onChange={handleFileUpload} />
          </label>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="relative aspect-video bg-gray-100 rounded-2xl overflow-hidden border-2 border-dashed border-gray-300 flex items-center justify-center">
          {isCameraActive && !capturedImage && (
            <>
              <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover" />
              <button
                onClick={captureFrame}
                className="absolute bottom-6 left-1/2 -translate-x-1/2 w-16 h-16 bg-white rounded-full border-4 border-sage-600 flex items-center justify-center shadow-lg hover:scale-110 transition-transform"
              >
                <div className="w-12 h-12 bg-sage-600 rounded-full" />
              </button>
            </>
          )}
          {capturedImage && (
            <img src={capturedImage} alt="Captured" className="w-full h-full object-cover" />
          )}
          {!isCameraActive && !capturedImage && (
            <div className="text-center p-8">
              <Camera size={48} className="mx-auto text-gray-400 mb-4" />
              <p className="text-gray-500">Webcam feed will appear here. Start camera to begin real-time analysis.</p>
            </div>
          )}
          {isAnalyzing && (
            <div className="absolute inset-0 bg-black/40 backdrop-blur-sm flex flex-col items-center justify-center text-white">
              <RefreshCcw className="animate-spin mb-4" size={48} />
              <p className="font-medium">Analyzing facial expressions...</p>
            </div>
          )}
        </div>

        <div className="space-y-6">
          <AnimatePresence mode="wait">
            {result ? (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm space-y-4"
              >
                <div className="flex items-center gap-4">
                  <div className={cn(
                    "w-12 h-12 rounded-full flex items-center justify-center",
                    result.emotion.toLowerCase() === "happiness" ? "bg-green-100 text-green-600" :
                    result.emotion.toLowerCase() === "sadness" ? "bg-blue-100 text-blue-600" :
                    result.emotion.toLowerCase() === "anger" ? "bg-red-100 text-red-600" :
                    result.emotion.toLowerCase() === "fear" ? "bg-purple-100 text-purple-600" :
                    "bg-gray-100 text-gray-600"
                  )}>
                    {result.emotion.toLowerCase() === "happiness" ? <Smile size={24} /> :
                     result.emotion.toLowerCase() === "sadness" ? <Frown size={24} /> :
                     <Meh size={24} />}
                  </div>
                  <div>
                    <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wider">Detected Emotion</h3>
                    <p className="text-2xl font-bold text-gray-900 capitalize">{result.emotion}</p>
                  </div>
                </div>

                <div className="p-4 bg-gray-50 rounded-xl border border-gray-100">
                  <h4 className="text-sm font-semibold text-gray-700 mb-1">Analysis Summary</h4>
                  <p className="text-gray-600 leading-relaxed">{result.explanation}</p>
                </div>

                <button
                  onClick={reset}
                  className="w-full flex items-center justify-center gap-2 py-3 bg-gray-900 text-white rounded-xl hover:bg-gray-800 transition-colors"
                >
                  <RefreshCcw size={18} />
                  New Analysis
                </button>
              </motion.div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-center p-8 border-2 border-dashed border-gray-200 rounded-2xl">
                <AlertCircle size={48} className="text-gray-300 mb-4" />
                <p className="text-gray-500 font-medium">No analysis data available</p>
                <p className="text-sm text-gray-400 mt-1">Capture or upload an image to see results here</p>
              </div>
            )}
          </AnimatePresence>
        </div>
      </div>
      <canvas ref={canvasRef} className="hidden" />
    </div>
  );
}

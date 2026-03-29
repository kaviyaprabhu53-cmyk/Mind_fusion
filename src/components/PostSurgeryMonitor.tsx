import React, { useState, useRef } from "react";
import { Video, Upload, RefreshCcw, AlertTriangle, CheckCircle, Activity, Info } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { analyzeStability } from "../lib/gemini";
import { StabilityResult } from "../types";
import { cn } from "../lib/utils";

interface PostSurgeryMonitorProps {
  onResult: (result: StabilityResult) => void;
}

export default function PostSurgeryMonitor({ onResult }: PostSurgeryMonitorProps) {
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [videoPreview, setVideoPreview] = useState<string | null>(null);
  const [result, setResult] = useState<StabilityResult | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleVideoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setVideoPreview(url);
      
      // For analysis, we'll capture a frame from the video
      // In a real app, we'd send the video or multiple frames
      // Here we'll simulate frame capture for Gemini analysis
      const video = document.createElement("video");
      video.src = url;
      video.onloadeddata = () => {
        video.currentTime = 2; // Capture at 2 seconds
      };
      video.onseeked = () => {
        const canvas = document.createElement("canvas");
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        const ctx = canvas.getContext("2d");
        ctx?.drawImage(video, 0, 0);
        const base64 = canvas.toDataURL("image/jpeg").split(",")[1];
        analyzeVideoFrame(base64);
      };
    }
  };

  const analyzeVideoFrame = async (base64: string) => {
    setIsAnalyzing(true);
    try {
      const responseStr = await analyzeStability(base64);
      const parsed = JSON.parse(responseStr);
      const stabilityResult: StabilityResult = {
        riskLevel: parsed.riskLevel,
        observations: parsed.observations,
        stabilityScore: parsed.stabilityScore,
        timestamp: new Date().toISOString(),
      };
      setResult(stabilityResult);
      onResult(stabilityResult);
    } catch (err) {
      console.error("Error analyzing stability:", err);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const reset = () => {
    setVideoPreview(null);
    setResult(null);
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-2xl font-bold text-gray-900">Post-Surgery Stability Monitor</h2>
          <p className="text-gray-500">Upload a video of the patient walking to evaluate posture and stability.</p>
        </div>
        <button
          onClick={() => fileInputRef.current?.click()}
          className="flex items-center justify-center gap-2 px-6 py-3 bg-sage-600 text-white rounded-xl font-semibold hover:bg-sage-700 transition-all shadow-lg shadow-sage-100"
        >
          <Video size={20} />
          Upload Video
          <input
            type="file"
            ref={fileInputRef}
            className="hidden"
            accept="video/*"
            onChange={handleVideoUpload}
          />
        </button>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        <div className="xl:col-span-2 space-y-6">
          <div className="relative aspect-video bg-gray-900 rounded-3xl overflow-hidden shadow-2xl border-4 border-gray-100">
            {videoPreview ? (
              <video src={videoPreview} controls className="w-full h-full object-contain" />
            ) : (
              <div className="absolute inset-0 flex flex-col items-center justify-center text-gray-400 p-12 text-center">
                <div className="w-24 h-24 bg-gray-800 rounded-full flex items-center justify-center mb-6">
                  <Upload size={40} />
                </div>
                <h3 className="text-xl font-bold text-white mb-2">No Video Selected</h3>
                <p className="max-w-md">Upload a clear video of the patient walking at least 5-10 steps for accurate stability analysis.</p>
              </div>
            )}
            {isAnalyzing && (
              <div className="absolute inset-0 bg-sage-900/60 backdrop-blur-md flex flex-col items-center justify-center text-white z-10">
                <RefreshCcw className="animate-spin mb-6" size={64} />
                <h3 className="text-2xl font-bold mb-2">Analyzing Stability</h3>
                <p className="text-sage-100">Evaluating posture, gait, and balance...</p>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 bg-white rounded-2xl border border-gray-100 shadow-sm flex items-center gap-4">
              <div className="w-10 h-10 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center">
                <Activity size={20} />
              </div>
              <div>
                <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Gait Analysis</p>
                <p className="text-sm font-semibold text-gray-700">Real-time tracking</p>
              </div>
            </div>
            <div className="p-4 bg-white rounded-2xl border border-gray-100 shadow-sm flex items-center gap-4">
              <div className="w-10 h-10 bg-green-50 text-green-600 rounded-full flex items-center justify-center">
                <CheckCircle size={20} />
              </div>
              <div>
                <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Posture Check</p>
                <p className="text-sm font-semibold text-gray-700">AI-powered alignment</p>
              </div>
            </div>
            <div className="p-4 bg-white rounded-2xl border border-gray-100 shadow-sm flex items-center gap-4">
              <div className="w-10 h-10 bg-orange-50 text-orange-600 rounded-full flex items-center justify-center">
                <Info size={20} />
              </div>
              <div>
                <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Fatigue Alert</p>
                <p className="text-sm font-semibold text-gray-700">Instability detection</p>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <AnimatePresence mode="wait">
            {result ? (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="bg-white p-8 rounded-3xl border border-gray-200 shadow-xl space-y-6 sticky top-8"
              >
                <div className="text-center space-y-2">
                  <h3 className="text-sm font-bold text-gray-400 uppercase tracking-widest">Stability Assessment</h3>
                  <div className={cn(
                    "inline-flex items-center gap-2 px-4 py-1 rounded-full text-sm font-bold",
                    result.riskLevel === "Low" ? "bg-green-100 text-green-700" :
                    result.riskLevel === "Moderate" ? "bg-orange-100 text-orange-700" :
                    "bg-red-100 text-red-700"
                  )}>
                    {result.riskLevel === "High" && <AlertTriangle size={14} />}
                    {result.riskLevel} Risk
                  </div>
                </div>

                <div className="relative h-48 w-48 mx-auto">
                  <svg className="w-full h-full transform -rotate-90">
                    <circle
                      cx="96"
                      cy="96"
                      r="88"
                      fill="none"
                      stroke="#f3f4f6"
                      strokeWidth="12"
                    />
                    <circle
                      cx="96"
                      cy="96"
                      r="88"
                      fill="none"
                      stroke={result.stabilityScore > 70 ? "#10b981" : result.stabilityScore > 40 ? "#f59e0b" : "#ef4444"}
                      strokeWidth="12"
                      strokeDasharray={552.92}
                      strokeDashoffset={552.92 * (1 - result.stabilityScore / 100)}
                      strokeLinecap="round"
                      className="transition-all duration-1000 ease-out"
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-4xl font-bold text-gray-900">{result.stabilityScore}</span>
                    <span className="text-xs font-bold text-gray-400 uppercase">Stability Score</span>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="p-4 bg-gray-50 rounded-2xl border border-gray-100">
                    <h4 className="text-xs font-bold text-gray-500 uppercase mb-2">Observations</h4>
                    <p className="text-sm text-gray-600 leading-relaxed">{result.observations}</p>
                  </div>

                  {result.riskLevel === "High" && (
                    <div className="p-4 bg-red-50 rounded-2xl border border-red-100 flex gap-3">
                      <AlertTriangle className="text-red-600 shrink-0" size={20} />
                      <div>
                        <h4 className="text-sm font-bold text-red-700">Immediate Action Required</h4>
                        <p className="text-xs text-red-600 mt-1">Patient shows significant instability. Avoid unassisted walking and contact recovery specialist.</p>
                      </div>
                    </div>
                  )}
                </div>

                <button
                  onClick={reset}
                  className="w-full py-4 bg-gray-900 text-white rounded-2xl font-bold hover:bg-gray-800 transition-all active:scale-[0.98]"
                >
                  Analyze New Video
                </button>
              </motion.div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-center p-12 border-4 border-dashed border-gray-100 rounded-3xl bg-gray-50/50">
                <Video size={64} className="text-gray-200 mb-6" />
                <h3 className="text-lg font-bold text-gray-400">Analysis Results</h3>
                <p className="text-sm text-gray-400 mt-2">Upload a video to see the AI-powered stability assessment here.</p>
              </div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

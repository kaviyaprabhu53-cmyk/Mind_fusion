import React, { useState, useRef, useEffect } from "react";
import { Mic, Square, RefreshCcw, Smile, Frown, Meh, AlertCircle, Play, Pause, Volume2 } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { analyzeEmotionFromAudio } from "../lib/gemini";
import { VoiceEmotionResult } from "../types";
import { cn } from "../lib/utils";

interface VoiceAnalyzerProps {
  onResult: (result: VoiceEmotionResult) => void;
}

export default function VoiceAnalyzer({ onResult }: VoiceAnalyzerProps) {
  const [isRecording, setIsRecording] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [result, setResult] = useState<VoiceEmotionResult | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: "audio/webm" });
        const url = URL.createObjectURL(audioBlob);
        setAudioBlob(audioBlob);
        setAudioUrl(url);
        analyzeAudio(audioBlob);
      };

      mediaRecorder.start();
      setIsRecording(true);
      setRecordingTime(0);
      timerRef.current = setInterval(() => {
        setRecordingTime((prev) => prev + 1);
      }, 1000);
    } catch (err) {
      console.error("Error accessing microphone:", err);
      alert("Could not access microphone. Please check permissions.");
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      mediaRecorderRef.current.stream.getTracks().forEach((track) => track.stop());
      setIsRecording(false);
      if (timerRef.current) clearInterval(timerRef.current);
    }
  };

  const analyzeAudio = async (blob: Blob) => {
    setIsAnalyzing(true);
    try {
      const reader = new FileReader();
      reader.readAsDataURL(blob);
      reader.onloadend = async () => {
        const base64 = (reader.result as string).split(",")[1];
        const responseStr = await analyzeEmotionFromAudio(base64, blob.type);
        const parsed = JSON.parse(responseStr);
        const voiceResult: VoiceEmotionResult = {
          emotion: parsed.emotion,
          explanation: parsed.explanation,
          vocalCues: parsed.vocalCues,
          timestamp: new Date().toISOString(),
        };
        setResult(voiceResult);
        onResult(voiceResult);
        setIsAnalyzing(false);
      };
    } catch (err) {
      console.error("Error analyzing audio:", err);
      setIsAnalyzing(false);
    }
  };

  const togglePlayback = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
      } else {
        audioRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  const reset = () => {
    setAudioBlob(null);
    setAudioUrl(null);
    setResult(null);
    setRecordingTime(0);
  };

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-2xl font-bold text-gray-900">Voice Emotion Analysis</h2>
          <p className="text-gray-500">Record your voice to analyze emotional tone through vocal cues.</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-3 py-1 bg-sage-50 text-sage-600 rounded-lg text-[10px] font-bold uppercase tracking-widest">
            <div className="w-2 h-2 bg-sage-500 rounded-full animate-pulse" />
            AI Voice Ready
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white p-8 rounded-3xl border border-gray-200 shadow-xl flex flex-col items-center justify-center space-y-8 min-h-[400px]">
          <div className="relative">
            <AnimatePresence mode="wait">
              {isRecording ? (
                <motion.div
                  key="recording"
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.8, opacity: 0 }}
                  className="flex flex-col items-center"
                >
                  <div className="w-32 h-32 bg-red-100 rounded-full flex items-center justify-center relative">
                    <motion.div
                      animate={{ scale: [1, 1.2, 1] }}
                      transition={{ repeat: Infinity, duration: 1.5 }}
                      className="absolute inset-0 bg-red-200 rounded-full opacity-50"
                    />
                    <Mic size={48} className="text-red-600 relative z-10" />
                  </div>
                  <div className="mt-6 text-2xl font-bold text-gray-900 tabular-nums">
                    {formatTime(recordingTime)}
                  </div>
                  <p className="text-red-500 font-bold uppercase tracking-widest text-xs mt-2">Recording...</p>
                </motion.div>
              ) : audioUrl ? (
                <motion.div
                  key="preview"
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="flex flex-col items-center"
                >
                  <div className="w-32 h-32 bg-sage-100 rounded-full flex items-center justify-center">
                    <Volume2 size={48} className="text-sage-600" />
                  </div>
                  <div className="mt-6 flex items-center gap-4">
                    <button
                      onClick={togglePlayback}
                      className="w-12 h-12 bg-sage-600 text-white rounded-full flex items-center justify-center hover:bg-sage-700 transition-all"
                    >
                      {isPlaying ? <Pause size={24} /> : <Play size={24} className="ml-1" />}
                    </button>
                    <audio
                      ref={audioRef}
                      src={audioUrl}
                      onEnded={() => setIsPlaying(false)}
                      className="hidden"
                    />
                    <button
                      onClick={reset}
                      className="w-12 h-12 bg-gray-100 text-gray-600 rounded-full flex items-center justify-center hover:bg-gray-200 transition-all"
                    >
                      <RefreshCcw size={24} />
                    </button>
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="idle"
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="flex flex-col items-center"
                >
                  <div className="w-32 h-32 bg-gray-100 rounded-full flex items-center justify-center">
                    <Mic size={48} className="text-gray-400" />
                  </div>
                  <p className="mt-6 text-gray-500 font-medium">Click to start recording</p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {!audioUrl && (
            <button
              onClick={isRecording ? stopRecording : startRecording}
              className={cn(
                "px-12 py-4 rounded-2xl font-bold text-lg transition-all shadow-lg active:scale-95",
                isRecording 
                  ? "bg-red-600 text-white hover:bg-red-700 shadow-red-100" 
                  : "bg-sage-600 text-white hover:bg-sage-700 shadow-sage-100"
              )}
            >
              <div className="flex items-center gap-3">
                {isRecording ? <Square size={24} /> : <Mic size={24} />}
                {isRecording ? "Stop Recording" : "Start Recording"}
              </div>
            </button>
          )}

          {isAnalyzing && (
            <div className="flex flex-col items-center gap-3 text-sage-600">
              <RefreshCcw className="animate-spin" size={32} />
              <p className="font-bold uppercase tracking-widest text-xs">Analyzing Vocal Cues...</p>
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
                className="bg-white p-8 rounded-3xl border border-gray-200 shadow-xl space-y-6"
              >
                <div className="flex items-center gap-6">
                  <div className={cn(
                    "w-16 h-16 rounded-2xl flex items-center justify-center shadow-sm",
                    result.emotion.toLowerCase() === "happiness" ? "bg-green-100 text-green-600" :
                    result.emotion.toLowerCase() === "sadness" ? "bg-blue-100 text-blue-600" :
                    result.emotion.toLowerCase() === "anger" ? "bg-red-100 text-red-600" :
                    result.emotion.toLowerCase() === "fear" ? "bg-purple-100 text-purple-600" :
                    "bg-gray-100 text-gray-600"
                  )}>
                    {result.emotion.toLowerCase() === "happiness" ? <Smile size={32} /> :
                     result.emotion.toLowerCase() === "sadness" ? <Frown size={32} /> :
                     <Meh size={32} />}
                  </div>
                  <div>
                    <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest">Detected Emotion</h3>
                    <p className="text-3xl font-bold text-gray-900 capitalize">{result.emotion}</p>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="p-5 bg-gray-50 rounded-2xl border border-gray-100">
                    <h4 className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-2">Vocal Analysis</h4>
                    <p className="text-gray-700 leading-relaxed font-medium">{result.explanation}</p>
                  </div>

                  <div className="p-5 bg-sage-50 rounded-2xl border border-sage-100">
                    <h4 className="text-xs font-bold text-sage-500 uppercase tracking-widest mb-2">Vocal Cues</h4>
                    <p className="text-sage-900 leading-relaxed italic">"{result.vocalCues}"</p>
                  </div>
                </div>

                <button
                  onClick={reset}
                  className="w-full py-4 bg-gray-900 text-white rounded-2xl font-bold hover:bg-gray-800 transition-all"
                >
                  New Voice Analysis
                </button>
              </motion.div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-center p-12 border-4 border-dashed border-gray-100 rounded-3xl bg-gray-50/50">
                <Mic size={64} className="text-gray-200 mb-6" />
                <h3 className="text-lg font-bold text-gray-400">Analysis Results</h3>
                <p className="text-sm text-gray-400 mt-2">Record your voice to see the AI-powered emotional assessment here.</p>
              </div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

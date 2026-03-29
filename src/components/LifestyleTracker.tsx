import React, { useState } from "react";
import { Moon, Monitor, Utensils, Activity, Save, CheckCircle, Droplets, Smile, Users, ZapOff } from "lucide-react";
import { motion } from "motion/react";
import { LifestyleData } from "../types";

interface LifestyleTrackerProps {
  onSave: (data: LifestyleData) => void;
}

export default function LifestyleTracker({ onSave }: LifestyleTrackerProps) {
  const [formData, setFormData] = useState<LifestyleData>({
    sleepHours: 7,
    screenTime: 4,
    dietQuality: 70,
    activityLevel: 50,
    waterIntake: 2,
    mood: 75,
    socialInteraction: 60,
    stressLevel: 30,
    timestamp: new Date().toISOString(),
  });
  const [isSaved, setIsSaved] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({ ...formData, timestamp: new Date().toISOString() });
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 3000);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="text-center space-y-2">
        <h2 className="text-3xl font-bold text-gray-900">Lifestyle Tracker</h2>
        <p className="text-gray-500">Log your daily habits to assess your mental health risk and recovery progress.</p>
      </div>

      <form onSubmit={handleSubmit} className="bg-white p-4 sm:p-8 rounded-3xl border border-gray-200 shadow-xl space-y-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-12 gap-y-8">
          {/* Sleep */}
          <div className="space-y-4">
            <label className="flex items-center gap-2 text-sm font-semibold text-gray-700">
              <Moon size={18} className="text-sage-500" />
              Sleep Duration (Hours)
            </label>
            <input
              type="range"
              min="0"
              max="15"
              step="0.5"
              value={formData.sleepHours}
              onChange={(e) => setFormData({ ...formData, sleepHours: parseFloat(e.target.value) })}
              className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-sage-600"
            />
            <div className="flex justify-between text-sm text-gray-500 font-medium">
              <span>0h</span>
              <span className="text-sage-600 font-bold">{formData.sleepHours}h</span>
              <span>15h</span>
            </div>
          </div>

          {/* Screen Time */}
          <div className="space-y-4">
            <label className="flex items-center gap-2 text-sm font-semibold text-gray-700">
              <Monitor size={18} className="text-blue-500" />
              Screen Time (Hours)
            </label>
            <input
              type="range"
              min="0"
              max="24"
              step="0.5"
              value={formData.screenTime}
              onChange={(e) => setFormData({ ...formData, screenTime: parseFloat(e.target.value) })}
              className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
            />
            <div className="flex justify-between text-sm text-gray-500 font-medium">
              <span>0h</span>
              <span className="text-blue-600 font-bold">{formData.screenTime}h</span>
              <span>24h</span>
            </div>
          </div>

          {/* Diet */}
          <div className="space-y-4">
            <label className="flex items-center gap-2 text-sm font-semibold text-gray-700">
              <Utensils size={18} className="text-green-500" />
              Diet Quality (%)
            </label>
            <input
              type="range"
              min="0"
              max="100"
              value={formData.dietQuality}
              onChange={(e) => setFormData({ ...formData, dietQuality: parseInt(e.target.value) })}
              className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-green-600"
            />
            <div className="flex justify-between text-sm text-gray-500 font-medium">
              <span>Poor</span>
              <span className="text-green-600 font-bold">{formData.dietQuality}%</span>
              <span>Excellent</span>
            </div>
          </div>

          {/* Activity */}
          <div className="space-y-4">
            <label className="flex items-center gap-2 text-sm font-semibold text-gray-700">
              <Activity size={18} className="text-red-500" />
              Activity Level (%)
            </label>
            <input
              type="range"
              min="0"
              max="100"
              value={formData.activityLevel}
              onChange={(e) => setFormData({ ...formData, activityLevel: parseInt(e.target.value) })}
              className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-red-600"
            />
            <div className="flex justify-between text-sm text-gray-500 font-medium">
              <span>Sedentary</span>
              <span className="text-red-600 font-bold">{formData.activityLevel}%</span>
              <span>Active</span>
            </div>
          </div>

          {/* Water Intake */}
          <div className="space-y-4">
            <label className="flex items-center gap-2 text-sm font-semibold text-gray-700">
              <Droplets size={18} className="text-cyan-500" />
              Water Intake (Liters)
            </label>
            <input
              type="range"
              min="0"
              max="8"
              step="0.1"
              value={formData.waterIntake}
              onChange={(e) => setFormData({ ...formData, waterIntake: parseFloat(e.target.value) })}
              className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-cyan-600"
            />
            <div className="flex justify-between text-sm text-gray-500 font-medium">
              <span>0L</span>
              <span className="text-cyan-600 font-bold">{formData.waterIntake}L</span>
              <span>8L</span>
            </div>
          </div>

          {/* Mood */}
          <div className="space-y-4">
            <label className="flex items-center gap-2 text-sm font-semibold text-gray-700">
              <Smile size={18} className="text-yellow-500" />
              Overall Mood (%)
            </label>
            <input
              type="range"
              min="0"
              max="100"
              value={formData.mood}
              onChange={(e) => setFormData({ ...formData, mood: parseInt(e.target.value) })}
              className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-yellow-600"
            />
            <div className="flex justify-between text-sm text-gray-500 font-medium">
              <span>Low</span>
              <span className="text-yellow-600 font-bold">{formData.mood}%</span>
              <span>High</span>
            </div>
          </div>

          {/* Social Interaction */}
          <div className="space-y-4">
            <label className="flex items-center gap-2 text-sm font-semibold text-gray-700">
              <Users size={18} className="text-purple-500" />
              Social Interaction (%)
            </label>
            <input
              type="range"
              min="0"
              max="100"
              value={formData.socialInteraction}
              onChange={(e) => setFormData({ ...formData, socialInteraction: parseInt(e.target.value) })}
              className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-purple-600"
            />
            <div className="flex justify-between text-sm text-gray-500 font-medium">
              <span>Isolated</span>
              <span className="text-purple-600 font-bold">{formData.socialInteraction}%</span>
              <span>Social</span>
            </div>
          </div>

          {/* Stress Level */}
          <div className="space-y-4">
            <label className="flex items-center gap-2 text-sm font-semibold text-gray-700">
              <ZapOff size={18} className="text-orange-500" />
              Stress Level (%)
            </label>
            <input
              type="range"
              min="0"
              max="100"
              value={formData.stressLevel}
              onChange={(e) => setFormData({ ...formData, stressLevel: parseInt(e.target.value) })}
              className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-orange-600"
            />
            <div className="flex justify-between text-sm text-gray-500 font-medium">
              <span>Calm</span>
              <span className="text-orange-600 font-bold">{formData.stressLevel}%</span>
              <span>Stressed</span>
            </div>
          </div>
        </div>

        <button
          type="submit"
          className="w-full flex items-center justify-center gap-2 py-4 bg-sage-600 text-white rounded-2xl font-bold text-lg hover:bg-sage-700 transition-all active:scale-[0.98] shadow-lg shadow-sage-200"
        >
          {isSaved ? (
            <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="flex items-center gap-2">
              <CheckCircle size={24} />
              Data Saved Successfully
            </motion.div>
          ) : (
            <>
              <Save size={24} />
              Save Daily Log
            </>
          )}
        </button>
      </form>
    </div>
  );
}

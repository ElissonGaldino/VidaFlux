
import React, { useState, useRef } from 'react';
import { WorkoutSession, Language } from '../types';
import { translations } from '../translations';

interface Props {
  language: Language;
  trainingHistory: WorkoutSession[];
  onAddWorkout: (workout: WorkoutSession) => void;
  onOpenHistory: () => void;
}

const TrainingView: React.FC<Props> = ({ language, trainingHistory, onAddWorkout, onOpenHistory }) => {
  const [isTracking, setIsTracking] = useState(false);
  const [sessionType, setSessionType] = useState<'walking' | 'running'>('walking');
  const [duration, setDuration] = useState(0);
  const [distance, setDistance] = useState(0);
  const [lastPos, setLastPos] = useState<GeolocationCoordinates | null>(null);
  
  const timerRef = useRef<number | null>(null);
  const watchIdRef = useRef<number | null>(null);

  const t = translations[language];

  const calculateCalories = (type: string, dist: number) => {
    const factor = type === 'walking' ? 60 : 90;
    return Math.round(dist * factor);
  };

  const calculateSteps = (dist: number) => {
    return Math.round((dist * 1000) / 0.75);
  };

  const totalStepsToday = trainingHistory.reduce((acc, st) => acc + st.steps, 0);
  const totalCaloriesToday = trainingHistory.reduce((acc, st) => acc + st.caloriesBurned, 0);

  const startTracking = () => {
    setIsTracking(true);
    setDuration(0);
    setDistance(0);
    setLastPos(null);

    timerRef.current = window.setInterval(() => {
      setDuration(prev => prev + 1);
    }, 1000);

    if ("geolocation" in navigator) {
      watchIdRef.current = navigator.geolocation.watchPosition((position) => {
        if (lastPos) {
          const d = getDistance(
            lastPos.latitude, lastPos.longitude,
            position.coords.latitude, position.coords.longitude
          );
          if (d > 0.005) { 
            setDistance(prev => prev + d);
          }
        }
        setLastPos(position.coords);
      }, (err) => console.error(err), { enableHighAccuracy: true });
    }
  };

  const stopTracking = () => {
    setIsTracking(false);
    if (timerRef.current) clearInterval(timerRef.current);
    if (watchIdRef.current) navigator.geolocation.clearWatch(watchIdRef.current);

    const workout: WorkoutSession = {
      id: Math.random().toString(36).substr(2, 9),
      type: sessionType,
      startTime: Date.now() - (duration * 1000),
      endTime: Date.now(),
      durationSeconds: duration,
      distanceKm: Number(distance.toFixed(2)),
      caloriesBurned: calculateCalories(sessionType, distance),
      steps: calculateSteps(distance)
    };

    onAddWorkout(workout);
  };

  const getDistance = (lat1: number, lon1: number, lat2: number, lon2: number) => {
    const R = 6371; 
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
              Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
              Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="space-y-6 animate-in slide-in-from-bottom-2 duration-300">
      <div className="bg-gradient-to-br from-slate-800 to-slate-900 dark:from-slate-900 dark:to-black text-white p-6 rounded-[2rem] shadow-xl">
        <div className="flex justify-between items-center mb-4">
          <p className="text-slate-400 dark:text-slate-500 text-[10px] font-black uppercase tracking-[0.2em]">{t.stepsToday}</p>
          <i className="fas fa-shoe-prints text-indigo-400 opacity-50"></i>
        </div>
        <div className="flex justify-between items-end">
          <div>
            <h2 className="text-5xl font-black tracking-tighter">{totalStepsToday.toLocaleString()}</h2>
            <p className="text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-wider mt-1">{t.steps}</p>
          </div>
          <div className="text-right">
            <h3 className="text-2xl font-black text-orange-400 tracking-tight">{totalCaloriesToday}</h3>
            <p className="text-[10px] text-slate-500 font-black uppercase tracking-wider">{t.caloriesBurned}</p>
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 p-7 rounded-[2rem] border border-slate-100 dark:border-slate-800 shadow-sm text-center">
        {!isTracking ? (
          <div className="space-y-5">
            <h2 className="text-xs font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.2em]">{t.readyToTrain}</h2>
            <div className="flex justify-center gap-3">
              <button 
                className={`flex-1 flex flex-col items-center gap-3 px-4 py-5 rounded-3xl border-2 transition-all duration-300 ${sessionType === 'walking' ? 'bg-indigo-50 dark:bg-indigo-950 border-indigo-600 dark:border-indigo-400 text-indigo-600 dark:text-indigo-400 scale-[1.02]' : 'border-slate-50 dark:border-slate-800 text-slate-300 dark:text-slate-600 bg-slate-50 dark:bg-slate-800'}`}
                onClick={() => setSessionType('walking')}
              >
                <i className="fas fa-person-walking text-3xl"></i>
                <span className="text-[10px] font-black uppercase tracking-widest">{t.walking}</span>
              </button>
              <button 
                className={`flex-1 flex flex-col items-center gap-3 px-4 py-5 rounded-3xl border-2 transition-all duration-300 ${sessionType === 'running' ? 'bg-indigo-50 dark:bg-indigo-950 border-indigo-600 dark:border-indigo-400 text-indigo-600 dark:text-indigo-400 scale-[1.02]' : 'border-slate-50 dark:border-slate-800 text-slate-300 dark:text-slate-600 bg-slate-50 dark:bg-slate-800'}`}
                onClick={() => setSessionType('running')}
              >
                <i className="fas fa-person-running text-3xl"></i>
                <span className="text-[10px] font-black uppercase tracking-widest">{t.running}</span>
              </button>
            </div>
            <button 
              onClick={startTracking}
              className="w-full bg-indigo-600 dark:bg-indigo-700 text-white py-4.5 rounded-2xl font-black text-lg hover:bg-indigo-700 dark:hover:bg-indigo-600 transition-all shadow-xl shadow-indigo-100 dark:shadow-none active:scale-95"
            >
              {t.startGps}
            </button>
          </div>
        ) : (
          <div className="space-y-5">
            <div className="flex justify-between items-center">
              <span className="text-[10px] font-black text-indigo-600 dark:text-indigo-400 uppercase tracking-[0.2em]">{sessionType === 'walking' ? t.walking : t.running}</span>
              <span className="animate-pulse flex items-center gap-2 text-red-500 font-black text-[10px]">
                <div className="h-1.5 w-1.5 bg-red-500 rounded-full"></div> GPS ON
              </span>
            </div>
            <div className="text-6xl font-black text-slate-800 dark:text-slate-100 tracking-tighter tabular-nums">{formatTime(duration)}</div>
            <div className="grid grid-cols-2 gap-4 border-t border-slate-50 dark:border-slate-800 pt-5">
              <div>
                <p className="text-2xl font-black text-slate-800 dark:text-slate-100">{distance.toFixed(2)} km</p>
                <p className="text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-wider">{t.distance}</p>
              </div>
              <div>
                <p className="text-2xl font-black text-slate-800 dark:text-slate-100">{calculateCalories(sessionType, distance)}</p>
                <p className="text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-wider">{t.caloriesEst}</p>
              </div>
            </div>
            <button 
              onClick={stopTracking}
              className="w-full bg-red-500 text-white py-4 rounded-2xl font-black text-lg hover:bg-red-600 shadow-lg shadow-red-100 dark:shadow-none transition-all"
            >
              {t.stop}
            </button>
          </div>
        )}
      </div>

      <button 
        onClick={onOpenHistory}
        className="w-full bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 text-slate-700 dark:text-slate-300 p-5 rounded-[1.5rem] font-black flex items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors shadow-sm"
      >
        <span className="flex items-center gap-4">
          <div className="h-10 w-10 bg-indigo-50 dark:bg-indigo-900/30 rounded-xl flex items-center justify-center text-indigo-600 dark:text-indigo-400">
            <i className="fas fa-calendar-check"></i>
          </div>
          <span className="text-sm font-bold tracking-tight">{t.control30Days}</span>
        </span>
        <i className="fas fa-arrow-right text-slate-300 dark:text-slate-600 text-xs"></i>
      </button>

      <div className="space-y-4">
        <h3 className="font-black text-slate-800 dark:text-slate-200 uppercase text-[10px] tracking-[0.2em] px-2">{t.recentActivity}</h3>
        <div className="space-y-3">
          {trainingHistory.length === 0 ? (
            <div className="text-center py-12 bg-white dark:bg-slate-900 rounded-[2rem] border border-dashed border-slate-200 dark:border-slate-800 text-slate-400 dark:text-slate-600">
              <i className="fas fa-person-running text-3xl mb-3 opacity-20"></i>
              <p className="text-xs font-bold uppercase tracking-widest px-8 leading-relaxed opacity-60">Complete seu primeiro treino para ver os dados.</p>
            </div>
          ) : (
            trainingHistory.slice(0, 5).map(th => (
              <div key={th.id} className="bg-white dark:bg-slate-900 p-4 rounded-[1.5rem] border border-slate-50 dark:border-slate-800 shadow-sm flex items-center gap-4 group">
                <div className={`h-12 w-12 rounded-2xl flex items-center justify-center transition-colors ${th.type === 'running' ? 'bg-orange-50 dark:bg-orange-900/20 text-orange-500' : 'bg-blue-50 dark:bg-blue-900/20 text-blue-500'}`}>
                  <i className={`fas ${th.type === 'running' ? 'fa-bolt-lightning' : 'fa-person-walking'}`}></i>
                </div>
                <div className="flex-1">
                  <p className="font-black text-slate-800 dark:text-slate-100 leading-none mb-1 capitalize">{th.type === 'running' ? t.running : t.walking}</p>
                  <p className="text-[10px] text-slate-400 dark:text-slate-500 font-black uppercase tracking-wider">{new Date(th.startTime).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})} • {Math.round(th.durationSeconds / 60)} min</p>
                </div>
                <div className="text-right">
                  <p className="font-black text-slate-800 dark:text-slate-100">-{th.caloriesBurned} {t.kcal}</p>
                  <p className="text-[10px] text-slate-400 dark:text-slate-500 font-black tracking-widest">{th.distanceKm} KM</p>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default TrainingView;

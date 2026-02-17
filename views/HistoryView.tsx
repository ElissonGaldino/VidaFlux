
import React, { useMemo } from 'react';
import { DayRecord, MonthRecord, Language, UserProfile } from '../types';
import { translations } from '../translations';

interface Props {
  language: Language;
  currentStats: DayRecord;
  archive: MonthRecord[];
  profile: UserProfile;
  calorieTarget: number;
}

const HistoryView: React.FC<Props> = ({ language, currentStats, archive, profile, calorieTarget }) => {
  const t = translations[language];

  // Calculate BMR using Mifflin-St Jeor Equation
  const bmr = useMemo(() => {
    const { weightKg, heightCm, age, sex } = profile;
    let base = (10 * weightKg) + (6.25 * heightCm) - (5 * age);
    
    if (sex === 'male') {
      base += 5;
    } else if (sex === 'female') {
      base -= 161;
    } else {
      // Average for trans/nopref
      base -= 78;
    }
    return Math.round(base);
  }, [profile]);

  // Calculations for deficit and projection
  const dietaryDeficit = bmr - calorieTarget;
  const totalDailyDeficit = dietaryDeficit + currentStats.caloriesBurned;
  const monthlyWeightLossKg = (totalDailyDeficit * 30) / 7700; // 7700 kcal per kg of fat

  return (
    <div className="space-y-8 pb-10 animate-in slide-in-from-bottom-2 duration-300">
      {/* Projection Card */}
      <section className="space-y-4">
        <h3 className="font-black text-slate-800 dark:text-slate-200 text-[10px] uppercase tracking-[0.2em] px-2">{t.projectionTitle}</h3>
        <div className="bg-indigo-600 dark:bg-indigo-800 text-white p-6 rounded-[2.5rem] shadow-xl shadow-indigo-100 dark:shadow-none relative overflow-hidden">
          <div className="relative z-10 space-y-6">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-indigo-200 dark:text-indigo-300 text-[10px] font-black uppercase tracking-widest mb-1">{t.totalDailyDeficit}</p>
                <h4 className="text-3xl font-black tabular-nums">{totalDailyDeficit} <span className="text-sm">kcal</span></h4>
              </div>
              <div className="h-10 w-10 bg-white/10 rounded-2xl flex items-center justify-center">
                <i className="fas fa-chart-line text-indigo-200"></i>
              </div>
            </div>

            <div className="bg-white/10 p-5 rounded-3xl border border-white/10">
              <p className="text-indigo-100 text-[10px] font-black uppercase tracking-widest mb-2 text-center">{t.estWeightLoss}</p>
              <div className="flex flex-col items-center">
                <p className="text-5xl font-black tracking-tighter tabular-nums mb-1">
                  {monthlyWeightLossKg > 0 ? monthlyWeightLossKg.toFixed(2) : '0.00'} <span className="text-xl">kg</span>
                </p>
                <p className="text-[10px] text-indigo-300 font-bold uppercase tracking-widest">{t.perMonth}</p>
              </div>
            </div>
            
            <p className="text-[10px] text-indigo-200 text-center italic font-medium px-4">
              <i className="fas fa-info-circle mr-2 opacity-50"></i>
              {t.weightLossInsight}
            </p>
          </div>
          {/* Abstract background elements */}
          <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-white/5 rounded-full blur-3xl"></div>
          <div className="absolute top-0 right-0 w-24 h-24 bg-white/5 rounded-full blur-2xl"></div>
        </div>
      </section>

      <section className="space-y-4">
        <h3 className="font-black text-slate-800 dark:text-slate-200 text-[10px] uppercase tracking-[0.2em] px-2">{t.currentState}</h3>
        <div className="grid grid-cols-2 gap-4">
          <StatBox 
            icon="fa-fire-flame-curved" 
            color="text-orange-500" 
            bg="bg-orange-50 dark:bg-orange-950/20"
            label={t.burnedToday} 
            value={`${currentStats.caloriesBurned} ${t.kcal}`} 
          />
          <StatBox 
            icon="fa-bowl-rice" 
            color="text-emerald-500" 
            bg="bg-emerald-50 dark:bg-emerald-950/20"
            label={t.consumed} 
            value={`${currentStats.caloriesConsumed} ${t.kcal}`} 
          />
          <StatBox 
            icon="fa-shoe-prints" 
            color="text-indigo-500" 
            bg="bg-indigo-50 dark:bg-indigo-950/20"
            label={t.steps} 
            value={currentStats.steps.toLocaleString()} 
          />
          <StatBox 
            icon="fa-stopwatch" 
            color="text-slate-500" 
            bg="bg-slate-50 dark:bg-slate-800/40"
            label={t.activityTime} 
            value={`${Math.round(currentStats.trainingMinutes)} min`} 
          />
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex justify-between items-center px-2">
          <h3 className="font-black text-slate-800 dark:text-slate-200 text-[10px] uppercase tracking-[0.2em]">{t.monthArchive}</h3>
          <span className="text-[9px] font-black text-slate-400 dark:text-slate-600 uppercase tracking-widest">{t.permanentHistory}</span>
        </div>
        
        <div className="space-y-3">
          {archive.length === 0 ? (
            <div className="p-12 text-center bg-white dark:bg-slate-900 rounded-[2.5rem] border border-dashed border-slate-200 dark:border-slate-800">
              <i className="fas fa-folder-open text-slate-200 dark:text-slate-800 text-4xl mb-4"></i>
              <p className="text-[11px] text-slate-400 dark:text-slate-600 font-black uppercase tracking-widest leading-relaxed">{t.noArchives}</p>
            </div>
          ) : (
            archive.map((month, idx) => (
              <div key={idx} className="bg-white dark:bg-slate-900 p-6 rounded-[2rem] border border-slate-50 dark:border-slate-800 shadow-sm space-y-5 hover:border-indigo-100 dark:hover:border-indigo-800 transition-colors">
                <div className="flex justify-between items-center">
                  <h4 className="font-black text-slate-800 dark:text-slate-100 text-2xl tracking-tight">{month.monthName}</h4>
                  <div className="h-2 w-2 rounded-full bg-emerald-500 shadow-sm shadow-emerald-200"></div>
                </div>
                <div className="grid grid-cols-3 gap-4 border-t border-slate-50 dark:border-slate-800 pt-5">
                  <div className="text-center">
                    <p className="text-[9px] text-slate-400 dark:text-slate-500 font-black uppercase mb-1 tracking-widest">{t.totalKcal}</p>
                    <p className="font-black text-slate-800 dark:text-slate-100 text-lg">{Math.round(month.totalCaloriesBurned)}</p>
                  </div>
                  <div className="text-center border-x border-slate-100 dark:border-slate-800">
                    <p className="text-[9px] text-slate-400 dark:text-slate-500 font-black uppercase mb-1 tracking-widest">{t.totalTime}</p>
                    <p className="font-black text-slate-800 dark:text-slate-100 text-lg">{month.totalTrainingHours.toFixed(1)}h</p>
                  </div>
                  <div className="text-center">
                    <p className="text-[9px] text-slate-400 dark:text-slate-500 font-black uppercase mb-1 tracking-widest">{t.steps}</p>
                    <p className="font-black text-slate-800 dark:text-slate-100 text-lg">{(month.totalSteps / 1000).toFixed(1)}k</p>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
};

const StatBox = ({ icon, color, label, value, bg }: { icon: string, color: string, label: string, value: string, bg: string }) => (
  <div className={`bg-white dark:bg-slate-900 p-5 rounded-[1.8rem] border border-slate-50 dark:border-slate-800 shadow-sm text-center group transition-transform hover:scale-105 duration-300`}>
    <div className={`h-10 w-10 ${bg} ${color} rounded-2xl flex items-center justify-center mx-auto mb-3 group-hover:rotate-6 transition-transform`}>
      <i className={`fas ${icon}`}></i>
    </div>
    <p className="text-[9px] text-slate-400 dark:text-slate-500 font-black uppercase tracking-widest mb-1">{label}</p>
    <p className="font-black text-slate-800 dark:text-slate-100 text-lg tracking-tight tabular-nums">{value}</p>
  </div>
);

export default HistoryView;


import React, { useState, useMemo } from 'react';
import { Meal, Language, UserProfile } from '../types';
import { translations } from '../translations';
import { getMealPlan } from '../services/geminiService';

interface Props {
  language: Language;
  calorieTarget: number;
  setCalorieTarget: (val: number) => void;
  dailyMeals: Meal[];
  setDailyMeals: React.Dispatch<React.SetStateAction<Meal[]>>;
  profile: UserProfile;
}

const NutritionView: React.FC<Props> = ({ language, calorieTarget, setCalorieTarget, dailyMeals, setDailyMeals, profile }) => {
  const [isEditingGoal, setIsEditingGoal] = useState(false);
  const [goalInput, setGoalInput] = useState(calorieTarget.toString());
  const [isLoadingPlan, setIsLoadingPlan] = useState(false);
  const [aiAdvice, setAiAdvice] = useState<string | null>(null);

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

  // Planned Deficit calculation: BMR - User Target
  const plannedDeficitValue = bmr - calorieTarget;
  const isDeficit = plannedDeficitValue >= 0;

  const consumed = dailyMeals.reduce((acc, m) => acc + m.calories, 0);
  const remaining = calorieTarget - consumed;
  const progress = Math.min((consumed / calorieTarget) * 100, 100);

  const handleUpdateGoal = () => {
    setCalorieTarget(parseInt(goalInput) || 2000);
    setIsEditingGoal(false);
  };

  const generateAIPan = async () => {
    setIsLoadingPlan(true);
    const plan = await getMealPlan(calorieTarget, language);
    if (plan) {
      setDailyMeals(plan.meals.map((m: any) => ({
        ...m,
        id: Math.random().toString(36).substr(2, 9)
      })));
      setAiAdvice(plan.generalAdvice);
    }
    setIsLoadingPlan(false);
  };

  return (
    <div className="space-y-6 animate-in slide-in-from-bottom-2 duration-300">
      {/* Metabolic Info Cards */}
      <div className="grid grid-cols-2 gap-4 px-2">
        <div className="bg-white dark:bg-slate-900 p-4 rounded-[1.5rem] border border-slate-100 dark:border-slate-800 shadow-sm">
          <div className="flex items-center gap-2 mb-2">
            <div className="h-6 w-6 bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 rounded-lg flex items-center justify-center text-[10px]">
              <i className="fas fa-bolt"></i>
            </div>
            <span className="text-[9px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">{t.bmr}</span>
          </div>
          <p className="text-xl font-black text-slate-800 dark:text-slate-100">{bmr} <span className="text-[10px] text-slate-400">kcal</span></p>
          <p className="text-[8px] text-slate-400 dark:text-slate-500 leading-tight mt-1">{t.bmrInfo}</p>
        </div>
        
        <div className={`${isDeficit ? 'bg-indigo-600 dark:bg-indigo-800' : 'bg-orange-500 dark:bg-orange-700'} p-4 rounded-[1.5rem] border border-opacity-20 border-white shadow-lg shadow-indigo-100 dark:shadow-none`}>
          <div className="flex items-center gap-2 mb-2">
            <div className="h-6 w-6 bg-white/20 text-white rounded-lg flex items-center justify-center text-[10px]">
              <i className={`fas ${isDeficit ? 'fa-arrow-down' : 'fa-arrow-up'}`}></i>
            </div>
            <span className="text-[9px] font-black text-white/80 uppercase tracking-widest">
              {isDeficit ? t.plannedDeficit : t.surplus}
            </span>
          </div>
          <p className="text-xl font-black text-white">{Math.abs(plannedDeficitValue)} <span className="text-[10px] text-white/70">kcal</span></p>
          <p className="text-[8px] text-white/70 leading-tight mt-1">{t.deficitInfo}</p>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 p-7 rounded-[2rem] border border-slate-100 dark:border-slate-800 shadow-sm space-y-5">
        <div className="flex justify-between items-center">
          <h2 className="font-black text-slate-800 dark:text-slate-100 text-xs uppercase tracking-[0.2em]">{t.nutritionGoal}</h2>
          <button 
            onClick={() => setIsEditingGoal(!isEditingGoal)}
            className="text-indigo-600 dark:text-indigo-400 text-[10px] font-black bg-indigo-50 dark:bg-indigo-950 px-3 py-1.5 rounded-full uppercase tracking-widest transition-colors hover:bg-indigo-100"
          >
            {isEditingGoal ? t.cancel : t.change}
          </button>
        </div>

        {isEditingGoal ? (
          <div className="flex gap-2 p-2 bg-slate-50 dark:bg-slate-800 rounded-2xl animate-in zoom-in duration-200">
            <input 
              type="number" 
              className="flex-1 bg-transparent px-4 py-2 outline-none font-black text-indigo-600 dark:text-indigo-400 text-lg"
              value={goalInput}
              onChange={(e) => setGoalInput(e.target.value)}
              autoFocus
            />
            <button onClick={handleUpdateGoal} className="bg-indigo-600 dark:bg-indigo-700 text-white px-6 py-2 rounded-xl font-black text-xs uppercase tracking-widest">{t.save}</button>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-slate-50 dark:bg-slate-800 p-5 rounded-3xl">
              <p className="text-[9px] text-slate-400 dark:text-slate-500 font-black uppercase mb-1 text-center tracking-widest">{t.currentConsumption}</p>
              <p className="text-3xl font-black text-slate-800 dark:text-slate-100 text-center tracking-tighter">{consumed} <span className="text-xs">{t.kcal}</span></p>
            </div>
            <div className={`p-5 rounded-3xl ${remaining > 0 ? 'bg-indigo-50 dark:bg-indigo-900/30' : 'bg-red-50 dark:bg-red-900/30'}`}>
              <p className="text-[9px] text-slate-400 dark:text-slate-500 font-black uppercase mb-1 text-center tracking-widest">
                {remaining > 0 ? t.remaining : t.exceeded}
              </p>
              <p className={`text-3xl font-black text-center tracking-tighter ${remaining > 0 ? 'text-indigo-600 dark:text-indigo-400' : 'text-red-600 dark:text-red-400'}`}>
                {Math.abs(remaining)} <span className="text-xs">{t.kcal}</span>
              </p>
            </div>
          </div>
        )}

        <div className="space-y-3">
          <div className="flex justify-between text-[9px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">
            <span>{t.progress}</span>
            <span>{Math.round(progress)}%</span>
          </div>
          <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-3">
            <div 
              className="bg-indigo-600 dark:bg-indigo-500 h-3 rounded-full transition-all duration-1000 ease-in-out shadow-sm" 
              style={{ width: `${progress}%` }}
            ></div>
          </div>
          <p className="text-center text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">
            {t.dailyTarget}: {calorieTarget} kcal
          </p>
        </div>
      </div>

      <button 
        onClick={generateAIPan}
        disabled={isLoadingPlan}
        className="w-full bg-indigo-600 dark:bg-indigo-700 text-white py-4.5 rounded-[1.5rem] font-black text-lg flex items-center justify-center gap-4 shadow-xl shadow-indigo-100 dark:shadow-none disabled:opacity-50 transition-all active:scale-95"
      >
        {isLoadingPlan ? (
          <i className="fas fa-circle-notch animate-spin"></i>
        ) : (
          <><i className="fas fa-wand-magic-sparkles text-indigo-300"></i> {t.generatePlan}</>
        )}
      </button>

      {aiAdvice && (
        <div className="p-6 bg-emerald-50 dark:bg-emerald-950 border border-emerald-100 dark:border-emerald-900 rounded-[2rem] relative overflow-hidden group">
          <p className="font-black text-emerald-800 dark:text-emerald-400 text-[10px] uppercase tracking-[0.2em] mb-2">{t.nutritionTip}</p>
          <p className="text-emerald-700 dark:text-emerald-300 text-sm leading-relaxed relative z-10 font-medium">{aiAdvice}</p>
          <i className="fas fa-quote-right absolute -bottom-3 -right-3 text-emerald-200/40 dark:text-emerald-800/20 text-6xl group-hover:scale-110 transition-transform"></i>
        </div>
      )}

      <div className="space-y-4">
        <h3 className="font-black text-slate-800 dark:text-slate-200 uppercase text-[10px] tracking-[0.2em] px-2">{t.mealPlan}</h3>
        <div className="space-y-3">
          {dailyMeals.length === 0 ? (
            <div className="text-center py-12 bg-white dark:bg-slate-900 rounded-[2rem] border border-dashed border-slate-200 dark:border-slate-800 text-slate-400 dark:text-slate-600">
              <i className="fas fa-utensils text-3xl mb-3 opacity-20"></i>
              <p className="text-[10px] font-black uppercase tracking-widest px-8 opacity-60">Toque em gerar para receber sugestões personalizadas.</p>
            </div>
          ) : (
            dailyMeals.map(meal => (
              <div key={meal.id} className="bg-white dark:bg-slate-900 p-5 rounded-[1.5rem] border border-slate-50 dark:border-slate-800 shadow-sm flex items-center justify-between group hover:border-indigo-100 dark:hover:border-indigo-800 transition-colors">
                <div className="flex items-center gap-4">
                  <div className="h-12 w-12 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-500 dark:text-indigo-400 rounded-2xl flex items-center justify-center group-hover:bg-indigo-600 dark:group-hover:bg-indigo-700 group-hover:text-white transition-all">
                    <i className="fas fa-bowl-food text-lg"></i>
                  </div>
                  <div>
                    <p className="font-black text-slate-800 dark:text-slate-100 leading-tight mb-1">{meal.name}</p>
                    <p className="text-[10px] text-slate-400 dark:text-slate-500 font-black uppercase tracking-wider">{meal.time} • <span className="text-indigo-600 dark:text-indigo-400 font-black">{meal.weightKg.toFixed(3)} {t.kg}</span></p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-black text-slate-800 dark:text-slate-100 text-lg tabular-nums leading-none mb-1">{meal.calories}</p>
                  <p className="text-[10px] text-slate-400 dark:text-slate-500 font-black uppercase tracking-widest">{t.kcal}</p>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default NutritionView;

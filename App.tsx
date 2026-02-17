
import React, { useState, useEffect } from 'react';
import { AppTab, Medicine, WorkoutSession, Meal, DayRecord, MonthRecord, Language, WaterSchedule, UserProfile, Theme } from './types';
import { translations } from './translations';
import RemindersView from './views/RemindersView';
import TrainingView from './views/TrainingView';
import NutritionView from './views/NutritionView';
import HistoryView from './views/HistoryView';
import ProfileView from './views/ProfileView';

const App: React.FC = () => {
  // Helpers for LocalStorage
  const getSaved = <T,>(key: string, defaultValue: T): T => {
    const saved = localStorage.getItem(key);
    if (!saved) return defaultValue;
    try {
      return JSON.parse(saved) as T;
    } catch {
      return defaultValue;
    }
  };

  const [activeTab, setActiveTab] = useState<AppTab>(AppTab.TRAINING);
  const [language, setLanguage] = useState<Language>(() => getSaved('language', 'pt'));
  const [theme, setTheme] = useState<Theme>(() => getSaved('theme', 'light'));
  const [showProfile, setShowProfile] = useState(false);
  const [notificationsEnabled, setNotificationsEnabled] = useState(() => getSaved('notificationsEnabled', true));

  const [profile, setProfile] = useState<UserProfile>(() => getSaved('profile', {
    fullName: '',
    heightCm: 170,
    weightKg: 70,
    targetWeightKg: 65,
    age: 25,
    sex: 'nopref'
  }));
  
  const [waterIntake, setWaterIntake] = useState(() => getSaved('waterIntake', 0));
  const [waterTarget, setWaterTarget] = useState(2450); 
  const [waterSchedule, setWaterSchedule] = useState<WaterSchedule>(() => getSaved('waterSchedule', {
    startTime: '08:00',
    endTime: '20:00',
    intervalHours: 2
  }));

  const [medicines, setMedicines] = useState<Medicine[]>(() => getSaved('medicines', []));
  const [calorieTarget, setCalorieTarget] = useState(() => getSaved('calorieTarget', 2000));
  const [dailyMeals, setDailyMeals] = useState<Meal[]>(() => getSaved('dailyMeals', []));
  const [trainingHistory, setTrainingHistory] = useState<WorkoutSession[]>(() => getSaved('trainingHistory', []));
  const [monthlyArchive, setMonthlyArchive] = useState<MonthRecord[]>(() => getSaved('monthlyArchive', []));

  const t = translations[language];

  // Persistence Effects
  useEffect(() => { localStorage.setItem('language', JSON.stringify(language)); }, [language]);
  useEffect(() => { localStorage.setItem('notificationsEnabled', JSON.stringify(notificationsEnabled)); }, [notificationsEnabled]);
  useEffect(() => { localStorage.setItem('profile', JSON.stringify(profile)); }, [profile]);
  useEffect(() => { localStorage.setItem('waterIntake', JSON.stringify(waterIntake)); }, [waterIntake]);
  useEffect(() => { localStorage.setItem('waterSchedule', JSON.stringify(waterSchedule)); }, [waterSchedule]);
  useEffect(() => { localStorage.setItem('medicines', JSON.stringify(medicines)); }, [medicines]);
  useEffect(() => { localStorage.setItem('calorieTarget', JSON.stringify(calorieTarget)); }, [calorieTarget]);
  useEffect(() => { localStorage.setItem('dailyMeals', JSON.stringify(dailyMeals)); }, [dailyMeals]);
  useEffect(() => { localStorage.setItem('trainingHistory', JSON.stringify(trainingHistory)); }, [trainingHistory]);
  useEffect(() => { localStorage.setItem('monthlyArchive', JSON.stringify(monthlyArchive)); }, [monthlyArchive]);

  // Sync theme
  useEffect(() => {
    localStorage.setItem('theme', theme);
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  // Sync water target with profile weight
  useEffect(() => {
    setWaterTarget(profile.weightKg * 35);
  }, [profile.weightKg]);

  const getTodayStats = (): DayRecord => {
    const today = new Date().toISOString().split('T')[0];
    const meals = dailyMeals.reduce((acc, meal) => acc + meal.calories, 0);
    const burned = trainingHistory.reduce((acc, t) => acc + t.caloriesBurned, 0);
    const mins = trainingHistory.reduce((acc, t) => acc + (t.durationSeconds / 60), 0);
    const steps = trainingHistory.reduce((acc, t) => acc + t.steps, 0);
    
    return {
      date: today,
      caloriesConsumed: meals,
      caloriesBurned: burned,
      trainingMinutes: mins,
      steps: steps
    };
  };

  // Reset daily stats if it's a new day (optional improvement)
  useEffect(() => {
    const today = new Date().toISOString().split('T')[0];
    const lastDate = localStorage.getItem('lastDate');
    if (lastDate && lastDate !== today) {
      // It's a new day, we might want to archive the previous day or just clear current intake
      setWaterIntake(0);
      setDailyMeals([]);
    }
    localStorage.setItem('lastDate', today);
  }, []);

  // Monthly Archiving Logic
  useEffect(() => {
    const lastArchiveCheck = localStorage.getItem('lastArchiveCheck');
    const now = new Date();
    const currentMonth = `${now.getFullYear()}-${now.getMonth() + 1}`;

    if (lastArchiveCheck && lastArchiveCheck !== currentMonth) {
      const prevMonth = new Date();
      prevMonth.setMonth(now.getMonth() - 1);
      const monthName = prevMonth.toLocaleString(language === 'pt' ? 'pt-BR' : 'en-US', { month: 'long' });
      
      const totalBurned = trainingHistory.reduce((acc, t) => acc + t.caloriesBurned, 0);
      const totalHours = trainingHistory.reduce((acc, t) => acc + (t.durationSeconds / 3600), 0);
      const totalSteps = trainingHistory.reduce((acc, t) => acc + t.steps, 0);

      const newArchive: MonthRecord = {
        monthName: monthName.charAt(0).toUpperCase() + monthName.slice(1),
        totalCaloriesBurned: totalBurned,
        totalTrainingHours: totalHours,
        totalSteps: totalSteps
      };

      setMonthlyArchive(prev => [newArchive, ...prev]);
      setTrainingHistory([]);
      setDailyMeals([]);
      setWaterIntake(0);
    }
    localStorage.setItem('lastArchiveCheck', currentMonth);
  }, [trainingHistory, language, dailyMeals, waterIntake]);

  const renderContent = () => {
    switch (activeTab) {
      case AppTab.REMINDERS:
        return (
          <RemindersView 
            language={language}
            waterIntake={waterIntake} 
            setWaterIntake={setWaterIntake}
            waterTarget={waterTarget}
            userWeight={profile.weightKg}
            setUserWeight={(w) => setProfile(p => ({...p, weightKg: w}))}
            waterSchedule={waterSchedule}
            setWaterSchedule={setWaterSchedule}
            medicines={medicines}
            setMedicines={setMedicines}
          />
        );
      case AppTab.TRAINING:
        return (
          <TrainingView 
            language={language}
            trainingHistory={trainingHistory}
            onAddWorkout={(workout) => setTrainingHistory(prev => [workout, ...prev])}
            onOpenHistory={() => setActiveTab(AppTab.HISTORY)}
          />
        );
      case AppTab.NUTRITION:
        return (
          <NutritionView 
            language={language}
            calorieTarget={calorieTarget}
            setCalorieTarget={setCalorieTarget}
            dailyMeals={dailyMeals}
            setDailyMeals={setDailyMeals}
            profile={profile}
          />
        );
      case AppTab.HISTORY:
        return (
          <HistoryView 
            language={language} 
            archive={monthlyArchive} 
            currentStats={getTodayStats()} 
            profile={profile}
            calorieTarget={calorieTarget}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className={`flex flex-col h-screen max-w-md mx-auto bg-white dark:bg-slate-950 shadow-xl relative overflow-hidden font-sans transition-colors duration-300`}>
      <header className="bg-indigo-600 dark:bg-indigo-900 text-white p-4 shadow-md flex justify-between items-center relative z-[60]">
        <div className="flex items-center gap-2">
          <i className="fas fa-droplet text-blue-300"></i>
          <span className="font-bold text-xl tracking-tight">{t.appTitle}</span>
        </div>
        
        <div className="flex items-center gap-3">
          <button 
            onClick={() => setShowProfile(true)}
            className="h-10 w-10 bg-indigo-500 dark:bg-indigo-800 rounded-full flex items-center justify-center border border-indigo-400 hover:bg-indigo-400 dark:hover:bg-indigo-700 transition-colors shadow-inner"
          >
            <i className="fas fa-user-gear"></i>
          </button>
        </div>
      </header>

      {showProfile && (
        <ProfileView 
          language={language}
          setLanguage={setLanguage}
          theme={theme}
          setTheme={setTheme}
          profile={profile}
          setProfile={setProfile}
          notificationsEnabled={notificationsEnabled}
          setNotificationsEnabled={setNotificationsEnabled}
          onClose={() => setShowProfile(false)}
        />
      )}

      <main className="flex-1 overflow-y-auto p-4 pb-24 bg-slate-50/50 dark:bg-slate-900/50">
        <div className="mb-4 px-2">
          {profile.fullName && (
            <h1 className="text-xl font-black text-slate-800 dark:text-slate-100 tracking-tight">
              Olá, <span className="text-indigo-600 dark:text-indigo-400">{profile.fullName.split(' ')[0]}</span>
            </h1>
          )}
        </div>
        {renderContent()}
      </main>

      <nav className="fixed bottom-0 left-0 right-0 max-w-md mx-auto bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 flex justify-around p-3 z-50 shadow-2xl">
        <NavButton 
          active={activeTab === AppTab.TRAINING} 
          onClick={() => setActiveTab(AppTab.TRAINING)} 
          icon="fa-person-running" 
          label={t.training} 
        />
        <NavButton 
          active={activeTab === AppTab.NUTRITION} 
          onClick={() => setActiveTab(AppTab.NUTRITION)} 
          icon="fa-utensils" 
          label={t.nutrition} 
        />
        <NavButton 
          active={activeTab === AppTab.REMINDERS} 
          onClick={() => setActiveTab(AppTab.REMINDERS)} 
          icon="fa-clock" 
          label={t.reminders} 
        />
        <NavButton 
          active={activeTab === AppTab.HISTORY} 
          onClick={() => setActiveTab(AppTab.HISTORY)} 
          icon="fa-chart-pie" 
          label={t.history} 
        />
      </nav>
    </div>
  );
};

interface NavButtonProps {
  active: boolean;
  onClick: () => void;
  icon: string;
  label: string;
}

const NavButton: React.FC<NavButtonProps> = ({ active, onClick, icon, label }) => (
  <button 
    onClick={onClick}
    className={`flex-1 flex flex-col items-center gap-1 transition-all ${active ? 'text-indigo-600 dark:text-indigo-400 scale-105' : 'text-slate-400 dark:text-slate-600 opacity-70'}`}
  >
    <i className={`fas ${icon} text-lg`}></i>
    <span className="text-[9px] font-black uppercase tracking-tight">{label}</span>
  </button>
);

export default App;

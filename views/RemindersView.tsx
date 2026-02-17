
import React, { useState, useMemo } from 'react';
import { Medicine, Language, WaterSchedule } from '../types';
import { translations } from '../translations';

interface Props {
  language: Language;
  waterIntake: number;
  setWaterIntake: (val: number) => void;
  waterTarget: number;
  userWeight: number;
  setUserWeight: (val: number) => void;
  waterSchedule: WaterSchedule;
  setWaterSchedule: (val: WaterSchedule) => void;
  medicines: Medicine[];
  setMedicines: React.Dispatch<React.SetStateAction<Medicine[]>>;
}

const RemindersView: React.FC<Props> = ({ 
  language, 
  waterIntake, 
  setWaterIntake, 
  waterTarget, 
  userWeight, 
  setUserWeight, 
  waterSchedule,
  setWaterSchedule,
  medicines, 
  setMedicines 
}) => {
  const [activeTab, setActiveTab] = useState<'water' | 'medicine'>('water');
  const [newMedName, setNewMedName] = useState('');
  const [newMedTime, setNewMedTime] = useState('');
  const [isEditingWeight, setIsEditingWeight] = useState(false);
  const [weightInput, setWeightInput] = useState(userWeight.toString());

  const t = translations[language];

  // Logic to calculate distribution
  const calculatedDoses = useMemo(() => {
    const startParts = waterSchedule.startTime.split(':');
    const endParts = waterSchedule.endTime.split(':');
    
    const startMinutes = parseInt(startParts[0]) * 60 + parseInt(startParts[1]);
    const endMinutes = parseInt(endParts[0]) * 60 + parseInt(endParts[1]);
    
    if (endMinutes <= startMinutes) return [];

    const intervalMinutes = waterSchedule.intervalHours * 60;
    const times: string[] = [];
    
    for (let m = startMinutes; m <= endMinutes; m += intervalMinutes) {
      const h = Math.floor(m / 60);
      const min = m % 60;
      times.push(`${h.toString().padStart(2, '0')}:${min.toString().padStart(2, '0')}`);
    }

    if (times.length === 0) return [];
    
    const doseAmount = Math.round(waterTarget / times.length);
    return times.map(time => ({ time, amount: doseAmount }));
  }, [waterSchedule, waterTarget]);

  const addMedicine = () => {
    if (!newMedName || !newMedTime) return;
    const med: Medicine = {
      id: Math.random().toString(36).substr(2, 9),
      name: newMedName,
      dosage: '1 dose',
      time: newMedTime,
      active: true
    };
    setMedicines([...medicines, med]);
    setNewMedName('');
    setNewMedTime('');
  };

  const deleteMed = (id: string) => {
    setMedicines(medicines.filter(m => m.id !== id));
  };

  const handleWeightSave = () => {
    setUserWeight(Number(weightInput));
    setIsEditingWeight(false);
  };

  const progress = Math.min((waterIntake / waterTarget) * 100, 100);

  return (
    <div className="space-y-6 animate-in slide-in-from-bottom-2 duration-300">
      <div className="flex bg-slate-100 dark:bg-slate-800 p-1.5 rounded-2xl">
        <button 
          className={`flex-1 py-2.5 rounded-xl font-bold transition-all ${activeTab === 'water' ? 'bg-white dark:bg-slate-700 shadow-md text-indigo-600 dark:text-indigo-400' : 'text-slate-500 dark:text-slate-400'}`}
          onClick={() => setActiveTab('water')}
        >
          {t.water}
        </button>
        <button 
          className={`flex-1 py-2.5 rounded-xl font-bold transition-all ${activeTab === 'medicine' ? 'bg-white dark:bg-slate-700 shadow-md text-indigo-600 dark:text-indigo-400' : 'text-slate-500 dark:text-slate-400'}`}
          onClick={() => setActiveTab('medicine')}
        >
          {t.medicine}
        </button>
      </div>

      {activeTab === 'water' ? (
        <div className="text-center space-y-6 pb-12">
          {/* Weight Control */}
          <div className="bg-white dark:bg-slate-900 p-4 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 rounded-xl flex items-center justify-center">
                <i className="fas fa-weight-hanging"></i>
              </div>
              <div className="text-left">
                <p className="text-[10px] font-black uppercase text-slate-400 dark:text-slate-500 tracking-wider">{t.userWeight}</p>
                {isEditingWeight ? (
                  <div className="flex items-center gap-2">
                    <input 
                      type="number" 
                      className="w-16 border-b-2 border-indigo-600 dark:border-indigo-400 bg-transparent outline-none font-black text-indigo-600 dark:text-indigo-400 text-lg"
                      value={weightInput}
                      onChange={(e) => setWeightInput(e.target.value)}
                      autoFocus
                    />
                    <button onClick={handleWeightSave} className="text-emerald-500 p-1"><i className="fas fa-check"></i></button>
                  </div>
                ) : (
                  <p className="font-black text-slate-800 dark:text-slate-100 text-lg">{userWeight} <span className="text-xs">kg</span></p>
                )}
              </div>
            </div>
            {!isEditingWeight && (
              <button 
                onClick={() => setIsEditingWeight(true)}
                className="text-indigo-600 dark:text-indigo-400 text-[10px] font-black bg-indigo-50 dark:bg-indigo-900/30 px-3 py-1.5 rounded-full uppercase tracking-widest"
              >
                {t.change}
              </button>
            )}
          </div>

          <div className="relative w-52 h-52 mx-auto">
            <svg className="w-full h-full" viewBox="0 0 100 100">
              <circle cx="50" cy="50" r="45" fill="none" stroke="currentColor" strokeWidth="8" className="text-slate-200 dark:text-slate-800" />
              <circle 
                cx="50" cy="50" r="45" fill="none" stroke="#6366f1" strokeWidth="8" 
                strokeDasharray={`${progress * 2.82} 282`}
                strokeLinecap="round"
                transform="rotate(-90 50 50)"
                className="transition-all duration-700 ease-out text-indigo-600 dark:text-indigo-500"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-4xl font-black text-slate-800 dark:text-slate-100">{waterIntake}ml</span>
              <span className="text-[10px] font-black uppercase text-slate-400 dark:text-slate-500 tracking-widest">{t.target}: {Math.round(waterTarget)}ml</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <button 
              onClick={() => setWaterIntake(waterIntake + 250)}
              className="bg-white dark:bg-slate-900 border-2 border-indigo-100 dark:border-slate-800 text-indigo-600 dark:text-indigo-400 p-5 rounded-3xl font-black shadow-sm hover:bg-indigo-50 dark:hover:bg-slate-800 transition-colors"
            >
              + 250ml
            </button>
            <button 
              onClick={() => setWaterIntake(waterIntake + 500)}
              className="bg-indigo-600 dark:bg-indigo-700 text-white p-5 rounded-3xl font-black shadow-lg shadow-indigo-100 dark:shadow-none hover:bg-indigo-700 dark:hover:bg-indigo-600 transition-colors"
            >
              + 500ml
            </button>
          </div>

          {/* Hydration Scheduling Section */}
          <div className="bg-white dark:bg-slate-900 p-6 rounded-[2rem] border border-slate-100 dark:border-slate-800 shadow-sm space-y-5 text-left">
            <h3 className="font-black text-slate-800 dark:text-slate-100 uppercase text-xs tracking-widest flex items-center gap-2">
              <i className="fas fa-clock text-indigo-500"></i>
              {t.hydrationSchedule}
            </h3>
            
            <div className="grid grid-cols-3 gap-3">
              <div className="space-y-1">
                <label className="text-[9px] font-black uppercase text-slate-400 dark:text-slate-500 block">{t.start}</label>
                <input 
                  type="time" 
                  className="w-full p-2 bg-slate-50 dark:bg-slate-800 dark:text-slate-100 rounded-xl text-xs font-bold outline-none border border-slate-100 dark:border-slate-700 focus:border-indigo-400"
                  value={waterSchedule.startTime}
                  onChange={(e) => setWaterSchedule({ ...waterSchedule, startTime: e.target.value })}
                />
              </div>
              <div className="space-y-1">
                <label className="text-[9px] font-black uppercase text-slate-400 dark:text-slate-500 block">{t.end}</label>
                <input 
                  type="time" 
                  className="w-full p-2 bg-slate-50 dark:bg-slate-800 dark:text-slate-100 rounded-xl text-xs font-bold outline-none border border-slate-100 dark:border-slate-700 focus:border-indigo-400"
                  value={waterSchedule.endTime}
                  onChange={(e) => setWaterSchedule({ ...waterSchedule, endTime: e.target.value })}
                />
              </div>
              <div className="space-y-1">
                <label className="text-[9px] font-black uppercase text-slate-400 dark:text-slate-500 block">{t.interval}</label>
                <select 
                  className="w-full p-2 bg-slate-50 dark:bg-slate-800 dark:text-slate-100 rounded-xl text-xs font-bold outline-none border border-slate-100 dark:border-slate-700 focus:border-indigo-400"
                  value={waterSchedule.intervalHours}
                  onChange={(e) => setWaterSchedule({ ...waterSchedule, intervalHours: Number(e.target.value) })}
                >
                  <option value={1}>1h</option>
                  <option value={2}>2h</option>
                  <option value={3}>3h</option>
                  <option value={4}>4h</option>
                </select>
              </div>
            </div>

            <div className="space-y-3 pt-2">
              <p className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">{t.doseInfo}:</p>
              <div className="flex flex-wrap gap-2">
                {calculatedDoses.map((dose, idx) => (
                  <div key={idx} className="bg-indigo-50/50 dark:bg-indigo-900/30 border border-indigo-100 dark:border-indigo-900 px-3 py-2 rounded-2xl flex flex-col items-center min-w-[70px]">
                    <span className="text-[10px] font-black text-indigo-600 dark:text-indigo-400">{dose.time}</span>
                    <span className="text-[9px] font-bold text-slate-500 dark:text-slate-400">{dose.amount}ml</span>
                  </div>
                ))}
              </div>
              {calculatedDoses.length > 0 && (
                <p className="text-[10px] italic text-slate-400 dark:text-slate-500 mt-2">
                  * ~{calculatedDoses[0].amount} {t.doseAmount}
                </p>
              )}
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm space-y-4">
            <h3 className="font-black text-slate-800 dark:text-slate-100 uppercase text-xs tracking-widest">{t.newMed}</h3>
            <div className="space-y-2">
              <input 
                type="text" 
                placeholder={t.medName}
                className="w-full p-3 bg-slate-50 dark:bg-slate-800 dark:text-slate-100 border border-slate-100 dark:border-slate-700 rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none font-medium"
                value={newMedName}
                onChange={(e) => setNewMedName(e.target.value)}
              />
              <input 
                type="time" 
                className="w-full p-3 bg-slate-50 dark:bg-slate-800 dark:text-slate-100 border border-slate-100 dark:border-slate-700 rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none font-bold"
                value={newMedTime}
                onChange={(e) => setNewMedTime(e.target.value)}
              />
            </div>
            <button 
              onClick={addMedicine}
              className="w-full bg-slate-900 dark:bg-indigo-600 text-white py-3.5 rounded-2xl font-black shadow-lg hover:bg-black transition-colors"
            >
              {t.add}
            </button>
          </div>

          <div className="space-y-3">
            <h3 className="font-black text-slate-800 dark:text-slate-100 uppercase text-xs tracking-widest px-2">{t.myMeds}</h3>
            {medicines.length === 0 ? (
              <p className="text-slate-400 dark:text-slate-500 text-center py-10 bg-white dark:bg-slate-900 rounded-3xl border border-dashed border-slate-200 dark:border-slate-800 text-sm font-medium">{t.noMeds}</p>
            ) : (
              medicines.map(med => (
                <div key={med.id} className="flex items-center justify-between p-4 bg-white dark:bg-slate-900 border border-slate-50 dark:border-slate-800 rounded-2xl shadow-sm hover:border-indigo-100 transition-colors">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-500 dark:text-indigo-400 rounded-xl flex items-center justify-center">
                      <i className="fas fa-pills"></i>
                    </div>
                    <div>
                      <p className="font-black text-slate-800 dark:text-slate-100 leading-tight">{med.name}</p>
                      <p className="text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-wider"><i className="far fa-clock mr-1"></i> {med.time}</p>
                    </div>
                  </div>
                  <button onClick={() => deleteMed(med.id)} className="text-red-400 hover:text-red-600 p-2.5 bg-red-50 dark:bg-red-900/30 rounded-xl transition-colors">
                    <i className="fas fa-trash-alt"></i>
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default RemindersView;

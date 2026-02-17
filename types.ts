
export enum AppTab {
  REMINDERS = 'reminders',
  TRAINING = 'training',
  NUTRITION = 'nutrition',
  HISTORY = 'history'
}

export type Theme = 'light' | 'dark';

export type Language = 'pt' | 'en' | 'es' | 'fr';

export type UserSex = 'male' | 'female' | 'trans' | 'nopref';

export interface UserProfile {
  fullName: string;
  heightCm: number;
  weightKg: number;
  targetWeightKg: number;
  age: number;
  sex: UserSex;
}

export interface Medicine {
  id: string;
  name: string;
  dosage: string;
  time: string;
  active: boolean;
}

export interface WaterSchedule {
  startTime: string; // HH:mm
  endTime: string;   // HH:mm
  intervalHours: number;
}

export interface WorkoutSession {
  id: string;
  type: 'walking' | 'running';
  startTime: number;
  endTime?: number;
  durationSeconds: number;
  distanceKm: number;
  caloriesBurned: number;
  steps: number;
}

export interface Meal {
  id: string;
  name: string;
  weightKg: number;
  calories: number;
  time: string;
}

export interface DayRecord {
  date: string; // YYYY-MM-DD
  caloriesConsumed: number;
  caloriesBurned: number;
  trainingMinutes: number;
  steps: number;
}

export interface MonthRecord {
  monthName: string;
  totalCaloriesBurned: number;
  totalTrainingHours: number;
  totalSteps: number;
}

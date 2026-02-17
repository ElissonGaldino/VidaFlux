
import { GoogleGenAI, Type } from "@google/genai";
import { Language } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const getMealPlan = async (calorieTarget: number, language: Language) => {
  const prompts: Record<Language, string> = {
    pt: `Gere um plano alimentar diário saudável (Café da manhã, Almoço, Jantar, Lanche) para uma meta de ${calorieTarget} calorias. Inclua o peso em kg para cada refeição e a contagem individual de calorias. Forneça conselhos para um dia melhor. Responda em Português.`,
    en: `Generate a healthy daily meal plan (Breakfast, Lunch, Dinner, Snack) for a target of ${calorieTarget} calories. Include the weight in kg for each meal and the individual calorie count. Provide advice for a better day. Respond in English.`,
    es: `Genera un plan de alimentación diario saludable (Desayuno, Almuerzo, Cena, Merienda) para un objetivo de ${calorieTarget} calorías. Incluye el peso en kg para cada comida y el recuento individual de calorías. Brinda consejos para un mejor día. Responde en Español.`,
    fr: `Générez un plan de repas quotidien sain (Petit-déjeuner, Déjeuner, Dîner, Collation) pour un objectif de ${calorieTarget} calories. Incluez le poids en kg pour chaque repas et le nombre de calories individuel. Donnez des conseils pour une meilleure journée. Répondez en Français.`
  };

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompts[language] || prompts.en,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            meals: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  weightKg: { type: Type.NUMBER },
                  calories: { type: Type.NUMBER },
                  time: { type: Type.STRING }
                },
                required: ["name", "weightKg", "calories", "time"]
              }
            },
            generalAdvice: { type: Type.STRING }
          },
          required: ["meals", "generalAdvice"]
        }
      }
    });

    return JSON.parse(response.text);
  } catch (error) {
    console.error("Error fetching meal plan:", error);
    return null;
  }
};

// constants/index.ts
export * from "./theme";

export const APP_NAME = "TrustFeed AI";
export const APP_TAGLINE = "AI-powered trust in every post";

// Replace with your actual Supabase project URL and anon key
// (or load from an .env file / Expo Constants)
export const SUPABASE_URL  = process.env.EXPO_PUBLIC_SUPABASE_URL  ?? "https://your-project.supabase.co";
export const SUPABASE_ANON = process.env.EXPO_PUBLIC_SUPABASE_ANON ?? "your-anon-key";

// Replace with your actual Gemini API key
export const GEMINI_API_KEY = process.env.EXPO_PUBLIC_GEMINI_API_KEY ?? "your-gemini-api-key";
export const GEMINI_MODEL   = "gemini-1.5-flash";

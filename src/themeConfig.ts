export type ThemeId = "music" | "glass" | "light" | "cyber";
export type BackgroundMode = "solid" | "gradient" | "wallpaper" | "custom";

export type AppearanceSettings = {
  theme: ThemeId;
  backgroundMode: BackgroundMode;
  backgroundId: string;
  darkening: number;
  blur: number;
  animatedBackground: boolean;
  accentColor: string;
  customImage: string;
};

export const APPEARANCE_STORAGE_KEY = "session-study-appearance";
export const MAX_CUSTOM_IMAGE_BYTES = 2 * 1024 * 1024;
export const MAX_CUSTOM_IMAGE_LENGTH = 2_900_000;

export const THEME_PRESETS: {
  id: ThemeId;
  label: string;
  description: string;
  preview: string;
  accentColor: string;
  accentHover: string;
}[] = [
  {
    id: "music",
    label: "Яндекс Музыка",
    description: "Глубокий тёмный и тёплый",
    preview: "linear-gradient(135deg, #0b0b0d 48%, #ffcc00 49%, #ff6b00 100%)",
    accentColor: "#FFCC00",
    accentHover: "#FF6B00",
  },
  {
    id: "glass",
    label: "Стекло",
    description: "Матовые панели и мягкий свет",
    preview: "linear-gradient(135deg, #16192f 35%, #9686ff 100%)",
    accentColor: "#B7A7FF",
    accentHover: "#D1C8FF",
  },
  {
    id: "light",
    label: "Minimal Light",
    description: "Светлый фон и спокойный синий",
    preview: "linear-gradient(135deg, #f5f5f7 45%, #3569d4 46%, #80a5ff 100%)",
    accentColor: "#3569D4",
    accentHover: "#244FB2",
  },
  {
    id: "cyber",
    label: "Cyber / Neon",
    description: "Неон и чёткие границы",
    preview: "linear-gradient(135deg, #050505 38%, #9d4edd 68%, #00f5d4 100%)",
    accentColor: "#9D4EDD",
    accentHover: "#00F5D4",
  },
];

export const GRADIENT_BACKGROUNDS = [
  {
    id: "sunset",
    label: "Закат",
    background:
      "radial-gradient(ellipse at 15% 15%, #bd5148 0%, transparent 42%), radial-gradient(ellipse at 84% 78%, #d58637 0%, transparent 38%), linear-gradient(135deg, #19131f, #382039 55%, #171a29)",
    lightBackground:
      "radial-gradient(ellipse at 15% 15%, #ffc0a5 0%, transparent 42%), radial-gradient(ellipse at 84% 78%, #ffe1aa 0%, transparent 38%), linear-gradient(135deg, #fff4f1, #f8e9f4 55%, #f7eff2)",
  },
  {
    id: "aurora",
    label: "Северное сияние",
    background:
      "radial-gradient(ellipse at 15% 80%, #087b78 0%, transparent 38%), radial-gradient(ellipse at 72% 18%, #5261a4 0%, transparent 42%), linear-gradient(140deg, #07151b, #172239 58%, #10151b)",
    lightBackground:
      "radial-gradient(ellipse at 15% 80%, #b4e8d8 0%, transparent 38%), radial-gradient(ellipse at 72% 18%, #c4d2f3 0%, transparent 42%), linear-gradient(140deg, #f1f8f6, #eaf0fb 58%, #f0f3f8)",
  },
  {
    id: "cosmos",
    label: "Глубокий космос",
    background:
      "radial-gradient(ellipse at 23% 24%, #6b3478 0%, transparent 39%), radial-gradient(ellipse at 86% 77%, #2d4d82 0%, transparent 42%), linear-gradient(145deg, #090a16, #1d1730 55%, #101625)",
    lightBackground:
      "radial-gradient(ellipse at 23% 24%, #dfc5ef 0%, transparent 39%), radial-gradient(ellipse at 86% 77%, #bfd4f4 0%, transparent 42%), linear-gradient(145deg, #f5f1fa, #efebf8 55%, #edf2fb)",
  },
  {
    id: "lime",
    label: "Лайм и графит",
    background:
      "radial-gradient(ellipse at 85% 20%, #527639 0%, transparent 36%), radial-gradient(ellipse at 12% 87%, #305850 0%, transparent 40%), linear-gradient(135deg, #101512, #252b28 55%, #111417)",
    lightBackground:
      "radial-gradient(ellipse at 85% 20%, #d5e8b3 0%, transparent 36%), radial-gradient(ellipse at 12% 87%, #b8dfd1 0%, transparent 40%), linear-gradient(135deg, #f5f8ee, #eef4ed 55%, #f0f3f4)",
  },
  {
    id: "twilight",
    label: "Сумерки",
    background:
      "radial-gradient(ellipse at 15% 25%, #934873 0%, transparent 40%), radial-gradient(ellipse at 80% 75%, #455e9b 0%, transparent 42%), linear-gradient(140deg, #17111e, #282039 55%, #111726)",
    lightBackground:
      "radial-gradient(ellipse at 15% 25%, #f1c5d9 0%, transparent 40%), radial-gradient(ellipse at 80% 75%, #c5d2f1 0%, transparent 42%), linear-gradient(140deg, #faf1f6, #f2eef8 55%, #edf1fa)",
  },
];

export const WALLPAPER_BACKGROUNDS = [
  {
    id: "lofi-window",
    label: "Ночной город",
    background:
      "radial-gradient(ellipse at 18% 60%, #ffad5c88 0 3%, transparent 15%), radial-gradient(ellipse at 76% 34%, #5989c277 0 4%, transparent 22%), linear-gradient(180deg, #17253b 0%, #312d45 55%, #141821 100%), repeating-linear-gradient(90deg, transparent 0 11%, #c7d7ff12 11.2% 11.5%, transparent 11.7% 22%)",
    lightBackground:
      "radial-gradient(ellipse at 18% 60%, #ffd29c 0 3%, transparent 15%), radial-gradient(ellipse at 76% 34%, #b9c9ee 0 4%, transparent 22%), linear-gradient(180deg, #e8eef9 0%, #f4eaf3 55%, #f1f3f8 100%), repeating-linear-gradient(90deg, transparent 0 11%, #52617b12 11.2% 11.5%, transparent 11.7% 22%)",
  },
  {
    id: "mountains",
    label: "Тихие горы",
    background:
      "linear-gradient(160deg, transparent 0 51%, #213448 51.2% 63%, transparent 63.2%), linear-gradient(205deg, transparent 0 57%, #172837 57.2% 72%, transparent 72.2%), radial-gradient(ellipse at 70% 22%, #dfb58d88 0 5%, transparent 28%), linear-gradient(180deg, #25344d, #647387 52%, #18242e)",
    lightBackground:
      "linear-gradient(160deg, transparent 0 51%, #c4d1df 51.2% 63%, transparent 63.2%), linear-gradient(205deg, transparent 0 57%, #d4dfeb 57.2% 72%, transparent 72.2%), radial-gradient(ellipse at 70% 22%, #f5d6a988 0 5%, transparent 28%), linear-gradient(180deg, #e5ebf5, #e9e9ee 52%, #e8efe9)",
  },
  {
    id: "film-grain",
    label: "Плёночный вечер",
    background:
      "radial-gradient(ellipse at 22% 25%, #cc8b6a77, transparent 42%), radial-gradient(ellipse at 80% 78%, #647b8a88, transparent 40%), repeating-linear-gradient(135deg, #fff1 0 1px, transparent 1px 5px), linear-gradient(145deg, #302a34, #62535b 52%, #202c34)",
    lightBackground:
      "radial-gradient(ellipse at 22% 25%, #f3cfb777, transparent 42%), radial-gradient(ellipse at 80% 78%, #c2d5dc88, transparent 40%), repeating-linear-gradient(135deg, #4451 0 1px, transparent 1px 5px), linear-gradient(145deg, #f5eeea, #eee8ed 52%, #eaf0f0)",
  },
  {
    id: "violet-haze",
    label: "Неоновая дымка",
    background:
      "radial-gradient(ellipse at 22% 75%, #ec519477, transparent 38%), radial-gradient(ellipse at 80% 24%, #5979e699, transparent 40%), linear-gradient(140deg, #111222, #322344 55%, #141a32)",
    lightBackground:
      "radial-gradient(ellipse at 22% 75%, #f6c2da77, transparent 38%), radial-gradient(ellipse at 80% 24%, #c1d3f499, transparent 40%), linear-gradient(140deg, #f1f0f8, #f2eaf5 55%, #edf1fa)",
  },
  {
    id: "forest-dawn",
    label: "Рассвет в лесу",
    background:
      "radial-gradient(ellipse at 52% 28%, #e6b87088, transparent 32%), linear-gradient(120deg, transparent 0 35%, #142820 35.2% 52%, transparent 52.2%), linear-gradient(240deg, transparent 0 45%, #203529 45.2% 65%, transparent 65.2%), linear-gradient(180deg, #334354, #61705d 52%, #17241f)",
    lightBackground:
      "radial-gradient(ellipse at 52% 28%, #f5dfb188, transparent 32%), linear-gradient(120deg, transparent 0 35%, #c4d5c8 35.2% 52%, transparent 52.2%), linear-gradient(240deg, transparent 0 45%, #d7e2d4 45.2% 65%, transparent 65.2%), linear-gradient(180deg, #e3ebf2, #e9efe1 52%, #e4eee6)",
  },
];

export const DEFAULT_APPEARANCE: AppearanceSettings = {
  theme: "music",
  backgroundMode: "solid",
  backgroundId: "sunset",
  darkening: 42,
  blur: 0,
  animatedBackground: true,
  accentColor: "#FFCC00",
  customImage: "",
};

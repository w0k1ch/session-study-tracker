import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  APPEARANCE_STORAGE_KEY,
  DEFAULT_APPEARANCE,
  GRADIENT_BACKGROUNDS,
  MAX_CUSTOM_IMAGE_LENGTH,
  THEME_PRESETS,
  WALLPAPER_BACKGROUNDS,
  type AppearanceSettings,
  type BackgroundMode,
  type ThemeId,
} from "../themeConfig";

type ThemeContextValue = {
  settings: AppearanceSettings;
  saveError: string | null;
  updateSettings: (changes: Partial<AppearanceSettings>) => void;
  resetSettings: () => void;
};

type LoadedAppearance = {
  settings: AppearanceSettings;
  error: string | null;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);
const customImagePattern = /^data:image\/(?:png|jpeg|webp|avif);base64,[A-Za-z0-9+/]+={0,2}$/;
const hexColorPattern = /^#[\da-f]{6}$/i;
const numberInRange = (value: unknown, min: number, max: number): value is number =>
  typeof value === "number" && Number.isFinite(value) && value >= min && value <= max;

function isThemeId(value: unknown): value is ThemeId {
  return THEME_PRESETS.some((theme) => theme.id === value);
}

function isBackgroundMode(value: unknown): value is BackgroundMode {
  return value === "solid" || value === "gradient" || value === "wallpaper" || value === "custom";
}

function isSafeCustomImage(value: unknown): value is string {
  if (typeof value !== "string" || value.length > MAX_CUSTOM_IMAGE_LENGTH) return false;
  if (value === "") return true;
  if (customImagePattern.test(value)) return true;

  try {
    return new URL(value).protocol === "https:";
  } catch {
    return false;
  }
}

function isValidSettings(value: unknown): value is AppearanceSettings {
  if (!value || typeof value !== "object") return false;
  const settings = value as Record<string, unknown>;
  const validBackgroundId =
    (settings.backgroundMode === "gradient" && GRADIENT_BACKGROUNDS.some((item) => item.id === settings.backgroundId)) ||
    (settings.backgroundMode === "wallpaper" && WALLPAPER_BACKGROUNDS.some((item) => item.id === settings.backgroundId)) ||
    (settings.backgroundMode === "solid" && typeof settings.backgroundId === "string") ||
    (settings.backgroundMode === "custom" && typeof settings.backgroundId === "string");

  return isThemeId(settings.theme) &&
    isBackgroundMode(settings.backgroundMode) &&
    validBackgroundId &&
    numberInRange(settings.darkening, 0, 85) &&
    numberInRange(settings.blur, 0, 20) &&
    typeof settings.animatedBackground === "boolean" &&
    typeof settings.accentColor === "string" &&
    hexColorPattern.test(settings.accentColor) &&
    isSafeCustomImage(settings.customImage);
}

function loadAppearance(): LoadedAppearance {
  try {
    const saved = window.localStorage.getItem(APPEARANCE_STORAGE_KEY);
    if (!saved) return { settings: DEFAULT_APPEARANCE, error: null };
    const parsed: unknown = JSON.parse(saved);
    if (!isValidSettings(parsed)) throw new Error("Сохранённые настройки оформления имеют неверный формат.");
    return { settings: parsed, error: null };
  } catch (error) {
    return {
      settings: DEFAULT_APPEARANCE,
      error: `Не удалось загрузить оформление: ${error instanceof Error ? error.message : "неизвестная ошибка"}`,
    };
  }
}

function getBackgroundImage(settings: AppearanceSettings): string {
  if (settings.backgroundMode === "gradient") {
    const preset = GRADIENT_BACKGROUNDS.find((item) => item.id === settings.backgroundId);
    return preset ? (settings.theme === "light" ? preset.lightBackground : preset.background) : "none";
  }
  if (settings.backgroundMode === "wallpaper") {
    const preset = WALLPAPER_BACKGROUNDS.find((item) => item.id === settings.backgroundId);
    return preset ? (settings.theme === "light" ? preset.lightBackground : preset.background) : "none";
  }
  if (settings.backgroundMode !== "custom" || !settings.customImage) return "none";
  const image = customImagePattern.test(settings.customImage)
    ? settings.customImage
    : new URL(settings.customImage).href;
  return `url("${image}")`;
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [loaded] = useState(loadAppearance);
  const [settings, setSettings] = useState(loaded.settings);
  const [saveError, setSaveError] = useState(loaded.error);
  const [persistenceEnabled, setPersistenceEnabled] = useState(loaded.error === null);
  const lastSavedValue = useRef(JSON.stringify(loaded.settings));

  const updateSettings = useCallback((changes: Partial<AppearanceSettings>) => {
    setSettings((current) => ({ ...current, ...changes }));
    setPersistenceEnabled(true);
    setSaveError(null);
  }, []);

  const resetSettings = useCallback(() => {
    setSettings(DEFAULT_APPEARANCE);
    setPersistenceEnabled(true);
    setSaveError(null);
  }, []);

  useLayoutEffect(() => {
    const root = document.documentElement;
    const theme = THEME_PRESETS.find((item) => item.id === settings.theme)!;
    root.dataset.theme = settings.theme;
    root.dataset.backgroundMode = settings.backgroundMode;
    root.dataset.backgroundMotion = String(settings.backgroundMode === "gradient" && settings.animatedBackground);
    root.style.setProperty("--accent-color", settings.accentColor);
    root.style.setProperty(
      "--accent-hover",
      settings.accentColor.toLowerCase() === theme.accentColor.toLowerCase()
        ? theme.accentHover
        : `color-mix(in srgb, ${settings.accentColor} 78%, white)`,
    );
    root.style.setProperty("--page-background-image", getBackgroundImage(settings));
    const showPhotoBackground = settings.backgroundMode === "wallpaper" || settings.backgroundMode === "custom";
    root.style.setProperty("--background-dim", String(showPhotoBackground ? settings.darkening / 100 : 0));
    root.style.setProperty("--background-blur", `${showPhotoBackground ? settings.blur : 0}px`);

    const themeColor = settings.theme === "light" ? "#F5F5F7" : settings.theme === "cyber" ? "#050505" : "#0B0B0D";
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", themeColor);
  }, [settings]);

  useEffect(() => {
    if (!persistenceEnabled) return;
    const serialized = JSON.stringify(settings);
    if (serialized === lastSavedValue.current) return;
    try {
      window.localStorage.setItem(APPEARANCE_STORAGE_KEY, serialized);
      lastSavedValue.current = serialized;
      setSaveError(null);
    } catch (error) {
      setSaveError(`Не удалось сохранить оформление: ${error instanceof Error ? error.message : "неизвестная ошибка"}`);
    }
  }, [settings, persistenceEnabled]);

  useEffect(() => {
    function syncAppearance(event: StorageEvent) {
      if (event.key !== APPEARANCE_STORAGE_KEY || event.newValue === null) return;
      try {
        const parsed: unknown = JSON.parse(event.newValue);
        if (!isValidSettings(parsed)) throw new Error("Настройки оформления имеют неверный формат.");
        lastSavedValue.current = JSON.stringify(parsed);
        setSettings(parsed);
        setSaveError(null);
        setPersistenceEnabled(true);
      } catch (error) {
        setSaveError(`Не удалось синхронизировать оформление: ${error instanceof Error ? error.message : "неизвестная ошибка"}`);
      }
    }

    window.addEventListener("storage", syncAppearance);
    return () => window.removeEventListener("storage", syncAppearance);
  }, []);

  return (
    <ThemeContext.Provider value={{ settings, saveError, updateSettings, resetSettings }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) throw new Error("useTheme должен использоваться внутри ThemeProvider.");
  return context;
}

export type { AppearanceSettings };

import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { Check, ImagePlus, Palette, RotateCcw, Upload, X } from "lucide-react";
import {
  GRADIENT_BACKGROUNDS,
  MAX_CUSTOM_IMAGE_BYTES,
  THEME_PRESETS,
  WALLPAPER_BACKGROUNDS,
  type BackgroundMode,
} from "../themeConfig";
import { useTheme } from "../store/ThemeContext";
import "./appearance.css";

type AppearanceDrawerProps = {
  open: boolean;
  onClose: () => void;
};

const BACKGROUND_MODES: { id: BackgroundMode; label: string }[] = [
  { id: "solid", label: "Цвет" },
  { id: "gradient", label: "Градиенты" },
  { id: "wallpaper", label: "Обои" },
  { id: "custom", label: "Свой фон" },
];

function isRemoteImage(value: string) {
  try {
    return new URL(value).protocol === "https:";
  } catch {
    return false;
  }
}

function AppearanceDrawer({ open, onClose }: AppearanceDrawerProps) {
  const { settings, saveError, updateSettings, resetSettings } = useTheme();
  const fileInput = useRef<HTMLInputElement>(null);
  const [urlDraft, setUrlDraft] = useState(() => isRemoteImage(settings.customImage) ? settings.customImage : "");
  const [customError, setCustomError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  function selectTheme(theme: typeof THEME_PRESETS[number]) {
    updateSettings({ theme: theme.id, accentColor: theme.accentColor });
  }

  function selectBackgroundMode(mode: BackgroundMode) {
    const backgroundId = mode === "gradient"
      ? GRADIENT_BACKGROUNDS[0].id
      : mode === "wallpaper"
        ? WALLPAPER_BACKGROUNDS[0].id
        : settings.backgroundId;
    updateSettings({ backgroundMode: mode, backgroundId });
    setCustomError(null);
  }

  function applyRemoteImage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = urlDraft.trim();
    try {
      const url = new URL(value);
      if (url.protocol !== "https:") throw new Error("Используй защищённую ссылку, начинающуюся с https://.");
      if (url.href.length > 2048) throw new Error("Ссылка слишком длинная.");
      updateSettings({ backgroundMode: "custom", customImage: url.href });
      setCustomError(null);
    } catch (error) {
      setCustomError(error instanceof Error ? error.message : "Не удалось проверить ссылку.");
    }
  }

  async function uploadImage(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = "";
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp", "image/avif"].includes(file.type)) {
      setCustomError("Поддерживаются изображения JPEG, PNG, WebP и AVIF.");
      return;
    }
    if (file.size > MAX_CUSTOM_IMAGE_BYTES) {
      setCustomError("Файл должен быть не больше 2 МБ, чтобы поместиться в хранилище настроек.");
      return;
    }

    try {
      const image = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => typeof reader.result === "string" ? resolve(reader.result) : reject(new Error("Не удалось прочитать изображение."));
        reader.onerror = () => reject(new Error("Не удалось прочитать изображение."));
        reader.readAsDataURL(file);
      });
      updateSettings({ backgroundMode: "custom", customImage: image });
      setUrlDraft("");
      setCustomError(null);
    } catch (error) {
      setCustomError(error instanceof Error ? error.message : "Не удалось загрузить изображение.");
    }
  }

  function updateRange(field: "darkening" | "blur", value: string) {
    if (field === "darkening") updateSettings({ darkening: Number(value) });
    else updateSettings({ blur: Number(value) });
  }

  const wallpaperControls = settings.backgroundMode === "wallpaper" || settings.backgroundMode === "custom";
  const activeImage = settings.customImage;

  return (
    <div
      className="appearance-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <aside className="appearance-drawer" role="dialog" aria-modal="true" aria-labelledby="appearance-title">
        <div className="appearance-header">
          <div className="appearance-heading">
            <span className="appearance-heading-icon"><Palette size={18} /></span>
            <div>
              <span className="appearance-kicker">ПЕРСОНАЛИЗАЦИЯ</span>
              <h2 id="appearance-title">Внешний вид</h2>
            </div>
          </div>
          <button className="appearance-close" type="button" onClick={onClose} aria-label="Закрыть оформление"><X size={19} /></button>
        </div>

        <div className="appearance-content">
          <section className="appearance-section">
            <div className="appearance-section-title">
              <div><h3>Стиль интерфейса</h3><p>Выбери настроение приложения</p></div>
            </div>
            <div className="theme-preset-grid">
              {THEME_PRESETS.map((theme) => (
                <button
                  className={`theme-preset ${settings.theme === theme.id ? "is-selected" : ""}`}
                  key={theme.id}
                  type="button"
                  aria-pressed={settings.theme === theme.id}
                  onClick={() => selectTheme(theme)}
                >
                  <span className="theme-preset-swatch" style={{ background: theme.preview }}>
                    {settings.theme === theme.id && <Check size={16} />}
                  </span>
                  <span className="theme-preset-copy"><strong>{theme.label}</strong><small>{theme.description}</small></span>
                </button>
              ))}
            </div>
            <label className="appearance-color-control">
              <span><strong>Акцентный цвет</strong><small>Кнопки, отметки и прогресс</small></span>
              <input
                type="color"
                value={settings.accentColor}
                aria-label="Выбрать акцентный цвет"
                onChange={(event) => updateSettings({ accentColor: event.target.value.toUpperCase() })}
              />
            </label>
          </section>

          <section className="appearance-section">
            <div className="appearance-section-title">
              <div><h3>Фон приложения</h3><p>Поверх выбранного стиля</p></div>
            </div>
            <div className="background-mode-switch" role="group" aria-label="Режим фона">
              {BACKGROUND_MODES.map((mode) => (
                <button
                  className={settings.backgroundMode === mode.id ? "is-selected" : ""}
                  key={mode.id}
                  type="button"
                  aria-pressed={settings.backgroundMode === mode.id}
                  onClick={() => selectBackgroundMode(mode.id)}
                >
                  {mode.label}
                </button>
              ))}
            </div>

            {settings.backgroundMode === "solid" && (
              <div className="background-solid-preview">
                <span className="background-solid-swatch" />
                <span><strong>Цвет темы</strong><small>Используется основной фон выбранного стиля</small></span>
              </div>
            )}

            {settings.backgroundMode === "gradient" && (
              <>
                <div className="background-preset-grid">
                  {GRADIENT_BACKGROUNDS.map((background) => (
                    <button
                      className={`background-preset ${settings.backgroundId === background.id ? "is-selected" : ""}`}
                      key={background.id}
                      type="button"
                      aria-pressed={settings.backgroundId === background.id}
                      onClick={() => updateSettings({ backgroundId: background.id })}
                    >
                      <span className="background-preset-art" style={{ backgroundImage: settings.theme === "light" ? background.lightBackground : background.background }}>
                        {settings.backgroundId === background.id && <Check size={16} />}
                      </span>
                      <span>{background.label}</span>
                    </button>
                  ))}
                </div>
                <label className="appearance-toggle-row">
                  <span><strong>Медленное переливание</strong><small>Плавная анимация градиента</small></span>
                  <input
                    type="checkbox"
                    checked={settings.animatedBackground}
                    onChange={(event) => updateSettings({ animatedBackground: event.target.checked })}
                  />
                </label>
              </>
            )}

            {settings.backgroundMode === "wallpaper" && (
              <div className="background-preset-grid">
                {WALLPAPER_BACKGROUNDS.map((background) => (
                  <button
                    className={`background-preset ${settings.backgroundId === background.id ? "is-selected" : ""}`}
                    key={background.id}
                    type="button"
                    aria-pressed={settings.backgroundId === background.id}
                    onClick={() => updateSettings({ backgroundId: background.id })}
                  >
                    <span className="background-preset-art" style={{ backgroundImage: settings.theme === "light" ? background.lightBackground : background.background }}>
                      {settings.backgroundId === background.id && <Check size={16} />}
                    </span>
                    <span>{background.label}</span>
                  </button>
                ))}
              </div>
            )}

            {settings.backgroundMode === "custom" && (
              <div className="custom-background-controls">
                <button className="appearance-upload-button" type="button" onClick={() => fileInput.current?.click()}>
                  {activeImage.startsWith("data:image/") ? <Check size={16} /> : <Upload size={16} />}
                  {activeImage.startsWith("data:image/") ? "Изображение загружено" : "Загрузить с устройства"}
                </button>
                <input
                  ref={fileInput}
                  className="visually-hidden"
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/avif"
                  onChange={uploadImage}
                />
                <form className="custom-image-url-form" onSubmit={applyRemoteImage}>
                  <label htmlFor="custom-image-url">Или вставь ссылку на изображение</label>
                  <div>
                    <input
                      id="custom-image-url"
                      type="url"
                      value={urlDraft}
                      maxLength={2048}
                      placeholder="https://example.com/image.jpg"
                      onChange={(event) => setUrlDraft(event.target.value)}
                    />
                    <button type="submit" disabled={!urlDraft.trim()}>Применить</button>
                  </div>
                </form>
                {activeImage && (
                  <button
                    className="appearance-remove-image"
                    type="button"
                    onClick={() => {
                      updateSettings({ customImage: "" });
                      setUrlDraft("");
                    }}
                  >
                    Убрать своё изображение
                  </button>
                )}
              </div>
            )}

            {wallpaperControls && (
              <div className="appearance-sliders">
                <label className="appearance-range">
                  <span><strong>Затемнение фона</strong><output>{settings.darkening}%</output></span>
                  <input type="range" min="0" max="85" step="1" value={settings.darkening} onChange={(event) => updateRange("darkening", event.target.value)} />
                </label>
                <label className="appearance-range">
                  <span><strong>Размытие фона</strong><output>{settings.blur}px</output></span>
                  <input type="range" min="0" max="20" step="1" value={settings.blur} onChange={(event) => updateRange("blur", event.target.value)} />
                </label>
              </div>
            )}
            {customError && <p className="appearance-error" role="alert">{customError}</p>}
          </section>

          <section className="appearance-preview-section">
            <div className="appearance-section-title"><div><h3>Предпросмотр</h3><p>Настройки применяются сразу</p></div></div>
            <div className="appearance-preview-card">
              <span className="appearance-preview-cover"><ImagePlus size={19} /></span>
              <span className="appearance-preview-copy"><strong>Математический анализ</strong><small>Подготовка к экзамену</small><span><i /></span></span>
            </div>
          </section>

          {saveError && <p className="appearance-error" role="alert">{saveError}</p>}
        </div>

        <div className="appearance-footer">
          <button className="appearance-reset-button" type="button" onClick={resetSettings}><RotateCcw size={15} />Сбросить по умолчанию</button>
          <button className="appearance-done-button" type="button" onClick={onClose}>Готово</button>
        </div>
      </aside>
    </div>
  );
}

export default AppearanceDrawer;

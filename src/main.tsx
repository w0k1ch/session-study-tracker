import { StrictMode } from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import { StudyDataProvider } from "./store/StudyDataContext";
import { ThemeProvider } from "./store/ThemeContext";
import "./index.css";

const isWebOrigin = window.location.protocol === "http:" || window.location.protocol === "https:";

if (isWebOrigin && "serviceWorker" in navigator) {
  void navigator.serviceWorker.register("/sw.js").catch((error: unknown) => {
    console.error("Не удалось зарегистрировать Service Worker:", error);
  });
}

ReactDOM.createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ThemeProvider>
      <StudyDataProvider>
        <App />
      </StudyDataProvider>
    </ThemeProvider>
  </StrictMode>,
);

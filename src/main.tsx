import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "../index.css";
import App from "./App.tsx";
import { reloadOnStaleBuild } from "./lib/staleBuild";
import { consent } from "./lib/consent";
import { startI18n } from "./i18n";

reloadOnStaleBuild();
consent.start();
startI18n().then(() =>
	createRoot(document.getElementById("root")!).render(
		<StrictMode>
			<App />
		</StrictMode>
	)
);

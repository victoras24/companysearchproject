import "i18next";
import type { EnglishTexts } from "./index";

declare module "i18next" {
	interface CustomTypeOptions {
		defaultNS: "common";
		resources: EnglishTexts;
	}
}

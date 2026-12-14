import "i18next";
import type { englishResources } from "./index";

declare module "i18next" {
	interface CustomTypeOptions {
		defaultNS: "common";
		resources: typeof englishResources;
	}
}

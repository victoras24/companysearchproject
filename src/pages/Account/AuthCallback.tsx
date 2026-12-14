import { useEffect } from "react";
import { useNavigate } from "react-router";
import { observer } from "mobx-react";
import { toast } from "sonner";
import { useTranslation } from "react-i18next";
import { auth } from "@/auth";
import { SessionLoader } from "@/auth/RequireUser";
import { APP_HOME } from "@/site/SiteHeader";

/**
 * Where Supabase sends the browser back after a Google sign-in or an email confirmation. The
 * auth module picks the session up from the URL; this page only waits for the outcome.
 */
const AuthCallback = observer(() => {
	const { t } = useTranslation("auth");
	const navigate = useNavigate();
	const state = auth.state;

	useEffect(() => {
		if (state.status === "signed-in") {
			toast.success(t("callback.welcome", { name: state.profile.fullName || state.profile.email }));
			navigate(APP_HOME, { replace: true });
		} else if (state.status === "signed-out") {
			toast.error(t("callback.failed"));
			navigate("/login", { replace: true });
		}
	}, [state, navigate, t]);

	return <SessionLoader />;
});

export default AuthCallback;

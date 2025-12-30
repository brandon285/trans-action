
import { useEffect } from "react";
import AppRouter from "./router";
import { useAuthStore } from "../authStore";

export default function App() {
	useEffect(() => {
		useAuthStore.getState().hydrate();
	}, []);
	return <AppRouter />;
}

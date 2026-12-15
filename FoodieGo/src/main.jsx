// main.jsx
// The entry point of the React app: puts <App /> inside <div id="root"> of index.html.

import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import "./css folder/global.css"; // shared colours, buttons, forms (loaded once for every page)

createRoot(document.getElementById("root")).render(
	<StrictMode>
		<App />
	</StrictMode>,
);

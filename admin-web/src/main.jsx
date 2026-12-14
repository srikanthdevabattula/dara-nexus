import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { Provider } from "react-redux";
import { BrowserRouter } from "react-router-dom";

import App from "./App";
import store from "./store/store";

// Import global Tailwind CSS
import "./styles/index.css";

// Render the React application
createRoot(document.getElementById("root")).render(
  <StrictMode>
    {/* Make Redux store accessible throughout the application */}
    <Provider store={store}>

      {/* Enable client-side routing */}
      <BrowserRouter>
        <App />
      </BrowserRouter>

    </Provider>
  </StrictMode>
);
import { configureStore } from "@reduxjs/toolkit";

import authReducer from "../features/auth/authSlice";

// Configure the centralized Redux store
const store = configureStore({
  // Register application reducers
  reducer: {
    auth: authReducer,
  },

  // Disable Redux DevTools because authentication
  // thunk arguments currently contain OTP values
  devTools: false,
});

export default store;
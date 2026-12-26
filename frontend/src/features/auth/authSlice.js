import { createSlice } from "@reduxjs/toolkit";

const initialState = {
    user: null,
    isAuthenticated: false,
    loading: false,
    authLoading: true
};

const authSlice = createSlice({
    name: "auth",
    initialState,

    reducers: {
        login: (state, action) => {
            state.user = action.payload;
            state.isAuthenticated = true;
        },

        logout: (state) => {
            state.user = null;
            state.isAuthenticated = false;
        },

        setLoading: (state, action) => {
            state.loading = action.payload;
        },

        setAuthLoading: (state, action) => {
            state.authLoading = action.payload;
        }
    }
});

export const { login, logout, setLoading, setAuthLoading } = authSlice.actions;

export default authSlice.reducer;
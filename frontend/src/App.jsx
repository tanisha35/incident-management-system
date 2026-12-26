import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { login, logout, setAuthLoading } from "./features/auth/authSlice";
import { getCurrentUser } from "./features/auth/authService";
import Login from "./pages/Login";
import Register from "./pages/Register";

function App() {
    // return <Register />;
    // return <Login/>

    const authLoading = useSelector(
        (state) => state.auth.authLoading
    );
    const dispatch=useDispatch();
    useEffect(() => {
        const checkAuth = async () => {
            try {
                const response = await getCurrentUser();
                dispatch(login(response.data));
            } catch (error) {
                dispatch(logout());
            }
            finally {
                dispatch(setAuthLoading(false));
            }
        }
        checkAuth();
    }, [dispatch]);

    if (authLoading) {
        return <div>Checking authentication...</div>;
    }

    return <Login/>
}

export default App;
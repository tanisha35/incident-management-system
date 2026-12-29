import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { logout } from "./authSlice";
import { logoutUser } from "./authService";

function useLogout() {
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const handleLogout = async () => {
        try {
            await logoutUser();
        } catch (error) {
            console.error("Logout failed:", error);
            return;
        }

        dispatch(logout());
        navigate("/login", { replace: true });
    };

    return handleLogout;
}

export default useLogout;
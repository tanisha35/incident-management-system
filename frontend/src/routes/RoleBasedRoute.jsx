import { useSelector } from "react-redux";
import { Navigate } from "react-router-dom";

function RoleBasedRoute({ children, allowedRoles }) {
    //1. Retrieve the user from Redux
    const { user, authLoading, isAuthenticated } = useSelector(
        (state) => state.auth
    );
    // 2. Handle authentication loading
    if (authLoading) {
        return <div>Checking authentication...</div>;
    }

    // 3. Check authentication
    if (!isAuthenticated) {
        return <Navigate to="/login" replace />;
    }

    // 4. Check the user's role
    if (!user || !allowedRoles.includes(user.role)) {
        return <Navigate to="/unauthorized" replace />;
    }

    // 5. Allow access
    return children;
}

export default RoleBasedRoute;
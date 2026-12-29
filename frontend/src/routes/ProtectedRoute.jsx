import { useSelector } from "react-redux";
import { Navigate } from "react-router-dom";

function ProtectedRoute({children}){
    const {isAuthenticated, authLoading}= useSelector((state)=>state.auth);

    if(authLoading){
        return <div>Checking Authentication</div>
    }

    if(!isAuthenticated){
        return <Navigate to="/login" replace/>;
    }

    return children;
}

export default ProtectedRoute;
import { Navigate, Outlet } from "react-router";
import { useAuth } from "../components/Context/AuthContext";

interface ProtectedRouteProps {
    requiredRole?: string;
}

export default function ProtectedRoute({
    requiredRole,
}: ProtectedRouteProps) {
    const { isAuthenticated, authLoading, user } = useAuth();

    if (authLoading) {
        return (
            <div className="flex min-h-screen items-center justify-center">
                <p className="text-text-secondary">
                    Loading session...
                </p>
            </div>
        );
    }

    if (!isAuthenticated) {
        return <Navigate to="/login" replace />;
    }

    if (requiredRole && user?.role !== requiredRole) {
        return <Navigate to="/" replace />;
    }

    return <Outlet />;
}
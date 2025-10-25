import { useSelector } from 'react-redux';
import { Outlet, Navigate } from 'react-router-dom';

export default function PrivateRoute() {
  const { currentUser } = useSelector((state) => state.user);

  return currentUser ? (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-blue-100">
      <Outlet />
    </div>
  ) : (
    <Navigate to="/sign-in" />
  );
}

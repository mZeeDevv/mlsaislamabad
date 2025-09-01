import React from 'react';
import { Navigate, useNavigate, Link, Outlet } from 'react-router-dom';
import { useAuth } from '../Auth/AuthContext';
import { auth, signOut } from '../../firebase';

const TeamDashboard = () => {
  const { userData, currentUser, loading } = useAuth();
  const navigate = useNavigate();

  // Check if user is authorized to access team dashboard
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  // If not logged in or not part of a team or admin, redirect to login
  if (!currentUser) {
    return <Navigate to="/login" />;
  }
  
  // If not in a team and not an admin, redirect to home
  if (!userData?.team && userData?.role !== 'admin' && userData?.admin !== true) {
    return <Navigate to="/" />;
  }

  const handleLogout = async () => {
    try {
      await signOut(auth);
      navigate('/login');
    } catch (error) {
      console.error('Error logging out:', error);
    }
  };

  return (
    <div className="flex h-screen bg-gray-100">
      {/* Sidebar */}
      <div className="w-64 bg-blue-800 text-white p-5">
        <div className="mb-8">
          <h2 className="text-2xl font-bold">Team Dashboard</h2>
          <p className="opacity-75 text-sm">Welcome, {userData?.name}</p>
          {userData?.team ? (
            <div className="mt-2 bg-blue-700 rounded-md py-2 px-3">
              <p className="text-sm">
                <span className="opacity-75">Team: </span>
                <span className="font-medium">{userData.team}</span>
              </p>
              {userData?.position && (
                <p className="text-xs mt-1">
                  <span className="opacity-75">Position: </span>
                  <span className={`font-medium ${userData.isTeamLead ? 'bg-green-500' : 'bg-blue-500'} px-2 py-0.5 rounded`}>
                    {userData.isTeamLead ? 'Team Lead' : 'Team Member'}
                  </span>
                </p>
              )}
            </div>
          ) : (
            <div className="mt-2 bg-yellow-600 rounded-md py-2 px-3">
              <p className="text-sm">
                <span className="font-medium">Not assigned to any team</span>
              </p>
              {(userData?.role === 'admin' || userData?.admin === true) && (
                <p className="text-xs mt-1">
                  <span className="opacity-75">Viewing as: </span>
                  <span className="font-medium bg-red-500 px-2 py-0.5 rounded">Administrator</span>
                </p>
              )}
            </div>
          )}
        </div>
        
        <nav className="space-y-2">
          <Link to="/team" className="block py-2.5 px-4 rounded hover:bg-blue-700 transition duration-200">
            Dashboard Home
          </Link>
          <Link to="/team/my-team" className="block py-2.5 px-4 rounded hover:bg-blue-700 transition duration-200">
            My Team
          </Link>
          <Link to="/team/tasks" className="block py-2.5 px-4 rounded hover:bg-blue-700 transition duration-200">
            Tasks
          </Link>
          <Link to="/team/notes" className="block py-2.5 px-4 rounded hover:bg-blue-700 transition duration-200">
            Personal Notes
          </Link>
        </nav>
        
        <div className="absolute bottom-5 w-52">
          <button 
            onClick={handleLogout}
            className="w-full bg-blue-700 hover:bg-blue-600 text-white py-2 px-4 rounded-md text-sm font-medium"
          >
            Log Out
          </button>
        </div>
      </div>
      
      {/* Main content */}
      <div className="flex-1 overflow-auto">
        <header className="bg-white shadow-sm">
          <div className="max-w-7xl mx-auto py-4 px-4 sm:px-6 lg:px-8">
            <h1 className="text-lg font-semibold text-gray-900">Team Portal</h1>
          </div>
        </header>
        
        <main className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default TeamDashboard;

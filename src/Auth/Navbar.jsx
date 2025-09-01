import React, { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from './AuthContext';
import { auth, signOut } from '../../firebase';

const Navbar = () => {
  const { currentUser, userData } = useAuth();
  const navigate = useNavigate();
  
  // Debug logging
  useEffect(() => {
    console.log("Current userData:", userData);
    console.log("User role:", userData?.role);
  }, [userData]);
  
  const handleLogout = async () => {
    try {
      await signOut(auth);
      navigate('/login');
    } catch (error) {
      console.error('Error logging out:', error);
    }
  };
  
  return (
    <nav className="bg-indigo-600 text-white shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center space-x-6">
            <Link to="/" className="text-xl font-bold">MLSA ISB</Link>
            
            {/* Dashboard links based on user role */}
            {currentUser && (
              <div className="flex space-x-4">
                {(userData?.role === 'admin' || userData?.admin === true) && (
                  <Link to="/admin" className="text-white hover:text-indigo-200 px-3 py-2 rounded-md text-sm font-medium">
                    Admin Dashboard
                  </Link>
                )}
                {/* Show Team Dashboard only if user is part of a team or is an admin */}
                {((userData?.team) || (userData?.role === 'admin' || userData?.admin === true)) && (
                  <Link to="/team" className="text-white hover:text-indigo-200 px-3 py-2 rounded-md text-sm font-medium">
                    {userData?.team ? `${userData.team} Team` : 'Team Dashboard'}
                  </Link>
                )}
              </div>
            )}
          </div>
          
          <div className="flex items-center">
            {currentUser ? (
              <div className="flex items-center space-x-4">
                {userData?.photoURL ? (
                  <img 
                    src={userData.photoURL} 
                    alt={userData.name} 
                    className="h-8 w-8 rounded-full object-cover"
                  />
                ) : (
                  <div className="h-8 w-8 rounded-full bg-indigo-300 flex items-center justify-center">
                    <span className="text-indigo-700 font-medium">
                      {userData?.name?.charAt(0) || currentUser.email?.charAt(0)}
                    </span>
                  </div>
                )}
                
                <span className="text-sm font-medium">
                  {userData?.name || currentUser.email}
                  {userData?.role && (
                    <span className="ml-2 bg-indigo-800 text-xs px-2 py-1 rounded-full">
                      {userData.role}
                    </span>
                  )}
                </span>
                
                <button
                  onClick={handleLogout}
                  className="bg-indigo-700 hover:bg-indigo-800 px-4 py-2 rounded-md text-sm font-medium"
                >
                  Logout
                </button>
              </div>
            ) : (
              <div className="space-x-4">
                <Link 
                  to="/login" 
                  className="bg-indigo-700 hover:bg-indigo-800 px-4 py-2 rounded-md text-sm font-medium"
                >
                  Login
                </Link>
                <Link 
                  to="/signup" 
                  className="bg-white text-indigo-600 hover:bg-indigo-50 px-4 py-2 rounded-md text-sm font-medium"
                >
                  Sign Up
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;

import React from 'react';
import { BrowserRouter as Router, Route, Routes, Navigate } from 'react-router-dom';
import { AuthProvider } from './Auth/AuthContext';
import { ProtectedRoute } from './Auth/ProtectedRoute';
import Login from './Auth/Login';
import Signup from './Auth/Signup';
import Navbar from './Auth/Navbar';
import Loading from './Auth/Loading';
import TeamDashboard from './TeamDashboard/TeamDashboard';
import TeamHome from './TeamDashboard/TeamHome';
import MyTeam from './TeamDashboard/MyTeam';
import Tasks from './TeamDashboard/Tasks';
import PersonalNotes from './TeamDashboard/PersonalNotes';
import AdminDashboard from './AdminDashboard/AdminDashboard';
import AdminHome from './AdminDashboard/AdminHome';
import AllUsers from './AdminDashboard/AllUsers';
import EventContent from './AdminDashboard/EventContent';
import AdminTasks from './AdminDashboard/AdminTasks';
import ManageTeam from './AdminDashboard/ManageTeam';

// Home component - this is what users will see after logging in
const Home = () => (
  <div className="min-h-screen bg-gradient-to-r from-blue-500 to-purple-600 flex items-center justify-center">
    <h1 className="text-5xl font-bold text-white text-center px-4 drop-shadow-lg">
      Welcome to My Vite React Application
    </h1>
  </div>
);

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="flex flex-col min-h-screen">
          <Navbar />
          <main className="flex-grow">
            <Routes>
              <Route path="/login" element={<Login />} />
              <Route path="/signup" element={<Signup />} />
              <Route 
                path="/" 
                element={
                  <ProtectedRoute>
                    <Home />
                  </ProtectedRoute>
                } 
              />
              {/* Team Dashboard Routes */}
              <Route
                path="/team"
                element={
                  <ProtectedRoute>
                    <TeamDashboard />
                  </ProtectedRoute>
                }
              >
                <Route index element={<TeamHome />} />
                <Route path="my-team" element={<MyTeam />} />
                <Route path="tasks" element={<Tasks />} />
                <Route path="notes" element={<PersonalNotes />} />
              </Route>
              
              {/* Admin Dashboard Routes */}
              <Route
                path="/admin"
                element={
                  <ProtectedRoute>
                    <AdminDashboard />
                  </ProtectedRoute>
                }
              >
                <Route index element={<AdminHome />} />
                <Route path="users" element={<AllUsers />} />
                <Route path="events" element={<EventContent />} />
                <Route path="tasks" element={<AdminTasks />} />
                <Route path="manage-team" element={<ManageTeam />} />
              </Route>
              <Route path="*" element={<Navigate to="/" />} />
            </Routes>
          </main>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;

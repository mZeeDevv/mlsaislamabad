import React from 'react';
import { Link } from 'react-router-dom';

const AdminHome = () => {
  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-800 mb-8">Admin Dashboard</h1>
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {/* Admin Overview Card */}
        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          <div className="p-6">
            <div className="flex items-center">
              <div className="bg-indigo-500 rounded-md p-3">
                <svg className="h-8 w-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"></path>
                </svg>
              </div>
              <div className="ml-4">
                <h2 className="text-lg font-semibold text-gray-800">Admin Controls</h2>
                <p className="text-gray-600">Manage users and content</p>
              </div>
            </div>
            <div className="mt-6">
              <p className="text-gray-600">Welcome to the admin dashboard. Here you can manage users, control event content, and monitor system activity.</p>
            </div>
          </div>
          <div className="bg-gray-50 px-6 py-4">
            <Link to="/admin/users" className="text-indigo-600 hover:text-indigo-900">View User Management →</Link>
          </div>
        </div>
        
        {/* User Management Card */}
        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          <div className="p-6">
            <div className="flex items-center">
              <div className="bg-green-500 rounded-md p-3">
                <svg className="h-8 w-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"></path>
                </svg>
              </div>
              <div className="ml-4">
                <h2 className="text-lg font-semibold text-gray-800">User Management</h2>
                <p className="text-gray-600">View and manage users</p>
              </div>
            </div>
            <div className="mt-6">
              <p className="text-gray-600">Manage user accounts, update user roles, and review user activity across the platform.</p>
            </div>
          </div>
          <div className="bg-gray-50 px-6 py-4">
            <Link to="/admin/users" className="text-indigo-600 hover:text-indigo-900">Manage Users →</Link>
          </div>
        </div>
        
        {/* Content Management Card */}
        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          <div className="p-6">
            <div className="flex items-center">
              <div className="bg-yellow-500 rounded-md p-3">
                <svg className="h-8 w-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path>
                </svg>
              </div>
              <div className="ml-4">
                <h2 className="text-lg font-semibold text-gray-800">Event Content</h2>
                <p className="text-gray-600">Create and manage events</p>
              </div>
            </div>
            <div className="mt-6">
              <p className="text-gray-600">Create and publish events, manage event details, and control event visibility.</p>
            </div>
          </div>
          <div className="bg-gray-50 px-6 py-4">
            <Link to="/admin/events" className="text-indigo-600 hover:text-indigo-900">Manage Events →</Link>
          </div>
        </div>
        
        {/* Team Tasks Card */}
        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          <div className="p-6">
            <div className="flex items-center">
              <div className="bg-green-500 rounded-md p-3">
                <svg className="h-8 w-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01"></path>
                </svg>
              </div>
              <div className="ml-4">
                <h2 className="text-lg font-semibold text-gray-800">Team Tasks</h2>
                <p className="text-gray-600">Manage team assignments</p>
              </div>
            </div>
            <div className="mt-6">
              <p className="text-gray-600">Create and assign tasks to different teams, track task status, and manage deadlines.</p>
            </div>
          </div>
          <div className="bg-gray-50 px-6 py-4">
            <Link to="/admin/tasks" className="text-indigo-600 hover:text-indigo-900">Manage Tasks →</Link>
          </div>
        </div>
        
        {/* Manage Team Card */}
        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          <div className="p-6">
            <div className="flex items-center">
              <div className="bg-purple-500 rounded-md p-3">
                <svg className="h-8 w-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"></path>
                </svg>
              </div>
              <div className="ml-4">
                <h2 className="text-lg font-semibold text-gray-800">Manage Team</h2>
                <p className="text-gray-600">Organize team structure</p>
              </div>
            </div>
            <div className="mt-6">
              <p className="text-gray-600">Add users to teams, assign team leads, and manage team membership.</p>
            </div>
          </div>
          <div className="bg-gray-50 px-6 py-4">
            <Link to="/admin/manage-team" className="text-indigo-600 hover:text-indigo-900">Manage Team →</Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminHome;

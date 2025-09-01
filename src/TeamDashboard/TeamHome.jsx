import React from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../Auth/AuthContext";

const TeamHome = () => {
  const { userData } = useAuth();
  
  return (
    <div>
      <h2 className="text-2xl font-bold mb-6">Team Dashboard Home</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        {/* Team Info Card */}
        <div className="bg-blue-800 text-white shadow overflow-hidden rounded-lg">
          <div className="px-4 py-5 sm:px-6">
            <h3 className="text-lg leading-6 font-medium">
              Team Information
            </h3>
            <p className="mt-1 max-w-2xl text-sm opacity-75">
              Your team details and role
            </p>
          </div>
          <div className="border-t border-blue-700">
            <dl>
              <div className="px-4 py-4">
                <dt className="text-sm opacity-75">
                  Team
                </dt>
                <dd className="mt-1 text-lg font-semibold">
                  {userData?.team || "Not assigned to a team"}
                </dd>
              </div>
              {userData?.position && (
                <div className="px-4 py-4 border-t border-blue-700">
                  <dt className="text-sm opacity-75">
                    Position
                  </dt>
                  <dd className="mt-1">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      userData.isTeamLead ? "bg-green-500 text-white" : "bg-blue-500 text-white"
                    }`}>
                      {userData.isTeamLead ? "Team Lead" : "Team Member"}
                    </span>
                  </dd>
                </div>
              )}
              <div className="px-4 py-4 border-t border-blue-700">
                <Link 
                  to="/team/my-team" 
                  className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700"
                >
                  View Team Details
                </Link>
              </div>
            </dl>
          </div>
        </div>

        {/* User Info Card */}
        <div className="bg-white shadow overflow-hidden rounded-lg">
          <div className="px-4 py-5 sm:px-6">
            <h3 className="text-lg leading-6 font-medium text-gray-900">
              Your Profile
            </h3>
            <p className="mt-1 max-w-2xl text-sm text-gray-500">
              Personal information
            </p>
          </div>
          <div className="border-t border-gray-200">
            <dl>
              <div className="bg-gray-50 px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                <dt className="text-sm font-medium text-gray-500">
                  Name
                </dt>
                <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">
                  {userData?.name}
                </dd>
              </div>
              <div className="bg-white px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                <dt className="text-sm font-medium text-gray-500">
                  Email
                </dt>
                <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">
                  {userData?.email}
                </dd>
              </div>
              {userData?.admin === true && (
                <div className="bg-gray-50 px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                  <dt className="text-sm font-medium text-gray-500">
                    Admin Access
                  </dt>
                  <dd className="mt-1 text-sm sm:mt-0 sm:col-span-2">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                      Administrator
                    </span>
                    <Link 
                      to="/admin" 
                      className="ml-3 text-sm text-blue-600 hover:text-blue-500"
                    >
                      Go to Admin Dashboard
                    </Link>
                  </dd>
                </div>
              )}
            </dl>
          </div>
        </div>
      </div>

      {/* Tasks Overview */}
      <div className="bg-white shadow overflow-hidden sm:rounded-lg mb-6">
        <div className="px-4 py-5 sm:px-6 flex justify-between items-center">
          <div>
            <h3 className="text-lg leading-6 font-medium text-gray-900">
              Tasks Overview
            </h3>
            <p className="mt-1 max-w-2xl text-sm text-gray-500">
              Recent tasks and status
            </p>
          </div>
          <Link 
            to="/team/tasks" 
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700"
          >
            View All Tasks
          </Link>
        </div>
        <div className="border-t border-gray-200 px-4 py-5">
          <p className="text-gray-500 text-sm italic">Visit the Tasks tab to manage your assignments.</p>
        </div>
      </div>

      {/* Quick Access Cards */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
        <div className="bg-blue-700 text-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0 bg-blue-500 rounded-md p-3">
                <svg className="h-6 w-6 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm opacity-75 truncate">
                    My Team
                  </dt>
                  <dd>
                    <div className="text-lg font-medium">
                      View Team
                    </div>
                  </dd>
                </dl>
              </div>
            </div>
          </div>
          <div className="bg-blue-600 px-5 py-3">
            <div className="text-sm">
              <Link to="/team/my-team" className="font-medium text-white hover:text-blue-100">
                View details →
              </Link>
            </div>
          </div>
        </div>
        
        <div className="bg-indigo-700 text-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0 bg-indigo-500 rounded-md p-3">
                <svg className="h-6 w-6 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
                </svg>
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm opacity-75 truncate">
                    Tasks
                  </dt>
                  <dd>
                    <div className="text-lg font-medium">
                      Manage Tasks
                    </div>
                  </dd>
                </dl>
              </div>
            </div>
          </div>
          <div className="bg-indigo-600 px-5 py-3">
            <div className="text-sm">
              <Link to="/team/tasks" className="font-medium text-white hover:text-indigo-100">
                View details →
              </Link>
            </div>
          </div>
        </div>
        
        <div className="bg-green-700 text-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0 bg-green-500 rounded-md p-3">
                <svg className="h-6 w-6 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm opacity-75 truncate">
                    Personal Notes
                  </dt>
                  <dd>
                    <div className="text-lg font-medium">
                      View Notes
                    </div>
                  </dd>
                </dl>
              </div>
            </div>
          </div>
          <div className="bg-green-600 px-5 py-3">
            <div className="text-sm">
              <Link to="/team/notes" className="font-medium text-white hover:text-green-100">
                View details →
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TeamHome;

import React, { useState, useEffect } from 'react';
import { db } from '../../firebase';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { useAuth } from '../Auth/AuthContext';

const MyTeam = () => {
  const [teamMembers, setTeamMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { userData, currentUser } = useAuth();

  useEffect(() => {
    const fetchTeamMembers = async () => {
      if (!userData?.team) {
        setLoading(false);
        return;
      }
      
      try {
        setLoading(true);
        // First try to find team by teamName field
        let teamQuery = query(collection(db, "team"), where("teamName", "==", userData.team));
        let querySnapshot = await getDocs(teamQuery);
        
        // If no results, try with team field
        if (querySnapshot.empty) {
          teamQuery = query(collection(db, "team"), where("team", "==", userData.team));
          querySnapshot = await getDocs(teamQuery);
        }
        
        if (querySnapshot.empty) {
          setLoading(false);
          return;
        }
        
        const members = [];
        
        // Check if the team has a members array
        for (const teamDoc of querySnapshot.docs) {
          const teamData = teamDoc.data();
          
          if (teamData.members && Array.isArray(teamData.members)) {
            // Process members array
            for (const memberId of teamData.members) {
              const userSnapshot = await getDocs(query(collection(db, "users"), where("uid", "==", memberId)));
              if (!userSnapshot.empty) {
                const userData = userSnapshot.docs[0].data();
                members.push({ 
                  id: memberId,
                  userId: memberId,
                  name: userData.name || userData.displayName || 'Unknown User',
                  email: userData.email,
                  photoURL: userData.photoURL,
                  isLead: memberId === teamData.lead
                });
              }
            }
          } else {
            // Each team document represents a member
            // First add the member from the current document
            const userSnapshot = await getDocs(query(collection(db, "users"), where("uid", "==", teamData.userId)));
            if (!userSnapshot.empty) {
              const userData = userSnapshot.docs[0].data();
              members.push({ 
                id: teamDoc.id,
                userId: teamData.userId,
                name: userData.name || userData.displayName || 'Unknown User',
                email: userData.email,
                photoURL: userData.photoURL,
                isLead: teamData.isLead || teamData.position === 'lead'
              });
            }
            
            // Then find other members with the same team
            const otherMembersQuery = query(
              collection(db, "team"), 
              where("team", "==", teamData.team),
              where("userId", "!=", teamData.userId)
            );
            const otherMembersSnapshot = await getDocs(otherMembersQuery);
            
            for (const memberDoc of otherMembersSnapshot.docs) {
              const memberData = memberDoc.data();
              const userSnapshot = await getDocs(query(collection(db, "users"), where("uid", "==", memberData.userId)));
              if (!userSnapshot.empty) {
                const userData = userSnapshot.docs[0].data();
                members.push({ 
                  id: memberDoc.id,
                  userId: memberData.userId,
                  name: userData.name || userData.displayName || 'Unknown User',
                  email: userData.email,
                  photoURL: userData.photoURL,
                  isLead: memberData.isLead || memberData.position === 'lead'
                });
              }
            }
          }
        }
        
        // Sort with leads first, then alphabetically by name
        members.sort((a, b) => {
          if (a.isLead && !b.isLead) return -1;
          if (!a.isLead && b.isLead) return 1;
          return a.name.localeCompare(b.name);
        });
        
        setTeamMembers(members);
      } catch (err) {
        console.error("Error fetching team members:", err);
        setError("Failed to load team members. Please try again later.");
      } finally {
        setLoading(false);
      }
    };

    fetchTeamMembers();
  }, [userData?.team]);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative" role="alert">
        <strong className="font-bold">Error!</strong>
        <span className="block sm:inline"> {error}</span>
      </div>
    );
  }

  return (
    <div>
      <h2 className="text-2xl font-bold mb-6">My Team</h2>
      
      {teamMembers.length === 0 ? (
        <div className="bg-yellow-600 text-white border-l-4 border-yellow-400 p-4 rounded-md">
          <div className="flex">
            <div className="flex-shrink-0">
              <svg className="h-5 w-5 text-yellow-300" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
            </div>
            <div className="ml-3">
              <p className="text-sm">
                {userData?.team ? 
                  `No team members found for ${userData.team}. Please contact your administrator.` : 
                  "You're not currently assigned to any team. Team information will appear here once you're added to a team."}
              </p>
              {(userData?.role === 'admin' || userData?.admin === true) && (
                <p className="text-xs mt-2">
                  As an administrator, you can manage teams from the Admin Dashboard.
                </p>
              )}
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-blue-800 shadow overflow-hidden rounded-lg">
          <div className="px-4 py-5 border-b border-blue-700 sm:px-6">
            <h3 className="text-lg leading-6 font-medium">
              {userData?.team || 'Your Team'}
            </h3>
            <p className="mt-1 max-w-2xl text-sm opacity-75">
              {teamMembers.length} member{teamMembers.length !== 1 ? 's' : ''}
            </p>
          </div>
          <ul className="divide-y divide-blue-700">
            {teamMembers.map((member) => (
              <li key={member.id} className={member.isLead ? 'bg-blue-700' : ''}>
                <div className="px-4 py-4 sm:px-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      {member.photoURL ? (
                        <img 
                          className="h-12 w-12 rounded-full object-cover mr-4" 
                          src={member.photoURL} 
                          alt={member.name} 
                        />
                      ) : (
                        <div className="h-12 w-12 rounded-full bg-blue-500 flex items-center justify-center mr-4">
                          <span className="text-white font-medium text-lg">
                            {member.name?.charAt(0)?.toUpperCase() || '?'}
                          </span>
                        </div>
                      )}
                      <div>
                        <p className="text-sm font-medium truncate">
                          {member.name}
                          {member.userId === currentUser?.uid && (
                            <span className="ml-2 px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-500 text-white">
                              You
                            </span>
                          )}
                        </p>
                        <p className="text-sm opacity-75">
                          {member.email}
                        </p>
                      </div>
                    </div>
                    <div className="ml-2 flex-shrink-0">
                      <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                        member.isLead 
                          ? 'bg-green-500 text-white' 
                          : 'bg-blue-500 text-white'
                      }`}>
                        {member.isLead ? 'Team Lead' : 'Team Member'}
                      </span>
                    </div>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

export default MyTeam;

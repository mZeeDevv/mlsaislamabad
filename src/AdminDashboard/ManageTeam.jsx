import React, { useState, useEffect } from 'react';
import { db } from '../../firebase';
import { collection, addDoc, getDocs, query, where, doc, deleteDoc, serverTimestamp } from 'firebase/firestore';
import { useAuth } from '../Auth/AuthContext';

const ManageTeam = () => {
  const [users, setUsers] = useState([]);
  const [teamMembers, setTeamMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  // New team member form state
  const [newMember, setNewMember] = useState({
    userId: '',
    userName: '',
    team: 'Marketing Team',
    isLead: false
  });

  const { currentUser } = useAuth();
  
  const teamOptions = [
    'Marketing Team',
    'Graphics Team',
    'Operations Team',
    'Strategies Team',
    'Outreach Team'
  ];

  useEffect(() => {
    fetchUsers();
    fetchTeamMembers();
  }, []);

  const fetchUsers = async () => {
    try {
      const usersQuery = query(collection(db, "users"));
      const querySnapshot = await getDocs(usersQuery);
      
      const usersList = [];
      querySnapshot.forEach((doc) => {
        usersList.push({ 
          id: doc.id, 
          uid: doc.data().uid,
          name: doc.data().name || doc.data().displayName || 'Unknown User', 
          email: doc.data().email
        });
      });
      
      setUsers(usersList);
    } catch (err) {
      console.error("Error fetching users:", err);
      setError("Failed to load users. Please try again later.");
    }
  };

  const fetchTeamMembers = async () => {
    try {
      setLoading(true);
      const teamQuery = query(collection(db, "team"));
      const querySnapshot = await getDocs(teamQuery);
      
      const membersList = [];
      const promises = [];
      
      querySnapshot.forEach((doc) => {
        const memberData = doc.data();
        
        // For each team member, fetch the user details
        const userPromise = getDocs(query(collection(db, "users"), where("uid", "==", memberData.userId)))
          .then((userSnapshot) => {
            let userData = { name: "Unknown User", email: "unknown" };
            
            if (!userSnapshot.empty) {
              userData = userSnapshot.docs[0].data();
            }
            
            membersList.push({ 
              id: doc.id, 
              userId: memberData.userId,
              userName: userData.name || userData.displayName || 'Unknown User',
              email: userData.email,
              team: memberData.team,
              isLead: memberData.isLead || false,
              createdAt: memberData.createdAt
            });
          })
          .catch(err => console.error("Error fetching user details:", err));
        
        promises.push(userPromise);
      });
      
      await Promise.all(promises);
      
      // Sort by team first, then by lead status (leads first)
      membersList.sort((a, b) => {
        if (a.team !== b.team) {
          return a.team.localeCompare(b.team);
        }
        return (b.isLead === true) - (a.isLead === true);
      });
      
      setTeamMembers(membersList);
    } catch (err) {
      console.error("Error fetching team members:", err);
      setError("Failed to load team members. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    
    if (type === 'checkbox') {
      setNewMember(prev => ({ ...prev, [name]: checked }));
    } else if (name === 'userId') {
      // When user is selected, also store their name for display
      const selectedUser = users.find(user => user.uid === value);
      setNewMember(prev => ({ 
        ...prev, 
        userId: value,
        userName: selectedUser ? selectedUser.name : ''
      }));
    } else {
      setNewMember(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!newMember.userId) {
      setError("Please select a user.");
      return;
    }
    
    try {
      // Check if user is already a member of this team
      const existingMemberQuery = query(
        collection(db, "team"), 
        where("userId", "==", newMember.userId),
        where("team", "==", newMember.team)
      );
      const existingSnapshot = await getDocs(existingMemberQuery);
      
      if (!existingSnapshot.empty) {
        setError(`This user is already a member of ${newMember.team}.`);
        return;
      }
      
      // If user is set as lead, check if there's already a lead for this team
      if (newMember.isLead) {
        const existingLeadQuery = query(
          collection(db, "team"),
          where("team", "==", newMember.team),
          where("isLead", "==", true)
        );
        const leadSnapshot = await getDocs(existingLeadQuery);
        
        if (!leadSnapshot.empty) {
          if (!window.confirm(`There is already a lead for ${newMember.team}. Do you want to replace them?`)) {
            return;
          }
          
          // Remove existing lead status
          const existingLeadDoc = leadSnapshot.docs[0];
          await deleteDoc(doc(db, "team", existingLeadDoc.id));
        }
      }
      
      // Add new team member
      await addDoc(collection(db, "team"), {
        userId: newMember.userId,
        team: newMember.team,
        isLead: newMember.isLead,
        position: newMember.isLead ? 'lead' : 'member',
        createdAt: serverTimestamp(),
        createdBy: currentUser.uid
      });
      
      // Reset form and show success message
      setNewMember({
        userId: '',
        userName: '',
        team: 'Marketing Team',
        isLead: false
      });
      setSuccess(`User successfully added to ${newMember.team}.`);
      
      // Clear success message after 3 seconds
      setTimeout(() => setSuccess(''), 3000);
      
      // Refresh team members list
      fetchTeamMembers();
    } catch (err) {
      console.error("Error adding team member:", err);
      setError("Failed to add team member. Please try again.");
    }
  };

  const handleRemoveMember = async (memberId) => {
    if (window.confirm('Are you sure you want to remove this team member?')) {
      try {
        await deleteDoc(doc(db, "team", memberId));
        setSuccess("Team member removed successfully.");
        
        // Clear success message after 3 seconds
        setTimeout(() => setSuccess(''), 3000);
        
        // Refresh team members list
        fetchTeamMembers();
      } catch (err) {
        console.error("Error removing team member:", err);
        setError("Failed to remove team member. Please try again.");
      }
    }
  };

  if (loading && teamMembers.length === 0) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div>
      <h2 className="text-2xl font-bold mb-6">Manage Team Members</h2>

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative mb-4" role="alert">
          <span className="block sm:inline">{error}</span>
          <button 
            className="absolute top-0 bottom-0 right-0 px-4 py-3"
            onClick={() => setError('')}
          >
            <span className="sr-only">Close</span>
            <svg className="h-6 w-6 text-red-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      )}

      {success && (
        <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded relative mb-4" role="alert">
          <span className="block sm:inline">{success}</span>
          <button 
            className="absolute top-0 bottom-0 right-0 px-4 py-3"
            onClick={() => setSuccess('')}
          >
            <span className="sr-only">Close</span>
            <svg className="h-6 w-6 text-green-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      )}

      {/* Add Team Member Form */}
      <div className="bg-white shadow-md rounded-lg p-4 mb-6">
        <h3 className="text-lg font-medium mb-4">Add Team Member</h3>
        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Select User</label>
              <select
                name="userId"
                value={newMember.userId}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
              >
                <option value="">Select a user</option>
                {users.map((user) => (
                  <option key={user.uid} value={user.uid}>
                    {user.name} ({user.email})
                  </option>
                ))}
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Select Team</label>
              <select
                name="team"
                value={newMember.team}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
              >
                {teamOptions.map((team) => (
                  <option key={team} value={team}>{team}</option>
                ))}
              </select>
            </div>
            
            <div className="flex items-center">
              <div className="mt-4">
                <label className="inline-flex items-center">
                  <input
                    type="checkbox"
                    name="isLead"
                    checked={newMember.isLead}
                    onChange={handleInputChange}
                    className="h-4 w-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
                  />
                  <span className="ml-2 text-sm text-gray-700">Assign as Team Lead</span>
                </label>
              </div>
            </div>
          </div>
          
          <div className="mt-4 flex justify-end">
            <button
              type="submit"
              className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 border border-transparent rounded-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
            >
              Add Team Member
            </button>
          </div>
        </form>
      </div>

      {/* Team Members List */}
      {teamMembers.length === 0 ? (
        <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4">
          <div className="flex">
            <div className="flex-shrink-0">
              <svg className="h-5 w-5 text-yellow-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
            </div>
            <div className="ml-3">
              <p className="text-sm text-yellow-700">
                No team members found. Add your first team member using the form above.
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-white shadow overflow-hidden border-b border-gray-200 sm:rounded-lg">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Team Member
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Team
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Role
                </th>
                <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {teamMembers.map((member) => (
                <tr key={member.id}>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div>
                        <div className="text-sm font-medium text-gray-900">{member.userName}</div>
                        <div className="text-sm text-gray-500">{member.email}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-purple-100 text-purple-800">
                      {member.team}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                      member.isLead ? 'bg-green-100 text-green-800' : 'bg-blue-100 text-blue-800'
                    }`}>
                      {member.isLead ? 'Team Lead' : 'Team Member'}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <button
                      onClick={() => handleRemoveMember(member.id)}
                      className="text-red-600 hover:text-red-900"
                    >
                      Remove
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default ManageTeam;

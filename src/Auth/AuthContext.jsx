import React, { createContext, useContext, useState, useEffect } from 'react';
import { auth, db } from '../../firebase';
import { onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc, collection, query, where, getDocs } from 'firebase/firestore';

const AuthContext = createContext();

export function useAuth() {
  return useContext(AuthContext);
}

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setCurrentUser(user);
      
      if (user) {
        // Fetch additional user data from Firestore
        try {
          const userDocRef = doc(db, "users", user.uid);
          const userDoc = await getDoc(userDocRef);
          
          let userData = null;
          if (userDoc.exists()) {
            userData = userDoc.data();
            
            // Fetch team data if user is in any team
            // First check by members array
            const teamQueryByMembers = query(collection(db, "team"), where("members", "array-contains", user.uid));
            let teamSnapshot = await getDocs(teamQueryByMembers);
            
            // If not found in members array, check by userId field
            if (teamSnapshot.empty) {
              const teamQueryByUserId = query(collection(db, "team"), where("userId", "==", user.uid));
              teamSnapshot = await getDocs(teamQueryByUserId);
            }
            
            if (!teamSnapshot.empty) {
              // User is in a team
              const teamDoc = teamSnapshot.docs[0];
              const teamData = teamDoc.data();
              userData.team = teamData.team || teamData.teamName;
              userData.teamId = teamDoc.id;
              userData.isTeamLead = teamData.isLead || teamData.lead === user.uid || teamData.position === 'lead';
              userData.position = teamData.position || (userData.isTeamLead ? 'lead' : 'member');
            }
          }
          
          setUserData(userData);
        } catch (error) {
          console.error("Error fetching user data:", error);
        }
      } else {
        setUserData(null);
      }
      
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const value = {
    currentUser,
    userData,
    loading
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
}

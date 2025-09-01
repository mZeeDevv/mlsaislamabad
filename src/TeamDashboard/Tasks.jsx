import React, { useState, useEffect } from 'react';
import { db } from '../../firebase';
import { collection, addDoc, query, where, getDocs, deleteDoc, doc, updateDoc, serverTimestamp, or } from 'firebase/firestore';
import { useAuth } from '../Auth/AuthContext';

const Tasks = () => {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [newTask, setNewTask] = useState({ 
    title: '', 
    description: '', 
    priority: 'medium', 
    dueDate: '',
    team: '',
    isTeamTask: false
  });
  const [isEditing, setIsEditing] = useState(false);
  const [currentTaskId, setCurrentTaskId] = useState(null);
  const [showTeamTasks, setShowTeamTasks] = useState(true); // Default to show team tasks
  const [showPersonalTasks, setShowPersonalTasks] = useState(true); // Default to show personal tasks
  const [isTeamLead, setIsTeamLead] = useState(false);
  
  const { currentUser, userData } = useAuth();
  
  const teamOptions = [
    'Marketing Team',
    'Graphics Team',
    'Operations Team',
    'Strategies Team',
    'Outreach Team'
  ];

  // Check if user is a team lead by querying the team table
  useEffect(() => {
    const checkTeamLead = async () => {
      if (!currentUser?.uid || !userData?.team) {
        setIsTeamLead(false);
        return;
      }
      
      try {
        const teamQuery = query(
          collection(db, "team"), 
          where("userId", "==", currentUser.uid),
          where("team", "==", userData.team)
        );
        const snapshot = await getDocs(teamQuery);
        
        if (!snapshot.empty) {
          const teamData = snapshot.docs[0].data();
          setIsTeamLead(teamData.isLead === true || teamData.position === 'lead');
        } else {
          setIsTeamLead(false);
        }
      } catch (err) {
        console.error("Error checking team lead status:", err);
        setIsTeamLead(false);
      }
    };
    
    checkTeamLead();
  }, [currentUser?.uid, userData?.team]);

  useEffect(() => {
    fetchTasks();
  }, [currentUser, userData, showTeamTasks, showPersonalTasks]);

  const fetchTasks = async () => {
    if (!currentUser?.uid) return;
    
    try {
      setLoading(true);
      let allTasks = [];
      
      // Fetch personal tasks if enabled
      if (showPersonalTasks) {
        const personalTasksQuery = query(collection(db, "tasks"), where("userId", "==", currentUser.uid));
        const personalSnapshot = await getDocs(personalTasksQuery);
        
        personalSnapshot.forEach((doc) => {
          const taskData = doc.data();
          // Only include personal tasks (those without a team field)
          if (!taskData.team) {
            allTasks.push({ id: doc.id, ...taskData, type: 'personal' });
          }
        });
      }
      
      // Fetch team tasks if enabled
      if (showTeamTasks && userData?.team) {
        const teamTasksQuery = query(collection(db, "tasks"), where("team", "==", userData.team));
        const teamSnapshot = await getDocs(teamTasksQuery);
        
        teamSnapshot.forEach((doc) => {
          allTasks.push({ id: doc.id, ...doc.data(), type: 'team' });
        });
      }
      
      // Sort tasks by dueDate (if present) and then by priority
      allTasks.sort((a, b) => {
        if (a.dueDate && b.dueDate) {
          return new Date(a.dueDate) - new Date(b.dueDate);
        } else if (a.dueDate) {
          return -1;
        } else if (b.dueDate) {
          return 1;
        }
        
        const priorityOrder = { high: 0, medium: 1, low: 2 };
        return priorityOrder[a.priority || 'medium'] - priorityOrder[b.priority || 'medium'];
      });
      
      setTasks(allTasks);
    } catch (err) {
      console.error("Error fetching tasks:", err);
      setError("Failed to load tasks. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setNewTask(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!newTask.title.trim()) {
      setError("Task title is required.");
      return;
    }
    
    try {
      if (isEditing && currentTaskId) {
        // Update existing task
        await updateDoc(doc(db, "tasks", currentTaskId), {
          title: newTask.title,
          description: newTask.description,
          priority: newTask.priority,
          dueDate: newTask.dueDate || null,
          updatedAt: serverTimestamp()
        });
      } else {
        // Add new task
        const taskData = {
          userId: currentUser.uid,
          title: newTask.title,
          description: newTask.description,
          priority: newTask.priority,
          dueDate: newTask.dueDate || null,
          completed: false,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp()
        };

        // If this is a team task created by a team lead, add team information
        if (isTeamLead && newTask.isTeamTask && userData?.team) {
          taskData.team = userData.team;
          taskData.createdBy = currentUser.uid;
          taskData.type = 'team';
          
          // Add extra information for team tasks
          taskData.assignedBy = userData.name || userData.displayName || currentUser.email;
          taskData.assignedByEmail = currentUser.email;
        }

        await addDoc(collection(db, "tasks"), taskData);
      }
      
      // Reset form and refresh tasks
      setNewTask({ 
        title: '', 
        description: '', 
        priority: 'medium', 
        dueDate: '',
        team: '',
        isTeamTask: false
      });
      setIsEditing(false);
      setCurrentTaskId(null);
      fetchTasks();
    } catch (err) {
      console.error("Error saving task:", err);
      setError("Failed to save task. Please try again.");
    }
  };

  const handleEdit = (task) => {
    setNewTask({
      title: task.title,
      description: task.description || '',
      priority: task.priority || 'medium',
      dueDate: task.dueDate || '',
      isTeamTask: !!task.team
    });
    setIsEditing(true);
    setCurrentTaskId(task.id);
  };

  const handleDelete = async (taskId) => {
    if (window.confirm('Are you sure you want to delete this task?')) {
      try {
        await deleteDoc(doc(db, "tasks", taskId));
        fetchTasks();
      } catch (err) {
        console.error("Error deleting task:", err);
        setError("Failed to delete task. Please try again.");
      }
    }
  };

  const handleToggleComplete = async (taskId, currentStatus) => {
    try {
      await updateDoc(doc(db, "tasks", taskId), {
        completed: !currentStatus,
        updatedAt: serverTimestamp()
      });
      fetchTasks();
    } catch (err) {
      console.error("Error updating task status:", err);
      setError("Failed to update task status. Please try again.");
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high': return 'bg-red-100 text-red-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'low': return 'bg-green-100 text-green-800';
      default: return 'bg-blue-100 text-blue-800';
    }
  };

  if (loading && tasks.length === 0) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div>
      <h2 className="text-2xl font-bold mb-2">My Tasks</h2>
      
      {userData?.team && (
        <div className="mb-4">
          <p className="text-sm text-gray-600">
            {isTeamLead ? 
              `As a team lead for ${userData.team}, you can create tasks for your entire team.` : 
              `You are a member of ${userData.team}. Only team leads can create tasks for the entire team.`
            }
          </p>
        </div>
      )}

      {/* Task filters */}
      <div className="flex gap-4 mb-6">
        <div>
          <label className="inline-flex items-center">
            <input
              type="checkbox"
              checked={showPersonalTasks}
              onChange={(e) => setShowPersonalTasks(e.target.checked)}
              className="h-4 w-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
            />
            <span className="ml-2 text-sm text-gray-700">My Personal Tasks</span>
          </label>
        </div>
        <div>
          <label className="inline-flex items-center">
            <input
              type="checkbox"
              checked={showTeamTasks}
              onChange={(e) => setShowTeamTasks(e.target.checked)}
              className="h-4 w-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
            />
            <span className="ml-2 text-sm text-gray-700">Team Tasks</span>
          </label>
        </div>
      </div>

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

      {/* Task Form */}
      <div className="bg-white shadow-md rounded-lg p-4 mb-6">
        <h3 className="text-lg font-medium mb-4">{isEditing ? 'Edit Task' : 'Add New Task'}</h3>
        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
              <input
                type="text"
                name="title"
                value={newTask.title}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                placeholder="Task title"
              />
            </div>
            
            <div className="col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
              <textarea
                name="description"
                value={newTask.description}
                onChange={handleInputChange}
                rows="3"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                placeholder="Task description"
              ></textarea>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Priority</label>
              <select
                name="priority"
                value={newTask.priority}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
              >
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Due Date</label>
              <input
                type="date"
                name="dueDate"
                value={newTask.dueDate}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>
            
            {isTeamLead && userData?.team && (
              <div className="col-span-2">
                <label className="inline-flex items-center">
                  <input
                    type="checkbox"
                    name="isTeamTask"
                    checked={newTask.isTeamTask}
                    onChange={(e) => setNewTask(prev => ({ ...prev, isTeamTask: e.target.checked }))}
                    className="h-4 w-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
                  />
                  <span className="ml-2 text-sm text-gray-700">Create team task for {userData.team}</span>
                </label>
                {newTask.isTeamTask && (
                  <div className="mt-2 p-3 border border-indigo-200 bg-indigo-50 rounded-md">
                    <p className="text-xs text-indigo-800">
                      This task will be visible to all members of {userData.team}
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
          
          <div className="mt-4 flex justify-end space-x-3">
            {isEditing && (
              <button
                type="button"
                onClick={() => {
                  setIsEditing(false);
                  setCurrentTaskId(null);
                  setNewTask({ title: '', description: '', priority: 'medium', dueDate: '' });
                }}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 border border-gray-300 rounded-md hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
              >
                Cancel
              </button>
            )}
            <button
              type="submit"
              className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 border border-transparent rounded-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
            >
              {isEditing ? 'Update Task' : 'Add Task'}
            </button>
          </div>
        </form>
      </div>

      {/* Tasks List */}
      {tasks.length === 0 ? (
        <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4">
          <div className="flex">
            <div className="flex-shrink-0">
              <svg className="h-5 w-5 text-yellow-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
            </div>
            <div className="ml-3">
              <p className="text-sm text-yellow-700">
                No tasks found. Add your first task using the form above.
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-white shadow overflow-hidden sm:rounded-md">
          <ul className="divide-y divide-gray-200">
            {tasks.map((task) => (
              <li key={task.id} className={`${task.completed ? 'bg-gray-50' : ''}`}>
                <div className="px-4 py-4 sm:px-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-start">
                      <div className="mr-3 flex-shrink-0 pt-1">
                        <input
                          type="checkbox"
                          checked={task.completed}
                          onChange={() => handleToggleComplete(task.id, task.completed)}
                          className="h-5 w-5 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
                        />
                      </div>
                      <div className={task.completed ? 'line-through text-gray-500' : ''}>
                        <p className="text-sm font-medium text-indigo-600 truncate">
                          {task.title}
                        </p>
                        {task.description && (
                          <p className="mt-1 text-sm text-gray-500">
                            {task.description}
                          </p>
                        )}
                        <div className="mt-2 flex items-center text-sm text-gray-500">
                          <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getPriorityColor(task.priority)}`}>
                            {task.priority.charAt(0).toUpperCase() + task.priority.slice(1)}
                          </span>
                          {task.dueDate && (
                            <span className="ml-2 text-xs text-gray-500">
                              Due: {new Date(task.dueDate).toLocaleDateString()}
                            </span>
                          )}
                          {task.type && (
                            <span className={`ml-2 px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                              task.type === 'team' ? 'bg-purple-100 text-purple-800' : 'bg-blue-100 text-blue-800'
                            }`}>
                              {task.type === 'team' ? 'Team' : 'Personal'}
                            </span>
                          )}
                          {task.assignedBy && task.type === 'team' && (
                            <span className="ml-2 text-xs text-gray-500">
                              Assigned by: {task.assignedBy}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="ml-2 flex-shrink-0 flex">
                      <button
                        onClick={() => handleEdit(task)}
                        className="mr-2 text-indigo-600 hover:text-indigo-900"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                          <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" />
                        </svg>
                      </button>
                      <button
                        onClick={() => handleDelete(task.id)}
                        className="text-red-600 hover:text-red-900"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                          <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
                        </svg>
                      </button>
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

export default Tasks;

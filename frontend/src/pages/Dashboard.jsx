import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { getLevels } from '../services/levelService';
import { getModulesByLevel } from '../services/moduleService';

const Dashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [dashboardData, setDashboardData] = useState(null);
  const [levels, setLevels] = useState([]);
  const [allModules, setAllModules] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const dashRes = await api.get('/dashboard');
        setDashboardData(dashRes.data);

        const fetchedLevels = await getLevels();
        setLevels(fetchedLevels);

        // Fetch modules for all levels concurrently
        const modulePromises = fetchedLevels.map(lvl => getModulesByLevel(lvl.id));
        const modulesResults = await Promise.all(modulePromises);

        // Flatten modules and attach level info for easy processing
        const flatModules = modulesResults.flatMap((mods, index) => 
          mods.map(m => ({ ...m, levelName: fetchedLevels[index].name, levelId: fetchedLevels[index].id }))
        );

        setAllModules(flatModules);
      } catch (error) {
        console.error('Dashboard Error:', error);
      } finally {
        setLoading(false);
      }
    };

    if (user?.role !== 'CORE') {
      fetchDashboardData();
    } else {
      setLoading(false); // CORE users don't need all this learner data right away
    }
  }, [user]);

  if (loading) {
    return (
      <div className="flex items-center justify-center p-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  // --- CORE View ---
  if (user?.role === 'CORE') {
    return (
      <div className="px-4 py-8">
        <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100 max-w-2xl">
          <h2 className="text-2xl font-bold text-primary-dark mb-4">Content Management</h2>
          <p className="text-text/80 mb-8">
            Manage the AWS Roadmap learning content. You have full access to edit Levels, Modules, Resources, and Quizzes.
          </p>
          <button
            onClick={() => navigate('/admin/content')}
            className="px-6 py-3 bg-primary text-white font-bold rounded-xl hover:bg-primary-dark transition"
          >
            Go to Content Management
          </button>
        </div>
      </div>
    );
  }
let currentLevel = levels[0];
let nextModule = null;

for (const level of levels) {
  const levelModules = allModules.filter(
    m => m.levelId === level.id
  );

  const incompleteModule =
    levelModules.find(m => !m.completed);

  if (incompleteModule) {
    currentLevel = level;

    nextModule =
      levelModules.find(m => !m.locked && !m.completed);

    break;
  }
}

// Everything completed
if (!nextModule && levels.length > 0) {
  currentLevel = levels[levels.length - 1];
}

  // Calculate progress in current level
  const modulesInCurrentLevel = allModules.filter(m => m.levelId === currentLevel?.id);
  const completedInCurrentLevel = modulesInCurrentLevel.filter(m => m.completed).length;
  
  // Determine next milestone
  const currentLevelIndex = levels.findIndex(l => l.id === currentLevel?.id);
  const nextMilestone = currentLevelIndex < levels.length - 1 && completedInCurrentLevel === modulesInCurrentLevel.length 
    ? `Unlock ${levels[currentLevelIndex + 1]?.name}`
    : completedInCurrentLevel === modulesInCurrentLevel.length ? "All levels completed!" : `Complete ${currentLevel?.name} Level`;

  // Achievements
  const achievements = [];
  if (dashboardData?.completed_modules > 0) achievements.push("🏅 First Module Completed");
  if (dashboardData?.quiz_attempts > 0) achievements.push("🏅 First Quiz Attempt");
  if (dashboardData?.total_points >= 10) achievements.push("🏅 10 Points Earned");
  if (achievements.length === 0) achievements.push("🏅 Start your journey!");

  return (
    <div className="px-4 py-8 space-y-8 pb-20">
      
      {/* SECTION 1: WELCOME HERO */}
      <div className="bg-[#E4D4C4] rounded-3xl p-8 md:p-10 shadow-sm relative overflow-hidden">
        <div className="relative z-10">
          <p className="text-primary-dark font-bold mb-1 uppercase tracking-wider text-sm">{user?.role.replace('_', ' ')}</p>
          <h1 className="text-3xl md:text-4xl font-bold text-primary-dark mb-6">
            Welcome Back, {user?.name}
          </h1>
          
          <div className="flex flex-wrap gap-4 md:gap-8">
            <div className="bg-white/60 backdrop-blur-sm rounded-xl p-4 min-w-[140px]">
              <p className="text-sm font-semibold text-text/70 uppercase">Total Points</p>
              <p className="text-2xl font-bold text-accent-gold mt-1">⭐ {dashboardData?.total_points || 0}</p>
            </div>
            
            <div className="bg-white/60 backdrop-blur-sm rounded-xl p-4 min-w-[140px]">
              <p className="text-sm font-semibold text-text/70 uppercase">Current Level</p>
              <p className="text-xl font-bold text-primary mt-1">{currentLevel?.name || 'Beginner'}</p>
              <p className="text-xs text-text/60 mt-1 font-medium">{completedInCurrentLevel} / {modulesInCurrentLevel.length} Modules</p>
            </div>

            <div className="bg-white/60 backdrop-blur-sm rounded-xl p-4 min-w-[140px] flex-1">
              <p className="text-sm font-semibold text-text/70 uppercase">Next Milestone</p>
              <p className="text-lg font-bold text-accent-purple mt-1">{nextMilestone}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* LEFT COLUMN */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* SECTION 3: CONTINUE LEARNING */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
            <h2 className="text-xl font-bold text-primary-dark mb-4">Continue Learning</h2>
            {nextModule ? (
              <div className="flex flex-col sm:flex-row sm:items-center justify-between bg-[#F7F7F5] rounded-xl p-6 border border-gray-200">
                <div>
                  <span className="text-xs font-bold text-primary uppercase tracking-wider bg-primary-soft/50 px-2 py-1 rounded">Next Module</span>
                  <h3 className="text-2xl font-bold text-text mt-2">{nextModule.title}</h3>
                  <p className="text-sm text-text/70 mt-1 font-medium">{nextModule.points} Points Available</p>
                </div>
                <button
                  onClick={() => navigate(`/levels/${nextModule.levelId}/modules`)}
                  className="mt-4 sm:mt-0 px-6 py-3 bg-primary text-white font-bold rounded-xl hover:bg-primary-dark transition shadow-md whitespace-nowrap"
                >
                  Resume Learning
                </button>
              </div>
            ) : (
              <div className="bg-[#F7F7F5] rounded-xl p-6 text-center border border-gray-200">
                <p className="text-text font-medium">You have completed all available modules! Check back later for new content.</p>
              </div>
            )}
          </div>

          {/* SECTION 2: OVERALL LEARNING JOURNEY */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
            <h2 className="text-xl font-bold text-primary-dark mb-6">Overall Journey</h2>
            <div className="flex flex-col space-y-4">
              {levels.map(level => {
                const levelMods = allModules.filter(m => m.levelId === level.id);
                const completedMods = levelMods.filter(m => m.completed).length;
                const totalMods = levelMods.length;
                
                return (
                  <div key={level.id} className="flex items-center justify-between bg-gray-50 p-4 rounded-lg">
                    <span className="font-bold text-text w-32">{level.name}</span>
                    <div className="flex space-x-1">
                      {levelMods.map((mod, i) => (
                        <div 
                          key={i} 
                          className={`w-6 h-6 rounded-full flex items-center justify-center text-xs ${mod.completed ? 'bg-primary text-white' : 'bg-gray-200 text-transparent'}`}
                        >
                          {mod.completed ? '✓' : '●'}
                        </div>
                      ))}
                      {totalMods === 0 && <span className="text-xs text-gray-400 italic">No modules</span>}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
          
          {/* SECTION 4: ROADMAP PREVIEW */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
            <h2 className="text-xl font-bold text-primary-dark mb-4">Roadmap Preview</h2>
            <div className="space-y-3">
              {allModules.slice(0, 5).map(mod => (
                <div key={mod.id} className="flex items-center p-3 rounded-lg border border-gray-100 bg-gray-50/50">
                  <div className="mr-4">
                    {mod.completed ? (
                      <span className="text-green-500 font-bold text-xl">✓</span>
                    ) : mod.locked ? (
                      <span className="text-gray-400 font-bold text-xl">🔒</span>
                    ) : (
                      <span className="text-primary font-bold text-xl">▶</span>
                    )}
                  </div>
                  <div className="flex-1">
                    <p className={`font-bold ${mod.locked ? 'text-gray-400' : 'text-text'}`}>{mod.title}</p>
                    <p className="text-xs text-text/60">{mod.levelName}</p>
                  </div>
                  <div className="text-sm font-bold text-accent-gold">
                    {mod.points} pts
                  </div>
                </div>
              ))}
              {allModules.length > 5 && (
                <p className="text-center text-sm text-primary font-semibold mt-4 cursor-pointer hover:underline" onClick={() => navigate('/levels')}>
                  View Full Roadmap
                </p>
              )}
            </div>
          </div>

        </div>

        {/* RIGHT COLUMN */}
        <div className="space-y-8">
          
          {/* SECTION 5: STATISTICS */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
            <h2 className="text-lg font-bold text-primary-dark mb-4">Statistics</h2>
            <div className="space-y-4">
              <div className="flex justify-between items-center pb-3 border-b border-gray-100">
                <span className="text-text/80 font-medium">Total Points</span>
                <span className="font-bold text-accent-gold text-lg">{dashboardData?.total_points || 0}</span>
              </div>
              <div className="flex justify-between items-center pb-3 border-b border-gray-100">
                <span className="text-text/80 font-medium">Completed Modules</span>
                <span className="font-bold text-primary text-lg">{dashboardData?.completed_modules || 0}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-text/80 font-medium">Quiz Attempts</span>
                <span className="font-bold text-primary text-lg">{dashboardData?.quiz_attempts || 0}</span>
              </div>
            </div>
          </div>

          {/* SECTION 6: ACHIEVEMENTS */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
            <h2 className="text-lg font-bold text-primary-dark mb-4">Achievements</h2>
            <div className="space-y-3">
              {achievements.map((achievement, i) => (
                <div key={i} className="flex items-center space-x-3 bg-primary-soft/20 p-3 rounded-lg border border-primary-soft/30">
                  <span className="font-semibold text-text text-sm">{achievement}</span>
                </div>
              ))}
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};

export default Dashboard;
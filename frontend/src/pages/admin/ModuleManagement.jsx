import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { createModule, updateModule, deleteModule } from '../../services/adminService';

const ModuleManagement = () => {
  const { levelId } = useParams();
  const navigate = useNavigate();
  const [modules, setModules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Modal states
  const [showModal, setShowModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentModule, setCurrentModule] = useState({
    title: '',
    description: '',
    points: 5,
    module_order: 1,
  });

  const fetchModules = async () => {
    try {
      setLoading(true);
      // The prompt requested GET /api/modules/:levelId
      const response = await api.get(`/modules/${levelId}`);
      setModules(response.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load modules.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchModules();
  }, [levelId]);

  const handleOpenCreateModal = () => {
    setIsEditing(false);
    setCurrentModule({
      title: '',
      description: '',
      points: 5,
      module_order: modules.length + 1,
    });
    setShowModal(true);
  };

  const handleOpenEditModal = (mod) => {
    setIsEditing(true);
    setCurrentModule(mod);
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
  };

  const handleSaveModule = async (e) => {
    e.preventDefault();
    try {
      if (isEditing) {
        await updateModule(currentModule.id, currentModule);
      } else {
        await createModule({ ...currentModule, level_id: levelId });
      }
      setShowModal(false);
      fetchModules(); // Refresh list
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to save module.');
    }
  };

  const handleDeleteModule = async (id) => {
    if (window.confirm('Are you sure you want to delete this module? This action cannot be undone.')) {
      try {
        await deleteModule(id);
        fetchModules();
      } catch (err) {
        alert(err.response?.data?.message || 'Failed to delete module.');
      }
    }
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center text-primary font-bold">Loading modules...</div>;
  if (error) return <div className="min-h-screen flex items-center justify-center text-red-500 font-bold">{error}</div>;

  return (
    <div className="min-h-screen bg-beige p-6 font-sans">
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-col md:flex-row items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-primary-dark">Module Management</h1>
            <p className="text-text/70">Manage modules for the selected level.</p>
          </div>
          <div className="mt-4 md:mt-0 flex gap-3">
            <button 
              onClick={() => navigate('/admin/content')}
              className="px-4 py-2 bg-white text-primary border border-primary rounded-lg font-bold hover:bg-gray-50"
            >
              Back to Levels
            </button>
            <button 
              onClick={handleOpenCreateModal}
              className="px-4 py-2 bg-primary text-white rounded-lg font-bold hover:bg-primary-dark shadow-sm"
            >
              + Create Module
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {modules.map((mod) => (
            <div key={mod.id} className="bg-card rounded-xl p-6 shadow-sm border border-primary-light/20 flex flex-col">
              <div className="flex-grow mb-4">
                <div className="flex justify-between items-start mb-2">
                  <h2 className="text-xl font-bold text-primary-dark">{mod.title}</h2>
                  <span className="bg-primary-soft text-primary-dark text-xs font-bold px-2 py-1 rounded">
                    Order: {mod.module_order}
                  </span>
                </div>
                <p className="text-text/80 text-sm mb-4">{mod.description}</p>
                <div className="text-accent-gold font-bold text-sm flex items-center">
                  <span>★</span> <span className="ml-1">{mod.points} Points</span>
                </div>
              </div>

              <div className="flex flex-col gap-2 mt-auto border-t border-gray-200 pt-4">
                <div className="flex gap-2">
                  <button 
                    onClick={() => handleOpenEditModal(mod)}
                    className="flex-1 py-2 bg-gray-100 text-gray-700 rounded-lg text-sm font-bold hover:bg-gray-200 transition"
                  >
                    Edit
                  </button>
                  <button 
                    onClick={() => handleDeleteModule(mod.id)}
                    className="flex-1 py-2 bg-red-50 text-red-600 border border-red-200 rounded-lg text-sm font-bold hover:bg-red-100 transition"
                  >
                    Delete
                  </button>
                </div>
                <button 
                  onClick={() => navigate(`/admin/module/${mod.id}/resources`)}
                  className="w-full py-2 bg-primary-soft text-primary-dark rounded-lg text-sm font-bold hover:bg-primary hover:text-white transition"
                >
                  Manage Resources
                </button>
                <button 
                  onClick={() => navigate(`/admin/module/${mod.id}/quiz`)}
                  className="w-full py-2 bg-accent-purple text-white rounded-lg text-sm font-bold hover:bg-opacity-90 transition"
                >
                  Manage Quiz
                </button>
              </div>
            </div>
          ))}
          {modules.length === 0 && (
            <div className="col-span-full py-10 text-center text-gray-500 font-medium bg-white rounded-xl border border-gray-200">
              No modules found. Create one to get started.
            </div>
          )}
        </div>
      </div>

      {/* CREATE / EDIT MODAL */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl w-full max-w-lg p-6 shadow-xl">
            <h2 className="text-2xl font-bold text-primary-dark mb-6">
              {isEditing ? 'Edit Module' : 'Create Module'}
            </h2>
            <form onSubmit={handleSaveModule} className="space-y-4">
              <div>
                <label className="block text-sm font-bold text-text mb-1">Title</label>
                <input 
                  required
                  type="text"
                  value={currentModule.title}
                  onChange={(e) => setCurrentModule({...currentModule, title: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-text mb-1">Description</label>
                <textarea 
                  required
                  rows="3"
                  value={currentModule.description}
                  onChange={(e) => setCurrentModule({...currentModule, description: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                />
              </div>
              <div className="flex gap-4">
                <div className="flex-1">
                  <label className="block text-sm font-bold text-text mb-1">Points</label>
                  <input 
                    required
                    type="number"
                    min="1"
                    value={currentModule.points}
                    onChange={(e) => setCurrentModule({...currentModule, points: parseInt(e.target.value)})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                  />
                </div>
                <div className="flex-1">
                  <label className="block text-sm font-bold text-text mb-1">Module Order</label>
                  <input 
                    required
                    type="number"
                    min="1"
                    value={currentModule.module_order}
                    onChange={(e) => setCurrentModule({...currentModule, module_order: parseInt(e.target.value)})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-3 mt-8">
                <button 
                  type="button" 
                  onClick={handleCloseModal}
                  className="px-4 py-2 bg-gray-100 text-gray-700 font-bold rounded-lg hover:bg-gray-200"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="px-4 py-2 bg-primary text-white font-bold rounded-lg hover:bg-primary-dark shadow-sm"
                >
                  {isEditing ? 'Save Changes' : 'Create Module'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ModuleManagement;

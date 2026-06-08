import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { uploadResource, deleteResource } from '../../services/adminService';

const ResourceManagement = () => {
  const { moduleId } = useParams();
  const navigate = useNavigate();
  const [resources, setResources] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [showModal, setShowModal] = useState(false);
  const [uploading, setUploading] = useState(false);
  
  const [formData, setFormData] = useState({
    title: '',
    resource_type: 'PDF',
    resource_order: 1,
    file: null,
  });

  const fetchResources = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/resources/${moduleId}`);
      setResources(response.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load resources.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchResources();
  }, [moduleId]);

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files.length > 0) {
      setFormData({ ...formData, file: e.target.files[0] });
    }
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!formData.file) {
      alert("Please select a file to upload.");
      return;
    }

    setUploading(true);
    const data = new FormData();
    data.append('module_id', moduleId);
    data.append('title', formData.title);
    data.append('resource_type', formData.resource_type);
    data.append('resource_order', formData.resource_order);
    data.append('file', formData.file);

    try {
      await uploadResource(data);
      setShowModal(false);
      setFormData({
        title: '',
        resource_type: 'PDF',
        resource_order: resources.length + 1,
        file: null,
      });
      fetchResources();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to upload resource.');
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Delete this resource?')) {
      try {
        await deleteResource(id);
        fetchResources();
      } catch (err) {
        alert(err.response?.data?.message || 'Failed to delete resource.');
      }
    }
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center text-primary font-bold">Loading resources...</div>;
  if (error) return <div className="min-h-screen flex items-center justify-center text-red-500 font-bold">{error}</div>;

  return (
    <div className="min-h-screen bg-beige p-6 font-sans">
      <div className="max-w-5xl mx-auto">
        <div className="flex flex-col md:flex-row items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-primary-dark">Resource Management</h1>
            <p className="text-text/70">Manage learning materials for this module.</p>
          </div>
          <div className="mt-4 md:mt-0 flex gap-3">
            <button 
              onClick={() => navigate(-1)} // Assuming navigating back to module management is desired
              className="px-4 py-2 bg-white text-primary border border-primary rounded-lg font-bold hover:bg-gray-50"
            >
              Back
            </button>
            <button 
              onClick={() => {
                setFormData({ ...formData, resource_order: resources.length + 1 });
                setShowModal(true);
              }}
              className="px-4 py-2 bg-primary text-white rounded-lg font-bold hover:bg-primary-dark shadow-sm"
            >
              + Upload Resource
            </button>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-primary-soft/50 border-b border-gray-200">
                <th className="p-4 text-primary-dark font-bold">Title</th>
                <th className="p-4 text-primary-dark font-bold">Type</th>
                <th className="p-4 text-primary-dark font-bold">Order</th>
                <th className="p-4 text-primary-dark font-bold text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {resources.map((res) => (
                <tr key={res.id} className="border-b border-gray-100 hover:bg-gray-50 transition">
                  <td className="p-4 font-semibold text-text">{res.title}</td>
                  <td className="p-4">
                    <span className="bg-gray-100 text-gray-700 text-xs font-bold px-2 py-1 rounded">
                      {res.resource_type}
                    </span>
                  </td>
                  <td className="p-4 text-text/70">{res.resource_order}</td>
                  <td className="p-4 text-right">
                    <button 
                      onClick={() => handleDelete(res.id)}
                      className="text-red-500 font-bold hover:text-red-700 transition"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
              {resources.length === 0 && (
                <tr>
                  <td colSpan="4" className="p-8 text-center text-gray-500 font-medium">
                    No resources uploaded yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* UPLOAD MODAL */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl w-full max-w-md p-6 shadow-xl">
            <h2 className="text-2xl font-bold text-primary-dark mb-6">Upload Resource</h2>
            <form onSubmit={handleUpload} className="space-y-4">
              <div>
                <label className="block text-sm font-bold text-text mb-1">Title</label>
                <input 
                  required
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({...formData, title: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                />
              </div>
              <div className="flex gap-4">
                <div className="flex-1">
                  <label className="block text-sm font-bold text-text mb-1">Type</label>
                  <select
                    value={formData.resource_type}
                    onChange={(e) => setFormData({...formData, resource_type: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent bg-white"
                  >
                    <option value="PDF">PDF</option>
                    <option value="VIDEO">VIDEO</option>
                    <option value="LINK">LINK</option>
                  </select>
                </div>
                <div className="flex-1">
                  <label className="block text-sm font-bold text-text mb-1">Order</label>
                  <input 
                    required
                    type="number"
                    min="1"
                    value={formData.resource_order}
                    onChange={(e) => setFormData({...formData, resource_order: parseInt(e.target.value)})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-bold text-text mb-1">File Upload</label>
                <input 
                  required
                  type="file"
                  onChange={handleFileChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent text-sm file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-primary-soft file:text-primary hover:file:bg-primary-light transition"
                />
              </div>
              
              <div className="flex justify-end gap-3 mt-8">
                <button 
                  type="button" 
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 bg-gray-100 text-gray-700 font-bold rounded-lg hover:bg-gray-200"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  disabled={uploading}
                  className={`px-4 py-2 font-bold rounded-lg shadow-sm ${
                    uploading ? 'bg-gray-400 text-white cursor-not-allowed' : 'bg-primary text-white hover:bg-primary-dark'
                  }`}
                >
                  {uploading ? 'Uploading...' : 'Upload'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ResourceManagement;

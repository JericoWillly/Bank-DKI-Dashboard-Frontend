import { useState } from 'react';
import { Plus, ArrowLeft, Search, Filter } from 'lucide-react';
import { useMenu } from '../hooks/useMenu';
import MenuList from '../components/Menu/MenuList';
import MenuForm from '../components/Menu/MenuForm';
import DeleteConfirmModal from '../components/Menu/DeleteConfirmModal';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';

export default function MenuManagement() {
  const navigate = useNavigate();
  const { menus, loading, error, createMenu, updateMenu, deleteMenu, clearError } = useMenu();

  const [showForm, setShowForm] = useState(false);
  const [editingMenu, setEditingMenu] = useState(null);
  const [deleteModal, setDeleteModal] = useState({ show: false, menu: null });
  const [searchTerm, setSearchTerm] = useState('');

  const filteredMenus = menus.filter(menu =>
    menu.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    menu.description?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleCreate = () => {
    setEditingMenu(null);
    setShowForm(true);
  };

  const handleEdit = (menu) => {
    setEditingMenu(menu);
    setShowForm(true);
  };

  const handleDelete = (menu) => {
    setDeleteModal({ show: true, menu });
  };

  const handleFormSubmit = async (formData) => {
    try {
      if (editingMenu) {
        await updateMenu(editingMenu.id, formData);
      } else {
        await createMenu(formData);
      }
      setShowForm(false);
      setEditingMenu(null);
    } catch (error) {
      console.error('Form submission error:', error);
    }
  };

  const handleDeleteConfirm = async () => {
    try {
      await deleteMenu(deleteModal.menu.id);
      setDeleteModal({ show: false, menu: null });
    } catch (error) {
      console.error('Delete error:', error);
    }
  };

  const handleFormCancel = () => {
    setShowForm(false);
    setEditingMenu(null);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-orange-50">
      {/* Navbar */}
      <Navbar />

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6 py-8">
        {/* Search & Filter Box */}
        <div className="bg-white rounded-lg shadow-sm border border-orange-200 p-6 mb-4">
          <div className="flex items-center space-x-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Search menus by title or description..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-orange-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
              />
            </div>
            <button className="flex items-center space-x-2 px-4 py-2 border border-orange-200 rounded-lg hover:bg-orange-50 transition-colors">
              <Filter className="w-4 h-4 text-slate-600" />
              <span className="text-slate-600">Filter</span>
            </button>
          </div>
        </div>

        {/* Add Button — OUTSIDE of filter box */}
        {!showForm && (
          <div className="flex justify-end mb-6">
            <button
              onClick={handleCreate}
              className="flex items-center space-x-2 bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-lg transition-colors duration-200 shadow-md hover:shadow-lg"
            >
              <Plus className="w-4 h-4" />
              <span>Add New Menu</span>
            </button>
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
            <div className="flex items-center justify-between">
              <p className="text-red-700">{error}</p>
              <button
                onClick={clearError}
                className="text-red-500 hover:text-red-700 text-sm"
              >
                Dismiss
              </button>
            </div>
          </div>
        )}

        {/* Form or Menu List */}
        {showForm ? (
          <MenuForm
            menu={editingMenu}
            onSubmit={handleFormSubmit}
            onCancel={handleFormCancel}
            loading={loading}
          />
        ) : (
          <MenuList
            menus={filteredMenus}
            loading={loading}
            onEdit={handleEdit}
            onDelete={handleDelete}
            searchTerm={searchTerm}
          />
        )}
      </main>

      {/* Delete Modal */}
      <DeleteConfirmModal
        isOpen={deleteModal.show}
        menu={deleteModal.menu}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteModal({ show: false, menu: null })}
        loading={loading}
      />
    </div>
  );
}

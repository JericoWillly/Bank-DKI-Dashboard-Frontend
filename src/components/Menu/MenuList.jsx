import { FileText, Search } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import MenuCard from './MenuCard';

export default function MenuList({ menus, loading, onEdit, onDelete, searchTerm }) {
  const navigate = useNavigate();

  const handleMenuClick = (menu) => {
    navigate(`/menus/${menu.id}/tasks`);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-500"></div>
        <span className="ml-3 text-slate-600">Loading menus...</span>
      </div>
    );
  }

  if (menus.length === 0 && searchTerm) {
    return (
      <div className="text-center py-12">
        <Search className="w-16 h-16 text-slate-300 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-slate-700 mb-2">No menus found</h3>
        <p className="text-slate-500">
          No menus match your search for "{searchTerm}". Try adjusting your search terms.
        </p>
      </div>
    );
  }

  if (menus.length === 0) {
    return (
      <div className="text-center py-12">
        <FileText className="w-16 h-16 text-slate-300 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-slate-700 mb-2">No menus yet</h3>
        <p className="text-slate-500 mb-6">
          Get started by creating your first menu. Click the "Add New Menu" button above.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Results Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-medium text-slate-700">
          {searchTerm ? `Search Results (${menus.length})` : `All Menus (${menus.length})`}
        </h2>
        {searchTerm && (
          <span className="text-sm text-slate-500">
            Showing results for "{searchTerm}"
          </span>
        )}
      </div>

      {/* Menu Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {menus.map((menu) => (
          <MenuCard
            key={menu.id}
            menu={menu}
            onEdit={onEdit}
            onDelete={onDelete}
            onMenuClick={handleMenuClick}
          />
        ))}
      </div>
    </div>
  );
}

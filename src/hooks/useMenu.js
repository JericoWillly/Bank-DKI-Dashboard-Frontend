// hooks/useMenu.js
import { useState, useEffect } from 'react';
import menuService from '../services/menuService';

export const useMenu = () => {
  const [menus, setMenus] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Fetch all menus
  const fetchMenus = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await menuService.getMenus();
      setMenus(data || []);
    } catch (err) {
      setError('Failed to fetch menus');
      console.error('Error fetching menus:', err);
    } finally {
      setLoading(false);
    }
  };

  // Create new menu
  const createMenu = async (menuData) => {
    setLoading(true);
    setError(null);
    try {
      const newMenu = await menuService.createMenu(menuData);
      setMenus(prev => [...prev, newMenu]);
      return newMenu;
    } catch (err) {
      setError('Failed to create menu');
      console.error('Error creating menu:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // Update menu
  const updateMenu = async (id, menuData) => {
    setLoading(true);
    setError(null);
    try {
      const updatedMenu = await menuService.updateMenu(id, menuData);
      setMenus(prev => prev.map(menu => 
        menu.id === id ? { ...menu, ...updatedMenu } : menu
      ));
      return updatedMenu;
    } catch (err) {
      setError('Failed to update menu');
      console.error('Error updating menu:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // Delete menu
  const deleteMenu = async (id) => {
    setLoading(true);
    setError(null);
    try {
      await menuService.deleteMenu(id);
      setMenus(prev => prev.filter(menu => menu.id !== id));
    } catch (err) {
      setError('Failed to delete menu');
      console.error('Error deleting menu:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // Get menu by ID
  const getMenuById = (id) => {
    return menus.find(menu => menu.id === id);
  };

  // Load menus on mount
  useEffect(() => {
    fetchMenus();
  }, []);

  return {
    menus,
    loading,
    error,
    fetchMenus,
    createMenu,
    updateMenu,
    deleteMenu,
    clearError: () => setError(null),
    getMenuById, // ✅ Tambahkan ini
  };
};

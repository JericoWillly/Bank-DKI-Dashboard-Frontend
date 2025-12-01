// services/menuService.js
import apiService from './api';

class MenuService {
  // Get all menus
  async getMenus() {
    try {
      return await apiService.get('/menus');
    } catch (error) {
      console.error('Error fetching menus:', error);
      throw error;
    }
  }

  // Create new menu
  async createMenu(menuData) {
    try {
      return await apiService.post('/menus', menuData);
    } catch (error) {
      console.error('Error creating menu:', error);
      throw error;
    }
  }

  // Update menu
  async updateMenu(id, menuData) {
    try {
      return await apiService.put(`/menus/${id}`, menuData);
    } catch (error) {
      console.error('Error updating menu:', error);
      throw error;
    }
  }

  // Delete menu
  async deleteMenu(id) {
    try {
      return await apiService.delete(`/menus/${id}`);
    } catch (error) {
      console.error('Error deleting menu:', error);
      throw error;
    }
  }
}

export default new MenuService();
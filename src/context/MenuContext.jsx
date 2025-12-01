// src/contexts/MenuContext.jsx
import React, { createContext, useContext, useReducer, useEffect } from 'react';

// Initial state
const initialState = {
  menus: [],
  loading: false,
  error: null,
  selectedMenu: null
};

// Action types
const actionTypes = {
  SET_LOADING: 'SET_LOADING',
  SET_ERROR: 'SET_ERROR',
  SET_MENUS: 'SET_MENUS',
  ADD_MENU: 'ADD_MENU',
  UPDATE_MENU: 'UPDATE_MENU',
  DELETE_MENU: 'DELETE_MENU',
  SELECT_MENU: 'SELECT_MENU',
  CLEAR_ERROR: 'CLEAR_ERROR'
};

// Reducer
function menuReducer(state, action) {
  switch (action.type) {
    case actionTypes.SET_LOADING:
      return {
        ...state,
        loading: action.payload
      };
    
    case actionTypes.SET_ERROR:
      return {
        ...state,
        error: action.payload,
        loading: false
      };
    
    case actionTypes.SET_MENUS:
      return {
        ...state,
        menus: action.payload,
        loading: false,
        error: null
      };
    
    case actionTypes.ADD_MENU:
      return {
        ...state,
        menus: [...state.menus, action.payload],
        loading: false,
        error: null
      };
    
    case actionTypes.UPDATE_MENU:
      return {
        ...state,
        menus: state.menus.map(menu => 
          menu.id === action.payload.id ? action.payload : menu
        ),
        selectedMenu: state.selectedMenu?.id === action.payload.id ? action.payload : state.selectedMenu,
        loading: false,
        error: null
      };
    
    case actionTypes.DELETE_MENU:
      return {
        ...state,
        menus: state.menus.filter(menu => menu.id !== action.payload),
        selectedMenu: state.selectedMenu?.id === action.payload ? null : state.selectedMenu,
        loading: false,
        error: null
      };
    
    case actionTypes.SELECT_MENU:
      return {
        ...state,
        selectedMenu: action.payload
      };
    
    case actionTypes.CLEAR_ERROR:
      return {
        ...state,
        error: null
      };
    
    default:
      return state;
  }
}

// Create context
const MenuContext = createContext();

// Provider component
export function MenuProvider({ children }) {
  const [state, dispatch] = useReducer(menuReducer, initialState);

  // Actions
  const actions = {
    setLoading: (loading) => {
      dispatch({ type: actionTypes.SET_LOADING, payload: loading });
    },

    setError: (error) => {
      dispatch({ type: actionTypes.SET_ERROR, payload: error });
    },

    setMenus: (menus) => {
      dispatch({ type: actionTypes.SET_MENUS, payload: menus });
    },

    addMenu: (menu) => {
      const newMenu = {
        ...menu,
        id: menu.id || Date.now().toString(),
        created_at: menu.created_at || new Date().toISOString(),
        updated_at: menu.updated_at || new Date().toISOString()
      };
      dispatch({ type: actionTypes.ADD_MENU, payload: newMenu });
    },

    updateMenu: (menu) => {
      const updatedMenu = {
        ...menu,
        updated_at: new Date().toISOString()
      };
      dispatch({ type: actionTypes.UPDATE_MENU, payload: updatedMenu });
    },

    deleteMenu: (menuId) => {
      dispatch({ type: actionTypes.DELETE_MENU, payload: menuId });
    },

    selectMenu: (menu) => {
      dispatch({ type: actionTypes.SELECT_MENU, payload: menu });
    },

    clearError: () => {
      dispatch({ type: actionTypes.CLEAR_ERROR });
    },

    // Async actions for API calls
    fetchMenus: async () => {
      try {
        actions.setLoading(true);
        // Replace with actual API call
        const response = await fetch('/api/menus');
        if (!response.ok) throw new Error('Failed to fetch menus');
        const menus = await response.json();
        actions.setMenus(menus);
      } catch (error) {
        actions.setError(error.message);
      }
    },

    createMenu: async (menuData) => {
      try {
        actions.setLoading(true);
        // Replace with actual API call
        const response = await fetch('/api/menus', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(menuData),
        });
        if (!response.ok) throw new Error('Failed to create menu');
        const newMenu = await response.json();
        actions.addMenu(newMenu);
        return newMenu;
      } catch (error) {
        actions.setError(error.message);
        throw error;
      }
    },

    updateMenuAsync: async (menuId, menuData) => {
      try {
        actions.setLoading(true);
        // Replace with actual API call
        const response = await fetch(`/api/menus/${menuId}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(menuData),
        });
        if (!response.ok) throw new Error('Failed to update menu');
        const updatedMenu = await response.json();
        actions.updateMenu(updatedMenu);
        return updatedMenu;
      } catch (error) {
        actions.setError(error.message);
        throw error;
      }
    },

    deleteMenuAsync: async (menuId) => {
      try {
        actions.setLoading(true);
        // Replace with actual API call
        const response = await fetch(`/api/menus/${menuId}`, {
          method: 'DELETE',
        });
        if (!response.ok) throw new Error('Failed to delete menu');
        actions.deleteMenu(menuId);
      } catch (error) {
        actions.setError(error.message);
        throw error;
      }
    }
  };

  // Load initial data
  useEffect(() => {
    // Initialize with empty data - will be loaded from API or user input
    actions.setMenus([]);
  }, []);

  const value = {
    ...state,
    ...actions
  };

  return (
    <MenuContext.Provider value={value}>
      {children}
    </MenuContext.Provider>
  );
}

// Custom hook to use menu context
export function useMenu() {
  const context = useContext(MenuContext);
  if (!context) {
    throw new Error('useMenu must be used within a MenuProvider');
  }
  return context;
}

export default MenuContext;
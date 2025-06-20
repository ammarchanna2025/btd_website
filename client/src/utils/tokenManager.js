// Token management utility for localStorage-based authentication

const TOKEN_KEY = 'btd_auth_token';
const USER_KEY = 'btd_user_data';

export const tokenManager = {
    // Get token from localStorage
    getToken: () => {
        try {
            return localStorage.getItem(TOKEN_KEY);
        } catch (error) {
            console.error('Error getting token from localStorage:', error);
            return null;
        }
    },

    // Set token in localStorage
    setToken: (token) => {
        try {
            if (token) {
                localStorage.setItem(TOKEN_KEY, token);
                return true;
            }
            return false;
        } catch (error) {
            console.error('Error setting token in localStorage:', error);
            return false;
        }
    },

    // Remove token from localStorage
    removeToken: () => {
        try {
            localStorage.removeItem(TOKEN_KEY);
            localStorage.removeItem(USER_KEY);
            return true;
        } catch (error) {
            console.error('Error removing token from localStorage:', error);
            return false;
        }
    },

    // Get user data from localStorage
    getUserData: () => {
        try {
            const userData = localStorage.getItem(USER_KEY);
            return userData ? JSON.parse(userData) : null;
        } catch (error) {
            console.error('Error getting user data from localStorage:', error);
            return null;
        }
    },

    // Set user data in localStorage
    setUserData: (userData) => {
        try {
            if (userData) {
                localStorage.setItem(USER_KEY, JSON.stringify(userData));
                return true;
            }
            return false;
        } catch (error) {
            console.error('Error setting user data in localStorage:', error);
            return false;
        }
    },

    // Check if user is logged in (has valid token)
    isLoggedIn: () => {
        const token = tokenManager.getToken();
        const userData = tokenManager.getUserData();
        return !!(token && userData);
    },

    // Clear all authentication data
    clearAuth: () => {
        try {
            localStorage.removeItem(TOKEN_KEY);
            localStorage.removeItem(USER_KEY);
            return true;
        } catch (error) {
            console.error('Error clearing auth data:', error);
            return false;
        }
    },

    // Get authorization header for API requests
    getAuthHeader: () => {
        const token = tokenManager.getToken();
        return token ? { Authorization: `Bearer ${token}` } : {};
    }
};

export default tokenManager;

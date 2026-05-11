/**
 * Centralized API configuration for the Zedny Frontend.
 * Standardizes endpoints and manages environment-specific variables.
 */

export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';

export const ENDPOINTS = {
    CHAT: `${API_BASE_URL}/chat`,
    RATE: `${API_BASE_URL}/rate`,
    REPORTS: `${API_BASE_URL}/reports`,
    STATS: `${API_BASE_URL}/stats`,
    ANALYSIS: `${API_BASE_URL}/analysis`,
    USERS: `${API_BASE_URL}/users`,
};

export default {
    API_BASE_URL,
    ENDPOINTS,
};

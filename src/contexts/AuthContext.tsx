import React, { createContext, useState, useContext, useEffect } from 'react';
import type { ReactNode } from 'react';
import type { User, UserRole } from '../types';
import { getUserByEmail } from '../data/mockData';

interface AuthContextType {
    user: User | null;
    login: (email: string, password: string, role: UserRole) => Promise<boolean>;
    logout: () => void;
    isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    // --- [SYNCHRONOUS AUTO-LOGIN LOGIC] ---
    // We check the URL immediately during state initialization to prevent racers
    const getInitialUser = (): User | null => {
        // We use window.location because this runs before any hooks
        const params = new URLSearchParams(window.location.search);
        const autoLoginEmail = params.get('autoLogin');

        if (autoLoginEmail) {
            const foundUser = getUserByEmail(autoLoginEmail);
            if (foundUser) {
                localStorage.setItem('zedny_user', JSON.stringify(foundUser));
                return foundUser;
            }
        }

        const savedUser = localStorage.getItem('zedny_user');
        return savedUser ? JSON.parse(savedUser) : null;
    };

    const [user, setUser] = useState<User | null>(getInitialUser);

    const login = async (email: string, _password: string, role: UserRole): Promise<boolean> => {
        const foundUser = getUserByEmail(email);

        if (foundUser && foundUser.role === role) {
            setUser(foundUser);
            localStorage.setItem('zedny_user', JSON.stringify(foundUser));
            return true;
        }

        return false;
    };

    const logout = () => {
        setUser(null);
        localStorage.removeItem('zedny_user');
    };

    return (
        <AuthContext.Provider
            value={{
                user,
                login,
                logout,
                isAuthenticated: !!user
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};

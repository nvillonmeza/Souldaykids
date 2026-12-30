import React, { createContext, useContext, useState, useEffect } from 'react';
import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import api from '../lib/api';

type EducationLevel = 'PRESCHOOL' | 'SCHOOL' | 'HIGHSCHOOL' | 'UNIVERSITY' | 'TECHNICAL' | 'POSTGRADUATE';
type UserRole = 'OWNER' | 'ADMIN' | 'TEACHER' | 'STUDENT' | 'GUARDIAN';

interface TenantInfo {
    id: string;
    name: string;
    slug: string;
    educationLevel: EducationLevel;
    institutionType: string;
    plan: string;
    settings?: any;
    role: UserRole;
}

interface AuthState {
    token: string | null;
    user: any | null;
    tenant: TenantInfo | null;
    role: UserRole | null;
    loading: boolean;
}

interface AuthContextType extends AuthState {
    login: (token: string, user: any) => Promise<void>;
    logout: () => Promise<void>;
    refreshTenantInfo: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Helpers multiplataforma: localStorage en Web, SecureStore cifrado en iOS/Android
const store = {
    set: async (key: string, value: string) => {
        if (Platform.OS === 'web') {
            if (typeof window !== 'undefined') window.localStorage.setItem(key, value);
            return;
        }
        return SecureStore.setItemAsync(key, value);
    },
    get: async (key: string): Promise<string | null> => {
        if (Platform.OS === 'web') {
            return typeof window !== 'undefined' ? window.localStorage.getItem(key) : null;
        }
        return SecureStore.getItemAsync(key);
    },
    del: async (key: string) => {
        if (Platform.OS === 'web') {
            if (typeof window !== 'undefined') window.localStorage.removeItem(key);
            return;
        }
        return SecureStore.deleteItemAsync(key);
    },
};

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const [state, setState] = useState<AuthState>({
        token: null,
        user: null,
        tenant: null,
        role: null,
        loading: true,
    });

    useEffect(() => {
        loadStorageData();
    }, []);

    const loadStorageData = async () => {
        try {
            const token = await store.get('token');
            const userStr = await store.get('user');

            if (token && userStr) {
                const user = JSON.parse(userStr);
                setState(prev => ({ ...prev, token, user }));
                // Refresca info desde el backend para tener el estado más reciente
                await fetchTenantAndRoleInfo(token, user);
            }
        } catch (error) {
            if (__DEV__) console.error('[Auth] Error loading stored auth data:', error);
        } finally {
            setState(prev => ({ ...prev, loading: false }));
        }
    };

    const fetchTenantAndRoleInfo = async (token: string, user: any) => {
        try {
            const res = await api.get('/auth/tenant', {
                headers: { Authorization: `Bearer ${token}` },
            });

            if (res.data) {
                const tenantInfo: TenantInfo = res.data;

                // Persistir el slug en SecureStore para que el interceptor de API lo use
                if (tenantInfo.slug) {
                    await store.set('tenantSlug', tenantInfo.slug);
                }

                setState(prev => ({
                    ...prev,
                    tenant: tenantInfo,
                    role: tenantInfo.role,
                    token,
                    user,
                }));
            }
        } catch (error) {
            if (__DEV__) console.error('[Auth] Error fetching tenant info:', error);
            // Si falla el fetch, al menos cargamos lo que había persistido
            const cachedSlug = await store.get('tenantSlug');
            const cachedTenantStr = await store.get('tenantInfo');
            if (cachedTenantStr) {
                try {
                    const cachedTenant = JSON.parse(cachedTenantStr);
                    setState(prev => ({
                        ...prev,
                        tenant: cachedTenant,
                        role: cachedTenant.role,
                        token,
                        user,
                    }));
                } catch { }
            }
        }
    };

    const login = async (token: string, user: any) => {
        await store.set('token', token);
        await store.set('user', JSON.stringify(user));
        setState(prev => ({ ...prev, token, user, loading: true }));
        await fetchTenantAndRoleInfo(token, user);
        // Persistir tenantInfo para uso offline
        setState(prev => {
            if (prev.tenant) {
                store.set('tenantInfo', JSON.stringify(prev.tenant));
            }
            return { ...prev, loading: false };
        });
    };

    const logout = async () => {
        await Promise.all([
            store.del('token'),
            store.del('user'),
            store.del('tenantSlug'),
            store.del('tenantInfo'),
        ]);
        setState({
            token: null,
            user: null,
            tenant: null,
            role: null,
            loading: false,
        });
    };

    const refreshTenantInfo = () =>
        fetchTenantAndRoleInfo(state.token!, state.user);

    return (
        <AuthContext.Provider value={{ ...state, login, logout, refreshTenantInfo }}>
            {children}
        </AuthContext.Provider>
    );
}

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};

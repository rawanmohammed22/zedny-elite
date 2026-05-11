import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import type { Report, DepartmentType } from '../types';
import { useAuth } from './AuthContext';
import { ENDPOINTS } from '../config';

interface ReportContextType {
    reports: Report[];
    addReport: (report: Omit<Report, 'id' | 'createdAt' | 'updatedAt' | 'notes'>) => void;
    updateReportStatus: (id: string, status: Report['status']) => void;
    loading: boolean;
    refreshReports: () => Promise<void>;
}

const ReportContext = createContext<ReportContextType | undefined>(undefined);

export const ReportProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [reports, setReports] = useState<Report[]>([]);
    const [loading, setLoading] = useState(false);
    const { user } = useAuth();

    const fetchReports = useCallback(async () => {
        if (!user) {
            setReports([]);
            return;
        }

        setLoading(true);
        try {
            const role = user.role;
            const department = user.department || '';
            const response = await fetch(`${ENDPOINTS.REPORTS}?role=${role}&department=${department}`);

            if (!response.ok) throw new Error('Failed to fetch reports');

            const data = await response.json();

            if (!data || !Array.isArray(data)) {
                console.warn('Backend returned empty or invalid report data');
                setReports([]);
                return;
            }

            // Map backend reports to frontend structure (Passive transformation)
            const mappedReports: Report[] = data.map((r: any) => {
                const timestamp = r.timestamp ? new Date(r.timestamp) : new Date();
                const category = (r.category || 'tech').toLowerCase() as DepartmentType;

                return {
                    id: r.id || `rep-${Math.random()}`,
                    customerId: r.user_email || 'customer@example.com',
                    customerName: r.customerName || r.user_email?.split('@')[0] || 'Customer',
                    title: r.service || `${category.toUpperCase()} Escalation`,
                    description: r.metadata?.ai_summary || r.summary || 'No description provided.',
                    department: category,
                    status: (r.status || 'pending').toLowerCase() as any,
                    priority: (r.urgency || 'medium').toLowerCase() as any,
                    createdAt: timestamp,
                    updatedAt: timestamp,
                    assignedTo: r.assigned_to,
                    history: r.history || [],
                    aiSummary: r.metadata?.ai_summary,
                    notes: []
                };
            });

            setReports(mappedReports);
        } catch (error) {
            console.error('Error fetching reports from backend:', error);
            setReports([]);
        } finally {
            setLoading(false);
        }
    }, [user]);

    useEffect(() => {
        fetchReports();
    }, [fetchReports]);

    const addReport = async (reportData: Omit<Report, 'id' | 'createdAt' | 'updatedAt' | 'notes'>) => {
        try {
            await fetch(ENDPOINTS.REPORTS, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    category: reportData.department.charAt(0).toUpperCase() + reportData.department.slice(1),
                    service: reportData.title,
                    urgency: reportData.priority,
                    summary: reportData.description,
                    history: reportData.history || [],
                    assigned_to: `${reportData.department.toLowerCase() === 'tech' ? 'mohamed_tech' : 'sales_manager'}@zedny.ai`,
                    user_email: reportData.customerId,
                    customerName: reportData.customerName,
                    metadata: {
                        customer_name: reportData.customerName,
                        customer_phone: reportData.userDetails?.phone,
                        customer_company: reportData.userDetails?.companyName || reportData.userDetails?.institution,
                        job_title: reportData.userDetails?.jobTitle,
                        user_type: reportData.userType
                    }
                })
            });
            fetchReports();
        } catch (e) {
            console.error('Manual report submission failed:', e);
        }
    };

    const updateReportStatus = (id: string, status: Report['status']) => {
        setReports(prev => prev.map(r => r.id === id ? { ...r, status, updatedAt: new Date() } : r));
    };

    return (
        <ReportContext.Provider value={{ reports, addReport, updateReportStatus, loading, refreshReports: fetchReports }}>
            {children}
        </ReportContext.Provider>
    );
};

export const useReports = () => {
    const context = useContext(ReportContext);
    if (!context) {
        throw new Error('useReports must be used within a ReportProvider');
    }
    return context;
};

// User Roles
export type UserRole = 'customer' | 'employee' | 'admin';

// Department Types
export type DepartmentType = 'tech' | 'media' | 'content' | 'commercial' | 'sales';

// Report Status
export type ReportStatus = 'pending' | 'solved' | 'unresolved';

// User Interface
export interface User {
    id: string;
    email: string;
    name: string;
    role: UserRole;
    department?: DepartmentType;
    avatar?: string;
    createdAt: Date;
}

// Department Interface
export interface Department {
    id: string;
    name: string;
    type: DepartmentType;
    color: string;
    employeeCount: number;
    reportCount: number;
    solvedRate: number;
}

// Report Interface
export interface Report {
    id: string;
    customerId: string;
    customerName: string;
    title: string;
    description: string;
    department: DepartmentType;
    status: ReportStatus;
    priority: 'low' | 'medium' | 'high';
    createdAt: Date;
    updatedAt: Date;
    assignedTo?: string;
    history?: string[];
    aiSummary?: string;
    notes: Note[];
    userType?: 'student' | 'company';
    userDetails?: {
        institution?: string;
        grade?: string;
        fieldOfStudy?: string;
        companyName?: string;
        jobTitle?: string;
        phone?: string;
    };
}

// Note Interface
export interface Note {
    id: string;
    reportId: string;
    employeeId: string;
    employeeName: string;
    content: string;
    createdAt: Date;
}

// Chat Message Interface
export interface ChatMessage {
    id: string;
    chatId: string;
    content: string;
    sender: 'user' | 'ai';
    timestamp: Date;
    category?: DepartmentType;
    type?: 'text' | 'escalation_prompt' | 'escalation_form' | 'success' | 'rating';
}

// Chat Interface
export interface Chat {
    id: string;
    customerId: string;
    title: string;
    messages: ChatMessage[];
    createdAt: Date;
    lastMessageAt: Date;
}

// Analytics KPI Interface
export interface KPI {
    label: string;
    value: number | string;
    change?: number;
    trend?: 'up' | 'down' | 'stable';
}

// Chart Data Interface
export interface ChartDataPoint {
    name: string;
    value?: number;
    [key: string]: any;
}

// Employee Performance Interface
export interface EmployeePerformance {
    employeeId: string;
    employeeName: string;
    reportsHandled: number;
    averageResponseTime: number;
    satisfactionRate: number;
}

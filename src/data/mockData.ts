import type { User, Department, Report, Chat, ChatMessage, DepartmentType, EmployeePerformance, ChartDataPoint } from '../types';

// Mock Users
export const mockUsers: User[] = [
    // Admin
    {
        id: 'admin-1',
        email: 'ceo@zedny.ai',
        name: 'Ahmed Hassan',
        role: 'admin',
        avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Ahmed',
        createdAt: new Date('2025-01-01'),
    },

    // Tech Department Employees
    {
        id: 'emp-tech-1',
        email: 'mohamed.tech@zedny.ai',
        name: 'Mohamed Ali',
        role: 'employee',
        department: 'tech',
        avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Mohamed',
        createdAt: new Date('2025-01-15'),
    },
    {
        id: 'emp-tech-2',
        email: 'sara.tech@zedny.ai',
        name: 'Sara Ibrahim',
        role: 'employee',
        department: 'tech',
        avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Sara',
        createdAt: new Date('2025-01-20'),
    },

    // Media Department Employees
    {
        id: 'emp-media-1',
        email: 'khaled.media@zedny.ai',
        name: 'Khaled Ahmed',
        role: 'employee',
        department: 'media',
        avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Khaled',
        createdAt: new Date('2025-01-18'),
    },
    {
        id: 'emp-media-2',
        email: 'layla.media@zedny.ai',
        name: 'Layla Hassan',
        role: 'employee',
        department: 'media',
        avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Layla',
        createdAt: new Date('2025-01-22'),
    },

    // Content Department Employees
    {
        id: 'emp-content-1',
        email: 'omar.content@zedny.ai',
        name: 'Omar Mahmoud',
        role: 'employee',
        department: 'content',
        avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Omar',
        createdAt: new Date('2025-01-17'),
    },
    {
        id: 'emp-content-2',
        email: 'fatima.content@zedny.ai',
        name: 'Fatima Youssef',
        role: 'employee',
        department: 'content',
        avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Fatima',
        createdAt: new Date('2025-01-25'),
    },

    // Sales Department Employees
    {
        id: 'emp-sales-1',
        email: 'sales_manager@zedny.ai',
        name: 'Sales Manager',
        role: 'employee',
        department: 'sales',
        avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Youssef',
        createdAt: new Date('2025-01-19'),
    },
    {
        id: 'emp-sales-2',
        email: 'nour.sales@zedny.ai',
        name: 'Nour Adel',
        role: 'employee',
        department: 'sales',
        avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Nour',
        createdAt: new Date('2025-01-23'),
    },

    // Customers
    {
        id: 'customer-1',
        email: 'client@example.com',
        name: 'Hassan Farid',
        role: 'customer',
        avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Hassan',
        createdAt: new Date('2026-01-05'),
    },
];

// Mock Departments
export const mockDepartments: Department[] = [
    {
        id: 'dept-tech',
        name: 'Tech Department',
        type: 'tech',
        color: '#3B82F6',
        employeeCount: 2,
        reportCount: 45,
        solvedRate: 89,
    },
    {
        id: 'dept-media',
        name: 'Media Department',
        type: 'media',
        color: '#EC4899',
        employeeCount: 2,
        reportCount: 38,
        solvedRate: 92,
    },
    {
        id: 'dept-content',
        name: 'Content Department',
        type: 'content',
        color: '#8B5CF6',
        employeeCount: 2,
        reportCount: 52,
        solvedRate: 87,
    },
    {
        id: 'dept-sales',
        name: 'Sales Department',
        type: 'sales',
        color: '#F59E0B',
        employeeCount: 2,
        reportCount: 41,
        solvedRate: 94,
    },
];

// Mock Reports
export const mockReports: Report[] = [
    {
        id: 'rep-1',
        customerId: 'customer-1',
        customerName: 'Hassan Farid',
        title: 'Website Performance Issue',
        description: 'The website is loading very slowly, especially on mobile devices. Pages take more than 10 seconds to load.',
        department: 'tech',
        status: 'pending',
        priority: 'high',
        createdAt: new Date('2026-01-08T10:30:00'),
        updatedAt: new Date('2026-01-08T10:30:00'),
        assignedTo: 'emp-tech-1',
        notes: [],
    },
    {
        id: 'rep-2',
        customerId: 'customer-1',
        customerName: 'Hassan Farid',
        title: 'Social Media Campaign Review',
        description: 'Need assistance with creating an engaging social media campaign for our new product launch.',
        department: 'media',
        status: 'solved',
        priority: 'medium',
        createdAt: new Date('2026-01-07T14:20:00'),
        updatedAt: new Date('2026-01-08T09:15:00'),
        assignedTo: 'emp-media-1',
        notes: [
            {
                id: 'note-1',
                reportId: 'rep-2',
                employeeId: 'emp-media-1',
                employeeName: 'Khaled Ahmed',
                content: 'Created a comprehensive social media strategy. Shared the campaign assets via email.',
                createdAt: new Date('2026-01-08T09:15:00'),
            },
        ],
    },
    {
        id: 'rep-3',
        customerId: 'customer-1',
        customerName: 'Hassan Farid',
        title: 'Blog Content Strategy',
        description: 'Looking for help with developing a content calendar and blog post ideas for Q1 2026.',
        department: 'content',
        status: 'pending',
        priority: 'medium',
        createdAt: new Date('2026-01-08T11:45:00'),
        updatedAt: new Date('2026-01-08T11:45:00'),
        assignedTo: 'emp-content-1',
        notes: [],
    },
    {
        id: 'rep-4',
        customerId: 'customer-1',
        customerName: 'Hassan Farid',
        title: 'Pricing Inquiry',
        description: 'Questions about enterprise pricing plans and volume discounts for our organization.',
        department: 'sales',
        status: 'solved',
        priority: 'low',
        createdAt: new Date('2026-01-06T16:00:00'),
        updatedAt: new Date('2026-01-07T10:30:00'),
        assignedTo: 'emp-sales-1',
        notes: [
            {
                id: 'note-2',
                reportId: 'rep-4',
                employeeId: 'emp-commercial-1',
                employeeName: 'Youssef Kamel',
                content: 'Sent custom enterprise pricing proposal. Scheduled follow-up call for Jan 10.',
                createdAt: new Date('2026-01-07T10:30:00'),
            },
        ],
    },
];

// Mock Chat Messages
export const mockChatMessages: ChatMessage[] = [
    {
        id: 'msg-1',
        chatId: 'chat-1',
        content: 'Hello! How can I assist you today?',
        sender: 'ai',
        timestamp: new Date('2026-01-08T10:00:00'),
    },
    {
        id: 'msg-2',
        chatId: 'chat-1',
        content: 'I\'m having issues with my website loading speed',
        sender: 'user',
        timestamp: new Date('2026-01-08T10:01:00'),
    },
    {
        id: 'msg-3',
        chatId: 'chat-1',
        content: 'I understand you\'re experiencing website performance issues. Let me help you with that. Can you provide more details about when this occurs?',
        sender: 'ai',
        timestamp: new Date('2026-01-08T10:01:30'),
        category: 'tech',
    },
    {
        id: 'msg-4',
        chatId: 'chat-1',
        content: 'It\'s mainly on mobile devices, pages take over 10 seconds to load',
        sender: 'user',
        timestamp: new Date('2026-01-08T10:02:15'),
    },
    {
        id: 'msg-5',
        chatId: 'chat-1',
        content: 'Thank you for the details. I\'ve created a report for our Tech Department to investigate this issue. They will analyze your website performance and provide solutions. Report ID: rep-1',
        sender: 'ai',
        timestamp: new Date('2026-01-08T10:02:45'),
        category: 'tech',
    },
];

// Mock Chats
export const mockChats: Chat[] = [
    {
        id: 'chat-1',
        customerId: 'customer-1',
        title: 'Website Performance Issue',
        messages: mockChatMessages,
        createdAt: new Date('2026-01-08T10:00:00'),
        lastMessageAt: new Date('2026-01-08T10:02:45'),
    },
];

// Mock Analytics Data - Department Performance
export const mockDepartmentPerformance: ChartDataPoint[] = [
    { name: 'Tech', reports: 45, solved: 40, pending: 5 },
    { name: 'Media', reports: 38, solved: 35, pending: 3 },
    { name: 'Content', reports: 52, solved: 45, pending: 7 },
    { name: 'Commercial', reports: 41, solved: 39, pending: 2 },
];

// Mock Analytics Data - Weekly Trends
export const mockWeeklyTrends: ChartDataPoint[] = [
    { name: 'Mon', reports: 12, solved: 10 },
    { name: 'Tue', reports: 18, solved: 15 },
    { name: 'Wed', reports: 15, solved: 14 },
    { name: 'Thu', reports: 22, solved: 18 },
    { name: 'Fri', reports: 20, solved: 19 },
    { name: 'Sat', reports: 8, solved: 7 },
    { name: 'Sun', reports: 5, solved: 5 },
];

// Mock Employee Performance
export const mockEmployeePerformance: EmployeePerformance[] = [
    {
        employeeId: 'emp-tech-1',
        employeeName: 'Mohamed Ali',
        reportsHandled: 23,
        averageResponseTime: 2.5,
        satisfactionRate: 94,
    },
    {
        employeeId: 'emp-media-1',
        employeeName: 'Khaled Ahmed',
        reportsHandled: 19,
        averageResponseTime: 1.8,
        satisfactionRate: 96,
    },
    {
        employeeId: 'emp-content-1',
        employeeName: 'Omar Mahmoud',
        reportsHandled: 27,
        averageResponseTime: 3.2,
        satisfactionRate: 91,
    },
    {
        employeeId: 'emp-sales-1',
        employeeName: 'Youssef Kamel',
        reportsHandled: 21,
        averageResponseTime: 1.5,
        satisfactionRate: 98,
    },
];

// Helper function to get user by email
export const getUserByEmail = (email: string): User | undefined => {
    return mockUsers.find(user => user.email === email);
};

// Helper function to get reports by department
export const getReportsByDepartment = (department: DepartmentType): Report[] => {
    return mockReports.filter(report => report.department === department);
};

// Helper function to get reports by employee
export const getReportsByEmployee = (employeeId: string): Report[] => {
    return mockReports.filter(report => report.assignedTo === employeeId);
};

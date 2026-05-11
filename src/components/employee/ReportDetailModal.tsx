import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, CheckCircle, Clock, AlertCircle, MessageSquare, Calendar, Send } from 'lucide-react';
import { Button } from '../ui/Button';
import type { Report } from '../../types';

interface ReportDetailModalProps {
    report: Report | null;
    isOpen: boolean;
    onClose: () => void;
    onUpdateStatus: (reportId: string, status: Report['status']) => void;
    onAddNote: (reportId: string, note: string) => void;
}

export const ReportDetailModal: React.FC<ReportDetailModalProps> = ({
    report,
    isOpen,
    onClose,
    onUpdateStatus,
    onAddNote,
}) => {
    const [noteContent, setNoteContent] = useState('');

    if (!report) return null;

    const handleSubmitNote = (e: React.FormEvent) => {
        e.preventDefault();
        if (noteContent.trim()) {
            onAddNote(report.id, noteContent);
            setNoteContent('');
        }
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="fixed inset-0 bg-secondary-900/40 backdrop-blur-sm z-40"
                    />

                    {/* Modal */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: 20 }}
                        className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 pointer-events-none"
                    >
                        <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col pointer-events-auto">
                            {/* Header */}
                            <div className="px-6 py-4 border-b border-secondary-100 flex justify-between items-center bg-secondary-50/50">
                                <div>
                                    <h2 className="text-xl font-bold text-secondary-900">Report Details</h2>
                                    <p className="text-sm text-secondary-500 flex items-center gap-2 mt-1">
                                        ID: <span className="font-mono">{report.id}</span>
                                        <span className="w-1 h-1 bg-secondary-300 rounded-full" />
                                        <Calendar className="w-3 h-3" /> {new Date(report.createdAt).toLocaleDateString()}
                                    </p>
                                </div>
                                <button
                                    onClick={onClose}
                                    className="text-secondary-400 hover:text-secondary-600 hover:bg-secondary-100 p-2 rounded-full transition-colors"
                                >
                                    <X className="w-5 h-5" />
                                </button>
                            </div>

                            {/* Body */}
                            <div className="flex-1 overflow-y-auto p-6">
                                {/* Status Bar */}
                                <div className="flex flex-wrap gap-2 mb-8">
                                    <Button
                                        size="sm"
                                        variant={report.status === 'solved' ? 'primary' : 'secondary'}
                                        onClick={() => onUpdateStatus(report.id, 'solved')}
                                        className={report.status === 'solved' ? 'bg-green-600 hover:bg-green-700' : ''}
                                    >
                                        <CheckCircle className="w-4 h-4 mr-2" />
                                        Solved
                                    </Button>
                                    <Button
                                        size="sm"
                                        variant={report.status === 'pending' ? 'primary' : 'secondary'}
                                        onClick={() => onUpdateStatus(report.id, 'pending')}
                                        className={report.status === 'pending' ? 'bg-yellow-500 hover:bg-yellow-600' : ''}
                                    >
                                        <Clock className="w-4 h-4 mr-2" />
                                        Pending
                                    </Button>
                                    <Button
                                        size="sm"
                                        variant={report.status === 'unresolved' ? 'primary' : 'secondary'}
                                        onClick={() => onUpdateStatus(report.id, 'unresolved')}
                                        className={report.status === 'unresolved' ? 'bg-red-500 hover:bg-red-600' : ''}
                                    >
                                        <AlertCircle className="w-4 h-4 mr-2" />
                                        Unresolved
                                    </Button>
                                </div>

                                {/* Report Info */}
                                <div className="space-y-6">
                                    <div className="bg-secondary-50 p-4 rounded-lg border border-secondary-100">
                                        <h3 className="text-sm font-semibold text-secondary-900 mb-2">{report.title}</h3>
                                        <p className="text-secondary-700 text-sm leading-relaxed">
                                            {report.description}
                                        </p>
                                        <div className="flex items-center gap-2 mt-4 pt-3 border-t border-secondary-200">
                                            <div className="w-6 h-6 rounded-full bg-primary-100 text-primary flex items-center justify-center text-xs font-bold">
                                                {report.customerName.charAt(0)}
                                            </div>
                                            <span className="text-sm font-medium text-secondary-700">{report.customerName}</span>
                                            <span className="text-xs text-secondary-400 ml-auto">Customer</span>
                                        </div>
                                    </div>

                                    {/* Notes Section */}
                                    <div>
                                        <h3 className="text-sm font-semibold text-secondary-900 mb-3 flex items-center gap-2">
                                            <MessageSquare className="w-4 h-4" />
                                            Internal Notes
                                        </h3>

                                        <div className="space-y-3 mb-4 max-h-48 overflow-y-auto pr-2">
                                            {report.notes?.length > 0 ? (
                                                report.notes.map((note) => (
                                                    <div key={note.id} className="bg-white border border-secondary-100 p-3 rounded-lg shadow-sm">
                                                        <div className="flex justify-between items-start mb-1">
                                                            <span className="text-xs font-bold text-secondary-800">{note.employeeName}</span>
                                                            <span className="text-[10px] text-secondary-400">
                                                                {new Date(note.createdAt).toLocaleString()}
                                                            </span>
                                                        </div>
                                                        <p className="text-sm text-secondary-600">{note.content}</p>
                                                    </div>
                                                ))
                                            ) : (
                                                <p className="text-sm text-secondary-400 italic text-center py-4 bg-secondary-50 rounded-lg border border-dashed border-secondary-200">
                                                    No notes yet. Add one below.
                                                </p>
                                            )}
                                        </div>

                                        <form onSubmit={handleSubmitNote} className="flex gap-2">
                                            <input
                                                type="text"
                                                value={noteContent}
                                                onChange={(e) => setNoteContent(e.target.value)}
                                                placeholder="Add an internal note..."
                                                className="flex-1 text-sm px-3 py-2 border border-secondary-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                                            />
                                            <Button type="submit" size="sm" disabled={!noteContent.trim()}>
                                                <Send className="w-4 h-4" />
                                            </Button>
                                        </form>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
};

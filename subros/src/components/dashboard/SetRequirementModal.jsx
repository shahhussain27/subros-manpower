import React, { useState, useEffect } from 'react';
import { X, CheckCircle, AlertCircle, Loader } from 'lucide-react';
import { saveManpower, getManpower, getDivisions } from '../../services/api';

const DEPARTMENTS = ['HVAC', 'Hose and Tube', 'HX/RER', 'Injection Moulding'];

const SetRequirementModal = ({ isOpen, onClose, filters }) => {
    const [formData, setFormData] = useState({
        department: '',
        section: '',
        month: '',
        l1: '',
        l2: '',
        l3: '',
        l4: '',
    });
    const [divisions, setDivisions] = useState([]);
    const [saving, setSaving] = useState(false);
    const [feedback, setFeedback] = useState(null); // { type: 'success'|'error', msg }

    // Initialise form with current filters when modal opens
    useEffect(() => {
        if (!isOpen) return;
        setFeedback(null);

        const dept = (filters.department && filters.department !== 'All Departments')
            ? filters.department
            : DEPARTMENTS[0];
        const sec  = (filters.section && filters.section !== 'All Sections')
            ? filters.section
            : '';

        const now = new Date();
        const defaultMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;

        const initial = { department: dept, section: sec, month: defaultMonth, l1: '', l2: '', l3: '', l4: '' };
        setFormData(initial);

        // Fetch sections for the initial department
        getDivisions(dept)
            .then(data => setDivisions(data.divisions || []))
            .catch(() => setDivisions([]));

        // Pre-fill levels if existing requirement found
        getManpower({ department: dept, section: sec, month: defaultMonth })
            .then(data => {
                if (data.length > 0) {
                    const r = data[0];
                    setFormData(prev => ({ ...prev, l1: r.l1, l2: r.l2, l3: r.l3, l4: r.l4 }));
                }
            })
            .catch(() => {});
    }, [isOpen]);

    // React to department change inside the modal
    useEffect(() => {
        if (!formData.department) return;
        getDivisions(formData.department)
            .then(data => {
                setDivisions(data.divisions || []);
                setFormData(prev => ({ ...prev, section: '' }));
            })
            .catch(() => setDivisions([]));
    }, [formData.department]);

    // Re-fetch existing requirement when dept/section/month changes
    useEffect(() => {
        if (!formData.department || !formData.month) return;
        getManpower({ department: formData.department, section: formData.section, month: formData.month })
            .then(data => {
                if (data.length > 0) {
                    const r = data[0];
                    setFormData(prev => ({ ...prev, l1: r.l1, l2: r.l2, l3: r.l3, l4: r.l4 }));
                } else {
                    setFormData(prev => ({ ...prev, l1: '', l2: '', l3: '', l4: '' }));
                }
            })
            .catch(() => {});
    }, [formData.department, formData.section, formData.month]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        setFeedback(null);
        try {
            await saveManpower(formData);
            setFeedback({ type: 'success', msg: `Saved for ${formData.department} · ${formData.section || 'All'} · ${formData.month}` });
            setTimeout(onClose, 1800);
        } catch (err) {
            setFeedback({ type: 'error', msg: err.message || 'Save failed' });
        } finally {
            setSaving(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg shadow-xl w-full max-w-md p-6 relative">
                <button
                    onClick={onClose}
                    className="absolute top-4 right-4 text-gray-500 hover:text-gray-700"
                >
                    <X className="w-5 h-5" />
                </button>

                <h2 className="text-xl font-bold text-gray-800 mb-6">Set Employee Requirement</h2>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        {/* Department */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Department</label>
                            <select
                                name="department"
                                value={formData.department}
                                onChange={handleChange}
                                required
                                className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-blue-500"
                            >
                                <option value="">Select dept…</option>
                                {DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
                            </select>
                        </div>

                        {/* Section */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Section</label>
                            <select
                                name="section"
                                value={formData.section}
                                onChange={handleChange}
                                className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-blue-500"
                            >
                                <option value="">All Sections</option>
                                {divisions.map(d => <option key={d} value={d}>{d}</option>)}
                            </select>
                        </div>

                        {/* Month */}
                        <div className="col-span-2">
                            <label className="block text-sm font-medium text-gray-700 mb-1">Select Month</label>
                            <input
                                type="month"
                                name="month"
                                value={formData.month}
                                onChange={handleChange}
                                required
                                className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-blue-500"
                            />
                        </div>
                    </div>

                    <div className="border-t border-gray-200 pt-4">
                        <h3 className="text-sm font-semibold text-gray-700 mb-3">Level-wise Requirement</h3>
                        <div className="grid grid-cols-2 gap-4">
                            {['l1', 'l2', 'l3', 'l4'].map((level) => (
                                <div key={level}>
                                    <label className="block text-sm font-medium text-gray-700 mb-1 uppercase">{level}</label>
                                    <input
                                        type="number"
                                        name={level}
                                        value={formData[level]}
                                        onChange={handleChange}
                                        placeholder="count"
                                        min="0"
                                        className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-blue-500"
                                    />
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Feedback */}
                    {feedback && (
                        <div className={`flex items-center gap-2 text-sm rounded px-3 py-2 ${
                            feedback.type === 'success'
                                ? 'bg-green-50 text-green-700 border border-green-200'
                                : 'bg-red-50 text-red-700 border border-red-200'
                        }`}>
                            {feedback.type === 'success'
                                ? <CheckCircle className="w-4 h-4 flex-shrink-0" />
                                : <AlertCircle className="w-4 h-4 flex-shrink-0" />
                            }
                            {feedback.msg}
                        </div>
                    )}

                    <div className="pt-2 flex justify-end space-x-3">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={saving}
                            className="px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded disabled:opacity-60 flex items-center gap-2"
                        >
                            {saving && <Loader className="w-4 h-4 animate-spin" />}
                            {saving ? 'Saving…' : 'Save Requirement'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default SetRequirementModal;

import React, { useState, useEffect } from 'react';
import { ChevronDown, Users } from 'lucide-react';
import { getDivisions, getEmployees } from '../../services/api';

const DEPARTMENTS = ['All Departments', 'HVAC', 'Hose and Tube', 'HX/RER', 'Injection Moulding'];

const Header = ({ filters, onFilterChange, onOpenRequirementModal }) => {
    const [divisions, setDivisions] = useState([]);
    const [employeeCount, setEmployeeCount] = useState(null);

    // Fetch divisions whenever department changes
    useEffect(() => {
        setDivisions([]);
        onFilterChange('section', 'All Sections');

        getDivisions(filters.department)
            .then(data => setDivisions(data.divisions || []))
            .catch(() => setDivisions([]));
    }, [filters.department]);

    // Fetch employee count whenever any filter changes
    useEffect(() => {
        setEmployeeCount(null);
        getEmployees(filters)
            .then(data => setEmployeeCount(data.total))
            .catch(() => setEmployeeCount(null));
    }, [filters.department, filters.section, filters.startDate, filters.endDate]);

    return (
        <header className="bg-white border-b border-gray-200 px-4 py-2 flex items-center justify-between h-16">
            {/* Left Side: Logo */}
            <div className="flex items-center gap-4">
                <img src="/subrosLogo.png" alt="Subros" className="h-8 object-contain" />
                {/* Employee count badge */}
                {employeeCount !== null && (
                    <div className="flex items-center gap-1.5 bg-blue-50 border border-blue-200 rounded px-2.5 py-1">
                        <Users className="h-3.5 w-3.5 text-blue-600" />
                        <span className="text-xs font-semibold text-blue-700">
                            {employeeCount.toLocaleString()} Active
                        </span>
                    </div>
                )}
            </div>

            {/* Right Side: Filters */}
            <div className="flex items-center space-x-3">

                {/* Set Requirement Button */}
                <button
                    onClick={onOpenRequirementModal}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-1.5 rounded text-sm font-medium transition-colors"
                >
                    Set Requirement
                </button>

                {/* Department Filter */}
                <div className="relative">
                    <select
                        value={filters?.department}
                        onChange={(e) => onFilterChange('department', e.target.value)}
                        className="appearance-none bg-gray-50 border border-gray-300 text-gray-700 py-1.5 pl-3 pr-8 rounded leading-tight focus:outline-none focus:bg-white focus:border-gray-500 text-sm"
                    >
                        {DEPARTMENTS.map(d => (
                            <option key={d} value={d}>{d}</option>
                        ))}
                    </select>
                    <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-700">
                        <ChevronDown className="h-4 w-4" />
                    </div>
                </div>

                {/* Section Filter — depends on department */}
                <div className="relative">
                    <select
                        value={filters?.section}
                        onChange={(e) => onFilterChange('section', e.target.value)}
                        className="appearance-none bg-gray-50 border border-gray-300 text-gray-700 py-1.5 pl-3 pr-8 rounded leading-tight focus:outline-none focus:bg-white focus:border-gray-500 text-sm"
                    >
                        <option value="All Sections">All Sections</option>
                        {divisions.map(d => (
                            <option key={d} value={d}>{d}</option>
                        ))}
                    </select>
                    <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-700">
                        <ChevronDown className="h-4 w-4" />
                    </div>
                </div>

                {/* Date Range Filter */}
                <div className="flex items-center space-x-2 bg-gray-50 border border-gray-300 rounded px-2 py-1">
                    <input
                        type="date"
                        value={filters?.startDate}
                        onChange={(e) => onFilterChange('startDate', e.target.value)}
                        className="bg-transparent text-sm text-gray-700 outline-none p-0.5"
                        placeholder="Start Date"
                    />
                    <span className="text-gray-400 font-medium">-</span>
                    <input
                        type="date"
                        value={filters?.endDate}
                        onChange={(e) => onFilterChange('endDate', e.target.value)}
                        className="bg-transparent text-sm text-gray-700 outline-none p-0.5"
                        placeholder="End Date"
                    />
                </div>
            </div>
        </header>
    );
};

export default Header;

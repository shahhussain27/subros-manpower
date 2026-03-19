import React from 'react';
import Header from './Header';
const DashboardLayout = ({ children, filters, onFilterChange, onOpenRequirementModal }) => {
    return (
        <div className="flex flex-col h-screen bg-dashboard-bg">
            <Header
                filters={filters}
                onFilterChange={onFilterChange}
                onOpenRequirementModal={onOpenRequirementModal}
            />
            <main className="flex-1 overflow-auto p-4">
                {children}
            </main>
        </div>
    );
};

export default DashboardLayout;

import React, { useState } from 'react';
import DashboardLayout from './components/layout/DashboardLayout';
import TieVsActualChart from './components/dashboard/TieVsActualChart';
import SkillAvailabilityChart from './components/dashboard/SkillAvailabilityChart';
import AbsenteeismChart from './components/dashboard/AbsenteeismChart';
import AttritionChart from './components/dashboard/AttritionChart';
import SetRequirementModal from './components/dashboard/SetRequirementModal';

function App() {
  const [filters, setFilters] = useState({
    department: 'All Departments',
    section: 'All Sections',
    startDate: '',
    endDate: ''
  });

  const [isRequirementModalOpen, setIsRequirementModalOpen] = useState(false);

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  return (
    <DashboardLayout
      filters={filters}
      onFilterChange={handleFilterChange}
      onOpenRequirementModal={() => setIsRequirementModalOpen(true)}
    >

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 h-full">
        <div className="h-[300px] md:h-auto">
          <TieVsActualChart filters={filters} />
        </div>
        <div className="h-[300px] md:h-auto">
          <SkillAvailabilityChart filters={filters} />
        </div>
        <div className="h-[300px] md:h-auto">
          <AbsenteeismChart filters={filters} />
        </div>
        <div className="h-[300px] md:h-auto">
          <AttritionChart filters={filters} />
        </div>
      </div>

      {/* Requirement Modal */}
      {isRequirementModalOpen && (
        <SetRequirementModal
          isOpen={isRequirementModalOpen}
          onClose={() => setIsRequirementModalOpen(false)}
          filters={filters}
        />
      )}
    </DashboardLayout>
  );
}

export default App;

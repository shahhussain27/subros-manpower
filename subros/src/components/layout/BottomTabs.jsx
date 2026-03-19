import React, { useState } from 'react';

const tabs = [
    { id: 'sheet1', label: 'Sheet1' },
    { id: 'skill', label: 'Skill' },
    { id: 'mp', label: 'MP' },
    { id: 'attrition', label: 'Attriton' },
    { id: 'absenteesim', label: 'absenteesim' },
    { id: 'sheet5', label: 'Sheet5' },
];

const BottomTabs = () => {
    const [activeTab, setActiveTab] = useState('sheet5');

    return (
        <div className="bg-white border-t border-gray-200 px-2 flex items-center space-x-1 h-10 overflow-x-auto">
            {tabs.map((tab) => (
                <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`px-4 py-1 text-sm font-medium whitespace-nowrap rounded-t-md transition-colors
            ${activeTab === tab.id
                            ? 'bg-white text-green-700 border-t-2 border-green-500 shadow-sm'
                            : 'text-gray-500 hover:bg-gray-50 hover:text-gray-700'
                        }`}
                >
                    {tab.label}
                </button>
            ))}
            <button className="p-2 text-gray-400 hover:text-gray-600">
                <span className="text-xl">+</span>
            </button>
        </div>
    );
};

export default BottomTabs;

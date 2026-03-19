import React from 'react';

const Card = ({ title, children, className = "" }) => {
    return (
        <div className={`bg-white rounded-lg shadow-sm border border-gray-200 p-4 h-full flex flex-col ${className}`}>
            {title && (
                <h3 className="text-sm font-semibold text-gray-700 mb-4 text-center">{title}</h3>
            )}
            <div className="flex-1 w-full relative">
                {children}
            </div>
        </div>
    );
};

export default Card;

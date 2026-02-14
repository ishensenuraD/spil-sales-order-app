import React from 'react';

export const Select = ({ label, options, error, required, ...props }) => {
    const selectClasses = `
        border rounded-md px-3 py-2 focus:outline-none focus:ring-2 text-sm bg-white
        ${error 
            ? 'border-red-300 focus:ring-red-500 focus:border-red-500' 
            : 'border-gray-300 focus:ring-blue-500 focus:border-transparent'
        }
    `;

    return (
        <div className="flex flex-col">
            {label && (
                <label className="text-sm font-medium text-gray-700 mb-1">
                    {label}
                    {required && <span className="text-red-500 ml-1">*</span>}
                </label>
            )}
            <select
                className={selectClasses}
                {...props}
            >
                <option value="">Select...</option>
                {options.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                        {opt.label}
                    </option>
                ))}
            </select>
            {error && (
                <span className="text-red-500 text-xs mt-1">{error}</span>
            )}
        </div>
    );
};

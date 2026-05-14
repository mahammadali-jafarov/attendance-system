import React from 'react';

const StatusBadge = ({ status }) => {
    const getStyles = () => {
        switch (status) {
            case 'present':
                return 'bg-green-100 text-green-800 border-green-200';
            case 'late':
                return 'bg-yellow-100 text-yellow-800 border-yellow-200';
            case 'absent':
                return 'bg-red-100 text-red-800 border-red-200';
            case 'pending':
                return 'bg-orange-100 text-orange-800 border-orange-200';
            case 'approved':
                return 'bg-blue-100 text-blue-800 border-blue-200';
            case 'rejected':
                return 'bg-red-100 text-red-800 border-red-200';
            default:
                return 'bg-gray-100 text-gray-800 border-gray-200';
        }
    };

    const getLabel = () => {
        switch (status) {
            case 'present': return 'Vaxtında';
            case 'late': return 'Gecikib';
            case 'absent': return 'Qayıb';
            case 'pending': return 'Gözləmədə';
            case 'approved': return 'Təsdiqlənib';
            case 'rejected': return 'Rədd edilib';
            default: return status;
        }
    };

    return (
        <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${getStyles()}`}>
            {getLabel()}
        </span>
    );
};

export default StatusBadge;

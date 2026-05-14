import React from 'react';

const AttendanceCalendar = ({ data, year, month }) => {
    // A simple representation of a calendar month
    // data format expected: { "2024-05-01": "present", "2024-05-02": "late" ... }
    
    const daysInMonth = new Date(year, month, 0).getDate();
    const firstDay = new Date(year, month - 1, 1).getDay();
    
    const days = [];
    // padding for first week
    for (let i = 0; i < (firstDay === 0 ? 6 : firstDay - 1); i++) {
        days.push(null);
    }
    
    for (let i = 1; i <= daysInMonth; i++) {
        const dateStr = `${year}-${String(month).padStart(2, '0')}-${String(i).padStart(2, '0')}`;
        days.push({
            day: i,
            date: dateStr,
            status: data[dateStr] || 'none'
        });
    }

    const getColor = (status) => {
        switch (status) {
            case 'present': return 'bg-green-500';
            case 'late': return 'bg-yellow-400';
            case 'absent': return 'bg-red-500';
            default: return 'bg-gray-100';
        }
    };

    const weekDays = ['B.e', 'Ç.a', 'Ç', 'C.a', 'C', 'Ş', 'B'];

    return (
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
            <h3 className="text-lg font-bold text-gray-800 mb-6">Aylıq Davamiyyət</h3>
            <div className="grid grid-cols-7 gap-2 mb-2 text-center text-xs font-semibold text-gray-400">
                {weekDays.map(d => <div key={d}>{d}</div>)}
            </div>
            <div className="grid grid-cols-7 gap-2 text-center">
                {days.map((d, i) => (
                    <div key={i} className="aspect-square flex items-center justify-center">
                        {d ? (
                            <div 
                                className={`w-8 h-8 rounded-full flex items-center justify-center text-xs text-white ${getColor(d.status)} ${d.status === 'none' ? 'text-gray-400' : ''}`}
                                title={`${d.date}: ${d.status}`}
                            >
                                {d.day}
                            </div>
                        ) : <div />}
                    </div>
                ))}
            </div>
            <div className="flex gap-4 mt-6 text-xs text-gray-500 justify-center">
                <div className="flex items-center gap-1"><div className="w-3 h-3 rounded-full bg-green-500"></div> Vaxtında</div>
                <div className="flex items-center gap-1"><div className="w-3 h-3 rounded-full bg-yellow-400"></div> Gecikib</div>
                <div className="flex items-center gap-1"><div className="w-3 h-3 rounded-full bg-red-500"></div> Qayıb</div>
            </div>
        </div>
    );
};

export default AttendanceCalendar;

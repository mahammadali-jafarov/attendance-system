import React, { useState, useEffect } from 'react';
import CheckInButton from '../components/CheckInButton';
import AttendanceCalendar from '../components/AttendanceCalendar';
import axiosInstance from '../api/axios';

const EmployeePanel = () => {
    const [todayStatus, setTodayStatus] = useState('none');
    const [calendarData, setCalendarData] = useState({});

    useEffect(() => {
        const fetchAttendance = async () => {
            try {
                const res = await axiosInstance.get('/attendance');
                const records = res.data;
                
                // MOCK format for calendar
                const calData = {};
                records.forEach(r => {
                    calData[r.date] = r.status;
                });
                setCalendarData(calData);
                
                // Find today
                const todayStr = new Date().toISOString().split('T')[0];
                const todayRec = records.find(r => r.date === todayStr);
                if (todayRec) {
                    if (todayRec.check_out) setTodayStatus('checked_out');
                    else if (todayRec.check_in) setTodayStatus('checked_in');
                }
            } catch (err) {
                console.error("Məlumat xətası", err);
            }
        };
        fetchAttendance();
    }, []);

    const handleStatusChange = (newStatus) => {
        setTodayStatus(newStatus);
        // Refresh API could be called here to update calendar dynamically
    };

    return (
        <div className="space-y-6 max-w-4xl mx-auto">
            <h1 className="text-2xl font-bold text-gray-800 mb-6">Şəxsi Davamiyyət</h1>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Action Card */}
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 flex flex-col items-center justify-center text-center">
                    <div className="w-24 h-24 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mb-6">
                        <span className="text-4xl font-bold">
                            {new Date().toLocaleTimeString('az-AZ', { hour: '2-digit', minute: '2-digit' })}
                        </span>
                    </div>
                    <h3 className="text-lg font-bold text-gray-800 mb-2">Bugünkü Qeydiyyat</h3>
                    <p className="text-gray-500 text-sm mb-8">İşə gəldiyiniz və işdən çıxdığınız zaman uyğun düyməyə basın.</p>
                    
                    <CheckInButton initialStatus={todayStatus} onStatusChange={handleStatusChange} />
                </div>

                {/* Calendar Card */}
                <div>
                    <AttendanceCalendar 
                        data={calendarData} 
                        year={new Date().getFullYear()} 
                        month={new Date().getMonth() + 1} 
                    />
                </div>
            </div>
        </div>
    );
};

export default EmployeePanel;

import React, { useEffect, useState } from 'react';
import LiveTable from '../components/LiveTable';
import axiosInstance from '../api/axios';

const ManagerView = () => {
    const [attendanceList, setAttendanceList] = useState([]);
    
    useEffect(() => {
        const fetchData = async () => {
            try {
                const attRes = await axiosInstance.get('/attendance');
                setAttendanceList(attRes.data);
            } catch (err) {
                console.error("Məlumat xətası", err);
            }
        };
        fetchData();
    }, []);

    return (
        <div className="space-y-6">
            <h1 className="text-2xl font-bold text-gray-800">Şöbə Davamiyyəti (Menecer)</h1>
            <p className="text-gray-500">Bu səhifədə yalnız sizin rəhbərlik etdiyiniz şöbənin işçiləri görünür.</p>
            
            <LiveTable initialData={attendanceList} />
        </div>
    );
};

export default ManagerView;

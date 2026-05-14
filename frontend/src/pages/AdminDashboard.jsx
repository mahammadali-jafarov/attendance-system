import React, { useEffect, useState } from 'react';
import { Users, Clock, AlertTriangle, Calendar } from 'lucide-react';
import LiveTable from '../components/LiveTable';
import DeptBarChart from '../components/DeptBarChart';
import axiosInstance from '../api/axios';

const AdminDashboard = () => {
    const [summary, setSummary] = useState({ present: 0, late: 0, absent: 0 });
    const [deptData, setDeptData] = useState([]);
    const [attendanceList, setAttendanceList] = useState([]);

    useEffect(() => {
        const fetchData = async () => {
            try {
                // Burada gələcəkdə real API call-lar olacaq. Hələlik statik/mock data və ya mövcud API
                const summaryRes = await axiosInstance.get('/analytics/summary');
                setSummary(summaryRes.data);
                
                // Fetch attendance for LiveTable
                const attRes = await axiosInstance.get('/attendance');
                setAttendanceList(attRes.data);
                
                // MOCK Dept Data
                setDeptData([
                    { name: 'IT', present: 12, late: 2, absent: 0 },
                    { name: 'HR', present: 4, late: 1, absent: 1 },
                    { name: 'Finance', present: 8, late: 0, absent: 0 }
                ]);
            } catch (err) {
                console.error("Dashboard məlumatları yüklənərkən xəta", err);
            }
        };
        fetchData();
    }, []);

    const statCards = [
        { title: "Bu gün gələnlər", value: summary.present, icon: Users, color: "text-blue-600", bg: "bg-blue-100" },
        { title: "Vaxtında qeydiyyat", value: summary.present, icon: Clock, color: "text-green-600", bg: "bg-green-100" },
        { title: "Gecikmələr", value: summary.late, icon: AlertTriangle, color: "text-yellow-600", bg: "bg-yellow-100" },
        { title: "Qayıblar", value: summary.absent, icon: Calendar, color: "text-red-600", bg: "bg-red-100" },
    ];

    return (
        <div className="space-y-6">
            <h1 className="text-2xl font-bold text-gray-800">Admin Paneli</h1>
            
            {/* Stat Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {statCards.map((stat, idx) => (
                    <div key={idx} className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 flex items-center gap-4 hover:shadow-md transition-shadow">
                        <div className={`p-4 rounded-xl ${stat.bg} ${stat.color}`}>
                            <stat.icon size={24} />
                        </div>
                        <div>
                            <p className="text-sm text-gray-500 font-medium">{stat.title}</p>
                            <h3 className="text-2xl font-bold text-gray-900">{stat.value}</h3>
                        </div>
                    </div>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2">
                    <LiveTable initialData={attendanceList} />
                </div>
                <div>
                    <DeptBarChart data={deptData} />
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;

import React, { useState, useEffect } from 'react';
import StatusBadge from './StatusBadge';
import { useWebSocket } from '../hooks/useWebSocket';

const LiveTable = ({ initialData }) => {
    const [data, setData] = useState(initialData || []);
    const { messages, isConnected } = useWebSocket('ws://localhost:8000/ws/dashboard');

    useEffect(() => {
        setData(initialData || []);
    }, [initialData]);

    useEffect(() => {
        if (messages.length > 0) {
            const latestMessage = messages[messages.length - 1];
            setData(prevData => {
                const newData = [...prevData];
                const index = newData.findIndex(item => item.employee_id === latestMessage.employee_id);
                
                if (latestMessage.type === 'check_in') {
                    if (index >= 0) {
                        newData[index] = { ...newData[index], check_in: latestMessage.time, status: latestMessage.status, late_minutes: latestMessage.late_minutes };
                    } else {
                        newData.unshift({
                            id: Date.now(),
                            employee_id: latestMessage.employee_id,
                            employee_name: latestMessage.employee_name,
                            check_in: latestMessage.time,
                            status: latestMessage.status,
                            late_minutes: latestMessage.late_minutes
                        });
                    }
                } else if (latestMessage.type === 'check_out') {
                    if (index >= 0) {
                        newData[index] = { ...newData[index], check_out: latestMessage.time, work_hours: latestMessage.work_hours };
                    }
                }
                return newData;
            });
        }
    }, [messages]);

    const formatTime = (isoString) => {
        if (!isoString) return '-';
        return new Date(isoString).toLocaleTimeString('az-AZ', { hour: '2-digit', minute: '2-digit' });
    };

    return (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="p-6 border-b border-gray-100 flex justify-between items-center">
                <h3 className="text-lg font-bold text-gray-800">Canlı Davamiyyət</h3>
                <div className="flex items-center gap-2">
                    <span className="relative flex h-3 w-3">
                        <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${isConnected ? 'bg-green-400' : 'bg-red-400'}`}></span>
                        <span className={`relative inline-flex rounded-full h-3 w-3 ${isConnected ? 'bg-green-500' : 'bg-red-500'}`}></span>
                    </span>
                    <span className="text-sm text-gray-500">{isConnected ? 'Canlı Bağlantı' : 'Bağlantı qırıldı'}</span>
                </div>
            </div>
            <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="bg-gray-50/50 text-gray-500 text-sm">
                            <th className="p-4 font-medium">İşçi</th>
                            <th className="p-4 font-medium">Giriş / Çıxış</th>
                            <th className="p-4 font-medium">Status</th>
                            <th className="p-4 font-medium">İş saatı</th>
                        </tr>
                    </thead>
                    <tbody className="text-gray-700 text-sm divide-y divide-gray-100">
                        {data.length === 0 ? (
                            <tr>
                                <td colSpan="4" className="p-8 text-center text-gray-500">
                                    Heç bir məlumat yoxdur
                                </td>
                            </tr>
                        ) : (
                            data.map((row) => (
                                <tr key={row.id} className="hover:bg-gray-50/50 transition-colors">
                                    <td className="p-4 font-medium text-gray-900">{row.employee_name || `ID: ${row.employee_id}`}</td>
                                    <td className="p-4 text-gray-500">
                                        <div className="flex flex-col">
                                            <span className="text-gray-900">{formatTime(row.check_in)}</span>
                                            <span className="text-xs">{formatTime(row.check_out)}</span>
                                        </div>
                                    </td>
                                    <td className="p-4">
                                        <StatusBadge status={row.status} />
                                    </td>
                                    <td className="p-4 font-medium text-gray-600">
                                        {row.work_hours ? `${row.work_hours} s` : '-'}
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default LiveTable;

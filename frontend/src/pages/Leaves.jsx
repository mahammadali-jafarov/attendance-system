import React, { useState, useEffect } from 'react';
import axiosInstance from '../api/axios';
import { useAuth } from '../context/AuthContext';
import StatusBadge from '../components/StatusBadge';

const Leaves = () => {
    const { user } = useAuth();
    const [leaves, setLeaves] = useState([]);
    const [loading, setLoading] = useState(false);
    
    const [formData, setFormData] = useState({
        type: 'annual',
        start_date: '',
        end_date: ''
    });

    const fetchLeaves = async () => {
        try {
            const res = await axiosInstance.get('/leaves');
            setLeaves(res.data);
        } catch (err) {
            console.error("Məzuniyyətlər yüklənmədi", err);
        }
    };

    useEffect(() => {
        fetchLeaves();
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            await axiosInstance.post('/leaves', formData);
            fetchLeaves();
            setFormData({ type: 'annual', start_date: '', end_date: '' });
        } catch (err) {
            alert(err.response?.data?.detail || "Xəta baş verdi");
        } finally {
            setLoading(false);
        }
    };

    const handleAction = async (id, action) => {
        try {
            await axiosInstance.put(`/leaves/${id}/${action}`);
            fetchLeaves();
        } catch (err) {
            alert(err.response?.data?.detail || "Xəta baş verdi");
        }
    };

    return (
        <div className="space-y-8">
            <h1 className="text-2xl font-bold text-gray-800">Məzuniyyət İdarəetməsi</h1>

            {/* Form for Employees to request leave */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                <h3 className="text-lg font-bold text-gray-800 mb-4">Yeni Müraciət</h3>
                <form onSubmit={handleSubmit} className="flex gap-4 items-end flex-wrap">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Növ</label>
                        <select 
                            className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5"
                            value={formData.type}
                            onChange={(e) => setFormData({...formData, type: e.target.value})}
                        >
                            <option value="annual">İllik məzuniyyət</option>
                            <option value="sick">Xəstəlik</option>
                            <option value="unauthorized">Ödənişsiz</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Başlanğıc</label>
                        <input 
                            type="date" 
                            required
                            className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5"
                            value={formData.start_date}
                            onChange={(e) => setFormData({...formData, start_date: e.target.value})}
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Bitiş</label>
                        <input 
                            type="date" 
                            required
                            className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5"
                            value={formData.end_date}
                            onChange={(e) => setFormData({...formData, end_date: e.target.value})}
                        />
                    </div>
                    <button 
                        type="submit" 
                        disabled={loading}
                        className="text-white bg-blue-600 hover:bg-blue-700 focus:ring-4 focus:ring-blue-300 font-medium rounded-lg text-sm px-5 py-2.5"
                    >
                        Göndər
                    </button>
                </form>
            </div>

            {/* Table of leaves */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="p-6 border-b border-gray-100">
                    <h3 className="text-lg font-bold text-gray-800">Müraciətlər Tarixçəsi</h3>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm text-gray-500">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="p-4 font-medium">Növ</th>
                                <th className="p-4 font-medium">Başlanğıc</th>
                                <th className="p-4 font-medium">Bitiş</th>
                                <th className="p-4 font-medium">Gün</th>
                                <th className="p-4 font-medium">Status</th>
                                {(user?.role === 'admin' || user?.role === 'manager') && (
                                    <th className="p-4 font-medium">Əməliyyat</th>
                                )}
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {leaves.length === 0 ? (
                                <tr>
                                    <td colSpan="6" className="p-8 text-center">Məlumat yoxdur</td>
                                </tr>
                            ) : (
                                leaves.map(leave => (
                                    <tr key={leave.id} className="hover:bg-gray-50">
                                        <td className="p-4 font-medium text-gray-900">{leave.type}</td>
                                        <td className="p-4">{leave.start_date}</td>
                                        <td className="p-4">{leave.end_date}</td>
                                        <td className="p-4">{leave.days_count}</td>
                                        <td className="p-4">
                                            <StatusBadge status={leave.status} />
                                        </td>
                                        {(user?.role === 'admin' || user?.role === 'manager') && (
                                            <td className="p-4 flex gap-2">
                                                {leave.status === 'pending' && (
                                                    <>
                                                        <button 
                                                            onClick={() => handleAction(leave.id, 'approve')}
                                                            className="text-white bg-green-500 hover:bg-green-600 px-3 py-1 rounded-md text-xs"
                                                        >Təsdiqlə</button>
                                                        <button 
                                                            onClick={() => handleAction(leave.id, 'reject')}
                                                            className="text-white bg-red-500 hover:bg-red-600 px-3 py-1 rounded-md text-xs"
                                                        >Rədd et</button>
                                                    </>
                                                )}
                                            </td>
                                        )}
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default Leaves;

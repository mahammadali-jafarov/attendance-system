import React, { useState } from 'react';
import { LogIn, LogOut } from 'lucide-react';
import axiosInstance from '../api/axios';

const CheckInButton = ({ onStatusChange, initialStatus }) => {
    const [status, setStatus] = useState(initialStatus || 'none'); // 'none', 'checked_in', 'checked_out'
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const handleCheckIn = async () => {
        setLoading(true);
        setError(null);
        try {
            await axiosInstance.post('/attendance/check-in');
            setStatus('checked_in');
            if(onStatusChange) onStatusChange('checked_in');
        } catch (err) {
            setError(err.response?.data?.detail || 'Xəta baş verdi');
        } finally {
            setLoading(false);
        }
    };

    const handleCheckOut = async () => {
        setLoading(true);
        setError(null);
        try {
            await axiosInstance.post('/attendance/check-out');
            setStatus('checked_out');
            if(onStatusChange) onStatusChange('checked_out');
        } catch (err) {
            setError(err.response?.data?.detail || 'Xəta baş verdi');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex flex-col gap-2">
            {error && <div className="text-red-500 text-sm">{error}</div>}
            <div className="flex gap-4">
                <button
                    onClick={handleCheckIn}
                    disabled={status !== 'none' || loading}
                    className={`flex items-center gap-2 px-6 py-3 rounded-xl font-medium transition-all ${
                        status !== 'none' 
                            ? 'bg-gray-100 text-gray-400 cursor-not-allowed' 
                            : 'bg-green-600 hover:bg-green-700 text-white shadow-lg hover:shadow-xl'
                    }`}
                >
                    <LogIn size={20} />
                    Giriş (Check-in)
                </button>
                
                <button
                    onClick={handleCheckOut}
                    disabled={status !== 'checked_in' || loading}
                    className={`flex items-center gap-2 px-6 py-3 rounded-xl font-medium transition-all ${
                        status !== 'checked_in' 
                            ? 'bg-gray-100 text-gray-400 cursor-not-allowed' 
                            : 'bg-blue-600 hover:bg-blue-700 text-white shadow-lg hover:shadow-xl'
                    }`}
                >
                    <LogOut size={20} />
                    Çıxış (Check-out)
                </button>
            </div>
        </div>
    );
};

export default CheckInButton;

import React, { useState } from 'react';
import axiosInstance from '../api/axios';
import { Download } from 'lucide-react';

const Reports = () => {
    const [year, setYear] = useState(new Date().getFullYear());
    const [month, setMonth] = useState(new Date().getMonth() + 1);
    const [loading, setLoading] = useState(false);

    const handleDownload = async (format) => {
        setLoading(true);
        try {
            const res = await axiosInstance.get(`/reports/${format}`, {
                params: { year, month },
                responseType: 'blob', // Important for downloading files
            });

            // Create a blob from the response and download it
            const blob = new Blob([res.data], { 
                type: format === 'excel' 
                    ? 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' 
                    : 'application/pdf' 
            });
            const url = window.URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `Davamiyyet_Hesabati_${year}_${month}.${format === 'excel' ? 'xlsx' : 'pdf'}`);
            document.body.appendChild(link);
            link.click();
            link.parentNode.removeChild(link);
        } catch (err) {
            console.error("Hesabat endirilmədi", err);
            alert("Hesabatı endirmək mümkün olmadı");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="space-y-6 max-w-2xl">
            <h1 className="text-2xl font-bold text-gray-800">Aylıq Hesabatlar</h1>
            <p className="text-gray-500">Davamiyyət hesabatlarını Excel və ya PDF formatında endirə bilərsiniz.</p>

            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
                <div className="flex gap-4 mb-8">
                    <div className="flex-1">
                        <label className="block text-sm font-medium text-gray-700 mb-1">İl</label>
                        <select 
                            className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5"
                            value={year}
                            onChange={(e) => setYear(Number(e.target.value))}
                        >
                            {[2024, 2025, 2026].map(y => (
                                <option key={y} value={y}>{y}</option>
                            ))}
                        </select>
                    </div>
                    <div className="flex-1">
                        <label className="block text-sm font-medium text-gray-700 mb-1">Ay</label>
                        <select 
                            className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5"
                            value={month}
                            onChange={(e) => setMonth(Number(e.target.value))}
                        >
                            {[1,2,3,4,5,6,7,8,9,10,11,12].map(m => (
                                <option key={m} value={m}>{m} -ci ay</option>
                            ))}
                        </select>
                    </div>
                </div>

                <div className="flex gap-4">
                    <button 
                        onClick={() => handleDownload('excel')}
                        disabled={loading}
                        className="flex-1 flex justify-center items-center gap-2 text-green-700 bg-green-100 hover:bg-green-200 font-medium rounded-xl text-sm px-5 py-3 transition-colors"
                    >
                        <Download size={20} />
                        Excel yüklə
                    </button>
                    <button 
                        onClick={() => handleDownload('pdf')}
                        disabled={loading}
                        className="flex-1 flex justify-center items-center gap-2 text-red-700 bg-red-100 hover:bg-red-200 font-medium rounded-xl text-sm px-5 py-3 transition-colors"
                    >
                        <Download size={20} />
                        PDF yüklə
                    </button>
                </div>
            </div>
        </div>
    );
};

export default Reports;

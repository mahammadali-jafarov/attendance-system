import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const DeptBarChart = ({ data }) => {
    // Expected data format: [{ name: 'IT', present: 10, late: 2, absent: 1 }, ...]
    
    return (
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 h-80">
            <h3 className="text-lg font-bold text-gray-800 mb-6">Şöbələr üzrə Davamiyyət</h3>
            <ResponsiveContainer width="100%" height="100%">
                <BarChart
                    data={data}
                    margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                >
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} />
                    <YAxis axisLine={false} tickLine={false} />
                    <Tooltip 
                        contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                    />
                    <Legend wrapperStyle={{ paddingTop: '20px' }} />
                    <Bar dataKey="present" name="Vaxtında" fill="#10B981" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="late" name="Gecikib" fill="#F59E0B" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="absent" name="Qayıb" fill="#EF4444" radius={[4, 4, 0, 0]} />
                </BarChart>
            </ResponsiveContainer>
        </div>
    );
};

export default DeptBarChart;

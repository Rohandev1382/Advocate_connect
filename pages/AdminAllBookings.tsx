
import React, { useState, useEffect } from 'react';
import { getAllBookings } from '../services/mockApi';
import { Booking } from '../types';

const AdminAllBookings: React.FC = () => {
    const [bookings, setBookings] = useState<Booking[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        getAllBookings().then(data => {
            // sort by date descending
            const sortedData = data.sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime());
            setBookings(sortedData);
            setLoading(false);
        });
    }, []);
    
    const statusClasses: { [key in Booking['status']]: string } = {
        Upcoming: 'bg-blue-100 text-blue-800',
        Completed: 'bg-green-100 text-green-800',
        Cancelled: 'bg-red-100 text-red-800',
    };

    if (loading) {
        return <div className="text-center p-8">Loading all bookings...</div>;
    }

    return (
         <div className="space-y-6">
            <h1 className="text-3xl font-bold text-slate-900">All Bookings</h1>
            <div className="bg-white shadow-md rounded-lg overflow-x-auto">
                <table className="w-full text-sm text-left text-slate-500">
                    <thead className="text-xs text-slate-700 uppercase bg-slate-50">
                        <tr>
                            <th scope="col" className="px-6 py-3">Booking ID</th>
                            <th scope="col" className="px-6 py-3">Client</th>
                            <th scope="col" className="px-6 py-3">Advocate</th>
                            <th scope="col" className="px-6 py-3">Date & Time</th>
                            <th scope="col" className="px-6 py-3">Status</th>
                        </tr>
                    </thead>
                    <tbody>
                        {bookings.map(booking => (
                            <tr key={booking.id} className="bg-white border-b hover:bg-slate-50">
                                <td className="px-6 py-4 font-mono text-xs">{booking.id}</td>
                                <td className="px-6 py-4">
                                    <div className="font-medium text-slate-900">{booking.clientName}</div>
                                    <div className="text-slate-500 text-xs">{booking.clientEmail}</div>
                                </td>
                                <td className="px-6 py-4 font-medium text-slate-900">{booking.advocateName}</td>
                                <td className="px-6 py-4">
                                    {new Date(booking.date).toLocaleDateString()} at {booking.time}
                                </td>
                                <td className="px-6 py-4">
                                     <span className={`px-2 py-1 text-xs font-semibold rounded-full ${statusClasses[booking.status]}`}>
                                        {booking.status}
                                    </span>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default AdminAllBookings;

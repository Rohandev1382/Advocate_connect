
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getAdvocates, getAllBookings } from '../services/mockApi';
import { Advocate, Booking } from '../types';
import { UserIcon, BriefcaseIcon, CalendarIcon } from '../components/icons';

const StatCard: React.FC<{ title: string, value: number, icon: React.ElementType, linkTo?: string }> = ({ title, value, icon: Icon, linkTo }) => {
    const content = (
        <div className="bg-white p-6 rounded-lg shadow-md flex items-center space-x-4">
            <div className="bg-teal-100 p-4 rounded-full">
                <Icon className="h-8 w-8 text-teal-600" />
            </div>
            <div>
                <p className="text-4xl font-bold text-slate-900">{value}</p>
                <p className="text-base text-slate-600">{title}</p>
            </div>
        </div>
    );

    return linkTo ? <Link to={linkTo} className="hover:opacity-80 transition-opacity">{content}</Link> : content;
};

const AdminDashboard: React.FC = () => {
    const [advocates, setAdvocates] = useState<Advocate[]>([]);
    const [bookings, setBookings] = useState<Booking[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
            const [advocatesData, bookingsData] = await Promise.all([
                getAdvocates(),
                getAllBookings()
            ]);
            setAdvocates(advocatesData);
            setBookings(bookingsData);
            setLoading(false);
        };
        fetchData();
    }, []);
    
    const unverifiedAdvocates = advocates.filter(a => !a.verified).length;
    const upcomingBookings = bookings.filter(b => b.status === 'Upcoming').length;

    if (loading) {
        return <div className="text-center p-8">Loading dashboard data...</div>
    }

    return (
        <div className="space-y-8">
            <h1 className="text-3xl font-bold text-slate-900">Admin Dashboard</h1>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <StatCard title="Total Advocates" value={advocates.length} icon={UserIcon} linkTo="/admin/manage-advocates" />
                <StatCard title="Total Bookings" value={bookings.length} icon={BriefcaseIcon} linkTo="/admin/all-bookings" />
                <StatCard title="Upcoming Bookings" value={upcomingBookings} icon={CalendarIcon} linkTo="/admin/all-bookings" />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                 <div className="bg-white p-6 rounded-lg shadow-md">
                     <h2 className="text-2xl font-bold mb-4">Recent Bookings</h2>
                     <ul className="divide-y divide-slate-200">
                         {bookings.slice(0, 5).map(booking => (
                              <li key={booking.id} className="py-3">
                                 <p className="font-medium">{booking.clientName} booked {booking.advocateName}</p>
                                 <p className="text-sm text-slate-500">{new Date(booking.date).toDateString()} at {booking.time}</p>
                              </li>
                         ))}
                     </ul>
                 </div>
                 <div className="bg-white p-6 rounded-lg shadow-md">
                     <h2 className="text-2xl font-bold mb-4">Advocate Verification Queue</h2>
                      {unverifiedAdvocates > 0 ? (
                        <>
                            <p className="text-slate-600 mb-4">{unverifiedAdvocates} advocate(s) pending verification.</p>
                             <Link to="/admin/manage-advocates" className="font-semibold text-teal-600 hover:underline">
                                 Review now &rarr;
                             </Link>
                        </>
                      ) : (
                          <p className="text-slate-600">All advocates are verified. Great job!</p>
                      )}
                 </div>
            </div>
        </div>
    );
};

export default AdminDashboard;

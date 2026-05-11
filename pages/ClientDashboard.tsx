
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { getBookingsByClientId } from '../services/mockApi';
import { Booking } from '../types';
import Button from '../components/Button';
import { CalendarIcon } from '../components/icons';

const BookingCard: React.FC<{ booking: Booking }> = ({ booking }) => {
    const statusClasses: { [key in Booking['status']]: string } = {
        Upcoming: 'bg-blue-100 text-blue-800',
        Completed: 'bg-green-100 text-green-800',
        Cancelled: 'bg-red-100 text-red-800',
    };

    return (
        <div className="bg-white p-4 rounded-lg shadow transition-shadow hover:shadow-md">
            <div className="flex justify-between items-start">
                <div>
                    <h3 className="font-bold text-lg text-slate-800">{booking.advocateName}</h3>
                    <p className="text-sm text-slate-500">{booking.advocateSpecialization}</p>
                </div>
                <span className={`px-2 py-1 text-xs font-semibold rounded-full ${statusClasses[booking.status]}`}>
                    {booking.status}
                </span>
            </div>
            <div className="mt-4 border-t pt-3 flex items-center space-x-4 text-slate-600">
                <div className="flex items-center space-x-2">
                    <CalendarIcon className="h-5 w-5 text-slate-400" />
                    <span>{new Date(booking.date).toDateString()}</span>
                </div>
                <div className="flex items-center space-x-2">
                    <span className="font-semibold">{booking.time}</span>
                </div>
            </div>
        </div>
    );
};


const ClientDashboard: React.FC = () => {
    const { user } = useAuth();
    const [bookings, setBookings] = useState<Booking[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (user) {
            getBookingsByClientId(user.id).then(data => {
                setBookings(data);
                setLoading(false);
            });
        }
    }, [user]);

    const upcomingBookings = bookings.filter(b => b.status === 'Upcoming').sort((a,b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    const pastBookings = bookings.filter(b => b.status !== 'Upcoming').sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-3xl font-bold text-slate-900">Welcome, {user?.name}!</h1>
                <p className="mt-1 text-slate-600">Here's an overview of your appointments.</p>
            </div>

            <div className="bg-white p-6 rounded-lg shadow-md">
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-2xl font-bold">Upcoming Appointments</h2>
                    <Link to="/advocates">
                        <Button>Book New Appointment</Button>
                    </Link>
                </div>
                {loading ? <p>Loading appointments...</p> : (
                    upcomingBookings.length > 0 ? (
                         <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {upcomingBookings.map(booking => <BookingCard key={booking.id} booking={booking} />)}
                        </div>
                    ) : (
                        <p className="text-slate-500">You have no upcoming appointments.</p>
                    )
                )}
            </div>

             <div className="bg-white p-6 rounded-lg shadow-md">
                <h2 className="text-2xl font-bold mb-4">Past Appointments</h2>
                {loading ? <p>Loading appointments...</p> : (
                    pastBookings.length > 0 ? (
                        <div className="space-y-3">
                            {pastBookings.map(booking => <BookingCard key={booking.id} booking={booking} />)}
                        </div>
                    ) : (
                        <p className="text-slate-500">You have no past appointments.</p>
                    )
                )}
            </div>
        </div>
    );
};

export default ClientDashboard;

import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { getAllClients, getBookingsByAdvocateId } from '../services/mockApi';
import { Booking, Advocate, User } from '../types';
import { CalendarIcon, UserIcon, BriefcaseIcon, CloseIcon, SearchIcon, ChatIcon } from '../components/icons';
import Button from '../components/Button';

const BookingDetailsModal: React.FC<{ booking: Booking; onClose: () => void }> = ({ booking, onClose }) => {
    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg shadow-xl max-w-md w-full relative p-6">
                <button onClick={onClose} className="absolute top-3 right-3 text-slate-400 hover:text-slate-600">
                    <CloseIcon />
                </button>
                <h3 className="text-xl font-bold text-slate-800 mb-4">Appointment Details</h3>
                <div className="space-y-3 text-slate-700 border-t pt-4">
                    <p><strong>Client:</strong> {booking.clientName}</p>
                    <p><strong>Email:</strong> {booking.clientEmail || 'N/A'}</p>
                    <p><strong>Date:</strong> {new Date(booking.date).toDateString()}</p>
                    <p><strong>Time:</strong> {booking.time}</p>
                    <p><strong>Case Type:</strong> {booking.advocateSpecialization}</p>
                </div>
            </div>
        </div>
    );
};


const AdvocateDashboard: React.FC = () => {
    const { user } = useAuth();
    const advocate = user as Advocate; // Assume user is an Advocate
    const [bookings, setBookings] = useState<Booking[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);

    const [allClients, setAllClients] = useState<User[]>([]);
    const [clientsLoading, setClientsLoading] = useState(true);
    const [clientSearchTerm, setClientSearchTerm] = useState('');


    useEffect(() => {
        if (advocate) {
            getBookingsByAdvocateId(advocate.id).then(data => {
                setBookings(data);
                setLoading(false);
            });
        }
    }, [advocate]);

    useEffect(() => {
        getAllClients().then(data => {
            setAllClients(data);
            setClientsLoading(false);
        });
    }, []);

    const filteredClients = useMemo(() => {
        if (!clientSearchTerm) return allClients;
        return allClients.filter(client =>
            client.name.toLowerCase().includes(clientSearchTerm.toLowerCase()) ||
            client.email.toLowerCase().includes(clientSearchTerm.toLowerCase())
        );
    }, [allClients, clientSearchTerm]);

    const upcomingBookings = bookings.filter(b => b.status === 'Upcoming').sort((a,b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    const pastBookings = bookings.filter(b => b.status !== 'Upcoming').sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    const stats = [
        { name: 'Upcoming Appointments', value: upcomingBookings.length, icon: CalendarIcon },
        { name: 'Cases Completed', value: advocate?.casesCompleted, icon: BriefcaseIcon },
        { name: 'Active Cases', value: advocate?.casesEnrolled, icon: UserIcon }
    ];

    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-3xl font-bold text-slate-900">Advocate Dashboard</h1>
                <p className="mt-1 text-slate-600">Welcome back, {advocate?.name}!</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {stats.map(stat => (
                    <div key={stat.name} className="bg-white p-6 rounded-lg shadow-md flex items-center space-x-4">
                        <div className="bg-teal-100 p-3 rounded-full">
                            <stat.icon className="h-6 w-6 text-teal-600" />
                        </div>
                        <div>
                            <p className="text-3xl font-bold text-slate-900">{stat.value}</p>
                            <p className="text-sm text-slate-600">{stat.name}</p>
                        </div>
                    </div>
                ))}
            </div>

            <div className="bg-white p-6 rounded-lg shadow-md">
                <h2 className="text-2xl font-bold mb-4">Upcoming Appointments</h2>
                {loading ? <p>Loading schedule...</p> : (
                    upcomingBookings.length > 0 ? (
                        <div className="space-y-4">
                            {upcomingBookings.map(booking => (
                                <div key={booking.id} className="p-4 border rounded-lg flex justify-between items-center hover:bg-slate-50 transition-colors">
                                    <div>
                                        <p className="font-semibold">{booking.clientName}</p>
                                        <p className="text-sm text-slate-500">{new Date(booking.date).toDateString()} at {booking.time}</p>
                                    </div>
                                    <button onClick={() => setSelectedBooking(booking)} className="text-sm text-teal-600 hover:underline">View Details</button>
                                </div>
                            ))}
                        </div>
                    ) : <p className="text-slate-500">You have no upcoming appointments.</p>
                )}
            </div>
            
             <div className="bg-white p-6 rounded-lg shadow-md">
                <h2 className="text-2xl font-bold mb-4">Past Appointments</h2>
                {loading ? <p>Loading appointments...</p> : (
                     pastBookings.length > 0 ? (
                        <ul className="divide-y divide-slate-200">
                           {pastBookings.map(booking => (
                               <li key={booking.id} className="py-3 flex justify-between items-center">
                                   <div>
                                        <p className="font-medium text-slate-800">{booking.clientName}</p>
                                        <p className="text-sm text-slate-500">{new Date(booking.date).toDateString()} at {booking.time}</p>
                                   </div>
                                   <span className="text-sm font-semibold text-green-700">{booking.status}</span>
                               </li>
                           ))}
                        </ul>
                     ) : <p className="text-slate-500">No past appointments.</p>
                 )}
            </div>

            <div className="bg-white p-6 rounded-lg shadow-md">
                <h2 className="text-2xl font-bold mb-4">Find a Client</h2>
                <div className="relative mb-4">
                    <input
                        type="text"
                        placeholder="Search clients by name or email..."
                        value={clientSearchTerm}
                        onChange={(e) => setClientSearchTerm(e.target.value)}
                        className="w-full p-2 pl-10 border border-slate-300 rounded-md focus:ring-teal-500 focus:border-teal-500"
                    />
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <SearchIcon className="h-5 w-5 text-slate-400" />
                    </div>
                </div>
                {clientsLoading ? <p>Loading clients...</p> : (
                    <div className="space-y-3 max-h-80 overflow-y-auto pr-2">
                        {filteredClients.length > 0 ? filteredClients.map(client => (
                            <div key={client.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg transition-colors hover:bg-slate-100">
                                <div className="flex items-center">
                                    <img src={client.avatarUrl} alt={client.name} className="h-10 w-10 rounded-full mr-4" />
                                    <div>
                                        <p className="font-semibold text-slate-800">{client.name}</p>
                                        <p className="text-sm text-slate-500">{client.email}</p>
                                    </div>
                                </div>
                                <Link to={`/chat/${client.id}`}>
                                    <Button size="sm" variant="secondary" leftIcon={<ChatIcon className="h-4 w-4" />}>
                                        Chat
                                    </Button>
                                </Link>
                            </div>
                        )) : <p className="text-slate-500 text-center py-4">No clients found.</p>}
                    </div>
                )}
            </div>

            {selectedBooking && <BookingDetailsModal booking={selectedBooking} onClose={() => setSelectedBooking(null)} />}
        </div>
    );
};

export default AdvocateDashboard;
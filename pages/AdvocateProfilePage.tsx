import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { getAdvocateById, createBooking } from '../services/mockApi';
import { Advocate, Booking } from '../types';
import Rating from '../components/Rating';
import Button from '../components/Button';
import { BriefcaseIcon, CalendarIcon, ChevronLeftIcon, ChevronRightIcon, CheckCircleIcon, CloseIcon, UpiIcon } from '../components/icons';
import { useAuth } from '../hooks/useAuth';

type BookingDetails = Omit<Booking, 'id' | 'status'>;

const PaymentModal: React.FC<{
    isOpen: boolean;
    onClose: () => void;
    onSuccess: () => void;
    amount: number;
    advocateName: string;
}> = ({ isOpen, onClose, onSuccess, amount, advocateName }) => {
    const [isPaying, setIsPaying] = useState(false);

    const handlePayment = () => {
        setIsPaying(true);
        setTimeout(() => {
            setIsPaying(false);
            onSuccess();
        }, 2000); // Simulate payment processing delay
    };
    
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4">
            <div className="bg-white p-8 rounded-lg shadow-xl max-w-md w-full relative">
                <button onClick={onClose} className="absolute top-4 right-4 text-slate-400 hover:text-slate-600" disabled={isPaying}>
                    <CloseIcon />
                </button>
                <h3 className="text-2xl font-bold text-slate-800 mb-2">Complete Your Payment</h3>
                <p className="text-slate-500 mb-4">for consultation with {advocateName}</p>

                <div className="bg-teal-50 border border-teal-200 p-4 rounded-lg text-center my-6">
                    <p className="text-sm text-teal-800">Total Amount</p>
                    <p className="text-4xl font-bold text-teal-900">₹{amount.toLocaleString('en-IN')}</p>
                </div>

                <div className="space-y-4 mt-4">
                    {/* Pay with UPI ID */}
                    <div className="border border-slate-200 rounded-lg p-4 bg-slate-50">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-semibold text-slate-800">Pay with UPI</p>
                                <p className="text-xs text-slate-500 mt-1">
                                    Use this UPI ID in your UPI app to complete the payment.
                                </p>
                            </div>
                            <UpiIcon className="h-8 w-8 text-teal-600" />
                        </div>
                        <div className="mt-3">
                            <p className="text-xs uppercase tracking-wide text-slate-500">UPI ID</p>
                            <div className="mt-1 px-3 py-2 rounded-md bg-white border border-slate-200 flex items-center justify-between">
                                <span className="font-mono text-sm text-slate-900">9722303131@ptyes</span>
                            </div>
                        </div>
                    </div>

                    {/* Pay with Scan */}
                    <div className="border border-slate-200 rounded-lg p-4 bg-white">
                        <p className="text-sm font-semibold text-slate-800">Pay with Scan</p>
                        <p className="text-xs text-slate-500 mt-1">
                            Scan this code in your UPI app to pay securely.
                        </p>
                        <div className="mt-4 flex justify-center">
                            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3 shadow-sm">
                                <img
                                    src="/upi-qr.png"
                                    alt="Scan to pay via UPI"
                                    className="h-44 w-44 object-contain"
                                />
                            </div>
                        </div>
                    </div>
                </div>

                <Button onClick={handlePayment} size="lg" className="w-full mt-6" disabled={isPaying}>
                    {isPaying ? 'Processing...' : 'I have completed the payment'}
                </Button>
            </div>
        </div>
    );
};


const BookingSuccessModal: React.FC<{ booking: Booking, onClose: () => void }> = ({ booking, onClose }) => {
    const navigate = useNavigate();

    const handleGoToDashboard = () => {
        navigate('/client/dashboard');
    }

    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4">
            <div className="bg-white p-8 rounded-lg shadow-xl max-w-md w-full text-center relative">
                <button onClick={onClose} className="absolute top-4 right-4 text-slate-400 hover:text-slate-600">
                    <CloseIcon />
                </button>
                <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-green-100 mb-4">
                    <CheckCircleIcon className="h-10 w-10 text-green-600" />
                </div>
                <h3 className="text-2xl font-bold text-slate-800 mb-2">Booking Successful!</h3>
                <p className="text-slate-600">Your consultation is confirmed.</p>
                <div className="text-left bg-slate-50 p-4 rounded-lg my-6 space-y-2">
                    <p><strong className="font-semibold text-slate-800">Advocate:</strong> {booking.advocateName}</p>
                    <p><strong className="font-semibold text-slate-800">Date:</strong> {new Date(booking.date).toDateString()}</p>
                    <p><strong className="font-semibold text-slate-800">Time:</strong> {booking.time}</p>
                </div>
                <Button onClick={handleGoToDashboard} size="lg" className="w-full">
                    Go to My Dashboard
                </Button>
            </div>
        </div>
    );
};


const Calendar: React.FC<{ advocate: Advocate }> = ({ advocate }) => {
    const { user } = useAuth();
    const [currentDate, setCurrentDate] = useState(new Date());
    const [selectedDate, setSelectedDate] = useState<string>(new Date().toISOString().split('T')[0]);
    const [selectedTime, setSelectedTime] = useState<string | null>(null);
    
    const [isBooking, setIsBooking] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [successfulBooking, setSuccessfulBooking] = useState<Booking | null>(null);
    
    const [isPaymentModalOpen, setPaymentModalOpen] = useState(false);
    const [pendingBookingDetails, setPendingBookingDetails] = useState<BookingDetails | null>(null);
    
    // Maintain a local copy of availability to update UI instantly
    const [availability, setAvailability] = useState(advocate.availability);

    const formatDate = (date: Date) => date.toISOString().split('T')[0];

    const handleDateChange = (days: number) => {
        const newDate = new Date(currentDate);
        newDate.setDate(newDate.getDate() + days);
        setCurrentDate(newDate);
    };
    
    const handleInitiateBooking = () => {
        if (!selectedTime || !user) return;
        
        const bookingDetails = {
            clientId: user.id,
            clientName: user.name,
            advocateId: advocate.id,
            advocateName: advocate.name,
            advocateSpecialization: advocate.specializations[0],
            date: selectedDate,
            time: selectedTime
        };
        setPendingBookingDetails(bookingDetails);
        setPaymentModalOpen(true);
    };

    const handlePaymentSuccess = async () => {
        if (!pendingBookingDetails) return;
        setPaymentModalOpen(false);
        setIsBooking(true);
        setError(null);
        
        try {
            const newBooking = await createBooking(pendingBookingDetails);
            
            // Update local availability state
            const updatedDaySlots = availability[selectedDate].filter(slot => slot !== selectedTime);
            setAvailability({...availability, [selectedDate]: updatedDaySlots});

            setSelectedTime(null);
            setSuccessfulBooking(newBooking);

        } catch (err: any) {
            setError(err.message || "An error occurred.");
        } finally {
            setIsBooking(false);
            setPendingBookingDetails(null);
        }
    };


    const availableSlots = availability[selectedDate] || [];

    return (
        <div className="bg-slate-50 p-4 rounded-lg">
            {successfulBooking && <BookingSuccessModal booking={successfulBooking} onClose={() => setSuccessfulBooking(null)} />}
            <PaymentModal 
                isOpen={isPaymentModalOpen}
                onClose={() => setPaymentModalOpen(false)}
                onSuccess={handlePaymentSuccess}
                amount={advocate.fee}
                advocateName={advocate.name}
            />

            <div className="flex items-center justify-between mb-4">
                <button onClick={() => handleDateChange(-1)} className="p-2 rounded-full hover:bg-slate-200"><ChevronLeftIcon /></button>
                <div className="text-center">
                    <p className="font-semibold text-lg">{currentDate.toLocaleString('default', { month: 'long', year: 'numeric' })}</p>
                </div>
                <button onClick={() => handleDateChange(1)} className="p-2 rounded-full hover:bg-slate-200"><ChevronRightIcon /></button>
            </div>
            {/* Simplified Day Selector */}
            <div className="flex justify-center space-x-2 mb-4">
                {[...Array(5)].map((_, i) => {
                    const date = new Date(currentDate);
                    date.setDate(currentDate.getDate() - 2 + i);
                    const dateString = formatDate(date);
                    return (
                        <button 
                            key={i}
                            onClick={() => { setSelectedDate(dateString); setSelectedTime(null); }}
                            className={`p-2 rounded-md text-center w-14 ${selectedDate === dateString ? 'bg-teal-600 text-white' : 'bg-white hover:bg-teal-50'}`}
                        >
                            <p className="text-xs">{date.toLocaleString('default', { weekday: 'short' })}</p>
                            <p className="font-bold">{date.getDate()}</p>
                        </button>
                    )
                })}
            </div>
            
            <h3 className="font-semibold mb-2">Available Slots for {new Date(selectedDate).toDateString()}:</h3>
            {availableSlots.length > 0 ? (
                <div className="grid grid-cols-3 gap-2">
                    {availableSlots.map(time => (
                        <button 
                            key={time}
                            onClick={() => setSelectedTime(time)}
                            className={`p-2 rounded-md text-sm border ${selectedTime === time ? 'bg-teal-600 text-white border-teal-600' : 'bg-white text-teal-600 border-teal-300 hover:bg-teal-100'}`}
                        >
                            {time}
                        </button>
                    ))}
                </div>
            ) : <p className="text-slate-500 text-sm">No available slots for this day.</p>}
            
            {error && <p className="text-red-500 text-sm text-center mt-4">{error}</p>}

            {selectedTime && (
                <div className="mt-6">
                    <Button className="w-full" size="lg" onClick={handleInitiateBooking} disabled={isBooking}>
                        {isBooking ? 'Finalizing...' : `Book for ${selectedTime}`}
                    </Button>
                </div>
            )}
        </div>
    );
};


const AdvocateProfilePage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [advocate, setAdvocate] = useState<Advocate | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) {
      getAdvocateById(id).then(data => {
        setAdvocate(data || null);
        setLoading(false);
      });
    }
  }, [id]);

  if (loading) {
    return <div className="text-center p-8 font-semibold">Loading profile...</div>;
  }

  if (!advocate) {
    return <div className="text-center p-8 font-semibold">Advocate not found.</div>;
  }

  return (
    <div>
        <Link to="/advocates" className="inline-flex items-center text-teal-600 hover:underline mb-6">
            <ChevronLeftIcon className="h-5 w-5 mr-1" />
            Back to Search
        </Link>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 bg-white p-8 rounded-lg shadow-lg">
                <div className="flex flex-col sm:flex-row items-start space-y-6 sm:space-y-0 sm:space-x-6">
                    <img className="h-40 w-40 rounded-full object-cover ring-4 ring-teal-500" src={advocate.avatarUrl} alt={advocate.name} />
                    <div>
                        <div className="flex items-center space-x-3">
                           <h1 className="text-4xl font-extrabold text-slate-900">{advocate.name}</h1>
                           {advocate.verified && <CheckCircleIcon className="h-7 w-7 text-teal-500" />}
                        </div>
                        <p className="text-lg text-slate-600 mt-1">{advocate.experience} years of experience</p>
                        <div className="mt-3">
                            <Rating rating={advocate.rating} reviewCount={advocate.reviewCount} />
                        </div>
                        <div className="mt-4 flex flex-wrap gap-2">
                            {advocate.specializations.map((spec, index) => (
                                <span key={index} className="px-3 py-1 text-sm font-semibold text-teal-800 bg-teal-100 rounded-full">{spec}</span>
                            ))}
                        </div>
                    </div>
                </div>

                <div className="mt-8">
                    <h2 className="text-2xl font-bold text-slate-800 border-b pb-2 mb-4">About</h2>
                    <p className="text-slate-700 leading-relaxed">{advocate.bio}</p>
                </div>
                
                <div className="mt-8 grid grid-cols-2 sm:grid-cols-3 gap-6 text-center">
                    <div className="bg-slate-100 p-4 rounded-lg">
                        <p className="text-3xl font-bold text-teal-600">{advocate.casesCompleted}</p>
                        <p className="text-sm text-slate-600">Cases Completed</p>
                    </div>
                    <div className="bg-slate-100 p-4 rounded-lg">
                        <p className="text-3xl font-bold text-teal-600">{advocate.casesEnrolled}</p>
                        <p className="text-sm text-slate-600">Active Cases</p>
                    </div>
                    <div className="bg-slate-100 p-4 rounded-lg col-span-2 sm:col-span-1">
                         <p className="text-3xl font-bold text-teal-600">₹{advocate.fee.toLocaleString('en-IN')}</p>
                        <p className="text-sm text-slate-600">Per Consultation</p>
                    </div>
                </div>
            </div>

            <div className="bg-white p-6 rounded-lg shadow-lg">
                <h2 className="text-2xl font-bold text-slate-800 border-b pb-2 mb-4 flex items-center">
                    <CalendarIcon className="h-6 w-6 mr-2 text-teal-600" />
                    Book an Appointment
                </h2>
                <Calendar advocate={advocate} />
            </div>
        </div>
    </div>
  );
};

export default AdvocateProfilePage;
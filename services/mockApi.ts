import { Advocate, User, Role, CaseSpecialization, Booking, ChatMessage } from '../types';

// Helper to generate availability for the next N days
const generateAvailability = () => {
    const availability: Record<string, string[]> = {};
    const today = new Date();
    const times = ["09:00", "10:00", "11:00", "12:00", "14:00", "15:00", "16:00", "17:00"];

    for (let i = 0; i < 14; i++) { // Generate for next 14 days
        const date = new Date();
        date.setDate(today.getDate() + i);
        
        // Skip weekends
        if (date.getDay() === 0 || date.getDay() === 6) continue;

        const dateString = date.toISOString().split('T')[0];
        
        // Randomly select 2 to 5 time slots
        availability[dateString] = [...times]
            .sort(() => 0.5 - Math.random())
            .slice(0, Math.floor(Math.random() * 4) + 2)
            .sort();
    }
    return availability;
};


const mockAdvocates: Advocate[] = [
  {
    id: 'adv1',
    name: 'Ananya Sharma',
    email: 'ananya.sharma@example.com',
    role: Role.Advocate,
    avatarUrl: `https://i.pravatar.cc/150?u=adv1`,
    experience: 15,
    specializations: [CaseSpecialization.Corporate, CaseSpecialization.Civil],
    casesEnrolled: 25,
    casesCompleted: 150,
    rating: 4.9,
    reviewCount: 120,
    bio: 'Ananya Sharma is a seasoned corporate lawyer with 15 years of experience specializing in mergers, acquisitions, and corporate governance. She is known for her meticulous approach and client-centric solutions.',
    fee: 5000,
    availability: generateAvailability(),
    verified: true,
  },
  {
    id: 'adv2',
    name: 'Vikram Singh',
    email: 'vikram.singh@example.com',
    role: Role.Advocate,
    avatarUrl: `https://i.pravatar.cc/150?u=adv2`,
    experience: 12,
    specializations: [CaseSpecialization.Criminal],
    casesEnrolled: 15,
    casesCompleted: 200,
    rating: 4.8,
    reviewCount: 95,
    bio: 'Vikram Singh is a highly respected criminal defense attorney. With a track record of successful acquittals, he is a formidable presence in the courtroom.',
    fee: 4500,
    availability: generateAvailability(),
    verified: true,
  },
  {
    id: 'adv3',
    name: 'Priya Patel',
    email: 'priya.patel@example.com',
    role: Role.Advocate,
    avatarUrl: `https://i.pravatar.cc/150?u=adv3`,
    experience: 8,
    specializations: [CaseSpecialization.Family],
    casesEnrolled: 30,
    casesCompleted: 80,
    rating: 4.7,
    reviewCount: 70,
    bio: 'Priya Patel specializes in family law, including divorce, child custody, and adoption. She is known for her compassionate and empathetic approach to sensitive family matters.',
    fee: 3500,
    availability: generateAvailability(),
    verified: true,
  },
  {
    id: 'adv4',
    name: 'Rohan Gupta',
    email: 'rohan.gupta@example.com',
    role: Role.Advocate,
    avatarUrl: `https://i.pravatar.cc/150?u=adv4`,
    experience: 5,
    specializations: [CaseSpecialization.Tax, CaseSpecialization.Corporate],
    casesEnrolled: 12,
    casesCompleted: 45,
    rating: 4.5,
    reviewCount: 50,
    bio: 'Rohan Gupta is a tax law expert who helps individuals and businesses navigate the complexities of tax regulations and disputes. He is also proficient in corporate law matters.',
    fee: 3000,
    availability: generateAvailability(),
    verified: false,
  },
  {
    id: 'adv5',
    name: 'Sneha Reddy',
    email: 'sneha.reddy@example.com',
    role: Role.Advocate,
    avatarUrl: `https://i.pravatar.cc/150?u=adv5`,
    experience: 20,
    specializations: [CaseSpecialization.Immigration],
    casesEnrolled: 40,
    casesCompleted: 350,
    rating: 4.9,
    reviewCount: 210,
    bio: 'With two decades of experience, Sneha Reddy is a leading immigration lawyer, assisting clients with visas, green cards, and citizenship applications. She is dedicated to reuniting families and helping individuals achieve their American dream.',
    fee: 6000,
    availability: generateAvailability(),
    verified: true,
  },
];

const mockClients: User[] = [
  {
    id: 'client1',
    name: 'Arjun Mehra',
    email: 'arjun.mehra@example.com',
    role: Role.Client,
    avatarUrl: `https://i.pravatar.cc/150?u=client1`,
  },
  { id: 'client2', name: 'Priya Sharma', email: 'priya.sharma@example.com', role: Role.Client, avatarUrl: `https://i.pravatar.cc/150?u=client2`},
  { id: 'client3', name: 'Amit Kumar', email: 'amit.kumar@example.com', role: Role.Client, avatarUrl: `https://i.pravatar.cc/150?u=client3`},
];


const mockAdmin: User = {
    id: 'admin1',
    name: 'Admin User',
    email: 'admin@advocateconnect.com',
    role: Role.Admin,
    avatarUrl: `https://i.pravatar.cc/150?u=admin1`,
};

export const mockUsers: User[] = [
    ...mockAdvocates,
    ...mockClients,
    mockAdmin
];

const generateMockBookings = (advocates: Advocate[], clients: User[]): Booking[] => {
    const bookings: Booking[] = [];
    const today = new Date();

    // Create 1 completed booking in the past
    const pastDate = new Date();
    pastDate.setDate(today.getDate() - 3);
    if (pastDate.getDay() !== 0 && pastDate.getDay() !== 6) { // Ensure it's not a weekend
        bookings.push({
            id: 'booking-past-1',
            clientId: clients[0].id,
            clientName: clients[0].name,
            clientEmail: clients[0].email,
            advocateId: advocates[0].id,
            advocateName: advocates[0].name,
            advocateSpecialization: advocates[0].specializations[0],
            date: pastDate.toISOString().split('T')[0],
            time: '10:00',
            status: 'Completed',
        });
    }

    // Create up to 3 upcoming bookings, and remove the slot from availability
    let upcomingBookingsCount = 0;
    for (const advocate of advocates) {
        if (upcomingBookingsCount >= 3) break;
        const availableDays = Object.keys(advocate.availability);
        const futureDays = availableDays.filter(day => new Date(day) >= new Date(today.toISOString().split('T')[0]));
        
        if (futureDays.length > 0) {
            const dayToBook = futureDays[0];
            const timeToBook = advocate.availability[dayToBook][0];

            if (timeToBook) {
                 bookings.push({
                    id: `booking-future-${upcomingBookingsCount + 1}`,
                    clientId: clients[upcomingBookingsCount % clients.length].id,
                    clientName: clients[upcomingBookingsCount % clients.length].name,
                    clientEmail: clients[upcomingBookingsCount % clients.length].email,
                    advocateId: advocate.id,
                    advocateName: advocate.name,
                    advocateSpecialization: advocate.specializations[0],
                    date: dayToBook,
                    time: timeToBook,
                    status: 'Upcoming',
                });

                // Remove slot from availability to prevent double booking
                advocate.availability[dayToBook].shift();
                upcomingBookingsCount++;
            }
        }
    }

    return bookings;
};

let mockBookings: Booking[] = generateMockBookings(mockAdvocates, mockClients);

// Key: 'participant1Id-participant2Id' (sorted alphabetically to ensure uniqueness)
const mockChats: Record<string, ChatMessage[]> = {
    'adv1-client1': [
        { id: 'msg1', senderId: 'client1', receiverId: 'adv1', text: 'Hello, I have a question about my case.', timestamp: new Date(Date.now() - 1000 * 60 * 5).toISOString() },
        { id: 'msg2', senderId: 'adv1', receiverId: 'client1', text: 'Of course, how can I help you today?', timestamp: new Date(Date.now() - 1000 * 60 * 4).toISOString() },
    ]
};

const getChatKey = (id1: string, id2: string) => [id1, id2].sort().join('-');


// API simulation
const apiDelay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export const getAdvocates = async (): Promise<Advocate[]> => {
    await apiDelay(500);
    return JSON.parse(JSON.stringify(mockAdvocates));
};

export const getAdvocateById = async (id: string): Promise<Advocate | undefined> => {
    await apiDelay(300);
    return JSON.parse(JSON.stringify(mockAdvocates.find(adv => adv.id === id)));
};

export const getBookingsByClientId = async (clientId: string): Promise<Booking[]> => {
    await apiDelay(400);
    return JSON.parse(JSON.stringify(mockBookings.filter(b => b.clientId === clientId)));
};

export const getBookingsByAdvocateId = async (advocateId: string): Promise<Booking[]> => {
    await apiDelay(400);
    return JSON.parse(JSON.stringify(mockBookings.filter(b => b.advocateId === advocateId)));
};

export const getAllBookings = async (): Promise<Booking[]> => {
    await apiDelay(600);
    return JSON.parse(JSON.stringify(mockBookings));
};

export const getAllClients = async (): Promise<User[]> => {
    await apiDelay(400);
    const clients = mockUsers.filter(u => u.role === Role.Client);
    return JSON.parse(JSON.stringify(clients));
};

export const createBooking = async (bookingDetails: Omit<Booking, 'id' | 'status'>): Promise<Booking> => {
    await apiDelay(1000);
    const advocate = mockAdvocates.find(a => a.id === bookingDetails.advocateId);
    if (!advocate) throw new Error("Advocate not found");

    const dayAvailability = advocate.availability[bookingDetails.date];
    if (!dayAvailability || !dayAvailability.includes(bookingDetails.time)) {
        throw new Error("Slot not available.");
    }
    
    // In a real app, this would be a transactional database operation.
    // For mock, we mutate the object.
    const daySlots = advocate.availability[bookingDetails.date];
    advocate.availability[bookingDetails.date] = daySlots.filter(slot => slot !== bookingDetails.time);


    const newBooking: Booking = {
        ...bookingDetails,
        id: `booking${Date.now()}`,
        status: 'Upcoming',
    };
    mockBookings.push(newBooking);
    return JSON.parse(JSON.stringify(newBooking));
};


export const updateAdvocateVerification = async (advocateId: string, verified: boolean): Promise<Advocate> => {
    await apiDelay(200);
    const advocateIndex = mockAdvocates.findIndex(a => a.id === advocateId);
    if (advocateIndex === -1) throw new Error("Advocate not found");
    mockAdvocates[advocateIndex].verified = verified;
    return JSON.parse(JSON.stringify(mockAdvocates[advocateIndex]));
};

export const getUserById = async (id: string): Promise<User | undefined> => {
    await apiDelay(100);
    return JSON.parse(JSON.stringify(mockUsers.find(u => u.id === id)));
}

export const getChatMessages = async (user1Id: string, user2Id: string): Promise<ChatMessage[]> => {
    await apiDelay(300);
    const key = getChatKey(user1Id, user2Id);
    return JSON.parse(JSON.stringify(mockChats[key] || []));
};

export const sendChatMessage = async (senderId: string, receiverId: string, text: string): Promise<ChatMessage> => {
    await apiDelay(200);
    const key = getChatKey(senderId, receiverId);
    if (!mockChats[key]) {
        mockChats[key] = [];
    }
    const newMessage: ChatMessage = {
        id: `msg${Date.now()}`,
        senderId,
        receiverId,
        text,
        timestamp: new Date().toISOString(),
    };
    mockChats[key].push(newMessage);
    return JSON.parse(JSON.stringify(newMessage));
};
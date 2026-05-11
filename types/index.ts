// FIX: Removed circular import of 'User' which was conflicting with the local declaration of the 'User' interface.
export enum Role {
    Client = 'Client',
    Advocate = 'Advocate',
    Admin = 'Admin',
}

export enum CaseSpecialization {
    Civil = 'Civil Law',
    Criminal = 'Criminal Law',
    Family = 'Family Law',
    Corporate = 'Corporate Law',
    Immigration = 'Immigration Law',
    Tax = 'Tax Law'
}

export interface User {
    id: string;
    name: string;
    email: string;
    phone?: string;
    role: Role;
    avatarUrl: string;
}

export interface Advocate extends User {
    experience: number; // in years
    specializations: CaseSpecialization[];
    casesEnrolled: number;
    casesCompleted: number;
    rating: number; // average rating out of 5
    reviewCount: number;
    bio: string;
    fee: number; // per consultation
    availability: Record<string, string[]>; // e.g. { "2024-07-28": ["09:00", "10:00"] }
    verified: boolean;
}

export interface Booking {
    id: string;
    clientId: string;
    clientName: string;
    clientEmail?: string;
    advocateId: string;
    advocateName: string;
    advocateSpecialization: CaseSpecialization;
    date: string;
    time: string;
    status: 'Upcoming' | 'Completed' | 'Cancelled';
}

export interface ChatMessage {
    id: string;
    senderId: string;
    receiverId: string;
    text: string;
    timestamp: string;
}
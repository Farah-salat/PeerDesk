export type UserRole = 'learner' | 'tutor';
export type AcademicLevel = 'Certificate' | 'Diploma' | 'Undergraduate' | 'Bootcamp';
export type BookingStatus = 'booked' | 'completed' | 'cancelled';

export interface User {
    id: string;
    name: string;
    email: string;
    role: UserRole;
    subjects?: string[];
}

export interface StudySession {
    _id: string;
    title: string;
    subject: string;
    level: AcademicLevel;
    description: string;
    scheduledAt: string;
    maxSeats: number;
    bookedSeats: number;
    tutorId: { _id: string; name: string; email: string } | string;
}

export interface PaginatedSessions {
    items: StudySession[];
    meta: {
        total: number;
        page: number;
        limit: number;
        totalPages: number;
    };
}

export interface Booking {
    _id: string;
    status: BookingStatus;
    createdAt: string;
    sessionId: StudySession | null;
}

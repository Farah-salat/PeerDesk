import { BadRequestException, ConflictException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Booking, BookingDocument, BookingStatus } from '../schemas/booking.schema';
import { StudySession, StudySessionDocument } from '../schemas/study-session.schema';

@Injectable()
export class BookingsService {
    constructor(
        @InjectModel(Booking.name) private readonly bookingModel: Model<BookingDocument>,
        @InjectModel(StudySession.name) private readonly sessionModel: Model<StudySessionDocument>,
    ) { }

    async bookSession(sessionId: Types.ObjectId, learnerId: string) {
        const session = await this.sessionModel.findById(sessionId).exec();
        if (!session) {
            throw new NotFoundException('Study session not found');
        }
        if (session.tutorId.toString() === learnerId) {
            throw new BadRequestException('Tutors cannot book their own session');
        }
        if (session.bookedSeats >= session.maxSeats) {
            throw new ConflictException('No seats available for this session');
        }

        const existing = await this.bookingModel
            .findOne({ sessionId, learnerId: new Types.ObjectId(learnerId) })
            .exec();

        if (existing && existing.status !== BookingStatus.CANCELLED) {
            throw new ConflictException('You have already booked this session');
        }

        session.bookedSeats += 1;
        await session.save();

        if (existing && existing.status === BookingStatus.CANCELLED) {
            existing.status = BookingStatus.BOOKED;
            return existing.save();
        }

        return this.bookingModel.create({
            sessionId,
            learnerId: new Types.ObjectId(learnerId),
            status: BookingStatus.BOOKED,
        });
    }

    async findMyBookings(learnerId: string) {
        return this.bookingModel
            .find({ learnerId: new Types.ObjectId(learnerId) })
            .populate({
                path: 'sessionId',
                populate: { path: 'tutorId', select: 'name email' },
            })
            .sort({ createdAt: -1 })
            .exec();
    }

    async updateStatus(bookingId: Types.ObjectId, status: BookingStatus, learnerId: string) {
        const booking = await this.bookingModel.findById(bookingId).exec();
        if (!booking) {
            throw new NotFoundException('Booking not found');
        }
        if (booking.learnerId.toString() !== learnerId) {
            throw new ForbiddenException('You can only update your own bookings');
        }
        if (booking.status === BookingStatus.CANCELLED) {
            throw new BadRequestException('Cancelled bookings cannot be modified');
        }

        if (status === BookingStatus.CANCELLED && booking.status === BookingStatus.BOOKED) {
            await this.sessionModel.findByIdAndUpdate(booking.sessionId, { $inc: { bookedSeats: -1 } }).exec();
        }

        booking.status = status;
        return booking.save();
    }
}

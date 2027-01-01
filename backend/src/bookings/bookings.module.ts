import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Booking, BookingSchema } from '../schemas/booking.schema';
import { StudySession, StudySessionSchema } from '../schemas/study-session.schema';
import { BookingsController } from './bookings.controller';
import { BookingsService } from './bookings.service';

@Module({
    imports: [
        MongooseModule.forFeature([
            { name: Booking.name, schema: BookingSchema },
            { name: StudySession.name, schema: StudySessionSchema },
        ]),
    ],
    controllers: [BookingsController],
    providers: [BookingsService],
})
export class BookingsModule { }

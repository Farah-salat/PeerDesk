import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type BookingDocument = HydratedDocument<Booking>;

export enum BookingStatus {
    BOOKED = 'booked',
    COMPLETED = 'completed',
    CANCELLED = 'cancelled',
}

@Schema({ timestamps: true })
export class Booking {
    @Prop({ type: Types.ObjectId, ref: 'StudySession', required: true })
    sessionId: Types.ObjectId;

    @Prop({ type: Types.ObjectId, ref: 'User', required: true })
    learnerId: Types.ObjectId;

    @Prop({ type: String, enum: BookingStatus, default: BookingStatus.BOOKED })
    status: BookingStatus;
}

export const BookingSchema = SchemaFactory.createForClass(Booking);
BookingSchema.index({ sessionId: 1, learnerId: 1 }, { unique: true });

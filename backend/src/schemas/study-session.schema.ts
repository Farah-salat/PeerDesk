import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type StudySessionDocument = HydratedDocument<StudySession>;

export enum AcademicLevel {
    CERTIFICATE = 'Certificate',
    DIPLOMA = 'Diploma',
    UNDERGRADUATE = 'Undergraduate',
    BOOTCAMP = 'Bootcamp',
}

@Schema({ timestamps: true })
export class StudySession {
    @Prop({ required: true, trim: true, minlength: 4, maxlength: 120 })
    title: string;

    @Prop({ required: true, trim: true })
    subject: string;

    @Prop({ type: String, enum: AcademicLevel, required: true })
    level: AcademicLevel;

    @Prop({ required: true, trim: true })
    description: string;

    @Prop({ required: true })
    scheduledAt: Date;

    @Prop({ required: true, min: 1, max: 50 })
    maxSeats: number;

    @Prop({ default: 0, min: 0 })
    bookedSeats: number;

    @Prop({ type: Types.ObjectId, ref: 'User', required: true })
    tutorId: Types.ObjectId;
}

export const StudySessionSchema = SchemaFactory.createForClass(StudySession);
StudySessionSchema.index({ subject: 1, level: 1, scheduledAt: 1 });

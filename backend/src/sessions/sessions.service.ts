import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { StudySession, StudySessionDocument } from '../schemas/study-session.schema';
import { CreateSessionDto } from './dto/create-session.dto';
import { QuerySessionsDto } from './dto/query-sessions.dto';
import { UpdateSessionDto } from './dto/update-session.dto';

@Injectable()
export class SessionsService {
    constructor(
        @InjectModel(StudySession.name)
        private readonly sessionModel: Model<StudySessionDocument>,
    ) { }

    async create(dto: CreateSessionDto, tutorId: string) {
        return this.sessionModel.create({
            ...dto,
            scheduledAt: new Date(dto.scheduledAt),
            tutorId: new Types.ObjectId(tutorId),
        });
    }

    async findAll(query: QuerySessionsDto) {
        const filter: Record<string, any> = {};
        if (query.subject) {
            filter.subject = { $regex: query.subject.trim(), $options: 'i' };
        }
        if (query.level) {
            filter.level = query.level;
        }

        const page = query.page ?? 1;
        const limit = query.limit ?? 10;
        const skip = (page - 1) * limit;

        const [items, total] = await Promise.all([
            this.sessionModel
                .find(filter)
                .populate('tutorId', 'name email role')
                .sort({ scheduledAt: 1 })
                .skip(skip)
                .limit(limit)
                .exec(),
            this.sessionModel.countDocuments(filter).exec(),
        ]);

        return {
            items,
            meta: {
                total,
                page,
                limit,
                totalPages: Math.ceil(total / limit) || 1,
            },
        };
    }

    async findOne(id: Types.ObjectId) {
        const session = await this.sessionModel
            .findById(id)
            .populate('tutorId', 'name email role')
            .exec();

        if (!session) {
            throw new NotFoundException('Study session not found');
        }
        return session;
    }

    async findByTutor(tutorId: string) {
        return this.sessionModel
            .find({ tutorId: new Types.ObjectId(tutorId) })
            .sort({ scheduledAt: 1 })
            .exec();
    }

    async update(id: Types.ObjectId, dto: UpdateSessionDto, userId: string) {
        const session = await this.sessionModel.findById(id).exec();
        if (!session) {
            throw new NotFoundException('Study session not found');
        }
        if (session.tutorId.toString() !== userId) {
            throw new ForbiddenException('You can only edit your own study sessions');
        }
        if (dto.maxSeats !== undefined && dto.maxSeats < session.bookedSeats) {
            throw new BadRequestException('maxSeats cannot be less than currently booked seats');
        }

        Object.assign(session, {
            ...dto,
            ...(dto.scheduledAt ? { scheduledAt: new Date(dto.scheduledAt) } : {}),
        });
        return session.save();
    }

    async remove(id: Types.ObjectId, userId: string) {
        const session = await this.sessionModel.findById(id).exec();
        if (!session) {
            throw new NotFoundException('Study session not found');
        }
        if (session.tutorId.toString() !== userId) {
            throw new ForbiddenException('You can only delete your own study sessions');
        }
        await session.deleteOne();
        return { deleted: true, id: id.toString() };
    }
}

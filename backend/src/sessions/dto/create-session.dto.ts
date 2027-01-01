import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsDateString, IsEnum, IsInt, IsNotEmpty, IsString, Max, MaxLength, Min, MinLength } from 'class-validator';
import { AcademicLevel } from '../../schemas/study-session.schema';

export class CreateSessionDto {
    @ApiProperty({ example: 'Calculus II Exam Prep' })
    @IsString()
    @IsNotEmpty()
    @MinLength(4)
    @MaxLength(120)
    title: string;

    @ApiProperty({ example: 'Mathematics' })
    @IsString()
    @IsNotEmpty()
    subject: string;

    @ApiProperty({ enum: AcademicLevel, example: AcademicLevel.UNDERGRADUATE })
    @IsEnum(AcademicLevel)
    level: AcademicLevel;

    @ApiProperty({ example: 'Solving past paper integration problems together.' })
    @IsString()
    @IsNotEmpty()
    description: string;

    @ApiProperty({ example: '2027-01-15T14:00:00.000Z' })
    @IsDateString()
    scheduledAt: string;

    @ApiProperty({ example: 10, minimum: 1, maximum: 50 })
    @Type(() => Number)
    @IsInt()
    @Min(1)
    @Max(50)
    maxSeats: number;
}

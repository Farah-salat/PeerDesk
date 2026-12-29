import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { ExpressAdapter } from '@nestjs/platform-express';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import express from 'express';
import { AppModule } from './app.module';

const server = express();
let cachedApp: any;

async function bootstrapServer() {
    if (!cachedApp) {
        const app = await NestFactory.create(AppModule, new ExpressAdapter(server));
        app.setGlobalPrefix('api');
        app.enableCors({
            origin: process.env.FRONTEND_URL || true,
            credentials: true,
        });
        app.useGlobalPipes(
            new ValidationPipe({
                whitelist: true,
                forbidNonWhitelisted: true,
                transform: true,
            }),
        );

        const config = new DocumentBuilder()
            .setTitle('PeerDesk API')
            .setDescription('SDG 4 Peer Tutor & Study Session Booking Platform')
            .setVersion('1.0')
            .addBearerAuth()
            .build();
        const document = SwaggerModule.createDocument(app, config);
        SwaggerModule.setup('api/docs', app, document);

        await app.init();
        cachedApp = server;
    }
    return cachedApp;
}

export default async function handler(req: any, res: any) {
    const app = await bootstrapServer();
    return app(req, res);
}

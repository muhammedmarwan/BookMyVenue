import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import cookieParser from 'cookie-parser';
import { CsrfGuard } from './auth/guards/csrf.guard';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, { rawBody: true });

  app.setGlobalPrefix('api', {
    exclude: [
      'digilocker/callback',
      'digilocker/start',
      'api/digilocker/callback',
      'api/digilocker/start',
    ],
  });
  app.enableCors({
    credentials: true,
    origin: true,
  });
  app.use(cookieParser());
  app.useGlobalGuards(new CsrfGuard());
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
    }),
  );

  await app.listen(process.env.PORT ?? 8000);
}
bootstrap();

import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import {
  FastifyAdapter,
  NestFastifyApplication,
} from '@nestjs/platform-fastify';
import { ValidationPipe } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { HttpExceptionFilter } from './common/filters/http-exception.filter';
import { ResponseInterceptor } from './common/interceptors/response.interceptor';
import { env } from './config/env.config';

async function bootstrap() {

  const app = await NestFactory.create<NestFastifyApplication>(
    AppModule,
    new FastifyAdapter({ logger: env.NODE_ENV === 'development' }),
  );

  // Global pipes
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  // Global filters and interceptors
  app.useGlobalFilters(new HttpExceptionFilter());
  app.useGlobalInterceptors(new ResponseInterceptor());

  // Global prefix
  app.setGlobalPrefix('api/v1');

  // --- API Swagger ---
  const { AdminModule } = await import('./modules/admin/admin.module');
  const { AuthModule } = await import('./auth/auth.module');
  const config = new DocumentBuilder()
    .setTitle('Base Fast API — Admin')
    .setDescription('Painel de Administração')
    .setVersion('1.0')
    .addBearerAuth()
    .addApiKey({ type: 'apiKey', name: 'X-Admin-Key', in: 'header' }, 'AdminKey')
    .addServer('/api/v1')
    .build();

  const document = SwaggerModule.createDocument(app, config, {
    include: [AdminModule, AuthModule],
    ignoreGlobalPrefix: true,
  });
  SwaggerModule.setup('docs/admin', app, document);

  // --- Client/Domain Swagger ---
  const { DomainModule } = await import('./modules/domain/domain.module');
  const clientConfig = new DocumentBuilder()
    .setTitle('Base Fast API — Domínio do Cliente')
    .setDescription('APIs exclusivas para fluxos N8N webhooks e integrações do cliente.')
    .setVersion('1.0')
    .addApiKey({ type: 'apiKey', name: 'Service-Api-Key', in: 'header' }, 'ServiceApiKey')
    .addServer('/api/v1')
    .build();

  const clientDocument = SwaggerModule.createDocument(app, clientConfig, {
    include: [DomainModule],
    ignoreGlobalPrefix: true,
  });
  SwaggerModule.setup('docs/client', app, clientDocument);

  await app.listen(env.PORT, '0.0.0.0');
  console.log(`\n🚀 Base Fast API running at http://127.0.0.1:${env.PORT}`);
  console.log(`📄 Swagger Admin: http://127.0.0.1:${env.PORT}/docs/admin`);
  console.log(`📄 Swagger Client: http://127.0.0.1:${env.PORT}/docs/client\n`);
}

bootstrap();

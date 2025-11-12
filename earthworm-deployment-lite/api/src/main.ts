import { NestFactory } from "@nestjs/core";
import { DocumentBuilder, SwaggerModule } from "@nestjs/swagger";

import { AppModule } from "./app/app.module";
import { appGlobalMiddleware } from "./app/useGlobal";

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // CORS 配置：支持局域网访问
  const isProduction = process.env.NODE_ENV === 'prod';
  app.enableCors({
    origin: isProduction
      ? [
          /^http:\/\/localhost(:\d+)?$/,
          /^http:\/\/earthworm\.cuixueshe\.com(:81)?$/,
          /^http:\/\/192\.168\.\d+\.\d+(:\d+)?$/, // 支持局域网IP访问
          /^http:\/\/172\.(1[6-9]|2[0-9]|3[0-1])\.\d+\.\d+(:\d+)?$/, // 支持Docker网络
          /^http:\/\/10\.\d+\.\d+\.\d+(:\d+)?$/, // 支持10.x.x.x局域网
        ]
      : true, // 开发环境允许所有来源
  });

  appGlobalMiddleware(app);
  const config = new DocumentBuilder()
    .setTitle("EarthWorm Swagger")
    .setDescription("The EarthWorm API description")
    .setVersion("v1.0")
    .addBearerAuth()
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup("/swagger", app, document);
  await app.listen(process.env.PORT || 3001,'0.0.0.0');
}

bootstrap();

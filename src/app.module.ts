import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';

import { AuthModule } from './auth/auth.module';
import { PrismaModule } from 'prisma/prisma.module';
import { HomeModule } from './home/home.module';
import { UsersModule } from './users/users.module';
import { CartModule } from './cart/cart.module';
import { RedisModule } from './redis.module';
import { ProductsModule } from './products/products.module';

@Module({
  imports: [AuthModule, PrismaModule, HomeModule, UsersModule, CartModule, RedisModule, ProductsModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}

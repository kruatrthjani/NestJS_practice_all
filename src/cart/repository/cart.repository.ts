import { Inject, Injectable } from '@nestjs/common';
import { PrismaService } from 'prisma/prisma.service';

@Injectable()
export class CartRepository {
  constructor(
    @Inject('REDIS_CLIENT') private readonly redisClient: any,
    private readonly prisma: PrismaService,
  ) {}

  private getCartKey(userId: string) {
    return `cart:${userId}`;
  }

  async addItem(userId: string, dto: any) {
    // Write to DB first
    let cart = await this.prisma.cart.findFirst({ where: { userId: Number(userId) }, include: { items: true } });
    if (!cart) {
      cart = await this.prisma.cart.create({
        data: {
          userId: Number(userId),
          items: {
            create: [{ productId: Number(dto.productId), quantity: dto.quantity || 1 }],
          },
        },
        include: { items: true },
      });
    } else {
      // Check if product already exists in cart
      const existingItem = cart.items.find(item => item.productId === Number(dto.productId));
      if (existingItem) {
        await this.prisma.cartItem.update({
          where: { id: existingItem.id },
          data: { quantity: existingItem.quantity + (dto.quantity || 1) },
        });
      } else {
        await this.prisma.cartItem.create({
          data: { cartId: cart.id, productId: Number(dto.productId), quantity: dto.quantity || 1 },
        });
      }
    }
    // Fetch updated cart
    const updatedCart = await this.prisma.cart.findFirst({ where: { userId: Number(userId) }, include: { items: true } });
    // Update cache
    const key = this.getCartKey(userId);
    // Set cache with expiration (1 hour)
    await this.redisClient.set(key, JSON.stringify(updatedCart.items), { EX: 3600 });
    return { userId, items: updatedCart.items };
  }

  async getCart(userId: string) {
    const key = this.getCartKey(userId);
    const cartStr = await this.redisClient.get(key);
    if (cartStr) {
      return { userId, items: JSON.parse(cartStr) };
    }
    // Cache miss: fetch from DB
    const cart = await this.prisma.cart.findFirst({ where: { userId: Number(userId) }, include: { items: true } });
    const items = cart ? cart.items : [];
    // Cache in Redis
    // Set cache with expiration (1 hour)
    await this.redisClient.set(key, JSON.stringify(items), { EX: 3600 });
    return { userId, items };
  }

  async mergeCart(userId: string, dto: any) {
    // Write to DB: merge guestCart into user's cart
    let cart = await this.prisma.cart.findFirst({ where: { userId: Number(userId) }, include: { items: true } });
    if (!cart) {
      cart = await this.prisma.cart.create({
        data: {
          userId: Number(userId),
          items: {
            create: (dto.guestCart || []).map((item: any) => ({ productId: Number(item.productId), quantity: item.quantity || 1 })),
          },
        },
        include: { items: true },
      });
    } else {
      for (const item of dto.guestCart || []) {
        const existingItem = cart.items.find(i => i.productId === Number(item.productId));
        if (existingItem) {
          await this.prisma.cartItem.update({
            where: { id: existingItem.id },
            data: { quantity: existingItem.quantity + (item.quantity || 1) },
          });
        } else {
          await this.prisma.cartItem.create({
            data: { cartId: cart.id, productId: Number(item.productId), quantity: item.quantity || 1 },
          });
        }
      }
    }
    // Fetch updated cart
    const updatedCart = await this.prisma.cart.findFirst({ where: { userId: Number(userId) }, include: { items: true } });
    // Update cache
    const key = this.getCartKey(userId);
    // Set cache with expiration (1 hour)
    await this.redisClient.set(key, JSON.stringify(updatedCart.items), { EX: 3600 });
    return { userId, merged: true, items: updatedCart.items };
  }

  async reduceItem(userId: string, productId: number, quantity: number = 1) {
    // Write to DB: reduce quantity or remove item
    const cart = await this.prisma.cart.findFirst({ where: { userId: Number(userId) }, include: { items: true } });
    if (!cart) return { userId, items: [] };
    const item = cart.items.find(i => i.productId === productId);
    if (item) {
      if (item.quantity > quantity) {
        await this.prisma.cartItem.update({ where: { id: item.id }, data: { quantity: item.quantity - quantity } });
      } else {
        await this.prisma.cartItem.delete({ where: { id: item.id } });
      }
    }
    // Fetch updated cart
    const updatedCart = await this.prisma.cart.findFirst({ where: { userId: Number(userId) }, include: { items: true } });
    // Update cache
    const key = this.getCartKey(userId);
    // Set cache with expiration (1 hour)
    await this.redisClient.set(key, JSON.stringify(updatedCart ? updatedCart.items : []), { EX: 3600 });
    return { userId, items: updatedCart ? updatedCart.items : [] };
  }

  async removeItem(userId: string, productId: number) {
    // Write to DB: remove item
    const cart = await this.prisma.cart.findFirst({ where: { userId: Number(userId) }, include: { items: true } });
    if (!cart) return { userId, items: [] };
    const item = cart.items.find(i => i.productId === productId);
    if (item) {
      await this.prisma.cartItem.delete({ where: { id: item.id } });
    }
    // Fetch updated cart
    const updatedCart = await this.prisma.cart.findFirst({ where: { userId: Number(userId) }, include: { items: true } });
    // Update cache
    const key = this.getCartKey(userId);
    // Set cache with expiration (1 hour)
    await this.redisClient.set(key, JSON.stringify(updatedCart ? updatedCart.items : []), { EX: 3600 });
    return { userId, items: updatedCart ? updatedCart.items : [] };
  }
}

// ...existing code...
// ...existing code...
import { Injectable, BadRequestException } from '@nestjs/common';
import { CartRepository } from './repository/cart.repository';
import { AddCartItemDto } from './dto/add-cart-item.dto';
import { MergeCartDto } from './dto/merge-cart.dto';
import { PrismaService } from 'prisma/prisma.service';

@Injectable()
export class CartService {
  constructor(
    private readonly cartRepository: CartRepository,
    private readonly prisma: PrismaService,
  ) {}

  async addItem(userId: string, dto: AddCartItemDto) {
    // Verify product exists
    const product = await this.prisma.product.findUnique({ where: { id: Number(dto.productId) } });
    if (!product) {
      throw new BadRequestException('Invalid productId');
    }
    return this.cartRepository.addItem(userId, dto);
  }

  async getCart(userId: string) {
    return this.cartRepository.getCart(userId);
  }

  async mergeCart(userId: string, dto: MergeCartDto) {
    return this.cartRepository.mergeCart(userId, dto);
  }

  async reduceItem(userId: string, productId: number, quantity: number = 1) {
    return this.cartRepository.reduceItem(userId, productId, quantity);
  }

  async removeItem(userId: string, productId: number) {
    return this.cartRepository.removeItem(userId, productId);
  }
}

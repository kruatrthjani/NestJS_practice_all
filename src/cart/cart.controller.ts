import { Controller, Post, Get, Put, Body, Request, Param, Patch, Delete } from '@nestjs/common';
import { CartService } from './cart.service';
import { AddCartItemDto } from './dto/add-cart-item.dto';
import { MergeCartDto } from './dto/merge-cart.dto';

@Controller('v1/cart')
export class CartController {
  constructor(private readonly cartService: CartService) {}
  @Patch('reduce/:productId')
  reduceItem(@Request() req, @Param('productId') productId: string, @Body('quantity') quantity: number) {
    return this.cartService.reduceItem(req.user?.id, Number(productId), quantity);
  }

  @Delete('remove/:productId')
  removeItem(@Request() req, @Param('productId') productId: string) {
    return this.cartService.removeItem(req.user?.id, Number(productId));
  }

  @Post()
  addItem(@Request() req, @Body() dto: AddCartItemDto) {
    return this.cartService.addItem(req.user?.id, dto);
  }

  @Get()
  getCart(@Request() req) {
    return this.cartService.getCart(req.user?.id);
  }

  @Put('merge')
  mergeCart(@Request() req, @Body() dto: MergeCartDto) {
    return this.cartService.mergeCart(req.user?.id, dto);
  }
}

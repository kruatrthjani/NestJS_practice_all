import { IsNotEmpty, IsString, IsNumber } from 'class-validator';

export class CreateProductDto {
  @IsString()
  @IsNotEmpty()
  readonly name: string;

  @IsString()
  readonly description?: string;

  @IsNumber()
  @IsNotEmpty()
  readonly price: number;
}

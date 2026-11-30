import { IsString, IsOptional, Length } from 'class-validator';

export class ResubmitKycDto {
  @IsString()
  @IsOptional()
  businessName?: string;

  @IsString()
  @IsOptional()
  @Length(10, 10, { message: 'PAN Number must be exactly 10 characters' })
  panNumber?: string;

  @IsString()
  @IsOptional()
  @Length(15, 15, { message: 'GSTIN must be exactly 15 characters' })
  gstin?: string;
}

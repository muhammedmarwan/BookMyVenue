import { IsString, IsNotEmpty, Length, Matches } from 'class-validator';

export class LinkBankAccountDto {
  @IsString()
  @IsNotEmpty()
  @Matches(/^\d{9,18}$/, { message: 'Account number must be 9-18 digits' })
  accountNumber: string;

  @IsString()
  @IsNotEmpty()
  @Matches(/^[A-Z]{4}0[A-Z0-9]{6}$/, { message: 'Invalid IFSC format (e.g., SBIN0001234)' })
  ifscCode: string;

  @IsString()
  @IsNotEmpty()
  beneficiaryName: string;
}

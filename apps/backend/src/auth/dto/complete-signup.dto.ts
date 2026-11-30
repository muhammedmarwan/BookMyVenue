import { IsEmail, IsString, MinLength, IsOptional, IsDateString, Matches } from 'class-validator';

export class CompleteSignupDto {
  @IsEmail()
  email: string;

  @IsString()
  @MinLength(2)
  firstName: string;

  @IsString()
  @MinLength(2)
  lastName: string;

  @IsString()
  @MinLength(6)
  password: string;

  @IsString()
  @Matches(/^\+?[1-9]\d{1,14}$/, { message: 'Invalid phone number format' })
  phone: string;

  @IsOptional()
  @IsDateString()
  dob?: string;
}

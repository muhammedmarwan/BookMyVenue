import { IsEmail } from 'class-validator';

export class ContinueDto {
  @IsEmail()
  email: string;
}

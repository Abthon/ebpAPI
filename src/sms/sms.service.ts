import { CreateSmDto } from './dto/create-sm.dto';
import { UpdateSmDto } from './dto/update-sm.dto';
import { ConfigService } from '@nestjs/config';
import { HttpService } from '@nestjs/axios';
import { Injectable, NotFoundException } from '@nestjs/common';
import { LoggerService } from 'src/logger/logger.service';


@Injectable()
export class SmsService {

  private readonly URL: string;
  private readonly from: number;
  constructor(
    private readonly logger: LoggerService,
    private readonly httpService: HttpService,
    private readonly configService: ConfigService
  ){

    this.URL = this.configService.getOrThrow<string>('SMS_SERVER');
    this.from = this.configService.getOrThrow<number>('SMS_FROM');
  }

  async sendOTP(phoneNumber: string, otp: string): Promise<void> {
    const message = `${otp} is your OTP code`;
    this.logger.log(`Sending OTP SMS to ${phoneNumber}`);
    if (!this.URL) {
      this.logger.error('SMS is not configured');
      throw new NotFoundException('Error sending SMS');
    }

    try {
      const response = await this.httpService.axiosRef.get(this.URL, {
        params: {
          body: message,
          phoneNumber,
          from: this.from,
        },
      });
      this.logger.log(`OTP SMS sent to ${phoneNumber}`);
      return response.data;
    } catch (error) {
      this.logger.error(`Failed to send SMS: ${error.message}`);
      throw new Error('Failed to send SMS');
    }
  }
}

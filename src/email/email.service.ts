import { MailerService } from '@nestjs-modules/mailer';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { LoggerService } from 'src/logger/logger.service';

@Injectable()
export class EmailService {

    constructor(
        private readonly mailerService: MailerService,
        private readonly configService: ConfigService,
        private logger: LoggerService,
    ) {}  

    private _msToMinutes(ms: number): number {
        return Math.floor(ms / 60000); // 1 minute = 60000 milliseconds
      }    

    async sendOtpEmail(data: { email: string; name: string; otp: string }) {  
        try {
            const { email, name, otp } = data;  
            const subject = `Your OTP Code for ${this.configService.getOrThrow<string>('APP_NAME')}`;  
            await this.mailerService.sendMail({  
            to: email,
            subject,  
            template: './otp',
            context: {  
                name,  
                otp,  
                expiration: this._msToMinutes(this.configService.getOrThrow<number>('OTP_EXPIRATION')),  
                APPNAME: this.configService.getOrThrow<string>('APP_NAME'),  
            },  
            });  
            this.logger.log(`OTP email sent to ${email}`);
        } catch (error) {
            this.logger.error(`Failed to send OTP email to ${data.email}`, error.stack);
            throw error;
        }
    }
}

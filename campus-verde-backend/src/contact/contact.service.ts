import { Injectable } from '@nestjs/common';
import { MailService } from '../mail/mail.service';
import { SendContactDto } from './dto/send-contact.dto';

@Injectable()
export class ContactService {
    constructor(
        private readonly mailService: MailService,
    ) {}

    async sendContact(dto: SendContactDto): Promise<void> {
        await this.mailService.sendContactEmail(dto);
    }
}
import { Body, Controller, Post } from '@nestjs/common';
import { ContactService } from './contact.service';
import { SendContactDto } from './dto/send-contact.dto';

@Controller('contact')
export class ContactController {
  constructor(
    private readonly contactService: ContactService,
  ) {}

  @Post()
  async sendContact(@Body() dto: SendContactDto) {
    await this.contactService.sendContact(dto);

    return {
      message: 'Sua mensagem foi enviada com sucesso! Entraremos em contato em breve.',
    };
  }
}
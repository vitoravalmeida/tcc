import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';

interface ContactEmailData {
    name: string;
    email: string;
    subject: string;
    message: string;
}

@Injectable()
export class MailService {
    constructor(
        private readonly configService: ConfigService,
    ) { }

    private createTransporter() {
        return nodemailer.createTransport({
            host: 'smtp.gmail.com',
            port: 465,
            secure: true,
            auth: {
                user: this.configService.getOrThrow<string>('SMTP_USER'),
                pass: this.configService.getOrThrow<string>('SMTP_PASSWORD'),
            },
        });
    }

    async sendActivationCode(email: string, code: string): Promise<void> {
        const transporter = this.createTransporter();

        await transporter.sendMail({
            from: {
                name: 'Campus Verde',
                address: this.configService.getOrThrow<string>('SMTP_FROM'),
            },
            to: email,
            subject: 'Campus Verde - Ativação de Conta',
            text: `Sua conta foi criada com sucesso! Para ativá-la, utilize o seguinte código de ativação: ${code}. Ele expirará em 15 minutos. Caso não tenha solicitado a criação de uma conta, por favor ignore este e-mail.`,
        });
    }
    async sendContactEmail(data: ContactEmailData): Promise<void> {
        const transporter = this.createTransporter();

        await transporter.sendMail({
            from: {
                name: 'Campus Verde',
                address: this.configService.getOrThrow<string>('SMTP_FROM'),
            },
            to: this.configService.getOrThrow<string>('CONTACT_EMAIL'),
            replyTo: {
                name: data.name,
                address: data.email,
            },
            subject: `Campus Verde - ${data.subject}`,
            text: `
                    Nova mensagem de contato recebida:

                    Nome: ${data.name}
                    Email: ${data.email}
                    Assunto: ${data.subject}

                    Mnensagem:
                    ${data.message}
                                `,
        });
    }
}
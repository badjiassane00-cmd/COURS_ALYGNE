import nodemailer, { type Transporter } from 'nodemailer'
import { env } from '../../config/env.js'
import { logger } from '../../config/logger.js'

export interface MailRecipient {
  name: string
  email: string
}

export interface IMailService {
  sendEmailVerification(user: MailRecipient, token: string): Promise<void>
  sendPasswordReset(user: MailRecipient, token: string): Promise<void>
}

export class LogMailService implements IMailService {
  async sendEmailVerification(user: MailRecipient, token: string): Promise<void> {
    const link = `${env.FRONTEND_URL}/verify-email?token=${encodeURIComponent(token)}`
    logger.info({ email: user.email, link }, '[MAIL LOG] Vérification de l’adresse email')
  }

  async sendPasswordReset(user: MailRecipient, token: string): Promise<void> {
    const link = `${env.FRONTEND_URL}/reset-password?token=${encodeURIComponent(token)}`
    logger.info({ email: user.email, link }, '[MAIL LOG] Réinitialisation du mot de passe')
  }
}

export class SmtpMailService implements IMailService {
  private readonly transporter: Transporter

  constructor() {
    this.transporter = nodemailer.createTransport({
      host: env.MAIL_HOST,
      port: env.MAIL_PORT,
      secure: env.MAIL_SECURE,
      ...(env.MAIL_USER
        ? { auth: { user: env.MAIL_USER, pass: env.MAIL_PASSWORD ?? '' } }
        : {}),
    })
  }

  async sendEmailVerification(user: MailRecipient, token: string): Promise<void> {
    const link = `${env.FRONTEND_URL}/verify-email?token=${encodeURIComponent(token)}`
    await this.transporter.sendMail({
      from: env.MAIL_FROM,
      to: user.email,
      subject: 'Vérifiez votre adresse email',
      text: `Bonjour ${user.name}, vérifiez votre adresse : ${link}`,
      html: `<p>Bonjour <strong>${escapeHtml(user.name)}</strong>,</p><p><a href="${link}">Vérifier mon adresse</a></p>`,
    })
  }

  async sendPasswordReset(user: MailRecipient, token: string): Promise<void> {
    const link = `${env.FRONTEND_URL}/reset-password?token=${encodeURIComponent(token)}`
    await this.transporter.sendMail({
      from: env.MAIL_FROM,
      to: user.email,
      subject: 'Réinitialisez votre mot de passe',
      text: `Bonjour ${user.name}, réinitialisez votre mot de passe : ${link}`,
      html: `<p>Bonjour <strong>${escapeHtml(user.name)}</strong>,</p><p><a href="${link}">Réinitialiser mon mot de passe</a></p>`,
    })
  }
}

/** Sends transactional email through Brevo's HTTPS API (works on Render Free). */
export class BrevoMailService implements IMailService {
  async sendEmailVerification(user: MailRecipient, token: string): Promise<void> {
    const link = `${env.FRONTEND_URL}/verify-email?token=${encodeURIComponent(token)}`
    await this.send({
      to: user,
      subject: 'Vérifiez votre adresse email',
      text: `Bonjour ${user.name}, vérifiez votre adresse : ${link}`,
      html: `<p>Bonjour <strong>${escapeHtml(user.name)}</strong>,</p><p><a href="${link}">Vérifier mon adresse</a></p>`,
    })
  }

  async sendPasswordReset(user: MailRecipient, token: string): Promise<void> {
    const link = `${env.FRONTEND_URL}/reset-password?token=${encodeURIComponent(token)}`
    await this.send({
      to: user,
      subject: 'Réinitialisez votre mot de passe',
      text: `Bonjour ${user.name}, réinitialisez votre mot de passe : ${link}`,
      html: `<p>Bonjour <strong>${escapeHtml(user.name)}</strong>,</p><p><a href="${link}">Réinitialiser mon mot de passe</a></p>`,
    })
  }

  private async send(message: {
    to: MailRecipient
    subject: string
    text: string
    html: string
  }): Promise<void> {
    if (!env.BREVO_API_KEY) throw new Error('BREVO_API_KEY est absente.')
    const sender = parseSender(env.MAIL_FROM)
    const response = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: {
        accept: 'application/json',
        'api-key': env.BREVO_API_KEY,
        'content-type': 'application/json',
      },
      body: JSON.stringify({
        sender,
        to: [{ email: message.to.email, name: message.to.name }],
        subject: message.subject,
        textContent: message.text,
        htmlContent: message.html,
      }),
      signal: AbortSignal.timeout(15_000),
    })

    if (!response.ok) {
      // Provider response is deliberately not logged: it can contain recipient data.
      logger.error({ status: response.status }, 'Brevo a refusé l’envoi du courriel transactionnel')
      throw new Error(`Échec de l’envoi Brevo (HTTP ${response.status}).`)
    }
  }
}

function parseSender(value: string): { name: string; email: string } {
  const match = value.match(/^\s*(.*?)\s*<([^<>\s]+)>\s*$/)
  if (match) return { name: match[1] || match[2]!, email: match[2]! }
  return { name: value, email: value }
}

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (character) => {
    const entities: Record<string, string> = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#039;',
    }
    return entities[character] ?? character
  })
}

export function createMailService(): IMailService {
  if (env.MAIL_DRIVER === 'smtp') return new SmtpMailService()
  if (env.MAIL_DRIVER === 'brevo') return new BrevoMailService()
  return new LogMailService()
}

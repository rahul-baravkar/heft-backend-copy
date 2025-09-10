import Mailgen from 'mailgen'
import { ENV } from '../../config/index.js'

class MailgenService {
  constructor() {
    this.mailGenerator = new Mailgen({
      theme: 'default',
      product: {
        name: ENV.APP_NAME,
        link: ENV.FRONTEND_URL,
        logo: ENV.APP_LOGO,
      },
    })
  }

  generateEmail(params) {
    const { name, intro, actionText, actionLink, actionInstructions, outro } =
      params
    const email = {
      body: {
        name: name || '',
        intro: intro || '',
        action:
          actionText && actionLink
            ? {
                instructions: actionInstructions || '',
                button: {
                  color: '#007BFF',
                  text: actionText || '',
                  link: actionLink || '',
                },
              }
            : null,
        outro: outro || '',
      },
    }

    return {
      emailHTML: this.mailGenerator.generate(email),
      emailText: this.mailGenerator.generatePlaintext(email),
    }
  }

  verificationEmailHTML({ name, link }) {
    return this.generateEmail({
      name,
      intro: `Welcome to ${ENV.APP_NAME}! We're thrilled to have you join us.`,
      actionInstructions: `To start using ${ENV.APP_NAME}, please confirm your email address by clicking the button below.`,
      actionText: 'Verify Email',
      actionLink: link,
      outro: `Need help? Just reply to this email — we're here for you.`,
    })
  }

  resetPasswordEmailHTML({ name, link }) {
    return this.generateEmail({
      name,
      intro: `We received a request to reset your ${ENV.APP_NAME} account password.`,
      actionInstructions: `Click the button below to reset your password. This link will expire in 1 hour.`,
      actionText: 'Reset Password',
      actionLink: link,
      outro: `Didn't request this? You can safely ignore this email.`,
    })
  }

  contactEmailHTML({ contact }) {
    const { firstName, lastName, email, message, interestArea } = contact

    const emailContent = {
      body: {
        intro: `📬 New contact submission received on ${ENV.APP_NAME}.`,
        table: {
          data: [
            {
              'First Name': firstName || 'N/A',
              'Last Name': lastName || 'N/A',
              Email: email || 'N/A',
              'Interest Area': interestArea || 'N/A',
              Message: message || 'No message provided',
            },
          ],
          columns: {
            customWidth: {
              'First Name': '10%',
              'Last Name': '10%',
              Email: '20%',
              'Interest Area': '20%',
              Message: '40%',
            },
            customAlignment: {
              'First Name': 'left',
              'Last Name': 'left',
              Email: 'left',
              'Interest Area': 'left',
              Message: 'left',
            },
          },
        },
        outro: `You can follow up with the user directly. This is an automated message.`,
      },
    }

    return {
      emailHTML: this.mailGenerator.generate(emailContent),
      emailText: this.mailGenerator.generatePlaintext(emailContent),
    }
  }
}

export default MailgenService

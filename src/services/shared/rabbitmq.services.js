import amqplib from 'amqplib'
import ENV from '../../config/env.js'

class RabbitMQService {
  constructor() {
    this.connection = null
    this.channel = null

    this.url = {
      protocol: 'amqps',
      hostname: ENV.RABBITMQ_HOST,
      port: Number(ENV.RABBITMQ_PORT),
      username: ENV.RABBITMQ_USERNAME,
      password: ENV.RABBITMQ_PASSWORD,
      vhost: ENV.RABBITMQ_VHOST,
    }
  }

  async connect() {
    this.connection = await amqplib.connect(this.url)
    this.channel = await this.connection.createChannel()
  }

  async publish(payload) {
    if (!this.channel) await this.connect()

    const body = Buffer.from(JSON.stringify(payload))

    this.channel.publish(ENV.RABBITMQ_EXCHANGE, ENV.RABBITMQ_MAIN_QUEUE, body, {
      contentType: 'application/json',
      deliveryMode: 2,
    })
  }

  async close() {
    await this.channel?.close()
    await this.connection?.close()
  }
}

const RabbitMQServiceInstance = new RabbitMQService()

export default RabbitMQServiceInstance

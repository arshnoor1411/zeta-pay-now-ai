import {
  Injectable,
  OnModuleInit,
  OnModuleDestroy,
  Logger,
} from '@nestjs/common';
import { applicationConfig } from 'config/application-config';
import { Kafka, Producer, Consumer, EachMessagePayload } from 'kafkajs';

@Injectable()
export class KafkaService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(KafkaService.name);
  private producer: Producer;
  private consumer: Consumer;

  private kafka = new Kafka({
    clientId: 'zeta-pay-now',
    brokers: [applicationConfig.kafka.host || 'kafka:9092'],
  });

  async onModuleInit() {
    this.producer = this.kafka.producer();
    await this.producer.connect();

    this.consumer = this.kafka.consumer({ groupId: 'zeta-pay-now' });
    await this.consumer.connect();

    this.logger.log('Kafka producer and consumer connected');
  }

  async onModuleDestroy() {
    await this.producer.disconnect();
    await this.consumer.disconnect();
    this.logger.log('Kafka producer and consumer disconnected');
  }

  async send(topic: string, message: any) {
    try {
      //   await this.producer.connect([topic]);

      await this.producer.send({
        topic,
        messages: [
          { key: message.requestId || null, value: JSON.stringify(message) },
        ],
      });

      this.logger.log(
        `Message sent to topic ${topic}: ${JSON.stringify(message)}`,
      );
    } catch (err) {
      this.logger.error(`Failed to send message to ${topic}`, err.stack);
      throw err;
    }
  }

  async subscribe(
    topic: string,
    handler: (message: EachMessagePayload) => Promise<void>,
  ) {
    await this.consumer.subscribe({ topic, fromBeginning: true });
    await this.consumer.run({
      eachMessage: async (payload) => {
        try {
          await handler(payload);
        } catch (err) {
          this.logger.error(`Error handling message from ${topic}`, err.stack);
        }
      },
    });

    this.logger.log(`Subscribed to topic ${topic}`);
  }
}

import {
  Injectable,
  InternalServerErrorException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Groq from 'groq-sdk';

@Injectable()
export class GroqService {
  private readonly client: Groq;
  private readonly model: string;

  constructor(private readonly configService: ConfigService) {
    const apiKey = this.configService.get<string>('GROQ_API_KEY');

    if (!apiKey) {
      throw new InternalServerErrorException(
        'Falta GROQ_API_KEY en el archivo .env',
      );
    }

    this.model =
      this.configService.get<string>('GROQ_MODEL') ??
      'openai/gpt-oss-20b';

    this.client = new Groq({
      apiKey,
    });
  }

  async structuredCompletion<T>(
    schemaName: string,
    schema: Record<string, unknown>,
    systemPrompt: string,
    userPrompt: string,
  ): Promise<T> {
    try {
      const completion =
        await this.client.chat.completions.create({
          model: this.model,
          temperature: 0.2,
          messages: [
            {
              role: 'system',
              content: systemPrompt,
            },
            {
              role: 'user',
              content: userPrompt,
            },
          ],
          response_format: {
            type: 'json_schema',
            json_schema: {
              name: schemaName,
              strict: true,
              schema,
            },
          },
        });

      const content =
        completion.choices[0]?.message?.content;

      if (!content) {
        throw new Error('Groq devolvió una respuesta vacía');
      }

      return JSON.parse(content) as T;
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : 'Error desconocido';

      throw new InternalServerErrorException(
        `Error al consultar Groq: ${message}`,
      );
    }
  }
}

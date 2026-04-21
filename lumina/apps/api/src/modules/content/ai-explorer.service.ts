import { Injectable, NotFoundException } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import Anthropic from '@anthropic-ai/sdk'
import { PrismaService } from '../../shared/prisma/prisma.service'

const AI_MODES: Record<string, string> = {
  teacher: 'Explain this clearly for someone encountering it for the first time. Use simple language and relatable examples.',
  analyst: 'Break down the incentives, patterns, and second-order implications. What is really happening beneath the surface?',
  skeptic: 'What are the strongest objections? What evidence contradicts the main claim? What might people be getting wrong?',
  historian: 'Provide historical context. Has something like this happened before? What lessons does history offer?',
  psychologist: 'Explain the human behavior and psychological dynamics at play. What biases, motivations, or cognitive patterns are relevant?',
  strategist: 'What are the practical implications? What should someone actually do or think differently based on this?',
  debate: 'Steelman the strongest possible counterargument. Make the opposing case as compellingly as possible.',
  coach: 'What is the single most actionable takeaway for improving one\'s daily life or decisions?',
}

@Injectable()
export class AiExplorerService {
  private readonly anthropic: Anthropic

  constructor(
    private readonly prisma: PrismaService,
    config: ConfigService
  ) {
    this.anthropic = new Anthropic({ apiKey: config.getOrThrow('ANTHROPIC_API_KEY') })
  }

  async *explore(contentId: string, query: string, mode: string): AsyncGenerator<string> {
    const item = await this.prisma.contentItem.findUnique({
      where: { id: contentId, publishState: 'published' },
      select: { title: true, summary: true, layers: true },
    })
    if (!item) throw new NotFoundException('Content not found')

    const modeInstruction = AI_MODES[mode] ?? AI_MODES.teacher
    const layers = (item.layers as any[]) ?? []
    const deepDiveLayer = layers.find((l: any) => l.layer === 4)
    const context = deepDiveLayer?.content
      ? JSON.stringify(deepDiveLayer.content).slice(0, 2000)
      : item.summary

    const stream = this.anthropic.messages.stream({
      model: 'claude-haiku-4-5-20251001',
      max_tokens: 400,
      system: `You are a thoughtful insight guide. ${modeInstruction} Be concise, specific, and intellectually honest. Max 3 short paragraphs. Do not use bullet points.`,
      messages: [
        {
          role: 'user',
          content: `Topic: "${item.title}"\n\nContext: ${context}\n\nUser asks: ${query}`,
        },
      ],
    })

    for await (const chunk of stream) {
      if (
        chunk.type === 'content_block_delta' &&
        chunk.delta.type === 'text_delta'
      ) {
        yield chunk.delta.text
      }
    }
  }
}

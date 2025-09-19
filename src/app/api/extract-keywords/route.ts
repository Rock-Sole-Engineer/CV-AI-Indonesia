import { NextRequest, NextResponse } from 'next/server';
import { aiService } from '@/lib/ai-service';

// Types untuk request
interface ExtractKeywordsRequest {
    text: string;
    maxKeywords?: number;
}

// Types untuk response
interface ExtractKeywordsResponse {
    success: boolean;
    data?: {
        keywords: string[];
        totalWords: number;
        processingTime: number;
    };
    error?: string;
}

export async function POST(request: NextRequest): Promise<NextResponse<ExtractKeywordsResponse>> {
    const startTime = Date.now();

    try {
        const body: ExtractKeywordsRequest = await request.json();

        // Validate input
        if (!body.text || typeof body.text !== 'string') {
            return NextResponse.json(
                {
                    success: false,
                    error: 'Text field is required and must be a string'
                },
                { status: 400 }
            );
        }

        if (body.text.trim().length === 0) {
            return NextResponse.json(
                {
                    success: false,
                    error: 'Text cannot be empty'
                },
                { status: 400 }
            );
        }

        // Extract keywords
        const keywords = aiService.extractKeywords(body.text);
        const maxKeywords = body.maxKeywords || 20;
        const limitedKeywords = keywords.slice(0, maxKeywords);

        const processingTime = Date.now() - startTime;

        console.log(`🔍 Extracted ${limitedKeywords.length} keywords in ${processingTime}ms`);

        return NextResponse.json({
            success: true,
            data: {
                keywords: limitedKeywords,
                totalWords: body.text.split(' ').length,
                processingTime
            }
        });

    } catch (error) {
        console.error('❌ Keyword extraction failed:', error);

        return NextResponse.json(
            {
                success: false,
                error: error instanceof Error ? error.message : 'Failed to extract keywords'
            },
            { status: 500 }
        );
    }
}
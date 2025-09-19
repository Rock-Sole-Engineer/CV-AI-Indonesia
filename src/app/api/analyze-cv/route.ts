import { NextRequest, NextResponse} from "next/server";
import { aiService, CVData, JobDescription } from "@/lib/ai-service";

//Type untuk request body
interface AnalyzeCVRequest {
    cvData: CVData;
    jobDescription: JobDescription;
}

//Types untuk response
interface AnalyzeCVResponse {
    success: boolean;
    data?: {
        overallScore: number;
        breakdown: {
            keywords: number;
            skills: number;
            experience: number;
            education: number;
            format: number;
        };
        suggestions: string[];
        matchedSkills: string[];
        missingSkills: string[];
        semanticSimilarity: number;
        processingTime: number;
    };
    error?: string;
}

export async function POST(request: NextRequest): Promise<NextResponse<AnalyzeCVResponse>> {
    const startTime = Date.now();

    try {
        // Parse request body
        const body: AnalyzeCVRequest = await request.json();

        // Validate request data
        if (!body.cvData || !body.jobDescription) {
            return NextResponse.json(
                {
                    success: false,
                    error: 'Missing required fields: cvData and jobDescription'
                },
                { status: 400 }
            );
        }

        // Validate CV data structure
        const { cvData, jobDescription } = body;

        if (!cvData.personalInfo || !cvData.personalInfo.name || !cvData.personalInfo.email) {
            return NextResponse.json(
                {
                    success: false,
                    error: 'CV data must include personalInfo with name and email'
                },
                { status: 400 }
            );
        }

        if (!jobDescription.title || !jobDescription.description) {
            return NextResponse.json(
                {
                    success: false,
                    error: 'Job description must include title and description'
                },
                { status: 400 }
            );
        }

        console.log('🤖 Starting CV analysis...');
        console.log(`📄 CV for: ${cvData.personalInfo.name}`);
        console.log(`💼 Job: ${jobDescription.title} at ${jobDescription.company}`);

        // Perform AI analysis
        const analysisResult = await aiService.analyzeCV(cvData, jobDescription);

        const processingTime = Date.now() - startTime;
        console.log(`✅ Analysis completed in ${processingTime}ms`);
        console.log(`📊 Overall Score: ${analysisResult.overallScore}/100`);

        // Return successful response
        return NextResponse.json({
            success: true,
            data: {
                ...analysisResult,
                processingTime
            }
        });

    } catch (error) {
        console.error('❌ CV Analysis failed:', error);

        const processingTime = Date.now() - startTime;

        return NextResponse.json(
            {
                success: false,
                error: error instanceof Error ? error.message : 'Internal server error during CV analysis'
            },
            { status: 500 }
        );
    }
}

// GET endpoint untuk health check
export async function GET(): Promise<NextResponse<{ status: string; timestamp: string }>> {
    return NextResponse.json({
        status: 'CV Analysis API is running',
        timestamp: new Date().toISOString()
    });
}
import {pipeline, Pipeline} from "@xenova/transformers";
// Import natural with dynamic import for Next.js compatibility
// import natural from "natural";

// Types for progress callback
interface ProgressInfo {
  progress: number;
  loaded: number;
  total?: number;
}

// Types for TF-IDF term
interface TFIDFTerm {
  term: string;
  tfidf: number;
}

//Types Untuk AI Service
export interface CVData {
    personalInfo: {
        name: string;
        email: string;
        phone: string;
        location: string;
    };
    experience: Array<{
        company: string;
        position: string;
        duration: string;
        description: string;
    }>;
    education: Array<{
        institution: string;
        degree: string;
        year: string;
    }>;
    skills: string[];
    languages: string[];
}

export interface JobDescription {
    title: string;
    company: string;
    description: string;
    requirements: string;
    location: string;
}

export interface AnalysisResult {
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
}

// Custom TF-IDF implementation to replace natural.js
class SimpleTfIdf {
    private documents: string[] = [];
    private vocabulary: Set<string> = new Set();
    private termFreq: Map<string, Map<string, number>> = new Map();
    private docFreq: Map<string, number> = new Map();

    addDocument(text: string) {
        const tokens = this.tokenize(text.toLowerCase());
        this.documents.push(text);
        const docIndex = this.documents.length - 1;
        const tf = new Map<string, number>();

        // Calculate term frequency
        tokens.forEach(token => {
            this.vocabulary.add(token);
            tf.set(token, (tf.get(token) || 0) + 1);
            this.docFreq.set(token, (this.docFreq.get(token) || 0) + 1);
        });

        this.termFreq.set(docIndex.toString(), tf);
    }

    listTerms(docIndex: number): Array<{term: string; tfidf: number}> {
        const terms: Array<{term: string; tfidf: number}> = [];
        const tf = this.termFreq.get(docIndex.toString());
        if (!tf) return terms;

        const totalDocs = this.documents.length;

        tf.forEach((freq, term) => {
            const tf_score = freq / Math.max(...tf.values());
            const df = this.docFreq.get(term) || 1;
            const idf = Math.log(totalDocs / df);
            const tfidf = tf_score * idf;
            
            terms.push({ term, tfidf });
        });

        return terms.sort((a, b) => b.tfidf - a.tfidf);
    }

    private tokenize(text: string): string[] {
        return text
            .toLowerCase()
            .replace(/[^a-z0-9\s]/g, ' ')
            .split(/\s+/)
            .filter(token => token.length > 2);
    }
}

export class LocalAIService {
    private embedder: Pipeline | null = null;
    private tfidf: SimpleTfIdf | null = null;
    private isLoaded: boolean = false;

    constructor() {
        this.tfidf = new SimpleTfIdf();
    }

    //Mulai Model AI (Jalan di Browser)
    async init(): Promise<void> {
        if (this.isLoaded) return;

        try {
            console.log('🤖 Loading AI models...');
            console.log('⚠️  This may take a few minutes on first load...');

            // Try to load the model with timeout
            const loadWithTimeout = Promise.race([
                pipeline(
                    'feature-extraction',
                    'Xenova/all-MiniLM-L6-v2',
                    {
                        progress_callback: (progress: ProgressInfo) => {
                            console.log(`Loading model: ${Math.round(progress.progress * 100)}%`);
                        },
                        revision: 'main'
                    }
                ),
                new Promise((_, reject) => 
                    setTimeout(() => reject(new Error('Model loading timeout')), 60000)
                )
            ]);

            this.embedder = await loadWithTimeout as Pipeline;
            this.isLoaded = true;
            console.log('✅ AI models loaded successfully!');
            
        } catch (error) {
            console.error('❌ Failed to load AI models:', error);
            console.log('🔄 Falling back to basic analysis without AI embeddings...');
            
            // Set as loaded but without embedder for fallback mode
            this.isLoaded = true;
            this.embedder = null;
        }
    }

    //Fungsi utama analisis cv
    async analyzeCV(cvData: CVData, jobDescription: JobDescription): Promise<AnalysisResult & { aiMode: string }> {
        await this.init();

        const aiMode = this.embedder ? 'AI-Powered' : 'Basic Analysis';
        console.log(`🤖 Running ${aiMode} mode...`);

        const cvText = this.cvToText(cvData);
        const jobText = `${jobDescription.title} ${jobDescription.description} ${jobDescription.requirements}`;

        // 1. Calculate semantic similarity
        const semanticScore = await this.calculateSemanticSimilarity(cvText, jobText);

        // 2. Keyword matching using TF-IDF
        const keywordScore = this.calculateKeywordScore(cvText, jobText);

        // 3. Skills analysis
        const skillsAnalysis = this.analyzeSkills(cvData.skills, jobDescription.requirements);

        // 4. Experience matching
        const experienceScore = this.calculateExperienceScore(cvData.experience, jobDescription);

        // 5. Education relevance
        const educationScore = this.calculateEducationScore(cvData.education, jobDescription);

        // 6. Format and structure score
        const formatScore = this.calculateFormatScore(cvData);

        // Combine scores with weights
        const breakdown = {
            keywords: Math.round(keywordScore * 0.3),
            skills: Math.round(skillsAnalysis.score * 0.25),
            experience: Math.round(experienceScore * 0.2),
            education: Math.round(educationScore * 0.15),
            format: Math.round(formatScore * 0.1)
        };

        const overallScore = Object.values(breakdown).reduce((sum, score) => sum + score, 0);

        // Generate improvement suggestions
        const suggestions = this.generateSuggestions(breakdown, skillsAnalysis, cvData);

        return {
            overallScore: Math.min(overallScore, 100),
            breakdown,
            suggestions,
            matchedSkills: skillsAnalysis.matched,
            missingSkills: skillsAnalysis.missing,
            semanticSimilarity: Math.round(semanticScore * 100),
            aiMode
        };
    }

    // Convert CV data to searchable text
    private cvToText(cvData: CVData): string {
        const parts = [
            cvData.personalInfo.name,
            cvData.experience.map(exp => `${exp.position} ${exp.company} ${exp.description}`).join(' '),
            cvData.education.map(edu => `${edu.degree} ${edu.institution}`).join(' '),
            cvData.skills.join(' '),
            cvData.languages.join(' ')
        ];

        return parts.join(' ').toLowerCase();
    }

    private async calculateSemanticSimilarity(cvText: string, jobText: string): Promise<number> {
        if (!this.embedder) {
            console.log('📊 Using basic text similarity (AI model not available)');
            // Fallback: Basic text similarity using keyword overlap
            return this.calculateBasicTextSimilarity(cvText, jobText);
        }

        try {
            console.log('🧠 Calculating AI-powered semantic similarity...');
            const [cvEmbedding, jobEmbedding] = await Promise.all([
                this.embedder(cvText),
                this.embedder(jobText)
            ]);

            return this.cosineSimilarity(cvEmbedding.data, jobEmbedding.data);
        } catch (error) {
            console.warn('❌ Semantic similarity calculation failed, using fallback:', error);
            return this.calculateBasicTextSimilarity(cvText, jobText);
        }
    }

    // Fallback method for text similarity when AI model is not available
    private calculateBasicTextSimilarity(text1: string, text2: string): number {
        const tokens1 = this.tokenize(text1);
        const tokens2 = this.tokenize(text2);
        
        const set1 = new Set(tokens1);
        const set2 = new Set(tokens2);
        
        const intersection = new Set([...set1].filter(x => set2.has(x)));
        const union = new Set([...set1, ...set2]);
        
        // Jaccard similarity coefficient
        return union.size > 0 ? intersection.size / union.size : 0;
    }

    // Cosine similarity calculation
    private cosineSimilarity(vecA: number[], vecB: number[]): number {
        const dotProduct = vecA.reduce((sum, a, i) => sum + a * vecB[i], 0);
        const magnitudeA = Math.sqrt(vecA.reduce((sum, a) => sum + a * a, 0));
        const magnitudeB = Math.sqrt(vecB.reduce((sum, b) => sum + b * b, 0));

        if (magnitudeA === 0 || magnitudeB === 0) return 0;
        return dotProduct / (magnitudeA * magnitudeB);
    }

    // TF-IDF based keyword scoring
    private calculateKeywordScore(cvText: string, jobText: string): number {
        this.tfidf.addDocument(cvText);
        this.tfidf.addDocument(jobText);

        // Extract important terms from job description
        const jobTerms: { term: string; score: number }[] = [];
        this.tfidf.listTerms(1).forEach((item: TFIDFTerm) => {
            jobTerms.push({ term: item.term, score: item.tfidf });
        });

        // Check how many job terms appear in CV
        let totalWeight = 0;
        let matchedWeight = 0;

        jobTerms.forEach(({ term, score }) => {
            totalWeight += score;
            if (cvText.includes(term)) {
                matchedWeight += score;
            }
        });

        return totalWeight > 0 ? matchedWeight / totalWeight : 0;
    }

    // Analyze skills match
    private analyzeSkills(cvSkills: string[], jobRequirements: string): { score: number; matched: string[]; missing: string[] } {
        const jobSkills = this.extractSkillsFromText(jobRequirements);
        const normalizedCVSkills = cvSkills.map(skill => skill.toLowerCase());
        const normalizedJobSkills = jobSkills.map(skill => skill.toLowerCase());

        const matched = normalizedJobSkills.filter(skill =>
            normalizedCVSkills.some(cvSkill =>
                cvSkill.includes(skill) || skill.includes(cvSkill)
            )
        );

        const missing = normalizedJobSkills.filter(skill =>
            !normalizedCVSkills.some(cvSkill =>
                cvSkill.includes(skill) || skill.includes(cvSkill)
            )
        );

        const score = normalizedJobSkills.length > 0 ? matched.length / normalizedJobSkills.length : 1;

        return { score, matched, missing };
    }

    // Extract skills from job description text
    private extractSkillsFromText(text: string): string[] {
        const skillPatterns = {
            programming: /\b(javascript|typescript|python|java|php|golang|rust|c\+\+|c#|swift|kotlin)\b/gi,
            frontend: /\b(react|vue|angular|svelte|nextjs|nuxt|html|css|sass|scss)\b/gi,
            backend: /\b(nodejs|express|nestjs|django|flask|laravel|spring|fastapi)\b/gi,
            database: /\b(mysql|postgresql|mongodb|redis|elasticsearch|sqlite)\b/gi,
            cloud: /\b(aws|azure|gcp|docker|kubernetes|terraform|jenkins)\b/gi,
            tools: /\b(git|jira|figma|postman|webpack|vite|npm|yarn)\b/gi,
            general: /\b(leadership|communication|teamwork|problem solving|analytical)\b/gi
        };

        const skills: string[] = [];
        Object.values(skillPatterns).forEach(pattern => {
            const matches = text.match(pattern) || [];
            skills.push(...matches.map(match => match.toLowerCase()));
        });

        return [...new Set(skills)]; // Remove duplicates
    }

    // Calculate experience relevance score
    private calculateExperienceScore(experience: CVData['experience'], job: JobDescription): number {
        if (experience.length === 0) return 0;

        let relevanceScore = 0;
        const jobTitle = job.title.toLowerCase();
        const jobDescription = job.description.toLowerCase();

        experience.forEach(exp => {
            const expTitle = exp.position.toLowerCase();
            const expDesc = exp.description.toLowerCase();

            // Title similarity
            if (expTitle.includes(jobTitle) || jobTitle.includes(expTitle)) {
                relevanceScore += 0.4;
            }

            // Description keyword overlap
            const expWords = expDesc.split(' ');
            const jobWords = jobDescription.split(' ').filter(word => word.length > 3);
            const overlap = expWords.filter(word => jobWords.includes(word)).length;
            const overlapScore = jobWords.length > 0 ? overlap / jobWords.length : 0;
            relevanceScore += overlapScore * 0.3;
        });

        return Math.min(relevanceScore, 1);
    }

    // Calculate education relevance
    private calculateEducationScore(education: CVData['education'], job: JobDescription): number {
        if (education.length === 0) return 0.5; // Neutral score if no education

        const jobText = `${job.title} ${job.description} ${job.requirements}`.toLowerCase();
        let eduScore = 0;

        education.forEach(edu => {
            const degree = edu.degree.toLowerCase();

            // Check for relevant degree keywords
            if (jobText.includes(degree) || degree.includes('computer') || degree.includes('information')) {
                eduScore += 0.8;
            } else {
                eduScore += 0.4; // General education bonus
            }
        });

        return Math.min(eduScore, 1);
    }

    // Calculate CV format score
    private calculateFormatScore(cvData: CVData): number {
        let score = 0;

        // Check completeness
        if (cvData.personalInfo.name && cvData.personalInfo.email) score += 0.2;
        if (cvData.experience.length > 0) score += 0.3;
        if (cvData.education.length > 0) score += 0.2;
        if (cvData.skills.length > 0) score += 0.2;

        // Check for quantified achievements
        const hasNumbers = cvData.experience.some(exp => /\d+/.test(exp.description));
        if (hasNumbers) score += 0.1;

        return score;
    }

    // Generate improvement suggestions
    private generateSuggestions(
        breakdown: AnalysisResult['breakdown'],
        skillsAnalysis: { score: number; matched: string[]; missing: string[] },
        cvData: CVData
    ): string[] {
        const suggestions: string[] = [];

        if (breakdown.keywords < 20) {
            suggestions.push('Tambahkan lebih banyak kata kunci yang relevan dari deskripsi pekerjaan');
        }

        if (breakdown.skills < 15) {
            suggestions.push(`Pelajari skill yang dibutuhkan: ${skillsAnalysis.missing.slice(0, 3).join(', ')}`);
        }

        if (breakdown.experience < 15) {
            suggestions.push('Jelaskan pengalaman kerja dengan lebih detail dan relevan');
        }

        if (breakdown.format < 8) {
            suggestions.push('Tambahkan angka/metrik pada pencapaian (contoh: "meningkatkan penjualan 25%")');
        }

        // Check for action verbs
        const hasActionVerbs = cvData.experience.some(exp =>
            /\b(mengembangkan|memimpin|meningkatkan|mengelola|menciptakan|mengoptimalkan)\b/i.test(exp.description)
        );

        if (!hasActionVerbs) {
            suggestions.push('Gunakan kata kerja yang lebih kuat: mengembangkan, memimpin, meningkatkan, mengelola');
        }

        return suggestions;
    }

    // Extract keywords for ATS optimization
    extractKeywords(text: string): string[] {
        const tokens = this.tokenize(text.toLowerCase());
        const stopWords = [
            'the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with', 'by',
            'adalah', 'akan', 'ada', 'dan', 'atau', 'dari', 'di', 'ke', 'yang', 'untuk', 'pada',
            'ini', 'itu', 'saya', 'kami', 'mereka', 'dia', 'kita', 'dapat', 'bisa', 'sudah',
            'telah', 'akan', 'sedang', 'juga', 'tidak', 'belum', 'masih', 'dengan', 'sebagai'
        ];
        
        return tokens
            .filter(token => token.length > 2 && !stopWords.includes(token))
            .filter((token, index, self) => self.indexOf(token) === index) // Remove duplicates
            .slice(0, 20); // Top 20 keywords
    }

    // Custom tokenizer to replace natural.js
    private tokenize(text: string): string[] {
        return text
            .toLowerCase()
            .replace(/[^a-z0-9\s]/g, ' ')
            .split(/\s+/)
            .filter(token => token.length > 2);
    }
}

// Export singleton instance
export const aiService = new LocalAIService();
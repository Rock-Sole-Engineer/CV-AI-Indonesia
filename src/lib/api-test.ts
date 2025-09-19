// API Testing utilities
export const testAPI = {
    // Test health endpoint
    async testHealth() {
        try {
            const response = await fetch('/api/health');
            const data = await response.json();
            console.log('🏥 Health Check:', data);
            return data;
        } catch (error) {
            console.error('❌ Health check failed:', error);
            return null;
        }
    },

    // Test keyword extraction
    async testKeywordExtraction() {
        const sampleText = `
      Saya adalah software developer dengan pengalaman 3 tahun menggunakan JavaScript, React, Node.js, dan MongoDB. 
      Saya telah mengembangkan berbagai aplikasi web dan mobile menggunakan teknologi modern. 
      Skill saya meliputi frontend development, backend development, database management, dan cloud computing dengan AWS.
    `;

        try {
            const response = await fetch('/api/extract-keywords', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ text: sampleText, maxKeywords: 15 })
            });

            const data = await response.json();
            console.log('🔍 Keyword Extraction Test:', data);
            return data;
        } catch (error) {
            console.error('❌ Keyword extraction failed:', error);
            return null;
        }
    },

    // Test CV analysis with sample data
    async testCVAnalysis() {
        const sampleCV = {
            personalInfo: {
                name: 'Ahmad Rahman',
                email: 'ahmad@example.com',
                phone: '+62812345678',
                location: 'Jakarta'
            },
            experience: [{
                company: 'PT Tech Indonesia',
                position: 'Frontend Developer',
                duration: '2022-2024',
                description: 'Mengembangkan aplikasi web menggunakan React dan TypeScript. Meningkatkan performa aplikasi 40%. Memimpin tim 3 developer.'
            }],
            education: [{
                institution: 'Universitas Indonesia',
                degree: 'S1 Teknik Informatika',
                year: '2022'
            }],
            skills: ['JavaScript', 'React', 'Node.js', 'TypeScript', 'MongoDB'],
            languages: ['Indonesian', 'English']
        };

        const sampleJob = {
            title: 'Senior React Developer',
            company: 'TechCorp',
            location: 'Jakarta',
            description: 'We are looking for a Senior React Developer with strong JavaScript and TypeScript skills.',
            requirements: 'Required: 3+ years React experience, JavaScript, TypeScript, Node.js, team leadership skills.'
        };

        try {
            const response = await fetch('/api/analyze-cv', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    cvData: sampleCV,
                    jobDescription: sampleJob
                })
            });

            const data = await response.json();
            console.log('🤖 CV Analysis Test:', data);
            return data;
        } catch (error) {
            console.error('❌ CV analysis failed:', error);
            return null;
        }
    },

    // Run all tests
    async runAllTests() {
        console.log('🚀 Starting API Tests...\n');

        const results = {
            health: await this.testHealth(),
            keywords: await this.testKeywordExtraction(),
            analysis: await this.testCVAnalysis()
        };

        console.log('\n📊 Test Results Summary:');
        console.log('✅ Health Check:', results.health ? 'PASSED' : 'FAILED');
        console.log('✅ Keywords:', results.keywords?.success ? 'PASSED' : 'FAILED');
        console.log('✅ CV Analysis:', results.analysis?.success ? 'PASSED' : 'FAILED');

        return results;
    }
};

// Function untuk test di browser console
export const runBrowserTests = () => {
    console.log('🧪 Running browser-based API tests...');
    testAPI.runAllTests();
};

// Export untuk global access
if (typeof window !== 'undefined') {
    (window as any).testAPI = testAPI;
    (window as any).runTests = runBrowserTests;
}
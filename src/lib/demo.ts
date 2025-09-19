import { sampleCVData, sampleJobDescription } from './test-data';

export const demoScenarios = {
    // Scenario 1: Perfect Match CV
    perfectMatch: {
        name: 'Perfect Match Demo',
        description: 'CV yang hampir perfect match dengan job requirements',
        cvData: {
            ...sampleCVData,
            skills: [
                'JavaScript', 'TypeScript', 'React', 'Next.js', 'Node.js',
                'Express.js', 'MongoDB', 'PostgreSQL', 'Git', 'Docker',
                'AWS', 'Tailwind CSS', 'RESTful API', 'GraphQL', 'Jest',
                'Cypress', 'Redux', 'Webpack', 'Vite'
            ]
        },
        jobDescription: sampleJobDescription
    },

    // Scenario 2: Needs Improvement CV
    needsImprovement: {
        name: 'Needs Improvement Demo',
        description: 'CV yang butuh banyak perbaikan',
        cvData: {
            personalInfo: {
                name: 'Junior Dev',
                email: 'junior@email.com',
                phone: '',
                location: 'Jakarta'
            },
            experience: [{
                company: 'Small Company',
                position: 'Intern',
                duration: '6 months',
                description: 'Helped with website development'
            }],
            education: [{
                institution: 'Local University',
                degree: 'Computer Science',
                year: '2023'
            }],
            skills: ['HTML', 'CSS', 'JavaScript'],
            languages: ['Indonesian']
        },
        jobDescription: sampleJobDescription
    },

    // Scenario 3: Career Switcher
    careerSwitcher: {
        name: 'Career Switcher Demo',
        description: 'Seseorang yang pindah karir ke tech',
        cvData: {
            personalInfo: {
                name: 'Career Switcher',
                email: 'switcher@email.com',
                phone: '+62812345678',
                location: 'Bandung'
            },
            experience: [{
                company: 'Marketing Agency',
                position: 'Digital Marketing Manager',
                duration: '2020-2023',
                description: 'Mengelola campaign digital untuk 20+ klien. Meningkatkan ROI sebesar 150%. Memimpin tim 5 orang marketing specialist.'
            }],
            education: [{
                institution: 'Universitas Padjajaran',
                degree: 'S1 Komunikasi',
                year: '2020'
            }],
            skills: ['HTML', 'CSS', 'JavaScript', 'Google Analytics', 'Digital Marketing', 'Project Management'],
            languages: ['Indonesian', 'English']
        },
        jobDescription: {
            title: 'Junior Frontend Developer',
            company: 'Tech Startup',
            location: 'Remote',
            description: 'We are looking for a Junior Frontend Developer to join our team. Fresh graduates and career switchers are welcome.',
            requirements: 'Basic knowledge of HTML, CSS, JavaScript. Willingness to learn React. Good communication skills. Project management experience is a plus.'
        }
    }
};

// Function untuk load demo scenario ke CVBuilder
export const loadDemoScenario = (scenarioName: keyof typeof demoScenarios) => {
    const scenario = demoScenarios[scenarioName];
    if (!scenario) {
        console.error('Demo scenario not found:', scenarioName);
        return null;
    }

    console.log(`🎬 Loading Demo: ${scenario.name}`);
    console.log(`📝 Description: ${scenario.description}`);

    return {
        cvData: scenario.cvData,
        jobDescription: scenario.jobDescription
    };
};

// Browser console helper
export const demoBrowser = {
    listScenarios() {
        console.log('🎬 Available Demo Scenarios:');
        Object.keys(demoScenarios).forEach((key, index) => {
            const scenario = demoScenarios[key as keyof typeof demoScenarios];
            console.log(`${index + 1}. ${key}: ${scenario.name}`);
        });
    },

    loadScenario(name: string) {
        return loadDemoScenario(name as keyof typeof demoScenarios);
    },

    instructions() {
        console.log(`
🎯 Demo Instructions:

1. Open browser console (F12)
2. Run: demoBrowser.listScenarios()
3. Load scenario: demoBrowser.loadScenario('perfectMatch')
4. Copy the returned data to CV Builder form
5. Click "Analisis CV dengan AI" button

Available scenarios:
- perfectMatch: High score CV
- needsImprovement: Low score CV  
- careerSwitcher: Career change scenario
    `);
    }
};

// Export to window for browser console access
if (typeof window !== 'undefined') {
    (window as any).demoBrowser = demoBrowser;
    (window as any).loadDemo = loadDemoScenario;
}
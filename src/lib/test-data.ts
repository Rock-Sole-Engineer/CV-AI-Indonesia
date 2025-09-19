import { CVData, JobDescription } from './ai-service';

// Sample CV data untuk testing
export const sampleCVData: CVData = {
    personalInfo: {
        name: 'Ahmad Rahman',
        email: 'ahmad.rahman@email.com',
        phone: '+62 812-3456-7890',
        location: 'Jakarta, Indonesia'
    },
    experience: [
        {
            company: 'PT Teknologi Indonesia',
            position: 'Software Developer',
            duration: 'Jan 2022 - Present',
            description: 'Mengembangkan aplikasi web menggunakan React dan Node.js. Meningkatkan performa aplikasi sebesar 40%. Memimpin tim 3 orang developer junior. Mengimplementasi automated testing yang mengurangi bug 60%.'
        },
        {
            company: 'Startup Digital',
            position: 'Frontend Developer',
            duration: 'Mar 2020 - Dec 2021',
            description: 'Membuat user interface yang responsif menggunakan Vue.js dan Tailwind CSS. Berkolaborasi dengan UI/UX designer untuk meningkatkan user experience. Mengoptimalkan loading time website hingga 3 detik.'
        }
    ],
    education: [
        {
            institution: 'Universitas Indonesia',
            degree: 'S1 Teknik Informatika',
            year: '2020'
        }
    ],
    skills: [
        'JavaScript',
        'TypeScript',
        'React',
        'Vue.js',
        'Node.js',
        'Express.js',
        'MongoDB',
        'PostgreSQL',
        'Git',
        'Docker',
        'AWS',
        'Tailwind CSS',
        'RESTful API',
        'GraphQL'
    ],
    languages: [
        'Bahasa Indonesia (Native)',
        'English (Professional)',
        'Mandarin (Basic)'
    ]
};

// Sample job description untuk testing
export const sampleJobDescription: JobDescription = {
    title: 'Senior Frontend Developer',
    company: 'TechCorp Indonesia',
    location: 'Jakarta, Indonesia (Remote)',
    description: `We are looking for a Senior Frontend Developer to join our growing team. You will be responsible for developing and maintaining user-facing web applications using modern JavaScript frameworks.

Key Responsibilities:
- Develop responsive web applications using React.js and TypeScript
- Collaborate with backend developers to integrate APIs
- Optimize applications for maximum speed and scalability
- Mentor junior developers and conduct code reviews
- Work closely with UI/UX designers to implement pixel-perfect designs
- Ensure cross-browser compatibility and mobile responsiveness`,

    requirements: `Required Skills:
- 3+ years of experience in frontend development
- Strong proficiency in JavaScript and TypeScript
- Extensive experience with React.js and its ecosystem
- Experience with state management (Redux, Zustand, or similar)
- Proficiency in HTML5, CSS3, and modern CSS frameworks (Tailwind CSS preferred)
- Experience with version control systems (Git)
- Understanding of RESTful APIs and GraphQL
- Experience with build tools (Webpack, Vite, or similar)
- Knowledge of testing frameworks (Jest, Cypress)

Nice to Have:
- Experience with Next.js framework
- Knowledge of Node.js and backend development
- Experience with cloud platforms (AWS, Azure, GCP)
- Understanding of DevOps practices and CI/CD
- Experience with mobile app development (React Native)

Qualifications:
- Bachelor's degree in Computer Science or related field
- Strong problem-solving and analytical skills
- Excellent communication skills in English and Bahasa Indonesia
- Ability to work independently and in a team environment`
};

// Function untuk load sample data ke CVBuilder (untuk testing)
export const loadSampleData = () => {
    return {
        cvData: sampleCVData,
        jobDescription: sampleJobDescription
    };
};

// Utility function untuk validate CV data
export const validateCVData = (cvData: CVData): string[] => {
    const errors: string[] = [];

    // Check required personal info
    if (!cvData.personalInfo.name.trim()) {
        errors.push('Nama lengkap harus diisi');
    }

    if (!cvData.personalInfo.email.trim()) {
        errors.push('Email harus diisi');
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (cvData.personalInfo.email && !emailRegex.test(cvData.personalInfo.email)) {
        errors.push('Format email tidak valid');
    }

    // Check experience
    if (cvData.experience.length === 0) {
        errors.push('Minimal satu pengalaman kerja harus diisi');
    }

    // Check if experience has required fields
    cvData.experience.forEach((exp, index) => {
        if (!exp.position.trim()) {
            errors.push(`Posisi pada pengalaman ${index + 1} harus diisi`);
        }
        if (!exp.company.trim()) {
            errors.push(`Nama perusahaan pada pengalaman ${index + 1} harus diisi`);
        }
    });

    // Check education
    if (cvData.education.length === 0) {
        errors.push('Minimal satu pendidikan harus diisi');
    }

    // Check skills
    if (cvData.skills.length === 0) {
        errors.push('Minimal satu skill harus diisi');
    }

    return errors;
};

// Utility function untuk validate job description
export const validateJobDescription = (jobDesc: JobDescription): string[] => {
    const errors: string[] = [];

    if (!jobDesc.title.trim()) {
        errors.push('Job title harus diisi');
    }

    if (!jobDesc.description.trim()) {
        errors.push('Job description harus diisi');
    }

    if (jobDesc.description.length < 100) {
        errors.push('Job description terlalu pendek (minimal 100 karakter)');
    }

    return errors;
};

// Helper function untuk format analysis results
export const formatAnalysisScore = (score: number): string => {
    if (score >= 80) return 'Excellent';
    if (score >= 70) return 'Good';
    if (score >= 60) return 'Fair';
    if (score >= 50) return 'Needs Improvement';
    return 'Poor';
};

// Helper function untuk get score color
export const getScoreColor = (score: number): string => {
    if (score >= 80) return 'text-green-600';
    if (score >= 70) return 'text-blue-600';
    if (score >= 60) return 'text-yellow-600';
    if (score >= 50) return 'text-orange-600';
    return 'text-red-600';
};

// Export all utilities
export const testUtils = {
    loadSampleData,
    validateCVData,
    validateJobDescription,
    formatAnalysisScore,
    getScoreColor
};
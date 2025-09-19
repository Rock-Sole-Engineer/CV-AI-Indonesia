'use client';

import React, { useState } from 'react';
import { CVData, JobDescription } from '@/lib/ai-service';

// Types untuk CV Builder state
interface CVBuilderState {
    cvData: CVData;
    jobDescription: JobDescription;
    analysisResult: any | null;
    isAnalyzing: boolean;
    error: string | null;
}

// Default CV data structure
const initialCVData: CVData = {
    personalInfo: {
        name: '',
        email: '',
        phone: '',
        location: ''
    },
    experience: [
        {
            company: '',
            position: '',
            duration: '',
            description: ''
        }
    ],
    education: [
        {
            institution: '',
            degree: '',
            year: ''
        }
    ],
    skills: [],
    languages: []
};

// Default job description
const initialJobDescription: JobDescription = {
    title: '',
    company: '',
    description: '',
    requirements: '',
    location: ''
};

export default function CVBuilder() {
    const [state, setState] = useState<CVBuilderState>({
        cvData: initialCVData,
        jobDescription: initialJobDescription,
        analysisResult: null,
        isAnalyzing: false,
        error: null
    });

    // Update CV data
    const updateCVData = (field: string, value: any, index?: number, subField?: string) => {
        setState(prev => {
            const newCVData = { ...prev.cvData };

            if (field === 'personalInfo' && subField) {
                newCVData.personalInfo = {
                    ...newCVData.personalInfo,
                    [subField]: value
                };
            } else if ((field === 'experience' || field === 'education') && typeof index === 'number' && subField) {
                const fieldArray = [...newCVData[field]];
                fieldArray[index] = {
                    ...fieldArray[index],
                    [subField]: value
                };
                newCVData[field] = fieldArray;
            } else if (field === 'skills' || field === 'languages') {
                newCVData[field] = Array.isArray(value) ? value : value.split(',').map((s: string) => s.trim()).filter(Boolean);
            }

            return {
                ...prev,
                cvData: newCVData,
                error: null
            };
        });
    };

    // Update job description
    const updateJobDescription = (field: keyof JobDescription, value: string) => {
        setState(prev => ({
            ...prev,
            jobDescription: {
                ...prev.jobDescription,
                [field]: value
            },
            error: null
        }));
    };

    // Add new experience entry
    const addExperience = () => {
        setState(prev => ({
            ...prev,
            cvData: {
                ...prev.cvData,
                experience: [
                    ...prev.cvData.experience,
                    { company: '', position: '', duration: '', description: '' }
                ]
            }
        }));
    };

    // Add new education entry
    const addEducation = () => {
        setState(prev => ({
            ...prev,
            cvData: {
                ...prev.cvData,
                education: [
                    ...prev.cvData.education,
                    { institution: '', degree: '', year: '' }
                ]
            }
        }));
    };

    // Remove experience entry
    const removeExperience = (index: number) => {
        if (state.cvData.experience.length > 1) {
            setState(prev => ({
                ...prev,
                cvData: {
                    ...prev.cvData,
                    experience: prev.cvData.experience.filter((_, i) => i !== index)
                }
            }));
        }
    };

    // Remove education entry
    const removeEducation = (index: number) => {
        if (state.cvData.education.length > 1) {
            setState(prev => ({
                ...prev,
                cvData: {
                    ...prev.cvData,
                    education: prev.cvData.education.filter((_, i) => i !== index)
                }
            }));
        }
    };

  // Load sample data for testing
  const loadSampleData = () => {
    const sampleCV = {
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
        'JavaScript', 'TypeScript', 'React', 'Vue.js', 'Node.js', 'Express.js',
        'MongoDB', 'PostgreSQL', 'Git', 'Docker', 'AWS', 'Tailwind CSS',
        'RESTful API', 'GraphQL'
      ],
      languages: [
        'Bahasa Indonesia (Native)',
        'English (Professional)',
        'Mandarin (Basic)'
      ]
    };

    const sampleJob = {
      title: 'Senior Frontend Developer',
      company: 'TechCorp Indonesia',
      location: 'Jakarta, Indonesia (Remote)',
      description: `We are looking for a Senior Frontend Developer to join our growing team. You will be responsible for developing and maintaining user-facing web applications using modern JavaScript frameworks.

Key Responsibilities:
- Develop responsive web applications using React.js and TypeScript
- Collaborate with backend developers to integrate APIs
- Optimize applications for maximum speed and scalability
- Mentor junior developers and conduct code reviews
- Work closely with UI/UX designers to implement pixel-perfect designs`,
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
- Experience with cloud platforms (AWS, Azure, GCP)`
    };

    setState(prev => ({
      ...prev,
      cvData: sampleCV,
      jobDescription: sampleJob,
      analysisResult: null,
      error: null
    }));

    console.log('✅ Sample data loaded!');
  };

  // Analyze CV function
  const analyzeCV = async () => {
        // Basic validation
        if (!state.cvData.personalInfo.name || !state.cvData.personalInfo.email) {
            setState(prev => ({ ...prev, error: 'Nama dan email harus diisi!' }));
            return;
        }

        if (!state.jobDescription.title || !state.jobDescription.description) {
            setState(prev => ({ ...prev, error: 'Job title dan deskripsi harus diisi!' }));
            return;
        }

        setState(prev => ({ ...prev, isAnalyzing: true, error: null }));

        try {
            console.log('🚀 Sending CV for analysis...');

            const response = await fetch('/api/analyze-cv', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    cvData: state.cvData,
                    jobDescription: state.jobDescription
                })
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.error || 'Analysis failed');
            }

            console.log('✅ Analysis completed:', result.data);

            setState(prev => ({
                ...prev,
                analysisResult: result.data,
                isAnalyzing: false,
                error: null
            }));

        } catch (error) {
            console.error('❌ Analysis error:', error);
            setState(prev => ({
                ...prev,
                isAnalyzing: false,
                error: error instanceof Error ? error.message : 'Terjadi kesalahan saat analisis'
            }));
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-8">
            <div className="max-w-6xl mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            🤖 AI CV Analyzer Indonesia
          </h1>
          <p className="text-lg text-gray-600 mb-4">
            Dapatkan skor ATS dan saran perbaikan CV dengan AI lokal - 100% gratis!
          </p>
          <button
            onClick={loadSampleData}
            className="bg-green-500 hover:bg-green-600 text-white px-6 py-2 rounded-lg transition-colors text-sm"
          >
            📝 Load Sample Data (untuk Testing)
          </button>
        </div>

                {/* Error Display */}
                {state.error && (
                    <div className="mb-6 bg-red-50 border border-red-200 rounded-lg p-4">
                        <div className="flex">
                            <div className="text-red-400">❌</div>
                            <div className="ml-3">
                                <p className="text-sm text-red-800">{state.error}</p>
                            </div>
                        </div>
                    </div>
                )}

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {/* Left Column - CV Input */}
                    <div className="space-y-6">
                        <div className="bg-white rounded-lg shadow-lg p-6">
                            <h2 className="text-2xl font-semibold text-gray-800 mb-6 flex items-center">
                                📄 Data CV Anda
                            </h2>

                            {/* Personal Info */}
                            <div className="space-y-4 mb-6">
                                <h3 className="text-lg font-medium text-gray-700 border-b border-gray-200 pb-2">
                                    Informasi Personal
                                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Nama Lengkap *</label>
                    <input
                      type="text"
                      placeholder="Contoh: Ahmad Rahman"
                      value={state.cvData.personalInfo.name}
                      onChange={(e) => updateCVData('personalInfo', e.target.value, undefined, 'name')}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 placeholder-gray-500 text-gray-900 placeholder-gray-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Email *</label>
                    <input
                      type="email"
                      placeholder="Contoh: ahmad@email.com"
                      value={state.cvData.personalInfo.email}
                      onChange={(e) => updateCVData('personalInfo', e.target.value, undefined, 'email')}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 placeholder-gray-500 text-gray-900 placeholder-gray-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Nomor Telepon</label>
                    <input
                      type="tel"
                      placeholder="Contoh: +62 812-3456-7890"
                      value={state.cvData.personalInfo.phone}
                      onChange={(e) => updateCVData('personalInfo', e.target.value, undefined, 'phone')}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 placeholder-gray-500 text-gray-900 placeholder-gray-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Lokasi</label>
                    <input
                      type="text"
                      placeholder="Contoh: Jakarta, Indonesia"
                      value={state.cvData.personalInfo.location}
                      onChange={(e) => updateCVData('personalInfo', e.target.value, undefined, 'location')}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 placeholder-gray-500 text-gray-900 placeholder-gray-500"
                    />
                  </div>
                </div>
                            </div>

                            {/* Experience */}
                            <div className="space-y-4 mb-6">
                                <div className="flex justify-between items-center border-b border-gray-200 pb-2">
                                    <h3 className="text-lg font-medium text-gray-700">Pengalaman Kerja</h3>
                                    <button
                                        onClick={addExperience}
                                        className="px-3 py-1 bg-blue-500 text-white rounded text-sm hover:bg-blue-600 transition-colors"
                                    >
                                        + Tambah
                                    </button>
                                </div>
                                {state.cvData.experience.map((exp, index) => (
                                    <div key={index} className="border border-gray-200 rounded-lg p-4 space-y-3">
                                        <div className="flex justify-between items-start">
                                            <span className="text-sm font-medium text-gray-600">Pengalaman {index + 1}</span>
                                            {state.cvData.experience.length > 1 && (
                                                <button
                                                    onClick={() => removeExperience(index)}
                                                    className="text-red-500 hover:text-red-700 text-sm"
                                                >
                                                    Hapus
                                                </button>
                                            )}
                                        </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-medium text-gray-600 mb-1">Nama Perusahaan</label>
                        <input
                          type="text"
                          placeholder="Contoh: PT Teknologi Indonesia"
                          value={exp.company}
                          onChange={(e) => updateCVData('experience', e.target.value, index, 'company')}
className="w-full px-3 py-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 placeholder-gray-500 text-gray-900 placeholder-gray-500"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-gray-600 mb-1">Posisi/Jabatan</label>
                        <input
                          type="text"
                          placeholder="Contoh: Software Developer"
                          value={exp.position}
                          onChange={(e) => updateCVData('experience', e.target.value, index, 'position')}
                          className="w-full px-3 py-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 placeholder-gray-500"
                        />
                      </div>
                      <div className="col-span-1 md:col-span-2">
                        <label className="block text-xs font-medium text-gray-600 mb-1">Durasi Kerja</label>
                        <input
                          type="text"
                          placeholder="Contoh: Jan 2022 - Present atau 2 tahun 6 bulan"
                          value={exp.duration}
                          onChange={(e) => updateCVData('experience', e.target.value, index, 'duration')}
                          className="w-full px-3 py-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 placeholder-gray-500"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-600 mb-1">Deskripsi Pekerjaan & Pencapaian</label>
                      <textarea
                        placeholder="Contoh: Mengembangkan aplikasi web menggunakan React. Meningkatkan performa aplikasi 40%. Memimpin tim 3 developer junior."
                        value={exp.description}
                        onChange={(e) => updateCVData('experience', e.target.value, index, 'description')}
                        rows={3}
                        className="w-full px-3 py-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 placeholder-gray-500"
                      />
                    </div>
                                    </div>
                                ))}
                            </div>

                            {/* Education */}
                            <div className="space-y-4 mb-6">
                                <div className="flex justify-between items-center border-b border-gray-200 pb-2">
                                    <h3 className="text-lg font-medium text-gray-700">Pendidikan</h3>
                                    <button
                                        onClick={addEducation}
                                        className="px-3 py-1 bg-green-500 text-white rounded text-sm hover:bg-green-600 transition-colors"
                                    >
                                        + Tambah
                                    </button>
                                </div>
                                {state.cvData.education.map((edu, index) => (
                                    <div key={index} className="border border-gray-200 rounded-lg p-4 space-y-3">
                                        <div className="flex justify-between items-start">
                                            <span className="text-sm font-medium text-gray-600">Pendidikan {index + 1}</span>
                                            {state.cvData.education.length > 1 && (
                                                <button
                                                    onClick={() => removeEducation(index)}
                                                    className="text-red-500 hover:text-red-700 text-sm"
                                                >
                                                    Hapus
                                                </button>
                                            )}
                                        </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-medium text-gray-600 mb-1">Institusi/Universitas</label>
                        <input
                          type="text"
                          placeholder="Contoh: Universitas Indonesia"
                          value={edu.institution}
                          onChange={(e) => updateCVData('education', e.target.value, index, 'institution')}
                          className="w-full px-3 py-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 placeholder-gray-500"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-gray-600 mb-1">Gelar/Jurusan</label>
                        <input
                          type="text"
                          placeholder="Contoh: S1 Teknik Informatika"
                          value={edu.degree}
                          onChange={(e) => updateCVData('education', e.target.value, index, 'degree')}
                          className="w-full px-3 py-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 placeholder-gray-500"
                        />
                      </div>
                      <div className="col-span-1 md:col-span-2">
                        <label className="block text-xs font-medium text-gray-600 mb-1">Tahun Lulus</label>
                        <input
                          type="text"
                          placeholder="Contoh: 2022 atau 2020-2024"
                          value={edu.year}
                          onChange={(e) => updateCVData('education', e.target.value, index, 'year')}
                          className="w-full px-3 py-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 placeholder-gray-500"
                        />
                      </div>
                    </div>
                                    </div>
                                ))}
                            </div>

                            {/* Skills */}
                            <div className="space-y-4">
                                <h3 className="text-lg font-medium text-gray-700 border-b border-gray-200 pb-2">
                                    Skills & Bahasa
                                </h3>
                                <div className="space-y-3">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-600 mb-1">
                                            Skills (pisahkan dengan koma)
                                        </label>
                                        <textarea
                                            placeholder="Contoh: JavaScript, React, Node.js, Python, SQL, Git"
                                            value={state.cvData.skills.join(', ')}
                                            onChange={(e) => updateCVData('skills', e.target.value)}
                                            rows={3}
                                            className="w-full px-3 py-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 placeholder-gray-500"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-600 mb-1">
                                            Bahasa (pisahkan dengan koma)
                                        </label>
                                        <input
                                            type="text"
                                            placeholder="Contoh: Bahasa Indonesia, English, Mandarin"
                                            value={state.cvData.languages.join(', ')}
                                            onChange={(e) => updateCVData('languages', e.target.value)}
                                            className="w-full px-3 py-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 placeholder-gray-500"
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Right Column - Job Description & Analysis */}
                    <div className="space-y-6">
                        {/* Job Description Input */}
                        <div className="bg-white rounded-lg shadow-lg p-6">
                            <h2 className="text-2xl font-semibold text-gray-800 mb-6 flex items-center">
                                💼 Job Description
                            </h2>
                            <div className="space-y-4">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <input
                                        type="text"
                                        placeholder="Job Title *"
                                        value={state.jobDescription.title}
                                        onChange={(e) => updateJobDescription('title', e.target.value)}
className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-gray-900 placeholder-gray-500 text-gray-900 placeholder-gray-500"
                                    />
                                    <input
                                        type="text"
                                        placeholder="Company Name"
                                        value={state.jobDescription.company}
                                        onChange={(e) => updateJobDescription('company', e.target.value)}
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-gray-900 placeholder-gray-500"
                                    />
                                </div>
                                <input
                                    type="text"
                                    placeholder="Job Location"
                                    value={state.jobDescription.location}
                                    onChange={(e) => updateJobDescription('location', e.target.value)}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-gray-900 placeholder-gray-500"
                                />
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Job Description *
                                    </label>
                                    <textarea
                                        placeholder="Paste job description here..."
                                        value={state.jobDescription.description}
                                        onChange={(e) => updateJobDescription('description', e.target.value)}
                                        rows={8}
className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-gray-900 placeholder-gray-500 text-gray-900 placeholder-gray-500"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Requirements & Qualifications
                                    </label>
                                    <textarea
                                        placeholder="Paste job requirements here..."
                                        value={state.jobDescription.requirements}
                                        onChange={(e) => updateJobDescription('requirements', e.target.value)}
                                        rows={6}
                                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-gray-900 placeholder-gray-500"
                                    />
                                </div>
                            </div>

                            {/* Analyze Button */}
                            <div className="mt-6">
                                <button
                                    onClick={analyzeCV}
                                    disabled={state.isAnalyzing}
                                    className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold py-3 px-6 rounded-lg hover:from-blue-700 hover:to-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 flex items-center justify-center"
                                >
                                    {state.isAnalyzing ? (
                                        <>
                                            <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                            </svg>
                                            Loading AI & Analyzing CV...
                                        </>
                                    ) : (
                                        <>
                                            🤖 Analisis CV dengan AI
                                        </>
                                    )}
                                </button>
                            </div>
                        </div>

                        {/* Analysis Results */}
                        {state.analysisResult && (
                            <div className="bg-white rounded-lg shadow-lg p-6">
                                <h2 className="text-2xl font-semibold text-gray-800 mb-6 flex items-center">
                                    📊 Hasil Analisis CV
                                </h2>

                                {/* Overall Score */}
                                <div className="mb-6">
                                    <div className="flex justify-between items-center mb-2">
                                        <span className="text-lg font-medium text-gray-700">ATS Score</span>
                                        <span className="text-2xl font-bold text-blue-600">
                      {state.analysisResult.overallScore}/100
                    </span>
                                    </div>
                                    <div className="w-full bg-gray-200 rounded-full h-3">
                                        <div
                                            className={`h-3 rounded-full transition-all duration-500 ${
                                                state.analysisResult.overallScore >= 80 ? 'bg-green-500' :
                                                    state.analysisResult.overallScore >= 60 ? 'bg-yellow-500' :
                                                        'bg-red-500'
                                            }`}
                                            style={{ width: `${state.analysisResult.overallScore}%` }}
                                        />
                                    </div>
                                </div>

                                {/* Breakdown Scores */}
                                <div className="space-y-3 mb-6">
                                    <h3 className="text-lg font-medium text-gray-700">Detail Penilaian:</h3>
                                    {Object.entries(state.analysisResult.breakdown).map(([key, score]) => (
                                        <div key={key} className="flex justify-between items-center">
                      <span className="text-sm text-gray-600 capitalize">
                        {key === 'keywords' ? 'Keywords' :
                            key === 'skills' ? 'Skills' :
                                key === 'experience' ? 'Experience' :
                                    key === 'education' ? 'Education' :
                                        key === 'format' ? 'Format' : key}
                      </span>
                                            <div className="flex items-center space-x-2">
                                                <div className="w-20 bg-gray-200 rounded-full h-2">
                                                    <div
                                                        className="h-2 bg-blue-500 rounded-full transition-all duration-300"
                                                        style={{ width: `${(score as number)}%` }}
                                                    />
                                                </div>
                                                <span className="text-sm font-medium text-gray-700 w-8">
                          {score}
                        </span>
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                {/* Suggestions */}
                                {state.analysisResult.suggestions.length > 0 && (
                                    <div className="mb-6">
                                        <h3 className="text-lg font-medium text-gray-700 mb-3">💡 Saran Perbaikan:</h3>
                                        <ul className="space-y-2">
                                            {state.analysisResult.suggestions.map((suggestion: string, index: number) => (
                                                <li key={index} className="flex items-start">
                                                    <span className="text-yellow-500 mr-2">•</span>
                                                    <span className="text-sm text-gray-600">{suggestion}</span>
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                )}

                                {/* Skills Analysis */}
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    {state.analysisResult.matchedSkills.length > 0 && (
                                        <div>
                                            <h4 className="text-sm font-medium text-green-700 mb-2">✅ Skills yang Cocok:</h4>
                                            <div className="flex flex-wrap gap-1">
                                                {state.analysisResult.matchedSkills.map((skill: string, index: number) => (
                                                    <span key={index} className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded">
                            {skill}
                          </span>
                                                ))}
                                            </div>
                                        </div>
                                    )}

                                    {state.analysisResult.missingSkills.length > 0 && (
                                        <div>
                                            <h4 className="text-sm font-medium text-red-700 mb-2">❌ Skills yang Kurang:</h4>
                                            <div className="flex flex-wrap gap-1">
                                                {state.analysisResult.missingSkills.map((skill: string, index: number) => (
                                                    <span key={index} className="px-2 py-1 bg-red-100 text-red-800 text-xs rounded">
                            {skill}
                          </span>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </div>

                {/* Processing Info */}
                <div className="mt-6 pt-4 border-t border-gray-200">
                  <div className="flex justify-between text-xs text-gray-500">
                    <span>
                      Semantic Similarity: {state.analysisResult.semanticSimilarity}%
                    </span>
                    <span>
                      {state.analysisResult.aiMode || 'Basic Analysis'} | {state.analysisResult.processingTime}ms
                    </span>
                  </div>
                  {state.analysisResult.aiMode === 'Basic Analysis' && (
                    <div className="mt-2 text-xs text-amber-600 bg-amber-50 p-2 rounded">
                      ⚠️ AI model tidak tersedia. Menggunakan analisis dasar berbasis keyword matching.
                    </div>
                  )}
                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}

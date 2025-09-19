import { NextResponse } from 'next/server';

// Health check endpoint untuk monitoring
export async function GET() {
    const healthData = {
        status: 'healthy',
        timestamp: new Date().toISOString(),
        uptime: process.uptime(),
        memory: {
            used: Math.round((process.memoryUsage().heapUsed / 1024 / 1024) * 100) / 100,
            total: Math.round((process.memoryUsage().heapTotal / 1024 / 1024) * 100) / 100
        },
        version: process.env.npm_package_version || '0.1.0',
        environment: process.env.NODE_ENV || 'development',
        services: {
            ai: 'ready', // AI service status
            database: 'not_implemented', // Future database connection
            external_apis: 'not_implemented' // Future external APIs
        }
    };

    return NextResponse.json(healthData);
}
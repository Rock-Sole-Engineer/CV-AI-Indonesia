// Debug utilities untuk development
export const debugLog = (label: string, data: any) => {
    if (process.env.NODE_ENV === 'development') {
        console.group(`🐛 [DEBUG] ${label}`);
        console.log(data);
        console.groupEnd();
    }
};

export const debugError = (label: string, error: any) => {
    if (process.env.NODE_ENV === 'development') {
        console.group(`❌ [ERROR] ${label}`);
        console.error(error);
        console.groupEnd();
    }
};

export const debugTimer = (label: string) => {
    if (process.env.NODE_ENV === 'development') {
        console.time(`⏱️ [TIMER] ${label}`);
        return () => console.timeEnd(`⏱️ [TIMER] ${label}`);
    }
    return () => {};
};

// Performance monitoring
export const performanceMonitor = {
    start: (label: string) => {
        const startTime = performance.now();
        return {
            end: () => {
                const endTime = performance.now();
                const duration = endTime - startTime;
                debugLog(`Performance: ${label}`, `${duration.toFixed(2)}ms`);
                return duration;
            }
        };
    }
};

// Memory usage monitor (browser only)
export const memoryMonitor = () => {
    if (typeof window !== 'undefined' && 'memory' in performance) {
        const memory = (performance as any).memory;
        return {
            used: `${Math.round(memory.usedJSHeapSize / 1024 / 1024)} MB`,
            total: `${Math.round(memory.totalJSHeapSize / 1024 / 1024)} MB`,
            limit: `${Math.round(memory.jsHeapSizeLimit / 1024 / 1024)} MB`
        };
    }
    return null;
};

export default {
    debugLog,
    debugError,
    debugTimer,
    performanceMonitor,
    memoryMonitor
};
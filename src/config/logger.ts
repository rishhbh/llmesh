import pino from 'pino';

const isTest = process.env.NODE_ENV === 'test';
const isPretty = !isTest && (process.env.LOG_PRETTY === 'true' || process.env.NODE_ENV !== 'production');

const logger = pino({
    level: process.env.LOG_LEVEL || (isTest ? 'silent' : 'info'),
    base: {
        service: 'llmesh-server',
    },
    ...(isPretty
        ? {
            transport: {
                target: 'pino-pretty',
                options: {
                    colorize: true,
                    translateTime: 'SYS:HH:MM:ss',
                    ignore: 'pid,hostname,service',
                },
            },
        }
        : {}),
});

export default logger;

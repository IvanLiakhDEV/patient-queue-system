const backend = new URL(process.env.BACKEND_URL ?? '');

if (backend.protocol !== 'https:' || backend.username || backend.password || backend.href !== backend.origin + '/') {
    throw new Error('BACKEND_URL must be an HTTPS origin without a path');
}

export const config = {
    rewrites: [
        { source: '/api/:path*', destination: backend.origin + '/:path*' },
        { source: '/(.*)', destination: '/index.html' },
    ],
};

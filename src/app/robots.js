export default function robots() { return { rules: { userAgent: '*', allow: '/', disallow: ['/admin', '/login', '/register', '/account', '/booking-status', '/api'] } }; }

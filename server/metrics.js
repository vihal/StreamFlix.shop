import client from 'prom-client';

// Create a Registry
const register = new client.Registry();

// Add default Node.js metrics (heap, event loop, gc, etc.)
client.collectDefaultMetrics({ register });

// HTTP request duration histogram
const httpRequestDuration = new client.Histogram({
    name: 'http_request_duration_seconds',
    help: 'Duration of HTTP requests in seconds',
    labelNames: ['method', 'route', 'status_code'],
    buckets: [0.001, 0.005, 0.01, 0.025, 0.05, 0.1, 0.25, 0.5, 1, 2.5, 5, 10]
});
register.registerMetric(httpRequestDuration);

// HTTP request counter
const httpRequestsTotal = new client.Counter({
    name: 'http_requests_total',
    help: 'Total number of HTTP requests',
    labelNames: ['method', 'route', 'status_code']
});
register.registerMetric(httpRequestsTotal);

// HTTP requests in flight
const httpRequestsInFlight = new client.Gauge({
    name: 'http_requests_in_flight',
    help: 'Number of HTTP requests currently being processed'
});
register.registerMetric(httpRequestsInFlight);

// Express middleware to track request metrics
export function metricsMiddleware(req, res, next) {
    // Skip metrics endpoint itself
    if (req.path === '/metrics') {
        return next();
    }

    const startTime = Date.now();
    httpRequestsInFlight.inc();

    // Capture response finish
    res.on('finish', () => {
        const duration = (Date.now() - startTime) / 1000;
        const route = req.route?.path || req.path || 'unknown';
        const labels = {
            method: req.method,
            route: route,
            status_code: res.statusCode
        };

        httpRequestDuration.observe(labels, duration);
        httpRequestsTotal.inc(labels);
        httpRequestsInFlight.dec();
    });

    next();
}

// Get metrics for Prometheus scraping
export async function getMetrics() {
    return await register.metrics();
}

// Get content type for metrics response
export function getContentType() {
    return register.contentType;
}

export default register;

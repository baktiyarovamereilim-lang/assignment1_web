
const http = require('http');
const { handleRequest } = require('./router');

const PORT = process.env.PORT || 3000;

const server = http.createServer(async (req, res) => {
    const startTime = Date.now();

    res.on('finish', () => {
        const duration = Date.now() - startTime;

        console.log(
            `[${new Date().toISOString()}] ${req.method} ${req.url} ${res.statusCode} - ${duration}ms`
        );
    });

    try {
        await handleRequest(req, res);
    } catch (error) {
        console.error('Server error:', error);

        if (!res.headersSent) {
            res.writeHead(500, {
                'Content-Type': 'application/json; charset=utf-8'
            });

            res.end(JSON.stringify({
                error: {
                    status: 500,
                    message: 'Internal Server Error'
                }
            }));
        }
    }
});

server.listen(PORT, () => {
    console.log(`Courses API server is running on port ${PORT}`);
});

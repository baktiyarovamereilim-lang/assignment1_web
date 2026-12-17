
function sendJson(res, statusCode, data, extraHeaders = {}) {
    res.writeHead(statusCode, {
        'Content-Type': 'application/json; charset=utf-8',
        ...extraHeaders
    });

    res.end(JSON.stringify(data));
}

async function parseBody(req) {
    let body = '';

    for await (const chunk of req) {
        body += chunk;
    }

    let parsed;

    try {
        parsed = JSON.parse(body);
    } catch (error) {
        const err = new Error('Invalid JSON');
        err.status = 400;
        throw err;
    }

    if (
        parsed === null ||
        typeof parsed !== 'object' ||
        Array.isArray(parsed)
    ) {
        const err = new Error('Request body must be a JSON object');
        err.status = 400;
        throw err;
    }

    return parsed;
}

module.exports = {
    sendJson,
    parseBody
};

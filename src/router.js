
const { sendJson } = require('./utils');

const {
    getApiInfo,
    getAllCourses,
    getCourseById,
    createCourse,
    replaceCourse,
    updateCourse,
    deleteCourse
} = require('./handlers');

async function handleRequest(req, res) {
    const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
    const pathname = url.pathname.replace(/\/+$/, '') || '/';
    const method = req.method;

    // API information
    if (pathname === '/') {
        if (method === 'GET') {
            return getApiInfo(req, res);
        }
        return methodNotAllowed(res, ['GET']);
    }

    // All courses
    if (pathname === '/api/courses') {
        if (method === 'GET') {
            return getAllCourses(req, res, url);
        }

        if (method === 'POST') {
            return createCourse(req, res);
        }

        return methodNotAllowed(res, ['GET', 'POST']);
    }

    // One course by ID
    const match = pathname.match(/^\/api\/courses\/([^/]+)$/);

    if (match) {
        const id = decodeURIComponent(match[1]);

        if (method === 'GET') return getCourseById(req, res, id);
        if (method === 'PUT') return replaceCourse(req, res, id);
        if (method === 'PATCH') return updateCourse(req, res, id);
        if (method === 'DELETE') return deleteCourse(req, res, id);

        return methodNotAllowed(res, ['GET', 'PUT', 'PATCH', 'DELETE']);
    }

    return sendJson(res, 404, {
        error: {
            status: 404,
            message: 'Route not found'
        }
    });
}

function methodNotAllowed(res, methods) {
    return sendJson(res, 405, {
        error: {
            status: 405,
            message: 'Method not allowed'
        }
    }, {
        Allow: methods.join(', ')
    });
}

module.exports = { handleRequest };

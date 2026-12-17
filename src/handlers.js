
const { randomUUID } = require('crypto');
const { readAll, writeAll } = require('./storage');
const { sendJson, parseBody } = require('./utils');
const { validateCourse, pickCourseFields } = require('./validate');

// GET /
function getApiInfo(req, res) {
    return sendJson(res, 200, {
        name: 'Courses API',
        student: 'YOUR FULL NAME',
        group: 'YOUR GROUP',
        variant: 6,
        resource: 'Courses',
        endpoints: [
            'GET /',
            'GET /api/courses',
            'GET /api/courses/:id',
            'POST /api/courses',
            'PUT /api/courses/:id',
            'PATCH /api/courses/:id',
            'DELETE /api/courses/:id'
        ]
    });
}

// GET /api/courses
async function getAllCourses(req, res, url) {
    const courses = await readAll();
    const level = url.searchParams.get('level');

    let result = courses;

    if (level !== null) {
        result = courses.filter(course =>
            course.level.toLowerCase() === level.toLowerCase()
        );
    }

    return sendJson(res, 200, {
        count: result.length,
        data: result
    });
}

// GET /api/courses/:id
async function getCourseById(req, res, id) {
    const courses = await readAll();
    const course = courses.find(item => item.id === id);

    if (!course) {
        return sendJson(res, 404, {
            error: {
                status: 404,
                message: 'Course not found'
            }
        });
    }

    return sendJson(res, 200, { data: course });
}

// POST /api/courses
async function createCourse(req, res) {
    let body;

    try {
        body = await parseBody(req);
    } catch (error) {
        return sendJson(res, 400, {
            error: {
                status: 400,
                message: error.message
            }
        });
    }

    const courseData = pickCourseFields(body);
    const errors = validateCourse(courseData);

    if (errors.length > 0) {
        return sendJson(res, 400, {
            error: {
                status: 400,
                message: 'Validation failed',
                details: errors
            }
        });
    }

    const courses = await readAll();
    const now = new Date().toISOString();

    const newCourse = {
        id: randomUUID(),
        ...courseData,
        createdAt: now,
        updatedAt: now
    };

    courses.push(newCourse);
    await writeAll(courses);

    return sendJson(
        res,
        201,
        { data: newCourse },
        { Location: `/api/courses/${newCourse.id}` }
    );
}

// PUT /api/courses/:id
async function replaceCourse(req, res, id) {
    const courses = await readAll();
    const index = courses.findIndex(item => item.id === id);

    if (index === -1) {
        return sendJson(res, 404, {
            error: {
                status: 404,
                message: 'Course not found'
            }
        });
    }

    let body;

    try {
        body = await parseBody(req);
    } catch (error) {
        return sendJson(res, 400, {
            error: {
                status: 400,
                message: error.message
            }
        });
    }

    const courseData = pickCourseFields(body);
    const errors = validateCourse(courseData);

    if (errors.length > 0) {
        return sendJson(res, 400, {
            error: {
                status: 400,
                message: 'Validation failed',
                details: errors
            }
        });
    }

    const updatedCourse = {
        id,
        ...courseData,
        createdAt: courses[index].createdAt,
        updatedAt: new Date().toISOString()
    };

    courses[index] = updatedCourse;
    await writeAll(courses);

    return sendJson(res, 200, { data: updatedCourse });
}

// PATCH /api/courses/:id
async function updateCourse(req, res, id) {
    const courses = await readAll();
    const index = courses.findIndex(item => item.id === id);

    if (index === -1) {
        return sendJson(res, 404, {
            error: {
                status: 404,
                message: 'Course not found'
            }
        });
    }

    let body;

    try {
        body = await parseBody(req);
    } catch (error) {
        return sendJson(res, 400, {
            error: {
                status: 400,
                message: error.message
            }
        });
    }

    const courseData = pickCourseFields(body);
    const errors = validateCourse(courseData, true);

    if (errors.length > 0) {
        return sendJson(res, 400, {
            error: {
                status: 400,
                message: 'Validation failed',
                details: errors
            }
        });
    }

    const updatedCourse = {
        ...courses[index],
        ...courseData,
        updatedAt: new Date().toISOString()
    };

    courses[index] = updatedCourse;
    await writeAll(courses);

    return sendJson(res, 200, { data: updatedCourse });
}

// DELETE /api/courses/:id
async function deleteCourse(req, res, id) {
    const courses = await readAll();
    const index = courses.findIndex(item => item.id === id);

    if (index === -1) {
        return sendJson(res, 404, {
            error: {
                status: 404,
                message: 'Course not found'
            }
        });
    }

    courses.splice(index, 1);
    await writeAll(courses);

    res.writeHead(204);
    return res.end();
}

module.exports = {
    getApiInfo,
    getAllCourses,
    getCourseById,
    createCourse,
    replaceCourse,
    updateCourse,
    deleteCourse
};

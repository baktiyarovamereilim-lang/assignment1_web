
const ALLOWED_LEVELS = [
    'beginner',
    'intermediate',
    'advanced'
];

const ALLOWED_FIELDS = [
    'title',
    'instructor',
    'level',
    'credits'
];

function validateCourse(data, partial = false) {
    const errors = [];

    if (!partial) {
        for (const field of ALLOWED_FIELDS) {
            if (!(field in data)) {
                errors.push(`${field} is required`);
            }
        }
    }

    if ('title' in data &&
        (typeof data.title !== 'string' || !data.title.trim())) {
        errors.push('title must be a non-empty string');
    }

    if ('instructor' in data &&
        (typeof data.instructor !== 'string' || !data.instructor.trim())) {
        errors.push('instructor must be a non-empty string');
    }

    if ('level' in data &&
        !ALLOWED_LEVELS.includes(data.level)) {
        errors.push('level must be beginner, intermediate or advanced');
    }

    if ('credits' in data &&
        (!Number.isInteger(data.credits) ||
         data.credits < 1 || data.credits > 10)) {
        errors.push('credits must be an integer between 1 and 10');
    }

    if (partial && Object.keys(data).length === 0) {
        errors.push('At least one field must be provided');
    }

    return errors;
}

function pickCourseFields(data) {
    const course = {};

    for (const field of ALLOWED_FIELDS) {
        if (Object.prototype.hasOwnProperty.call(data, field)) {
            course[field] = data[field];
        }
    }

    return course;
}

module.exports = {
    validateCourse,
    pickCourseFields
};

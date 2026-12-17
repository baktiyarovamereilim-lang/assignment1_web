
const fs = require('fs/promises');
const path = require('path');

const DATA_FILE = path.join(__dirname, '..', 'data', 'courses.json');

// Read all courses from JSON file
async function readAll() {
    try {
        const content = await fs.readFile(DATA_FILE, 'utf8');
        const courses = JSON.parse(content);

        if (!Array.isArray(courses)) {
            throw new Error('Data file must contain an array');
        }

        return courses;
    } catch (error) {
        if (error.code === 'ENOENT') {
            await writeAll([]);
            return [];
        }

        throw error;
    }
}

// Save all courses to JSON file
async function writeAll(courses) {
    await fs.writeFile(
        DATA_FILE,
        JSON.stringify(courses, null, 2),
        'utf8'
    );
}

module.exports = {
    readAll,
    writeAll
};

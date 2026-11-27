import { Router } from 'express';
import { Course, normalizeCourseId } from '../models/Course.js';
import { Enrollment } from '../models/Enrollment.js';
import { HttpError, isDuplicateKeyError } from '../lib/httpError.js';
import { cleanString } from '../lib/utils.js';
import { serializeCourse } from '../lib/serializers.js';

const router = Router();

// GET /api/courses -> all courses with the number of enrolled students
router.get('/', async (req, res) => {
  const [courses, counts] = await Promise.all([
    Course.find().sort({ courseId: 1 }).lean(),
    Enrollment.aggregate([{ $group: { _id: '$course', count: { $sum: 1 } } }]),
  ]);
  const countByCourse = new Map(counts.map(({ _id, count }) => [String(_id), count]));

  res.json(courses.map((course) => serializeCourse(course, countByCourse.get(String(course._id)) ?? 0)));
});

// GET /api/courses/:courseId -> one course
router.get('/:courseId', async (req, res) => {
  const courseId = normalizeCourseId(cleanString(req.params.courseId));
  const course = await Course.findOne({ courseId }).lean();
  if (!course) throw new HttpError(404, `No course with ID ${courseId} was found.`);

  const enrollmentCount = await Enrollment.countDocuments({ course: course._id });
  res.json(serializeCourse(course, enrollmentCount));
});

// POST /api/courses { courseId, name }
router.post('/', async (req, res) => {
  const body = req.body ?? {};
  const values = {
    courseId: normalizeCourseId(cleanString(body.courseId)),
    name: cleanString(body.name),
  };

  try {
    const course = await Course.create(values);
    res.status(201).json({
      message: `Added course ${course.courseId}: ${course.name}.`,
      course: serializeCourse(course, 0),
    });
  } catch (error) {
    if (isDuplicateKeyError(error)) {
      throw new HttpError(409, `A course with ID ${values.courseId} already exists.`, {
        courseId: 'This course ID is already in use.',
      });
    }
    throw error;
  }
});

// DELETE /api/courses/:courseId -> deletes the course and all of its enrollments
router.delete('/:courseId', async (req, res) => {
  const courseId = normalizeCourseId(cleanString(req.params.courseId));
  const course = await Course.findOneAndDelete({ courseId }).lean();
  if (!course) throw new HttpError(404, `No course with ID ${courseId} was found.`);

  const { deletedCount } = await Enrollment.deleteMany({ course: course._id });
  const enrollmentNote = deletedCount === 1 ? '1 enrollment' : `${deletedCount} enrollments`;

  res.json({
    message: `Deleted course ${course.courseId} and removed ${enrollmentNote}.`,
    course: serializeCourse(course),
    removedEnrollments: deletedCount,
  });
});

export default router;

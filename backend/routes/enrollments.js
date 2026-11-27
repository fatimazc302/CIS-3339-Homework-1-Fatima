import { Router } from 'express';
import mongoose from 'mongoose';
import { Student } from '../models/Student.js';
import { Course, normalizeCourseId } from '../models/Course.js';
import { Enrollment } from '../models/Enrollment.js';
import { HttpError, isDuplicateKeyError } from '../lib/httpError.js';
import { cleanString } from '../lib/utils.js';
import { serializeCourse, serializeEnrollment, serializeStudent } from '../lib/serializers.js';

const router = Router();

const byName = (a, b) => a.name.localeCompare(b.name) || a.studentId.localeCompare(b.studentId);

/**
 * GET /api/enrollments?courseId=CIS%203339  -> the course and its enrolled students
 * GET /api/enrollments?studentId=1001       -> the student and their courses
 */
router.get('/', async (req, res) => {
  const courseId = normalizeCourseId(cleanString(req.query.courseId));
  const studentId = cleanString(req.query.studentId);

  if (courseId) {
    const course = await Course.findOne({ courseId }).lean();
    if (!course) throw new HttpError(404, `No course with ID ${courseId} was found.`);

    const enrollments = await Enrollment.find({ course: course._id }).populate('student').lean();
    const roster = enrollments
      .filter((enrollment) => enrollment.student) // skip any orphaned references
      .sort((a, b) => byName(a.student, b.student))
      .map((enrollment) => serializeEnrollment(enrollment, { course }));

    return res.json({ course: serializeCourse(course, roster.length), enrollments: roster });
  }

  if (studentId) {
    const student = await Student.findOne({ studentId }).lean();
    if (!student) throw new HttpError(404, `No student with ID ${studentId} was found.`);

    const enrollments = await Enrollment.find({ student: student._id }).populate('course').lean();
    const courses = enrollments
      .filter((enrollment) => enrollment.course)
      .sort((a, b) => a.course.courseId.localeCompare(b.course.courseId))
      .map((enrollment) => serializeEnrollment(enrollment, { student }));

    return res.json({ student: serializeStudent(student), enrollments: courses });
  }

  throw new HttpError(400, 'Provide a courseId or studentId query parameter.');
});

// POST /api/enrollments { studentId, courseId }
router.post('/', async (req, res) => {
  const body = req.body ?? {};
  const studentId = cleanString(body.studentId);
  const courseId = normalizeCourseId(cleanString(body.courseId));

  const fields = {};
  if (!studentId) fields.studentId = 'Choose a student.';
  if (!courseId) fields.courseId = 'Choose a course.';
  if (Object.keys(fields).length) throw new HttpError(400, 'Choose both a student and a course.', fields);

  // Referential integrity: both sides must exist before we create the link.
  const [student, course] = await Promise.all([
    Student.findOne({ studentId }).lean(),
    Course.findOne({ courseId }).lean(),
  ]);
  if (!student) {
    throw new HttpError(404, `No student with ID ${studentId} was found.`, {
      studentId: 'This student no longer exists.',
    });
  }
  if (!course) {
    throw new HttpError(404, `No course with ID ${courseId} was found.`, {
      courseId: 'This course no longer exists.',
    });
  }

  let enrollment;
  try {
    enrollment = await Enrollment.create({ student: student._id, course: course._id });
  } catch (error) {
    if (isDuplicateKeyError(error)) {
      throw new HttpError(409, `${student.name} is already enrolled in ${course.courseId}.`);
    }
    throw error;
  }

  // Guard against a student or course being deleted between the checks above
  // and the insert, so no dangling enrollment is ever left behind.
  const [studentStillExists, courseStillExists] = await Promise.all([
    Student.exists({ _id: student._id }),
    Course.exists({ _id: course._id }),
  ]);
  if (!studentStillExists || !courseStillExists) {
    await Enrollment.deleteOne({ _id: enrollment._id });
    throw new HttpError(409, 'The student or course was deleted while enrolling. Please try again.');
  }

  res.status(201).json({
    message: `Enrolled ${student.name} in ${course.courseId}.`,
    enrollment: serializeEnrollment(enrollment, { student, course }),
  });
});

// DELETE /api/enrollments/:id -> removes one enrollment (unenroll)
router.delete('/:id', async (req, res) => {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) throw new HttpError(400, 'Invalid enrollment ID.');

  const enrollment = await Enrollment.findById(id).populate(['student', 'course']).lean();
  const { deletedCount } = enrollment ? await Enrollment.deleteOne({ _id: id }) : { deletedCount: 0 };
  if (!deletedCount) throw new HttpError(404, 'That enrollment was not found. It may already have been removed.');

  const who = enrollment.student?.name ?? 'The student';
  const what = enrollment.course?.courseId ?? 'the course';
  res.json({ message: `Removed ${who} from ${what}.`, enrollment: serializeEnrollment(enrollment) });
});

export default router;

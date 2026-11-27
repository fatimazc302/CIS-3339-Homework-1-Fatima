import { Router } from 'express';
import { Student } from '../models/Student.js';
import { Enrollment } from '../models/Enrollment.js';
import { HttpError, isDuplicateKeyError } from '../lib/httpError.js';
import { cleanString, escapeRegex } from '../lib/utils.js';
import { serializeStudent } from '../lib/serializers.js';

const router = Router();

async function findStudentOr404(studentId) {
  const student = await Student.findOne({ studentId }).lean();
  if (!student) throw new HttpError(404, `No student with ID ${studentId} was found.`);
  return student;
}

/**
 * GET /api/students            -> all students, sorted by name
 * GET /api/students?search=jo  -> students whose name contains "jo"
 *                                 (case-insensitive) or whose ID is exactly "jo"
 */
router.get('/', async (req, res) => {
  const search = cleanString(req.query.search);
  const filter = search
    ? { $or: [{ name: new RegExp(escapeRegex(search), 'i') }, { studentId: search }] }
    : {};

  const students = await Student.find(filter).sort({ name: 1, studentId: 1 }).lean();
  res.json(students.map(serializeStudent));
});

// GET /api/students/:studentId -> one student
router.get('/:studentId', async (req, res) => {
  const student = await findStudentOr404(cleanString(req.params.studentId));
  res.json(serializeStudent(student));
});

// POST /api/students { name, studentId, phone, zip }
router.post('/', async (req, res) => {
  const body = req.body ?? {};
  const values = {
    studentId: cleanString(body.studentId),
    name: cleanString(body.name),
    phone: cleanString(body.phone),
    zip: cleanString(body.zip),
  };

  try {
    const student = await Student.create(values);
    res.status(201).json({
      message: `Added ${student.name} (ID ${student.studentId}).`,
      student: serializeStudent(student),
    });
  } catch (error) {
    if (isDuplicateKeyError(error)) {
      throw new HttpError(409, `A student with ID ${values.studentId} already exists.`, {
        studentId: 'This student ID is already in use.',
      });
    }
    throw error;
  }
});

// DELETE /api/students/:studentId -> deletes the student and all of their enrollments
router.delete('/:studentId', async (req, res) => {
  const studentId = cleanString(req.params.studentId);
  const student = await Student.findOneAndDelete({ studentId }).lean();
  if (!student) throw new HttpError(404, `No student with ID ${studentId} was found.`);

  const { deletedCount } = await Enrollment.deleteMany({ student: student._id });
  const enrollmentNote = deletedCount === 1 ? '1 enrollment' : `${deletedCount} enrollments`;

  res.json({
    message: `Deleted ${student.name} (ID ${student.studentId}) and removed ${enrollmentNote}.`,
    student: serializeStudent(student),
    removedEnrollments: deletedCount,
  });
});

export default router;

import { Router } from 'express';
import { Student } from '../models/Student.js';
import { Course } from '../models/Course.js';
import { Enrollment } from '../models/Enrollment.js';

const router = Router();

// GET /api/stats -> record counts for the dashboard
router.get('/', async (req, res) => {
  const [students, courses, enrollments] = await Promise.all([
    Student.countDocuments(),
    Course.countDocuments(),
    Enrollment.countDocuments(),
  ]);
  res.json({ students, courses, enrollments });
});

export default router;

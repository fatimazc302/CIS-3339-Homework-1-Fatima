/**
 * Thin wrapper around fetch() for the Express REST API.
 * Every failure is turned into an ApiError with a human-readable message and,
 * when the server provides them, per-field validation messages.
 */
export class ApiError extends Error {
  constructor(message, { status = 0, fields = {} } = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.fields = fields;
  }
}

const API_BASE = '/api';

async function request(path, { method = 'GET', body } = {}) {
  const options = { method, headers: { Accept: 'application/json' } };
  if (body !== undefined) {
    options.headers['Content-Type'] = 'application/json';
    options.body = JSON.stringify(body);
  }

  let response;
  try {
    response = await fetch(`${API_BASE}${path}`, options);
  } catch {
    throw new ApiError('Could not reach the server. Check that it is running and try again.');
  }

  const isJson = response.headers.get('content-type')?.includes('application/json');
  const data = isJson ? await response.json().catch(() => null) : null;

  if (!response.ok) {
    throw new ApiError(data?.error ?? `The request failed (HTTP ${response.status}).`, {
      status: response.status,
      fields: data?.fields ?? {},
    });
  }
  return data;
}

const enc = encodeURIComponent;

export const api = {
  stats: () => request('/stats'),

  students: {
    list: (search = '') => request(search ? `/students?search=${enc(search)}` : '/students'),
    create: (student) => request('/students', { method: 'POST', body: student }),
    remove: (studentId) => request(`/students/${enc(studentId)}`, { method: 'DELETE' }),
  },

  courses: {
    list: () => request('/courses'),
    create: (course) => request('/courses', { method: 'POST', body: course }),
    remove: (courseId) => request(`/courses/${enc(courseId)}`, { method: 'DELETE' }),
  },

  enrollments: {
    forCourse: (courseId) => request(`/enrollments?courseId=${enc(courseId)}`),
    forStudent: (studentId) => request(`/enrollments?studentId=${enc(studentId)}`),
    create: ({ studentId, courseId }) =>
      request('/enrollments', { method: 'POST', body: { studentId, courseId } }),
    remove: (enrollmentId) => request(`/enrollments/${enc(enrollmentId)}`, { method: 'DELETE' }),
  },
};

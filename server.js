const http = require('node:http');
const fs = require('node:fs/promises');
const path = require('node:path');
const { randomBytes } = require('node:crypto');

const root = __dirname;
const dataDir = path.join(root, '.local-data');
const statePath = path.join(dataDir, 'school-state.json');
const mimeTypes = {
  '.css': 'text/css; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.ico': 'image/x-icon',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.webmanifest': 'application/manifest+json; charset=utf-8'
};
let schoolState = null;
let revision = 0;
let persistQueue = Promise.resolve();
let applicationQueue = Promise.resolve();
const applicationRateLimits = new Map();

function sendJson(response, statusCode, body) {
  response.writeHead(statusCode, {
    'Cache-Control': 'no-store',
    'Content-Type': 'application/json; charset=utf-8'
  });
  response.end(JSON.stringify(body));
}

async function readBody(request) {
  const chunks = [];
  let size = 0;
  for await (const chunk of request) {
    size += chunk.length;
    if (size > 25 * 1024 * 1024) throw new Error('Request is too large.');
    chunks.push(chunk);
  }
  return JSON.parse(Buffer.concat(chunks).toString('utf8'));
}

function validSchoolState(value) {
  return value && Array.isArray(value.staff) && Array.isArray(value.classes) && Array.isArray(value.students);
}

function persistState(nextState) {
  const operation = persistQueue.then(async () => {
    const applications = new Map((schoolState?.applications || []).map(application => [application.id, application]));
    for (const application of nextState.applications || []) applications.set(application.id, application);
    nextState.applications = [...applications.values()];
    await fs.mkdir(dataDir, { recursive: true });
    const temporaryPath = `${statePath}.${process.pid}.${revision + 1}.tmp`;
    await fs.writeFile(temporaryPath, JSON.stringify(nextState), 'utf8');
    await fs.rename(temporaryPath, statePath);
    schoolState = nextState;
    revision += 1;
  });
  persistQueue = operation.catch(() => {});
  return operation;
}

async function loadState() {
  try {
    schoolState = JSON.parse(await fs.readFile(statePath, 'utf8'));
    revision = 1;
  } catch (error) {
    if (error.code !== 'ENOENT') console.error('Could not load shared school data:', error.message);
  }
}

async function handleApi(request, response, pathname) {
  if (request.method === 'GET' && pathname === '/api/application-options') {
    if (!schoolState) return sendJson(response, 503, { error: 'The school application portal is not ready yet.' });
    const grades = new Map();
    for (const classroom of schoolState.classes || []) {
      const match = String(classroom.name || '').match(/^Grade\s*(8|9|10|11)(?:\s*[A-Z])?$/i);
      if (match && !grades.has(match[1])) grades.set(match[1], { id: classroom.id, name: `Grade ${match[1]}` });
    }
    return sendJson(response, 200, { classes: [...grades.values()].sort((left, right) => Number(left.name.slice(6)) - Number(right.name.slice(6))) });
  }

  if (request.method === 'POST' && pathname === '/api/apply') {
    let body;
    try {
      body = await readBody(request);
    } catch (error) {
      return sendJson(response, 400, { error: error.message });
    }
    if (!body || typeof body !== 'object' || Array.isArray(body)) return sendJson(response, 400, { error: 'Invalid application.' });
    if (body.website) return sendJson(response, 202, { submitted: true });
    if (!schoolState) return sendJson(response, 503, { error: 'The school application portal is not ready yet.' });

    const studentName = String(body.studentName || '').trim();
    const guardianName = String(body.guardianName || '').trim();
    const phone = String(body.phone || '').trim();
    const notes = String(body.notes || '').trim();
    const classId = Number(body.classId);
    const classroom = schoolState.classes.find(item => item.id == classId);
    const gradeMatch = String(classroom?.name || '').match(/^Grade\s*(8|9|10|11)(?:\s*[A-Z])?$/i);
    const requestedGrade = String(body.requestedGrade || '').trim();
    const validUpload = upload => {
      if (upload == null) return true;
      if (!upload || typeof upload !== 'object' || typeof upload.name !== 'string' || upload.name.length > 255 || !['application/pdf', 'image/png', 'image/jpeg'].includes(upload.type) || typeof upload.data !== 'string') return false;
      const match = upload.data.match(/^data:(application\/pdf|image\/png|image\/jpeg);base64,([A-Za-z0-9+/]+=*)$/);
      if (!match || match[1] !== upload.type) return false;
      const bytes = Buffer.from(match[2], 'base64');
      if (bytes.length > 5 * 1024 * 1024) return false;
      if (upload.type === 'application/pdf') return bytes.subarray(0, 5).toString() === '%PDF-';
      if (upload.type === 'image/png') return bytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
      return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
    };
    if (!studentName || studentName.length > 100 || !guardianName || guardianName.length > 100 || !phone || phone.length > 40 || notes.length > 500 || !Number.isInteger(classId) || !gradeMatch || (requestedGrade && requestedGrade !== `Grade ${gradeMatch[1]}`)) {
      return sendJson(response, 400, { error: 'Check the required details and requested class.' });
    }
    if (!validUpload(body.grade7Results) || !validUpload(body.studentId)) return sendJson(response, 400, { error: 'Each upload must be a valid PDF, PNG, or JPEG file no larger than 5 MB.' });

    const address = request.socket.remoteAddress || 'unknown';
    const now = Date.now();
    const limit = applicationRateLimits.get(address);
    if (limit && now < limit.resetAt && limit.count >= 10) return sendJson(response, 429, { error: 'Too many applications from this connection. Please try again later.' });
    applicationRateLimits.set(address, limit && now < limit.resetAt ? { count: limit.count + 1, resetAt: limit.resetAt } : { count: 1, resetAt: now + 60 * 60 * 1000 });

    const operation = applicationQueue.then(async () => {
      const nextState = JSON.parse(JSON.stringify(schoolState));
      nextState.applications = nextState.applications || [];
      const id = `app-${now.toString(36)}-${randomBytes(4).toString('hex')}`;
      nextState.applications.push({ id, studentName, guardianName, phone, classId, requestedGrade: requestedGrade || `Grade ${gradeMatch[1]}`, notes, grade7Results: body.grade7Results || null, studentId: body.studentId || null, date: new Date().toISOString().slice(0, 10), status: 'Pending' });
      await persistState(nextState);
      return id;
    });
    applicationQueue = operation.catch(() => {});
    try {
      const id = await operation;
      return sendJson(response, 201, { submitted: true, reference: id });
    } catch (error) {
      console.error('Could not save student application:', error.message);
      return sendJson(response, 500, { error: 'Could not save the application. Please try again.' });
    }
  }

  if (request.method === 'GET' && pathname === '/api/state') {
    return sendJson(response, 200, { state: schoolState, revision });
  }

  if (request.method === 'PUT' && pathname === '/api/state') {
    let body;
    try {
      body = await readBody(request);
    } catch (error) {
      return sendJson(response, 400, { error: error.message });
    }
    if (!validSchoolState(body)) return sendJson(response, 400, { error: 'Invalid school data.' });
    if (schoolState) {
      body.lessonAtt = { ...(schoolState.lessonAtt || {}), ...(body.lessonAtt || {}) };
      const applications = new Map((schoolState.applications || []).map(application => [application.id, application]));
      for (const application of body.applications || []) applications.set(application.id, application);
      body.applications = [...applications.values()];
      const incomingStaffAttendance = body.staffAttendance || {};
      body.staffAttendance = { ...(schoolState.staffAttendance || {}) };
      for (const [date, records] of Object.entries(incomingStaffAttendance)) {
        body.staffAttendance[date] = { ...(schoolState.staffAttendance?.[date] || {}), ...records };
      }
      const currentExams = new Map((schoolState.exams || []).map(exam => [exam.id, exam]));
      body.exams = (body.exams || []).map(exam => {
        const current = currentExams.get(exam.id);
        return current ? { ...exam, marks: { ...(current.marks || {}), ...(exam.marks || {}) } } : exam;
      });
      const labs = new Map((schoolState.labs || []).map(booking => [booking.id, booking]));
      for (const booking of body.labs || []) labs.set(booking.id, booking);
      body.labs = [...labs.values()];
    }
    await persistState(body);
    return sendJson(response, 200, { revision });
  }

  if (request.method === 'POST' && pathname === '/api/teacher-sync') {
    let updates;
    try {
      updates = await readBody(request);
    } catch (error) {
      return sendJson(response, 400, { error: error.message });
    }
    if (!schoolState) return sendJson(response, 409, { error: 'Open the Main App once to initialize shared school data.' });

    const nextState = JSON.parse(JSON.stringify(schoolState));
    nextState.lessonAtt = nextState.lessonAtt || {};
    Object.assign(nextState.lessonAtt, updates.lessonAtt || {});
    nextState.events = nextState.events || [];
    for (const event of updates.events || []) {
      if (!event || event.id == null) continue;
      const existingIndex = nextState.events.findIndex(item => item.id == event.id);
      if (existingIndex < 0) nextState.events.push(event);
      else nextState.events[existingIndex] = event;
    }
    nextState.staffAttendance = nextState.staffAttendance || {};
    for (const [date, records] of Object.entries(updates.staffAttendance || {})) {
      nextState.staffAttendance[date] = { ...(nextState.staffAttendance[date] || {}), ...records };
    }

    for (const update of updates.marks || []) {
      const exam = (nextState.exams || []).find(item => item.id == update.id);
      if (exam && update.marks && typeof update.marks === 'object') exam.marks = update.marks;
    }

    nextState.labs = nextState.labs || [];
    for (const booking of updates.labs || []) {
      if (!booking || booking.id == null) continue;
      const existingIndex = nextState.labs.findIndex(item => item.id == booking.id);
      if (existingIndex < 0) nextState.labs.push(booking);
      else nextState.labs[existingIndex] = booking;
    }

    await persistState(nextState);
    return sendJson(response, 200, { revision });
  }

  return sendJson(response, 404, { error: 'API route not found.' });
}

async function serveFile(request, response, pathname) {
  let decodedPath;
  try {
    decodedPath = decodeURIComponent(pathname);
  } catch {
    response.writeHead(400).end('Invalid path');
    return;
  }
  const relativePath = decodedPath === '/' ? 'index.html' : decodedPath.replace(/^\/+/, '');
  const filePath = path.resolve(root, relativePath);
  if (!filePath.startsWith(`${root}${path.sep}`) || relativePath.startsWith('.local-data/')) {
    response.writeHead(404).end('Not found');
    return;
  }

  try {
    const file = await fs.readFile(filePath);
    response.writeHead(200, {
      'Cache-Control': /\.(html|webmanifest)$/.test(filePath) ? 'no-cache' : 'public, max-age=3600',
      'Content-Type': mimeTypes[path.extname(filePath)] || 'application/octet-stream'
    });
    if (request.method === 'HEAD') response.end();
    else response.end(file);
  } catch (error) {
    response.writeHead(error.code === 'ENOENT' ? 404 : 500).end(error.code === 'ENOENT' ? 'Not found' : 'Unable to read file');
  }
}

async function start() {
  await loadState();
  const host = process.argv.includes('--lan') ? '0.0.0.0' : (process.env.HOST || '127.0.0.1');
  const port = Number(process.env.PORT || 3000);
  const server = http.createServer(async (request, response) => {
    const url = new URL(request.url, `http://${request.headers.host || 'localhost'}`);
    if (url.pathname.startsWith('/api/')) return handleApi(request, response, url.pathname);
    if (request.method !== 'GET' && request.method !== 'HEAD') {
      response.writeHead(405).end('Method not allowed');
      return;
    }
    await serveFile(request, response, url.pathname);
  });

  server.on('error', error => {
    if (error.code === 'EADDRINUSE' && !process.env.PORT) {
      server.listen(0, host);
      return;
    }
    console.error('Could not start ORA EduWatch server:', error.message);
    process.exitCode = 1;
  });

  server.listen(port, host, () => {
    const address = server.address();
    const actualPort = typeof address === 'object' && address ? address.port : port;
    console.log(`ORA EduWatch server running at http://${host}:${actualPort}`);
    if (host === '0.0.0.0') console.log('LAN mode is enabled. Use only on a trusted private network; do not port-forward this demo.');
  });
}

start().catch(error => {
  console.error('Could not start ORA EduWatch server:', error);
  process.exitCode = 1;
});
/**
 * API Test Suite - EduAssess (InformaticsAssess)
 * Comprehensive test: status codes, auth (401), authorization (403), IDOR, validation
 * Run: node tests/api-test.js
 */

const BASE_URL = 'http://localhost:5000/api';

// ============ Test State ============
let adminCookies = '';
let teacher1Cookies = '';
let teacher2Cookies = '';
let newUserCookies = '';

// Seed data IDs (will be discovered during tests)
let teacher1ClassId = null;
let teacher1StudentId = null;
let teacher2ClassId = null;
let teacher1RubricId = null;
let teacher1CriteriaId = null;
let teacher1ChecklistId = null;
let teacher1ChecklistItemId = null;
let newClassId = null;
let newRubricId = null;
let newChecklistId = null;
let newGradeSheetId = null;
let newNotificationId = null;
let toggleUserId = null;

const results = [];
let passCount = 0;
let failCount = 0;

// Seed accounts
const ADMIN = { email: 'admin@eduassess.vn', password: 'admin123' };
const TEACHER1 = { email: 'nguyenvana@gmail.com', password: 'teacher123' };
const TEACHER2 = { email: 'tranthib@gmail.com', password: 'teacher123' };
const NEW_USER_EMAIL = `test_api_${Date.now()}@test.com`;
const NEW_USER_PASS = 'Test123456!';

// ============ Helpers ============

function extractCookies(headers) {
  const cookies = [];
  const setCookieHeaders = headers.getSetCookie ? headers.getSetCookie() : [];
  if (setCookieHeaders.length === 0) {
    const raw = headers.get('set-cookie');
    if (raw) {
      raw.split(/,(?=\s*\w+=)/).forEach(c => {
        const match = c.trim().match(/^([^=]+)=([^;]*)/);
        if (match) cookies.push(`${match[1]}=${match[2]}`);
      });
    }
  } else {
    setCookieHeaders.forEach(c => {
      const match = c.match(/^([^=]+)=([^;]*)/);
      if (match) cookies.push(`${match[1]}=${match[2]}`);
    });
  }
  return cookies.join('; ');
}

async function req(method, path, body = null, cookies = '') {
  const opts = {
    method,
    headers: { 'Content-Type': 'application/json' },
    redirect: 'manual',
  };
  if (cookies) opts.headers['Cookie'] = cookies;
  if (body && method !== 'GET') opts.body = JSON.stringify(body);

  try {
    const res = await fetch(`${BASE_URL}${path}`, opts);
    const text = await res.text();
    let data;
    try { data = JSON.parse(text); } catch { data = text; }
    const resCookies = extractCookies(res.headers);
    return { status: res.status, data, cookies: resCookies };
  } catch (err) {
    return { status: 0, data: { error: err.message }, cookies: '' };
  }
}

async function reqMultipart(path, fields, fileBuffer, fileName, cookies = '') {
  try {
    const formData = new FormData();

    // Add text fields
    for (const [key, val] of Object.entries(fields)) {
      formData.append(key, String(val));
    }

    // Add file as Blob
    if (fileBuffer) {
      const blob = new Blob([fileBuffer], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
      });
      formData.append('file', blob, fileName);
    }

    const res = await fetch(`${BASE_URL}${path}`, {
      method: 'POST',
      headers: { 'Cookie': cookies },
      body: formData,
    });
    const text = await res.text();
    let data;
    try { data = JSON.parse(text); } catch { data = text; }
    return { status: res.status, data };
  } catch (err) {
    return { status: 0, data: { error: err.message } };
  }
}

function createExcelBuffer(rows) {
  const xlsx = require('xlsx');
  const wb = xlsx.utils.book_new();
  const ws = xlsx.utils.json_to_sheet(rows);
  xlsx.utils.book_append_sheet(wb, ws, 'Điểm');
  return xlsx.write(wb, { type: 'buffer', bookType: 'xlsx' });
}

function log(pass, category, endpoint, desc, expected, actual, severity = 'Trung bình') {
  results.push({ status: pass ? 'PASS' : 'FAIL', category, endpoint, desc, expected: String(expected), actual: String(actual), severity });
  if (pass) {
    passCount++;
    console.log(`  ✅ ${desc}`);
  } else {
    failCount++;
    console.log(`  ❌ ${desc} | Expected: ${expected} | Actual: ${actual}`);
  }
}

async function login(email, password) {
  const r = await req('POST', '/auth/login', { email, password });
  return { cookies: r.cookies, token: r.data?.token, status: r.status, data: r.data };
}

// ============ Test Suites ============

async function testHealth() {
  console.log('\n══════════════════════════════════════');
  console.log('📋 HEALTH CHECK');
  console.log('══════════════════════════════════════');
  const r = await req('GET', '/health');
  log(r.status === 200, 'API', 'GET /health', 'Health check returns 200', 200, r.status, 'Nghiêm trọng');
  log(r.data?.status === 'OK', 'API', 'GET /health', 'Body has status OK', 'OK', r.data?.status, 'Nghiêm trọng');
}

async function setupAccounts() {
  console.log('\n══════════════════════════════════════');
  console.log('🔑 SETUP - Login tất cả tài khoản');
  console.log('══════════════════════════════════════');

  // Admin login
  let r = await login(ADMIN.email, ADMIN.password);
  if (r.status === 200) {
    adminCookies = r.cookies;
    log(true, 'Setup', 'POST /auth/login', 'Admin login thành công', 200, r.status, 'Nghiêm trọng');
  } else {
    log(false, 'Setup', 'POST /auth/login', 'Admin login THẤT BẠI - nhiều test sẽ skip', 200, r.status, 'Nghiêm trọng');
  }

  // Teacher1 login
  r = await login(TEACHER1.email, TEACHER1.password);
  if (r.status === 200) {
    teacher1Cookies = r.cookies;
    log(true, 'Setup', 'POST /auth/login', 'Teacher1 login thành công', 200, r.status, 'Nghiêm trọng');
  } else {
    log(false, 'Setup', 'POST /auth/login', 'Teacher1 login THẤT BẠI', 200, r.status, 'Nghiêm trọng');
  }

  // Teacher2 login
  r = await login(TEACHER2.email, TEACHER2.password);
  if (r.status === 200) {
    teacher2Cookies = r.cookies;
    log(true, 'Setup', 'POST /auth/login', 'Teacher2 login thành công', 200, r.status, 'Nghiêm trọng');
  } else {
    log(false, 'Setup', 'POST /auth/login', 'Teacher2 login THẤT BẠI', 200, r.status, 'Nghiêm trọng');
  }

  // Discover Teacher1 classes
  r = await req('GET', '/classes?status=all', null, teacher1Cookies);
  if (r.data?.classes?.length > 0) {
    teacher1ClassId = r.data.classes[0].id;
    // Get students
    const detail = await req('GET', `/classes/${teacher1ClassId}`, null, teacher1Cookies);
    if (detail.data?.class?.students?.length > 0) {
      teacher1StudentId = detail.data.class.students[0].id;
    }
  }

  // Discover Teacher2 classes
  r = await req('GET', '/classes?status=all', null, teacher2Cookies);
  if (r.data?.classes?.length > 0) {
    teacher2ClassId = r.data.classes[0].id;
  }

  // Discover Teacher1 rubrics
  r = await req('GET', '/rubrics', null, teacher1Cookies);
  if (Array.isArray(r.data) && r.data.length > 0) {
    teacher1RubricId = r.data[0].id;
  } else if (r.data?.rubrics?.length > 0) {
    teacher1RubricId = r.data.rubrics[0].id;
  }
  if (teacher1RubricId) {
    const detail = await req('GET', `/rubrics/${teacher1RubricId}`, null, teacher1Cookies);
    const criteria = detail.data?.rubric?.criteria || detail.data?.criteria || [];
    if (criteria.length > 0) teacher1CriteriaId = criteria[0].id;
  }

  console.log(`  ℹ️  Teacher1 class=${teacher1ClassId}, student=${teacher1StudentId}, rubric=${teacher1RubricId}`);
  console.log(`  ℹ️  Teacher2 class=${teacher2ClassId}`);
}

async function testAuth() {
  console.log('\n══════════════════════════════════════');
  console.log('📋 AUTH - Đăng ký / Đăng nhập / Token');
  console.log('══════════════════════════════════════');

  // === 401: No auth ===
  let r = await req('GET', '/auth/me');
  log(r.status === 401, '401', 'GET /auth/me', '[401] Không có token → 401', 401, r.status, 'Nghiêm trọng');

  r = await req('GET', '/auth/me', null, 'token=invalidtoken123');
  log(r.status === 401, '401', 'GET /auth/me', '[401] Token sai → 401', 401, r.status, 'Nghiêm trọng');

  r = await req('GET', '/auth/me', null, 'token=eyJhbGciOiJIUzI1NiJ9.eyJpZCI6MX0.fake');
  log(r.status === 401, '401', 'GET /auth/me', '[401] JWT giả → 401', 401, r.status, 'Nghiêm trọng');

  // Login sai
  r = await req('POST', '/auth/login', { email: TEACHER1.email, password: 'wrongpassword' });
  log(r.status === 401, '401', 'POST /auth/login', '[401] Sai mật khẩu → 401', 401, r.status, 'Nghiêm trọng');

  r = await req('POST', '/auth/login', { email: 'nonexist@test.com', password: 'test123' });
  log(r.status === 401, '401', 'POST /auth/login', '[401] Email không tồn tại → 401', 401, r.status, 'Nghiêm trọng');

  // Register
  r = await req('POST', '/auth/register', { email: NEW_USER_EMAIL, password: NEW_USER_PASS, full_name: 'Test User' });
  log(r.status === 201, 'API', 'POST /auth/register', 'Đăng ký thành công → 201', 201, r.status, 'Nghiêm trọng');
  if (r.cookies) newUserCookies = r.cookies;

  r = await req('POST', '/auth/register', { email: NEW_USER_EMAIL, password: NEW_USER_PASS, full_name: 'Dup' });
  log(r.status === 400, 'Validation', 'POST /auth/register', 'Email trùng → 400', 400, r.status, 'Cao');

  // Register empty body
  r = await req('POST', '/auth/register', {});
  log(r.status === 400, 'Validation', 'POST /auth/register', 'Body rỗng → phải 400 (không phải 500)', 400, r.status, 'Cao');

  // Login empty body
  r = await req('POST', '/auth/login', {});
  log(r.status === 400 || r.status === 401, 'Validation', 'POST /auth/login', 'Login body rỗng → 400/401', '400/401', r.status, 'Cao');

  // Refresh token
  r = await req('POST', '/auth/refresh-token');
  log(r.status === 401, '401', 'POST /auth/refresh-token', '[401] Refresh không có cookie → 401', 401, r.status, 'Cao');

  r = await req('POST', '/auth/refresh-token', null, teacher1Cookies);
  log(r.status === 200, 'API', 'POST /auth/refresh-token', 'Refresh với cookie hợp lệ → 200', 200, r.status, 'Cao');

  // Get me
  r = await req('GET', '/auth/me', null, teacher1Cookies);
  log(r.status === 200, 'API', 'GET /auth/me', 'Get me với token → 200', 200, r.status, 'Nghiêm trọng');
  log(r.data?.user?.email === TEACHER1.email, 'API', 'GET /auth/me', 'Trả đúng email user', TEACHER1.email, r.data?.user?.email, 'Cao');

  // Logout
  r = await req('POST', '/auth/logout', null, teacher1Cookies);
  log(r.status === 200, 'API', 'POST /auth/logout', 'Logout → 200', 200, r.status, 'Cao');

  // Re-login teacher1
  const relogin = await login(TEACHER1.email, TEACHER1.password);
  teacher1Cookies = relogin.cookies;
}

async function testUser() {
  console.log('\n══════════════════════════════════════');
  console.log('📋 USER - Profile / Change Password');
  console.log('══════════════════════════════════════');

  // 401
  let r = await req('PUT', '/user/profile', { full_name: 'Hack' });
  log(r.status === 401, '401', 'PUT /user/profile', '[401] Cập nhật profile không auth → 401', 401, r.status, 'Nghiêm trọng');

  r = await req('PUT', '/user/change-password', { current_password: 'a', new_password: 'b' });
  log(r.status === 401, '401', 'PUT /user/change-password', '[401] Đổi pass không auth → 401', 401, r.status, 'Nghiêm trọng');

  // Valid
  r = await req('PUT', '/user/profile', { full_name: 'Nguyễn Văn A Updated' }, teacher1Cookies);
  log(r.status === 200, 'API', 'PUT /user/profile', 'Cập nhật profile → 200', 200, r.status, 'Cao');

  // Wrong current password
  r = await req('PUT', '/user/change-password', { current_password: 'wrongpass', new_password: 'NewPass1!' }, teacher1Cookies);
  log(r.status === 400 || r.status === 401, 'Validation', 'PUT /user/change-password', 'Sai mật khẩu cũ → 400/401', '400/401', r.status, 'Cao');
}

async function testClasses_401() {
  console.log('\n══════════════════════════════════════');
  console.log('📋 CLASSES - 401 (Không đăng nhập)');
  console.log('══════════════════════════════════════');

  const endpoints = [
    ['GET', '/classes'],
    ['POST', '/classes'],
    ['GET', '/classes/1'],
    ['PUT', '/classes/1'],
    ['PUT', '/classes/1/archive'],
    ['POST', '/classes/1/students'],
    ['DELETE', '/classes/students/1'],
  ];

  for (const [method, path] of endpoints) {
    const r = await req(method, path, method !== 'GET' ? {} : null);
    log(r.status === 401, '401', `${method} ${path}`, `[401] ${method} ${path} không auth → 401`, 401, r.status, 'Nghiêm trọng');
  }
}

async function testClasses_403_IDOR() {
  console.log('\n══════════════════════════════════════');
  console.log('📋 CLASSES - 403/IDOR (Teacher truy cập data người khác)');
  console.log('══════════════════════════════════════');

  if (!teacher2ClassId) {
    console.log('  ⚠️  Không tìm được class của Teacher2 → skip IDOR tests');
    return;
  }

  // Teacher1 cố truy cập class của Teacher2
  let r = await req('GET', `/classes/${teacher2ClassId}`, null, teacher1Cookies);
  log(r.status === 404 || r.status === 403, 'IDOR', `GET /classes/${teacher2ClassId}`, '[IDOR] Teacher1 xem class Teacher2 → 404/403', '404/403', r.status, 'Nghiêm trọng');

  r = await req('PUT', `/classes/${teacher2ClassId}`, { name: 'Hacked!' }, teacher1Cookies);
  log(r.status === 404 || r.status === 403, 'IDOR', `PUT /classes/${teacher2ClassId}`, '[IDOR] Teacher1 sửa class Teacher2 → 404/403', '404/403', r.status, 'Nghiêm trọng');

  r = await req('PUT', `/classes/${teacher2ClassId}/archive`, { action: 'delete' }, teacher1Cookies);
  log(r.status === 404 || r.status === 403, 'IDOR', `PUT /classes/${teacher2ClassId}/archive`, '[IDOR] Teacher1 xóa class Teacher2 → 404/403', '404/403', r.status, 'Nghiêm trọng');

  r = await req('POST', `/classes/${teacher2ClassId}/students`, { students: [{ student_name: 'Spy' }] }, teacher1Cookies);
  log(r.status === 404 || r.status === 403, 'IDOR', `POST /classes/${teacher2ClassId}/students`, '[IDOR] Teacher1 thêm SV vào class Teacher2 → 404/403', '404/403', r.status, 'Nghiêm trọng');

  // Non-existent class
  r = await req('GET', '/classes/99999', null, teacher1Cookies);
  log(r.status === 404, 'API', 'GET /classes/99999', 'Class không tồn tại → 404', 404, r.status, 'Trung bình');
}

async function testClasses_CRUD() {
  console.log('\n══════════════════════════════════════');
  console.log('📋 CLASSES - CRUD chính');
  console.log('══════════════════════════════════════');

  // Get classes
  let r = await req('GET', '/classes', null, teacher1Cookies);
  log(r.status === 200, 'API', 'GET /classes', 'Lấy danh sách lớp → 200', 200, r.status, 'Cao');
  log(!!r.data?.classes, 'API', 'GET /classes', 'Trả về trường classes', 'truthy', !!r.data?.classes, 'Cao');

  r = await req('GET', '/classes?status=active', null, teacher1Cookies);
  log(r.status === 200, 'API', 'GET /classes?status=active', 'Filter active → 200', 200, r.status, 'Trung bình');

  r = await req('GET', '/classes?status=archived', null, teacher1Cookies);
  log(r.status === 200, 'API', 'GET /classes?status=archived', 'Filter archived → 200', 200, r.status, 'Trung bình');

  r = await req('GET', '/classes?status=all', null, teacher1Cookies);
  log(r.status === 200, 'API', 'GET /classes?status=all', 'Filter all → 200', 200, r.status, 'Trung bình');

  // Create class
  r = await req('POST', '/classes', {
    name: 'Lớp Test API',
    school_year: '2025-2026',
    description: 'Created by API test',
    students: [
      { student_name: 'SV Test 1', student_code: 'TEST001' },
      { student_name: 'SV Test 2', student_code: 'TEST002' },
    ]
  }, teacher1Cookies);
  log(r.status === 201, 'API', 'POST /classes', 'Tạo class mới → 201', 201, r.status, 'Nghiêm trọng');
  newClassId = r.data?.class?.id;

  // Create class - empty body (validation)
  r = await req('POST', '/classes', {}, teacher1Cookies);
  log(r.status === 400, 'Validation', 'POST /classes', 'Tạo class body rỗng → phải 400 (không 500)', 400, r.status, 'Cao');

  if (newClassId) {
    // Detail
    r = await req('GET', `/classes/${newClassId}`, null, teacher1Cookies);
    log(r.status === 200, 'API', `GET /classes/${newClassId}`, 'Chi tiết class → 200', 200, r.status, 'Cao');

    // Update
    r = await req('PUT', `/classes/${newClassId}`, { name: 'Lớp Đã Sửa' }, teacher1Cookies);
    log(r.status === 200, 'API', `PUT /classes/${newClassId}`, 'Cập nhật class → 200', 200, r.status, 'Cao');

    // Add students
    r = await req('POST', `/classes/${newClassId}/students`, { students: [{ student_name: 'SV Mới' }] }, teacher1Cookies);
    log(r.status === 200 || r.status === 201, 'API', `POST /classes/${newClassId}/students`, 'Thêm SV → 200/201', '200/201', r.status, 'Cao');

    // Archive
    r = await req('PUT', `/classes/${newClassId}/archive`, { action: 'archive' }, teacher1Cookies);
    log(r.status === 200, 'API', `PUT /classes/${newClassId}/archive`, 'Lưu trữ class → 200', 200, r.status, 'Cao');

    // Restore
    r = await req('PUT', `/classes/${newClassId}/archive`, { action: 'restore' }, teacher1Cookies);
    log(r.status === 200, 'API', `PUT /classes/${newClassId}/archive`, 'Khôi phục class → 200', 200, r.status, 'Cao');
  }
}

async function testGrades_401() {
  console.log('\n══════════════════════════════════════');
  console.log('📋 GRADES - 401 (Không đăng nhập)');
  console.log('══════════════════════════════════════');

  const endpoints = [
    ['GET', '/grades/analytics'],
    ['GET', '/grades/template/1'],
    ['GET', '/grades/1'],
    ['POST', '/grades/upload'],
    ['POST', '/grades/1/questions'],
    ['GET', '/grades/1/questions'],
    ['DELETE', '/grades/1'],
  ];

  for (const [method, path] of endpoints) {
    const r = await req(method, path, method !== 'GET' ? {} : null);
    log(r.status === 401, '401', `${method} /grades/...`, `[401] ${method} ${path} không auth → 401`, 401, r.status, 'Nghiêm trọng');
  }
}

async function testGrades_403() {
  console.log('\n══════════════════════════════════════');
  console.log('📋 GRADES - 403/IDOR');
  console.log('══════════════════════════════════════');

  // Get Teacher1's grade sheets
  let r = await req('GET', '/grades/analytics', null, teacher1Cookies);
  log(r.status === 200, 'API', 'GET /grades/analytics', 'Analytics → 200', 200, r.status, 'Cao');

  if (teacher1ClassId) {
    r = await req('GET', `/grades/template/${teacher1ClassId}`, null, teacher1Cookies);
    log(r.status === 200, 'API', `GET /grades/template/${teacher1ClassId}`, 'Template → 200', 200, r.status, 'Cao');
  }

  // Teacher2 accessing Teacher1's template
  if (teacher1ClassId) {
    r = await req('GET', `/grades/template/${teacher1ClassId}`, null, teacher2Cookies);
    log(r.status === 404 || r.status === 403, 'IDOR', `GET /grades/template/${teacher1ClassId}`, '[IDOR] Teacher2 lấy template class Teacher1 → 404/403', '404/403', r.status, 'Cao');
  }

  // Non-existent grade
  r = await req('GET', '/grades/99999', null, teacher1Cookies);
  log(r.status === 404 || r.status === 403, 'API', 'GET /grades/99999', 'Grade không tồn tại → 404', '404/403', r.status, 'Trung bình');

  // Upload without file
  r = await req('POST', '/grades/upload', { class_id: teacher1ClassId, name: 'Test' }, teacher1Cookies);
  log(r.status === 400, 'Validation', 'POST /grades/upload', 'Upload không có file → phải 400', 400, r.status, 'Cao');
}

async function testRubrics_401() {
  console.log('\n══════════════════════════════════════');
  console.log('📋 RUBRICS - 401 (Không đăng nhập)');
  console.log('══════════════════════════════════════');

  const endpoints = [
    ['GET', '/rubrics'],
    ['GET', '/rubrics/1'],
    ['POST', '/rubrics'],
    ['PUT', '/rubrics/1'],
    ['POST', '/rubrics/1/copy'],
    ['GET', '/rubrics/1/assessments'],
    ['POST', '/rubrics/1/assessments'],
    ['DELETE', '/rubrics/1'],
  ];

  for (const [method, path] of endpoints) {
    const r = await req(method, path, method !== 'GET' ? {} : null);
    log(r.status === 401, '401', `${method} /rubrics/...`, `[401] ${method} ${path} không auth → 401`, 401, r.status, 'Nghiêm trọng');
  }
}

async function testRubrics_403_IDOR() {
  console.log('\n══════════════════════════════════════');
  console.log('📋 RUBRICS - 403/IDOR');
  console.log('══════════════════════════════════════');

  if (teacher1RubricId) {
    // Teacher2 truy cập rubric Teacher1
    let r = await req('GET', `/rubrics/${teacher1RubricId}`, null, teacher2Cookies);
    log(r.status === 404 || r.status === 403, 'IDOR', `GET /rubrics/${teacher1RubricId}`, '[IDOR] Teacher2 xem rubric Teacher1 → 404/403', '404/403', r.status, 'Nghiêm trọng');

    r = await req('PUT', `/rubrics/${teacher1RubricId}`, { name: 'Hacked' }, teacher2Cookies);
    log(r.status === 404 || r.status === 403, 'IDOR', `PUT /rubrics/${teacher1RubricId}`, '[IDOR] Teacher2 sửa rubric Teacher1 → 404/403', '404/403', r.status, 'Nghiêm trọng');

    r = await req('DELETE', `/rubrics/${teacher1RubricId}`, null, teacher2Cookies);
    log(r.status === 404 || r.status === 403, 'IDOR', `DELETE /rubrics/${teacher1RubricId}`, '[IDOR] Teacher2 xóa rubric Teacher1 → 404/403', '404/403', r.status, 'Nghiêm trọng');

    r = await req('POST', `/rubrics/${teacher1RubricId}/copy`, {}, teacher2Cookies);
    log(r.status === 404 || r.status === 403, 'IDOR', `POST /rubrics/${teacher1RubricId}/copy`, '[IDOR] Teacher2 copy rubric Teacher1 → 404/403', '404/403', r.status, 'Cao');

    r = await req('GET', `/rubrics/${teacher1RubricId}/assessments`, null, teacher2Cookies);
    log(r.status === 404 || r.status === 403, 'IDOR', `GET /rubrics/${teacher1RubricId}/assessments`, '[IDOR] Teacher2 xem assessment Teacher1 → 404/403', '404/403', r.status, 'Cao');
  }

  // Non-existent
  let r = await req('GET', '/rubrics/99999', null, teacher1Cookies);
  log(r.status === 404, 'API', 'GET /rubrics/99999', 'Rubric không tồn tại → 404', 404, r.status, 'Trung bình');
}

async function testRubrics_CRUD() {
  console.log('\n══════════════════════════════════════');
  console.log('📋 RUBRICS - CRUD');
  console.log('══════════════════════════════════════');

  let r = await req('GET', '/rubrics', null, teacher1Cookies);
  log(r.status === 200, 'API', 'GET /rubrics', 'Danh sách rubric → 200', 200, r.status, 'Cao');

  // Create
  r = await req('POST', '/rubrics', {
    name: 'Rubric Test API',
    description: 'Test',
    class_id: teacher1ClassId,
    criteria: [
      { name: 'Tiêu chí 1', max_score: 10 },
      { name: 'Tiêu chí 2', max_score: 5 },
    ]
  }, teacher1Cookies);
  log(r.status === 201, 'API', 'POST /rubrics', 'Tạo rubric → 201', 201, r.status, 'Nghiêm trọng');
  newRubricId = r.data?.rubric?.id || r.data?.id;

  if (newRubricId) {
    r = await req('GET', `/rubrics/${newRubricId}`, null, teacher1Cookies);
    log(r.status === 200, 'API', `GET /rubrics/${newRubricId}`, 'Chi tiết rubric → 200', 200, r.status, 'Cao');

    r = await req('PUT', `/rubrics/${newRubricId}`, { name: 'Rubric Đã Sửa' }, teacher1Cookies);
    log(r.status === 200, 'API', `PUT /rubrics/${newRubricId}`, 'Cập nhật rubric → 200', 200, r.status, 'Cao');

    r = await req('POST', `/rubrics/${newRubricId}/copy`, {}, teacher1Cookies);
    log(r.status === 200 || r.status === 201, 'API', `POST /rubrics/${newRubricId}/copy`, 'Copy rubric → 200/201', '200/201', r.status, 'Cao');

    // Assessment
    if (teacher1StudentId) {
      const criteria = (await req('GET', `/rubrics/${newRubricId}`, null, teacher1Cookies)).data;
      const criteriaList = criteria?.rubric?.criteria || criteria?.criteria || [];
      if (criteriaList.length > 0) {
        const scores = {};
        criteriaList.forEach(c => { scores[c.id] = { score: 7 }; });
        r = await req('POST', `/rubrics/${newRubricId}/assessments`, {
          student_id: teacher1StudentId,
          scores,
          teacher_note: 'API test note'
        }, teacher1Cookies);
        log(r.status === 200 || r.status === 201, 'API', `POST /rubrics/${newRubricId}/assessments`, 'Lưu assessment → 200/201', '200/201', r.status, 'Cao');
      }
    }

    r = await req('GET', `/rubrics/${newRubricId}/assessments`, null, teacher1Cookies);
    log(r.status === 200, 'API', `GET /rubrics/${newRubricId}/assessments`, 'Danh sách assessment → 200', 200, r.status, 'Cao');
  }
}

async function testChecklists_401() {
  console.log('\n══════════════════════════════════════');
  console.log('📋 CHECKLISTS - 401 (Không đăng nhập)');
  console.log('══════════════════════════════════════');

  const endpoints = [
    ['GET', '/checklists'],
    ['POST', '/checklists'],
    ['PUT', '/checklists/1'],
    ['GET', '/checklists/1/assessments'],
    ['POST', '/checklists/1/assessments'],
    ['DELETE', '/checklists/1'],
  ];

  for (const [method, path] of endpoints) {
    const r = await req(method, path, method !== 'GET' ? {} : null);
    log(r.status === 401, '401', `${method} /checklists/...`, `[401] ${method} ${path} không auth → 401`, 401, r.status, 'Nghiêm trọng');
  }
}

async function testChecklists_CRUD() {
  console.log('\n══════════════════════════════════════');
  console.log('📋 CHECKLISTS - CRUD');
  console.log('══════════════════════════════════════');

  let r = await req('GET', '/checklists', null, teacher1Cookies);
  log(r.status === 200, 'API', 'GET /checklists', 'Danh sách checklist → 200', 200, r.status, 'Cao');

  // Create
  r = await req('POST', '/checklists', {
    name: 'Checklist Test API',
    description: 'Test',
    class_id: teacher1ClassId,
    items: [{ name: 'Item 1' }, { name: 'Item 2' }]
  }, teacher1Cookies);
  log(r.status === 201, 'API', 'POST /checklists', 'Tạo checklist → 201', 201, r.status, 'Nghiêm trọng');
  newChecklistId = r.data?.checklist?.id || r.data?.id;
  const items = r.data?.checklist?.items || r.data?.items || [];
  if (items.length > 0) teacher1ChecklistItemId = items[0].id;

  if (newChecklistId) {
    r = await req('PUT', `/checklists/${newChecklistId}`, { name: 'Checklist Đã Sửa' }, teacher1Cookies);
    log(r.status === 200, 'API', `PUT /checklists/${newChecklistId}`, 'Cập nhật checklist → 200', 200, r.status, 'Cao');

    // Assessment
    if (teacher1StudentId && teacher1ChecklistItemId) {
      r = await req('POST', `/checklists/${newChecklistId}/assessments`, {
        student_id: teacher1StudentId,
        checks: { [teacher1ChecklistItemId]: true },
        teacher_note: 'test'
      }, teacher1Cookies);
      log(r.status === 200 || r.status === 201, 'API', `POST /checklists/${newChecklistId}/assessments`, 'Lưu checklist assessment → 200/201', '200/201', r.status, 'Cao');
    }

    r = await req('GET', `/checklists/${newChecklistId}/assessments`, null, teacher1Cookies);
    log(r.status === 200, 'API', `GET /checklists/${newChecklistId}/assessments`, 'Danh sách assessment → 200', 200, r.status, 'Cao');

    // IDOR: Teacher2 truy cập checklist Teacher1
    r = await req('PUT', `/checklists/${newChecklistId}`, { name: 'Hacked' }, teacher2Cookies);
    log(r.status === 404 || r.status === 403, 'IDOR', `PUT /checklists/${newChecklistId}`, '[IDOR] Teacher2 sửa checklist Teacher1 → 404/403', '404/403', r.status, 'Nghiêm trọng');

    r = await req('DELETE', `/checklists/${newChecklistId}`, null, teacher2Cookies);
    log(r.status === 404 || r.status === 403, 'IDOR', `DELETE /checklists/${newChecklistId}`, '[IDOR] Teacher2 xóa checklist Teacher1 → 404/403', '404/403', r.status, 'Nghiêm trọng');
  }
}

async function testAdmin_401() {
  console.log('\n══════════════════════════════════════');
  console.log('📋 ADMIN - 401 (Không đăng nhập)');
  console.log('══════════════════════════════════════');

  const endpoints = [
    ['GET', '/admin/dashboard'],
    ['GET', '/admin/users'],
    ['PUT', '/admin/users/1/toggle-status'],
    ['PUT', '/admin/users/1/role'],
    ['GET', '/admin/reports'],
    ['PUT', '/admin/reports/1'],
    ['GET', '/admin/configs'],
    ['PUT', '/admin/configs'],
    ['GET', '/admin/logs'],
    ['GET', '/admin/stats'],
    ['GET', '/admin/notifications'],
    ['POST', '/admin/notifications'],
    ['DELETE', '/admin/notifications/1'],
  ];

  for (const [method, path] of endpoints) {
    const r = await req(method, path, method !== 'GET' ? {} : null);
    log(r.status === 401, '401', `${method} ${path}`, `[401] ${method} ${path} không auth → 401`, 401, r.status, 'Nghiêm trọng');
  }
}

async function testAdmin_403() {
  console.log('\n══════════════════════════════════════');
  console.log('📋 ADMIN - 403 (Teacher truy cập admin)');
  console.log('══════════════════════════════════════');

  const endpoints = [
    ['GET', '/admin/dashboard'],
    ['GET', '/admin/users'],
    ['PUT', '/admin/users/1/toggle-status'],
    ['PUT', '/admin/users/1/role'],
    ['GET', '/admin/reports'],
    ['PUT', '/admin/reports/1'],
    ['GET', '/admin/configs'],
    ['PUT', '/admin/configs'],
    ['GET', '/admin/logs'],
    ['GET', '/admin/stats'],
    ['GET', '/admin/notifications'],
    ['POST', '/admin/notifications'],
    ['DELETE', '/admin/notifications/1'],
  ];

  for (const [method, path] of endpoints) {
    const r = await req(method, path, method !== 'GET' ? {} : null, teacher1Cookies);
    log(r.status === 403, '403', `${method} ${path}`, `[403] Teacher → ${method} ${path} → 403`, 403, r.status, 'Nghiêm trọng');
  }
}

async function testAdmin_CRUD() {
  console.log('\n══════════════════════════════════════');
  console.log('📋 ADMIN - CRUD (Admin account)');
  console.log('══════════════════════════════════════');

  if (!adminCookies) {
    console.log('  ⚠️  Admin không login được → skip');
    log(false, 'API', 'ADMIN', 'Admin account cần thiết', 'admin login', 'failed', 'Nghiêm trọng');
    return;
  }

  let r = await req('GET', '/admin/dashboard', null, adminCookies);
  log(r.status === 200, 'API', 'GET /admin/dashboard', 'Admin dashboard → 200', 200, r.status, 'Cao');

  r = await req('GET', '/admin/users', null, adminCookies);
  log(r.status === 200, 'API', 'GET /admin/users', 'Admin users → 200', 200, r.status, 'Cao');

  r = await req('GET', '/admin/users?page=1&limit=5', null, adminCookies);
  log(r.status === 200, 'API', 'GET /admin/users?page=1&limit=5', 'Admin users pagination → 200', 200, r.status, 'Trung bình');

  r = await req('GET', '/admin/stats', null, adminCookies);
  log(r.status === 200, 'API', 'GET /admin/stats', 'Admin stats → 200', 200, r.status, 'Cao');

  r = await req('GET', '/admin/logs', null, adminCookies);
  log(r.status === 200, 'API', 'GET /admin/logs', 'Admin logs → 200', 200, r.status, 'Cao');

  r = await req('GET', '/admin/configs', null, adminCookies);
  log(r.status === 200, 'API', 'GET /admin/configs', 'Admin configs → 200', 200, r.status, 'Cao');

  r = await req('GET', '/admin/notifications', null, adminCookies);
  log(r.status === 200, 'API', 'GET /admin/notifications', 'Admin notifications → 200', 200, r.status, 'Cao');

  r = await req('GET', '/admin/reports', null, adminCookies);
  log(r.status === 200, 'API', 'GET /admin/reports', 'Admin reports → 200', 200, r.status, 'Cao');

  // Create notification
  r = await req('POST', '/admin/notifications', { title: 'Test Notification', content: 'API test', target_role: 'all' }, adminCookies);
  log(r.status === 200 || r.status === 201, 'API', 'POST /admin/notifications', 'Tạo notification → 200/201', '200/201', r.status, 'Cao');
}

async function testSecurity() {
  console.log('\n══════════════════════════════════════');
  console.log('📋 SECURITY TESTS');
  console.log('══════════════════════════════════════');

  // SQL Injection
  let r = await req('POST', '/auth/login', { email: "' OR 1=1 --", password: "' OR 1=1 --" });
  log(r.status === 401 || r.status === 400, 'Security', 'POST /auth/login', 'SQL Injection login → bị chặn', '401/400', r.status, 'Nghiêm trọng');

  r = await req('GET', '/classes?search=\' OR 1=1 --', null, teacher1Cookies);
  log(r.status === 200, 'Security', 'GET /classes?search=...', 'SQL Injection search → không crash (200)', 200, r.status, 'Cao');

  // XSS
  r = await req('POST', '/auth/register', {
    email: `xss_${Date.now()}@test.com`,
    password: 'Test123456!',
    full_name: '<script>alert("xss")</script>'
  });
  if (r.status === 201 && r.data?.user?.full_name) {
    const name = r.data.user.full_name;
    log(!name.includes('<script>'), 'Security', 'POST /auth/register', 'XSS trong full_name → phải sanitize', 'no <script>', name, 'Cao');
  }

  r = await req('POST', '/classes', {
    name: '<img src=x onerror=alert(1)>',
    school_year: '2025-2026'
  }, teacher1Cookies);
  if (r.status === 201 && r.data?.class?.name) {
    const name = r.data.class.name;
    const hasRawHtml = name.includes('<img') || name.includes('<script');
    log(!hasRawHtml, 'Security', 'POST /classes', 'XSS trong class name → phải sanitize', 'no raw HTML tags', name, 'Cao');
  }

  // Invalid token
  r = await req('GET', '/auth/me', null, 'token=invalid');
  log(r.status === 401, 'Security', 'GET /auth/me', 'Token invalid → 401', 401, r.status, 'Nghiêm trọng');

  // Expired-like token
  r = await req('GET', '/auth/me', null, 'token=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MSwiZW1haWwiOiJ0ZXN0QHRlc3QuY29tIiwicm9sZSI6InRlYWNoZXIiLCJpYXQiOjE1MDAwMDAwMDAsImV4cCI6MTUwMDAwMDAwMX0.fake');
  log(r.status === 401, 'Security', 'GET /auth/me', 'JWT hết hạn/sai signature → 401', 401, r.status, 'Nghiêm trọng');
}

async function testEdgeCases() {
  console.log('\n══════════════════════════════════════');
  console.log('📋 EDGE CASES');
  console.log('══════════════════════════════════════');

  // Long input
  let r = await req('POST', '/classes', { name: 'A'.repeat(10000), school_year: '2025-2026' }, teacher1Cookies);
  log(r.status !== 500, 'Edge', 'POST /classes', 'Class name 10000 ký tự → không 500', 'not 500', r.status, 'Trung bình');

  // Non-existent endpoint
  r = await req('GET', '/nonexistent', null, teacher1Cookies);
  log(r.status === 404, 'Edge', 'GET /nonexistent', 'Endpoint không tồn tại → 404', 404, r.status, 'Thấp');

  // Wrong method
  r = await req('PATCH', '/classes', null, teacher1Cookies);
  log(r.status === 404 || r.status === 405, 'Edge', 'PATCH /classes', 'Method không hỗ trợ → 404/405', '404/405', r.status, 'Thấp');
}

async function testGrades_Upload_CRUD() {
  console.log('\n══════════════════════════════════════');
  console.log('📋 GRADES - Upload Excel + CRUD (File tự tạo)');
  console.log('══════════════════════════════════════');

  // Use newClassId (from CRUD test, has students) or teacher1ClassId
  const uploadClassId = newClassId || teacher1ClassId;
  if (!uploadClassId) {
    console.log('  ⚠️  Không có class nào để test upload → skip');
    log(false, 'API', 'POST /grades/upload', 'Cần có class với sinh viên', 'classId', 'null', 'Cao');
    return;
  }

  // Get students in class to create matching Excel data
  const classDetail = await req('GET', `/classes/${uploadClassId}`, null, teacher1Cookies);
  const students = classDetail.data?.class?.students || [];

  if (students.length === 0) {
    console.log('  ⚠️  Class không có sinh viên → skip grade upload');
    log(false, 'API', 'POST /grades/upload', 'Class cần có sinh viên để test upload', 'students > 0', '0', 'Cao');
    return;
  }

  // Create Excel with matching student names
  const excelRows = students.map((s, i) => ({
    'Họ và tên': s.student_name,
    'Mã HS': s.student_code || '',
    'Điểm': Math.round((5 + Math.random() * 5) * 10) / 10, // 5.0 - 10.0
  }));

  // Add one unmatched student to test unmatched logic
  excelRows.push({ 'Họ và tên': 'Học Sinh Không Tồn Tại', 'Mã HS': 'FAKE001', 'Điểm': 7.5 });

  const excelBuffer = createExcelBuffer(excelRows);
  log(excelBuffer.length > 0, 'API', 'createExcelBuffer', 'Tạo file Excel thành công', '> 0 bytes', excelBuffer.length + ' bytes', 'Cao');

  // Upload grade sheet
  const fields = {
    class_id: uploadClassId,
    name: 'Bài KT Tự Động ' + Date.now(),
    type: 'midterm',
    max_score: '10',
  };

  let r = await reqMultipart('/grades/upload', fields, excelBuffer, 'diem_test.xlsx', teacher1Cookies);
  log(r.status === 201, 'API', 'POST /grades/upload', 'Upload Excel → 201', 201, r.status, 'Nghiêm trọng');

  if (r.status === 201) {
    newGradeSheetId = r.data?.sheet?.id;
    const matched = r.data?.matched || 0;
    const unmatched = r.data?.unmatched || [];

    log(matched === students.length, 'API', 'POST /grades/upload', `Matched ${matched}/${students.length} sinh viên`, students.length, matched, 'Cao');
    log(unmatched.length === 1, 'API', 'POST /grades/upload', `Unmatched 1 sinh viên giả`, 1, unmatched.length, 'Trung bình');
    log(!!newGradeSheetId, 'API', 'POST /grades/upload', 'Trả về sheet.id', 'có id', newGradeSheetId || 'null', 'Cao');

    // GET grade sheet detail
    if (newGradeSheetId) {
      r = await req('GET', `/grades/${newGradeSheetId}`, null, teacher1Cookies);
      log(r.status === 200, 'API', `GET /grades/${newGradeSheetId}`, 'Lấy chi tiết bảng điểm → 200', 200, r.status, 'Cao');

      const records = r.data?.sheet?.records || [];
      log(records.length === students.length, 'API', `GET /grades/${newGradeSheetId}`, `Có ${records.length} records`, students.length, records.length, 'Cao');

      // IDOR: Teacher2 truy cập grade sheet Teacher1
      r = await req('GET', `/grades/${newGradeSheetId}`, null, teacher2Cookies);
      log(r.status === 404 || r.status === 403, 'IDOR', `GET /grades/${newGradeSheetId}`, '[IDOR] Teacher2 xem bảng điểm Teacher1 → 404/403', '404/403', r.status, 'Nghiêm trọng');

      // Question analysis for this sheet
      r = await req('POST', `/grades/${newGradeSheetId}/questions`, {
        questions: [
          { question_number: 1, correct_answer: 'A', answers: { A: 15, B: 5, C: 3, D: 2 } },
          { question_number: 2, correct_answer: 'C', answers: { A: 3, B: 4, C: 12, D: 6 } },
        ]
      }, teacher1Cookies);
      log(r.status === 200, 'API', `POST /grades/${newGradeSheetId}/questions`, 'Lưu phân tích câu hỏi → 200', 200, r.status, 'Cao');

      r = await req('GET', `/grades/${newGradeSheetId}/questions`, null, teacher1Cookies);
      log(r.status === 200, 'API', `GET /grades/${newGradeSheetId}/questions`, 'Lấy phân tích câu hỏi → 200', 200, r.status, 'Cao');
      if (r.status === 200) {
        const analysis = r.data?.analysis || [];
        log(analysis.length === 2, 'API', `GET /grades/${newGradeSheetId}/questions`, `Có ${analysis.length} câu hỏi phân tích`, 2, analysis.length, 'Trung bình');
        if (analysis.length > 0) {
          log(typeof analysis[0].correct_rate === 'number', 'API', `GET /grades/${newGradeSheetId}/questions`, 'Có correct_rate', 'number', typeof analysis[0].correct_rate, 'Trung bình');
          log(typeof analysis[0].suggestion === 'string', 'API', `GET /grades/${newGradeSheetId}/questions`, 'Có suggestion', 'string', typeof analysis[0].suggestion, 'Trung bình');
        }
      }

      // Analytics
      r = await req('GET', `/grades/analytics?class_ids=${uploadClassId}`, null, teacher1Cookies);
      log(r.status === 200, 'API', 'GET /grades/analytics', 'Analytics cho class → 200', 200, r.status, 'Cao');

      // DELETE grade sheet
      r = await req('DELETE', `/grades/${newGradeSheetId}`, null, teacher1Cookies);
      log(r.status === 200, 'API', `DELETE /grades/${newGradeSheetId}`, 'Xóa bảng điểm → 200', 200, r.status, 'Nghiêm trọng');

      // Verify deleted
      r = await req('GET', `/grades/${newGradeSheetId}`, null, teacher1Cookies);
      log(r.status === 404, 'API', `GET /grades/${newGradeSheetId}`, 'Bảng điểm đã xóa → 404', 404, r.status, 'Cao');

      newGradeSheetId = null; // Already deleted
    }
  }

  // Upload without file → 400
  r = await req('POST', '/grades/upload', { class_id: uploadClassId, name: 'NoFile' }, teacher1Cookies);
  log(r.status === 400, 'Validation', 'POST /grades/upload', 'Upload không có file → 400', 400, r.status, 'Cao');

  // Upload with empty Excel
  const emptyBuffer = createExcelBuffer([]);
  r = await reqMultipart('/grades/upload', { class_id: uploadClassId, name: 'Empty', type: 'other' }, emptyBuffer, 'empty.xlsx', teacher1Cookies);
  log(r.status === 400, 'Validation', 'POST /grades/upload', 'Upload Excel rỗng → 400', 400, r.status, 'Trung bình');

  // Upload to wrong class (Teacher2's class)
  if (teacher2ClassId) {
    const buf = createExcelBuffer([{ 'Họ và tên': 'Test', 'Điểm': 5 }]);
    r = await reqMultipart('/grades/upload', { class_id: teacher2ClassId, name: 'IDOR' }, buf, 'idor.xlsx', teacher1Cookies);
    log(r.status === 404, 'IDOR', 'POST /grades/upload', '[IDOR] Upload vào class Teacher2 → 404', 404, r.status, 'Nghiêm trọng');
  }

  // Download template
  if (uploadClassId) {
    r = await req('GET', `/grades/template/${uploadClassId}`, null, teacher1Cookies);
    log(r.status === 200, 'API', `GET /grades/template/${uploadClassId}`, 'Download template Excel → 200', 200, r.status, 'Cao');
  }
}

async function testAdmin_ToggleAndReports() {
  console.log('\n══════════════════════════════════════');
  console.log('📋 ADMIN - Toggle Status, Reports, Notifications CRUD');
  console.log('══════════════════════════════════════');

  if (!adminCookies) {
    console.log('  ⚠️  Admin không login được → skip');
    return;
  }

  // Get users list to find a teacher to toggle
  let r = await req('GET', '/admin/users?role=teacher&limit=5', null, adminCookies);
  if (r.status === 200 && r.data?.users?.length > 0) {
    // Find the test user (not seed teachers) or use last teacher
    const users = r.data.users;
    toggleUserId = users[users.length - 1].id;
    const originalStatus = users[users.length - 1].status;

    // Toggle status (active → inactive or vice versa)
    r = await req('PUT', `/admin/users/${toggleUserId}/toggle-status`, {}, adminCookies);
    log(r.status === 200, 'API', `PUT /admin/users/${toggleUserId}/toggle-status`, 'Toggle user status → 200', 200, r.status, 'Cao');

    if (r.status === 200) {
      const newStatus = r.data?.user?.status;
      const expectedStatus = originalStatus === 'active' ? 'inactive' : 'active';
      log(newStatus === expectedStatus, 'API', `PUT /admin/users/${toggleUserId}/toggle-status`, `Status đổi ${originalStatus} → ${newStatus}`, expectedStatus, newStatus, 'Cao');

      // Toggle back to restore
      r = await req('PUT', `/admin/users/${toggleUserId}/toggle-status`, {}, adminCookies);
      log(r.status === 200, 'API', `PUT /admin/users/${toggleUserId}/toggle-status`, 'Restore status → 200', 200, r.status, 'Cao');
      if (r.status === 200) {
        log(r.data?.user?.status === originalStatus, 'API', `PUT /admin/users/${toggleUserId}/toggle-status`, `Status restore → ${originalStatus}`, originalStatus, r.data?.user?.status, 'Cao');
      }
    }

    // Admin cannot toggle own status
    const adminMe = await req('GET', '/auth/me', null, adminCookies);
    const adminId = adminMe.data?.user?.id;
    if (adminId) {
      r = await req('PUT', `/admin/users/${adminId}/toggle-status`, {}, adminCookies);
      log(r.status === 400, 'Validation', `PUT /admin/users/${adminId}/toggle-status`, 'Admin không toggle được chính mình → 400', 400, r.status, 'Cao');
    }

    // Toggle non-existent user
    r = await req('PUT', '/admin/users/99999/toggle-status', {}, adminCookies);
    log(r.status === 404, 'Validation', 'PUT /admin/users/99999/toggle-status', 'User không tồn tại → 404', 404, r.status, 'Trung bình');
  }

  // Change user role
  if (toggleUserId) {
    // Get current role first
    const userList = await req('GET', `/admin/users?limit=100`, null, adminCookies);
    const targetUser = (userList.data?.users || []).find(u => u.id === toggleUserId);
    const originalRole = targetUser?.role || 'teacher';

    // Change role to admin then back
    const newRole = originalRole === 'teacher' ? 'admin' : 'teacher';
    r = await req('PUT', `/admin/users/${toggleUserId}/role`, { role: newRole }, adminCookies);
    log(r.status === 200, 'API', `PUT /admin/users/${toggleUserId}/role`, `Đổi role → ${newRole} → 200`, 200, r.status, 'Cao');

    // Restore original role
    r = await req('PUT', `/admin/users/${toggleUserId}/role`, { role: originalRole }, adminCookies);
    log(r.status === 200, 'API', `PUT /admin/users/${toggleUserId}/role`, `Restore role → ${originalRole}`, 200, r.status, 'Cao');

    // Invalid role
    r = await req('PUT', `/admin/users/${toggleUserId}/role`, { role: 'superadmin' }, adminCookies);
    log(r.status === 400, 'Validation', `PUT /admin/users/${toggleUserId}/role`, 'Role không hợp lệ → 400', 400, r.status, 'Trung bình');
  }

  // Notifications CRUD
  r = await req('POST', '/admin/notifications', {
    title: 'Test Notification CRUD',
    content: 'Nội dung test tự động',
    target_role: 'teacher'
  }, adminCookies);
  log(r.status === 200 || r.status === 201, 'API', 'POST /admin/notifications', 'Tạo notification → 200/201', '200/201', r.status, 'Cao');
  newNotificationId = r.data?.notification?.id;

  if (newNotificationId) {
    // Delete notification
    r = await req('DELETE', `/admin/notifications/${newNotificationId}`, null, adminCookies);
    log(r.status === 200, 'API', `DELETE /admin/notifications/${newNotificationId}`, 'Xóa notification → 200', 200, r.status, 'Cao');

    // Verify deleted
    r = await req('DELETE', `/admin/notifications/${newNotificationId}`, null, adminCookies);
    log(r.status === 404, 'API', `DELETE /admin/notifications/${newNotificationId}`, 'Notification đã xóa → 404', 404, r.status, 'Trung bình');
    newNotificationId = null;
  }

  // Config update
  r = await req('PUT', '/admin/configs', {
    key: 'test_config_auto',
    value: 'test_value_' + Date.now(),
    description: 'Config test tự động'
  }, adminCookies);
  log(r.status === 200, 'API', 'PUT /admin/configs', 'Cập nhật config → 200', 200, r.status, 'Cao');

  // Reports
  r = await req('GET', '/admin/reports?status=all', null, adminCookies);
  log(r.status === 200, 'API', 'GET /admin/reports?status=all', 'Lấy tất cả báo cáo → 200', 200, r.status, 'Cao');

  // Search users
  r = await req('GET', '/admin/users?search=nguyen', null, adminCookies);
  log(r.status === 200, 'API', 'GET /admin/users?search=nguyen', 'Tìm kiếm user → 200', 200, r.status, 'Trung bình');

  // Logs with filter
  r = await req('GET', '/admin/logs?action=LOGIN&limit=5', null, adminCookies);
  log(r.status === 200, 'API', 'GET /admin/logs?action=LOGIN', 'Lọc logs theo action → 200', 200, r.status, 'Trung bình');
}

async function testCleanup() {
  console.log('\n══════════════════════════════════════');
  console.log('🧹 CLEANUP');
  console.log('══════════════════════════════════════');

  if (newGradeSheetId) {
    let r = await req('DELETE', `/grades/${newGradeSheetId}`, null, teacher1Cookies);
    log(r.status === 200, 'Cleanup', `DELETE /grades/${newGradeSheetId}`, 'Xóa grade sheet test → 200', 200, r.status, 'Cao');
  }

  if (newNotificationId) {
    let r = await req('DELETE', `/admin/notifications/${newNotificationId}`, null, adminCookies);
    log(r.status === 200, 'Cleanup', `DELETE /admin/notifications/${newNotificationId}`, 'Xóa notification test → 200', 200, r.status, 'Cao');
  }

  if (newChecklistId) {
    let r = await req('DELETE', `/checklists/${newChecklistId}`, null, teacher1Cookies);
    log(r.status === 200, 'Cleanup', `DELETE /checklists/${newChecklistId}`, 'Xóa checklist test → 200', 200, r.status, 'Cao');
  }

  if (newRubricId) {
    let r = await req('DELETE', `/rubrics/${newRubricId}`, null, teacher1Cookies);
    log(r.status === 200, 'Cleanup', `DELETE /rubrics/${newRubricId}`, 'Xóa rubric test → 200', 200, r.status, 'Cao');
  }

  if (newClassId) {
    let r = await req('PUT', `/classes/${newClassId}/archive`, { action: 'delete' }, teacher1Cookies);
    log(r.status === 200, 'Cleanup', `PUT /classes/${newClassId}/archive`, 'Xóa class test → 200', 200, r.status, 'Cao');
  }
}

// ============ Report Generator ============

function generateReport() {
  const now = new Date().toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' });

  let report = `# Bug Report Web - EduAssess API Test\n`;
  report += `**Ngày test:** ${now}\n`;
  report += `**Tổng test:** ${results.length} | **PASS:** ${passCount} | **FAIL:** ${failCount}\n`;
  report += `**Tỷ lệ pass:** ${((passCount / results.length) * 100).toFixed(1)}%\n\n`;
  report += `---\n\n`;

  // Failures first
  const failures = results.filter(r => r.status === 'FAIL');
  if (failures.length > 0) {
    report += `## ❌ CÁC LỖI PHÁT HIỆN (${failures.length})\n\n`;

    // Group by severity
    const severityOrder = ['Nghiêm trọng', 'Cao', 'Trung bình', 'Thấp'];
    for (const sev of severityOrder) {
      const sevFails = failures.filter(f => f.severity === sev);
      if (sevFails.length === 0) continue;
      report += `### 🔴 ${sev} (${sevFails.length} lỗi)\n\n`;
      sevFails.forEach(f => {
        report += `#### FAIL | ${f.category} | ${f.endpoint}\n`;
        report += `- **Mô tả:** ${f.desc}\n`;
        report += `- **Expected:** ${f.expected}\n`;
        report += `- **Actual:** ${f.actual}\n`;
        report += `- **Status:** OPEN\n\n`;
      });
    }
  }

  // Group by category
  const categories = {};
  results.forEach(r => {
    if (!categories[r.category]) categories[r.category] = [];
    categories[r.category].push(r);
  });

  report += `## 📊 CHI TIẾT KẾT QUẢ\n\n`;
  const catOrder = ['Setup', '401', '403', 'IDOR', 'API', 'Validation', 'Security', 'Edge', 'Cleanup'];
  const allCats = [...new Set([...catOrder, ...Object.keys(categories)])];

  for (const cat of allCats) {
    if (!categories[cat]) continue;
    const tests = categories[cat];
    const catPass = tests.filter(t => t.status === 'PASS').length;
    report += `### ${cat} (${catPass}/${tests.length} passed)\n\n`;
    report += `| Status | Endpoint | Mô tả | Mức độ |\n`;
    report += `|--------|----------|--------|--------|\n`;
    tests.forEach(t => {
      const icon = t.status === 'PASS' ? '✅' : '❌';
      report += `| ${icon} ${t.status} | ${t.endpoint} | ${t.desc} | ${t.severity} |\n`;
    });
    report += '\n';
  }

  // Summary
  report += `## 📋 TÓM TẮT\n\n`;
  const critical = failures.filter(f => f.severity === 'Nghiêm trọng');
  const high = failures.filter(f => f.severity === 'Cao');
  const med = failures.filter(f => f.severity === 'Trung bình');
  const low = failures.filter(f => f.severity === 'Thấp');

  report += `| Mức độ | Số lỗi | Hành động |\n`;
  report += `|--------|--------|----------|\n`;
  report += `| Nghiêm trọng | ${critical.length} | ${critical.length > 0 ? '⛔ SỬA NGAY, CHẶN DEPLOY' : '✅ OK'} |\n`;
  report += `| Cao | ${high.length} | ${high.length > 0 ? '🔴 SỬA TRƯỚC DEPLOY' : '✅ OK'} |\n`;
  report += `| Trung bình | ${med.length} | ${med.length > 0 ? '🟡 Sửa trong sprint sau' : '✅ OK'} |\n`;
  report += `| Thấp | ${low.length} | ${low.length > 0 ? '🟢 Ghi nhận, sửa khi rảnh' : '✅ OK'} |\n\n`;

  if (critical.length > 0 || high.length > 0) {
    report += `⛔ **KHÔNG NÊN DEPLOY** - Có ${critical.length} lỗi nghiêm trọng và ${high.length} lỗi cao cần sửa trước.\n`;
  } else {
    report += `✅ **CÓ THỂ DEPLOY** - Không có lỗi nghiêm trọng hoặc cao.\n`;
  }

  return report;
}

// ============ Main ============

async function main() {
  console.log('🚀 EduAssess API Test Suite - Comprehensive');
  console.log('════════════════════════════════════════════');

  try {
    await testHealth();
    await setupAccounts();
    await testAuth();
    await testUser();

    // 401 tests (no auth)
    await testClasses_401();
    await testGrades_401();
    await testRubrics_401();
    await testChecklists_401();
    await testAdmin_401();

    // 403 tests (wrong role)
    await testAdmin_403();

    // IDOR tests (cross-user access)
    await testClasses_403_IDOR();
    await testRubrics_403_IDOR();

    // CRUD tests
    await testClasses_CRUD();
    await testGrades_403();
    await testGrades_Upload_CRUD();
    await testRubrics_CRUD();
    await testChecklists_CRUD();
    await testAdmin_CRUD();
    await testAdmin_ToggleAndReports();

    // Security & Edge
    await testSecurity();
    await testEdgeCases();

    // Cleanup
    await testCleanup();
  } catch (err) {
    console.error('\n💥 Test suite error:', err);
  }

  console.log('\n════════════════════════════════════════════');
  console.log(`📊 KẾT QUẢ: ${passCount} PASS / ${failCount} FAIL / ${results.length} TOTAL`);
  console.log(`📊 Tỷ lệ: ${((passCount / results.length) * 100).toFixed(1)}%`);

  const report = generateReport();
  const fs = require('fs');
  const reportPath = require('path').join(__dirname, '..', 'bug-report.md');
  fs.writeFileSync(reportPath, report, 'utf8');
  console.log(`📝 Bug report: ${reportPath}`);
}

main();

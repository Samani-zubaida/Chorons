import "../config/env.js";
import { describe, it, before, after } from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import mongoose from "mongoose";
import { connectDB } from "../config/db.js";
import app from "../app.js";
import User from "../models/User.js";
import Course from "../models/Course.js";
import Batch from "../models/Batch.js";
import Lecture from "../models/Lecture.js";

let server;
let baseUrl;
let adminToken;
let instructor1Token;
let instructor2Token;

let instructor1Id;
let instructor2Id;
let course1Id;
let course2Id;
let batch1AId;
let batch1BId;
let batch2AId;
let lecture1Id;
let lecture2Id;

const api = async (path, { method = "GET", token = null, body = null } = {}) => {
  const headers = { "Content-Type": "application/json" };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  const response = await fetch(`${baseUrl}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
  const json = await response.json();
  return { status: response.status, body: json };
};

describe("Lecture Scheduling Backend API", () => {
  before(async () => {
    await connectDB();
    await Promise.all([
      User.init(),
      Course.init(),
      Batch.init(),
      Lecture.init(),
    ]);

    // Reset collections for deterministic integration testing
    await Promise.all([
      Lecture.deleteMany({}),
      Batch.deleteMany({}),
      Course.deleteMany({}),
      User.deleteMany({}),
    ]);

    await User.create({
      name: "Test Admin",
      email: "test.admin@chorons.dev",
      password: "Password@123",
      role: "admin",
    });

    const inst2 = await User.create({
      name: "Test Instructor Two",
      email: "test.inst2@chorons.dev",
      password: "Password@123",
      role: "instructor",
      profileImage: "https://example.com/inst2.png",
    });
    instructor2Id = inst2._id.toString();

    server = http.createServer(app);
    await new Promise((resolve) => server.listen(0, resolve));
    const { port } = server.address();
    baseUrl = `http://127.0.0.1:${port}`;
  });

  after(async () => {
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
    await mongoose.disconnect();
  });

  it("authenticates admin and instructor via JWT without leaking password", async () => {
    const adminRes = await api("/api/auth/admin/login", {
      method: "POST",
      body: { email: "test.admin@chorons.dev", password: "Password@123" },
    });
    assert.equal(adminRes.status, 200);
    assert.equal(adminRes.body.success, true);
    assert.ok(adminRes.body.data.token);
    assert.equal(adminRes.body.data.user.password, undefined);
    adminToken = adminRes.body.data.token;

    // Instructor cannot login on admin endpoint
    const wrongRoleRes = await api("/api/auth/admin/login", {
      method: "POST",
      body: { email: "test.inst2@chorons.dev", password: "Password@123" },
    });
    assert.equal(wrongRoleRes.status, 403);

    const instRes = await api("/api/auth/instructor/login", {
      method: "POST",
      body: { email: "test.inst2@chorons.dev", password: "Password@123" },
    });
    assert.equal(instRes.status, 200);
    assert.equal(instRes.body.data.user.password, undefined);
    instructor2Token = instRes.body.data.token;

    // Unauthenticated & role-mismatch protections
    const unauth = await api("/api/admin/courses");
    assert.equal(unauth.status, 401);

    const forbiddenAdmin = await api("/api/admin/courses", {
      token: instructor2Token,
    });
    assert.equal(forbiddenAdmin.status, 403);

    const forbiddenInst = await api("/api/instructor/lectures", {
      token: adminToken,
    });
    assert.equal(forbiddenInst.status, 403);
  });

  it("Scenario 1 & 2: Admin creates courses and adds multiple batches to a course", async () => {
    const c1 = await api("/api/admin/courses", {
      method: "POST",
      token: adminToken,
      body: {
        name: "React Mastery",
        level: "Intermediate",
        description: "Modern React course",
        image: "https://example.com/react.png",
      },
    });
    assert.equal(c1.status, 201);
    assert.equal(c1.body.success, true);
    course1Id = c1.body.data._id;

    const c2 = await api("/api/admin/courses", {
      method: "POST",
      token: adminToken,
      body: {
        name: "Node.js Architecture",
        level: "Advanced",
        description: "Scalable Node.js backend",
      },
    });
    assert.equal(c2.status, 201);
    course2Id = c2.body.data._id;

    const b1A = await api(`/api/admin/courses/${course1Id}/batches`, {
      method: "POST",
      token: adminToken,
      body: { batchName: "React Batch A", description: "Morning batch" },
    });
    assert.equal(b1A.status, 201);
    batch1AId = b1A.body.data._id;

    const b1B = await api(`/api/admin/courses/${course1Id}/batches`, {
      method: "POST",
      token: adminToken,
      body: { batchName: "React Batch B", description: "Evening batch" },
    });
    assert.equal(b1B.status, 201);
    batch1BId = b1B.body.data._id;

    const b2A = await api(`/api/admin/courses/${course2Id}/batches`, {
      method: "POST",
      token: adminToken,
      body: { batchName: "Node Batch B", description: "Afternoon batch" },
    });
    assert.equal(b2A.status, 201);
    batch2AId = b2A.body.data._id;

    // Course details includes both associated batches
    const courseDetail = await api(`/api/admin/courses/${course1Id}`, {
      token: adminToken,
    });
    assert.equal(courseDetail.status, 200);
    assert.equal(courseDetail.body.data.batches.length, 2);
  });

  it("Scenario 3: Admin creates instructor account and handles duplicate email", async () => {
    const createRes = await api("/api/admin/instructors", {
      method: "POST",
      token: adminToken,
      body: {
        name: "Rahul Sharma",
        email: "rahul.test@chorons.dev",
        password: "Password@123",
        profileImage: "https://example.com/rahul.png",
      },
    });
    assert.equal(createRes.status, 201);
    assert.equal(createRes.body.data.password, undefined);
    instructor1Id = createRes.body.data._id;

    // Duplicate email rejected with 409
    const dupRes = await api("/api/admin/instructors", {
      method: "POST",
      token: adminToken,
      body: {
        name: "Rahul Duplicate",
        email: "rahul.test@chorons.dev",
        password: "Password@123",
      },
    });
    assert.equal(dupRes.status, 409);

    // Login as newly created instructor
    const loginRes = await api("/api/auth/login", {
      method: "POST",
      body: { email: "rahul.test@chorons.dev", password: "Password@123" },
    });
    assert.equal(loginRes.status, 200);
    instructor1Token = loginRes.body.data.token;
  });

  it("Scenario 4 & 5: Schedules lecture and blocks same instructor on same date across courses/batches & timezones", async () => {
    // Schedule Rahul -> React Batch A on 2027-01-01
    const res1 = await api("/api/admin/lectures", {
      method: "POST",
      token: adminToken,
      body: {
        courseId: course1Id,
        batchId: batch1AId,
        instructorId: instructor1Id,
        date: "2027-01-01",
        startTime: "09:00",
        endTime: "11:00",
      },
    });
    assert.equal(res1.status, 201);
    assert.equal(res1.body.success, true);
    assert.equal(res1.body.data.instructor.password, undefined);
    lecture1Id = res1.body.data._id;

    // Attempt Rahul -> Node Batch B on 2027-01-01 (even non-overlapping evening slot)
    const conflictRes = await api("/api/admin/lectures", {
      method: "POST",
      token: adminToken,
      body: {
        courseId: course2Id,
        batchId: batch2AId,
        instructorId: instructor1Id,
        date: "2027-01-01",
        startTime: "18:00",
        endTime: "20:00",
      },
    });
    assert.equal(conflictRes.status, 409);
    assert.deepEqual(conflictRes.body, {
      success: false,
      message: "This instructor is already assigned to another lecture on this date.",
    });

    // Attempt with ISO datetime on same UTC calendar date
    const isoConflictRes = await api("/api/admin/lectures", {
      method: "POST",
      token: adminToken,
      body: {
        courseId: course1Id,
        batchId: batch1BId,
        instructorId: instructor1Id,
        date: "2027-01-01T15:30:00.000Z",
        startTime: "14:00",
        endTime: "16:00",
      },
    });
    assert.equal(isoConflictRes.status, 409);

    // Rejects mismatched batch/course
    const mismatchRes = await api("/api/admin/lectures", {
      method: "POST",
      token: adminToken,
      body: {
        courseId: course1Id,
        batchId: batch2AId,
        instructorId: instructor1Id,
        date: "2027-01-05",
        startTime: "10:00",
        endTime: "12:00",
      },
    });
    assert.equal(mismatchRes.status, 400);

    // Rejects endTime <= startTime
    const badTimeRes = await api("/api/admin/lectures", {
      method: "POST",
      token: adminToken,
      body: {
        courseId: course1Id,
        batchId: batch1AId,
        instructorId: instructor1Id,
        date: "2027-01-05",
        startTime: "14:00",
        endTime: "13:00",
      },
    });
    assert.equal(badTimeRes.status, 400);
  });

  it("Scenario 6 & 7: Allows different instructors on same date, and same instructor on different dates", async () => {
    // Different instructor on 2027-01-01 -> allowed
    const diffInstRes = await api("/api/admin/lectures", {
      method: "POST",
      token: adminToken,
      body: {
        courseId: course2Id,
        batchId: batch2AId,
        instructorId: instructor2Id,
        date: "2027-01-01",
        startTime: "09:00",
        endTime: "11:00",
      },
    });
    assert.equal(diffInstRes.status, 201);
    lecture2Id = diffInstRes.body.data._id;

    // Same instructor (Rahul) on 2027-01-02 -> allowed
    const diffDateRes = await api("/api/admin/lectures", {
      method: "POST",
      token: adminToken,
      body: {
        courseId: course1Id,
        batchId: batch1BId,
        instructorId: instructor1Id,
        date: "2027-01-02",
        startTime: "10:00",
        endTime: "12:00",
      },
    });
    assert.equal(diffDateRes.status, 201);
  });

  it("Scenario 8: Instructor views only own lectures and cannot view another instructor's lecture", async () => {
    // Even if instructor tries passing ?instructorId=instructor2Id, only their own lectures return
    const myLecturesRes = await api(
      `/api/instructor/lectures?instructorId=${instructor2Id}`,
      { token: instructor1Token }
    );
    assert.equal(myLecturesRes.status, 200);
    assert.equal(myLecturesRes.body.data.length, 2);
    assert.ok(
      new Date(myLecturesRes.body.data[0].date) <=
        new Date(myLecturesRes.body.data[1].date)
    );
    assert.ok(myLecturesRes.body.data[0].course.name);
    assert.ok(myLecturesRes.body.data[0].batch.batchName);

    // Instructor 1 accessing own lecture succeeds
    const ownDetail = await api(`/api/instructor/lectures/${lecture1Id}`, {
      token: instructor1Token,
    });
    assert.equal(ownDetail.status, 200);

    // Instructor 1 accessing Instructor 2's lecture is forbidden (403)
    const otherDetail = await api(`/api/instructor/lectures/${lecture2Id}`, {
      token: instructor1Token,
    });
    assert.equal(otherDetail.status, 403);

    // Instructor profile
    const profileRes = await api("/api/instructor/profile", {
      token: instructor1Token,
    });
    assert.equal(profileRes.status, 200);
    assert.equal(profileRes.body.data.email, "rahul.test@chorons.dev");
    assert.equal(profileRes.body.data.password, undefined);
  });

  it("Scenario 9: Updating a lecture revalidates conflicts", async () => {
    // Same date & instructor time update succeeds
    const okUpdate = await api(`/api/admin/lectures/${lecture1Id}`, {
      method: "PUT",
      token: adminToken,
      body: { startTime: "09:30", endTime: "11:30" },
    });
    assert.equal(okUpdate.status, 200);
    assert.equal(okUpdate.body.data.startTime, "09:30");

    // Moving Rahul's 2027-01-01 lecture to 2027-01-02 (already occupied by Rahul) fails with 409
    const conflictUpdate = await api(`/api/admin/lectures/${lecture1Id}`, {
      method: "PUT",
      token: adminToken,
      body: { date: "2027-01-02" },
    });
    assert.equal(conflictUpdate.status, 409);
  });

  it("Scenario 10: Cancelling a lecture frees the instructor's date for future scheduling", async () => {
    const cancelRes = await api(`/api/admin/lectures/${lecture1Id}/cancel`, {
      method: "PATCH",
      token: adminToken,
    });
    assert.equal(cancelRes.status, 200);
    assert.equal(cancelRes.body.data.status, "cancelled");

    // Now Rahul can be scheduled on 2027-01-01 again
    const rescheduleRes = await api("/api/admin/lectures", {
      method: "POST",
      token: adminToken,
      body: {
        courseId: course2Id,
        batchId: batch2AId,
        instructorId: instructor1Id,
        date: "2027-01-01",
        startTime: "14:00",
        endTime: "16:00",
      },
    });
    assert.equal(rescheduleRes.status, 201);
  });

  it("Scenario 11: Simultaneous scheduling requests for same instructor and date allow at most one success", async () => {
    const targetDate = "2027-02-15";
    const payload = {
      courseId: course1Id,
      batchId: batch1AId,
      instructorId: instructor1Id,
      date: targetDate,
      startTime: "10:00",
      endTime: "12:00",
    };

    const responses = await Promise.all([
      api("/api/admin/lectures", { method: "POST", token: adminToken, body: payload }),
      api("/api/admin/lectures", { method: "POST", token: adminToken, body: payload }),
      api("/api/admin/lectures", { method: "POST", token: adminToken, body: payload }),
      api("/api/admin/lectures", { method: "POST", token: adminToken, body: payload }),
      api("/api/admin/lectures", { method: "POST", token: adminToken, body: payload }),
    ]);

    const created = responses.filter((r) => r.status === 201);
    const conflicts = responses.filter((r) => r.status === 409);

    assert.equal(created.length, 1);
    assert.equal(conflicts.length, 4);

    // Verify DB has only 1 active lecture for that instructor & date
    const activeCount = await Lecture.countDocuments({
      instructor: instructor1Id,
      dateKey: targetDate,
      isActive: true,
    });
    assert.equal(activeCount, 1);
  });

  it("prevents deleting instructors, batches, or courses with scheduled lectures", async () => {
    const delInstBlocked = await api(`/api/admin/instructors/${instructor1Id}`, {
      method: "DELETE",
      token: adminToken,
    });
    assert.equal(delInstBlocked.status, 409);

    const delBatchBlocked = await api(`/api/admin/batches/${batch1AId}`, {
      method: "DELETE",
      token: adminToken,
    });
    assert.equal(delBatchBlocked.status, 409);

    const delCourseBlocked = await api(`/api/admin/courses/${course1Id}`, {
      method: "DELETE",
      token: adminToken,
    });
    assert.equal(delCourseBlocked.status, 409);

    // Filter lectures check
    const filtered = await api(
      `/api/admin/lectures?date=2027-02-15&instructor=${instructor1Id}&status=scheduled`,
      { token: adminToken }
    );
    assert.equal(filtered.status, 200);
    assert.equal(filtered.body.data.length, 1);

    // Delete all lectures for course1, then delete course1 safely (and its batches)
    const course1Lectures = await Lecture.find({ course: course1Id });
    for (const lec of course1Lectures) {
      const delLec = await api(`/api/admin/lectures/${lec._id}`, {
        method: "DELETE",
        token: adminToken,
      });
      assert.equal(delLec.status, 200);
    }

    const delCourseOk = await api(`/api/admin/courses/${course1Id}`, {
      method: "DELETE",
      token: adminToken,
    });
    assert.equal(delCourseOk.status, 200);

    const remainingBatches = await Batch.countDocuments({ course: course1Id });
    assert.equal(remainingBatches, 0);
  });

  it("covers remaining CRUD endpoints, edge-case validation, and concurrent updates", async () => {
    // List & update instructor
    const listInst = await api("/api/admin/instructors", { token: adminToken });
    assert.equal(listInst.status, 200);
    assert.ok(listInst.body.data.length >= 1);

    const getInst = await api(`/api/admin/instructors/${instructor1Id}`, {
      token: adminToken,
    });
    assert.equal(getInst.status, 200);
    assert.equal(getInst.body.data.password, undefined);

    const updInst = await api(`/api/admin/instructors/${instructor1Id}`, {
      method: "PUT",
      token: adminToken,
      body: { name: "Rahul Sharma Updated" },
    });
    assert.equal(updInst.status, 200);
    assert.equal(updInst.body.data.name, "Rahul Sharma Updated");

    // List & update course, list & update batch
    const listCourses = await api("/api/admin/courses", { token: adminToken });
    assert.equal(listCourses.status, 200);

    const updCourse = await api(`/api/admin/courses/${course2Id}`, {
      method: "PUT",
      token: adminToken,
      body: { level: "Expert" },
    });
    assert.equal(updCourse.status, 200);
    assert.equal(updCourse.body.data.level, "Expert");

    const listBatches = await api(
      `/api/admin/courses/${course2Id}/batches`,
      { token: adminToken }
    );
    assert.equal(listBatches.status, 200);
    assert.equal(listBatches.body.data.length, 1);

    const updBatch = await api(`/api/admin/batches/${batch2AId}`, {
      method: "PUT",
      token: adminToken,
      body: { batchName: "Node Batch B Updated" },
    });
    assert.equal(updBatch.status, 200);
    assert.equal(updBatch.body.data.batchName, "Node Batch B Updated");

    // Invalid calendar date (Feb 30) & invalid ObjectId
    const badDate = await api("/api/admin/lectures", {
      method: "POST",
      token: adminToken,
      body: {
        courseId: course2Id,
        batchId: batch2AId,
        instructorId: instructor1Id,
        date: "2027-02-30",
        startTime: "10:00",
        endTime: "12:00",
      },
    });
    assert.equal(badDate.status, 400);

    const badId = await api("/api/admin/lectures/not-an-id", {
      token: adminToken,
    });
    assert.equal(badId.status, 400);

    // Concurrent PUT updates targeting same instructor & same date
    const lA = await api("/api/admin/lectures", {
      method: "POST",
      token: adminToken,
      body: {
        courseId: course2Id,
        batchId: batch2AId,
        instructorId: instructor1Id,
        date: "2027-03-10",
        startTime: "09:00",
        endTime: "11:00",
      },
    });
    const lB = await api("/api/admin/lectures", {
      method: "POST",
      token: adminToken,
      body: {
        courseId: course2Id,
        batchId: batch2AId,
        instructorId: instructor1Id,
        date: "2027-03-11",
        startTime: "09:00",
        endTime: "11:00",
      },
    });
    assert.equal(lA.status, 201);
    assert.equal(lB.status, 201);

    const getOne = await api(`/api/admin/lectures/${lA.body.data._id}`, {
      token: adminToken,
    });
    assert.equal(getOne.status, 200);

    const [u1, u2] = await Promise.all([
      api(`/api/admin/lectures/${lA.body.data._id}`, {
        method: "PUT",
        token: adminToken,
        body: { date: "2027-03-20" },
      }),
      api(`/api/admin/lectures/${lB.body.data._id}`, {
        method: "PUT",
        token: adminToken,
        body: { date: "2027-03-20" },
      }),
    ]);

    const okUpdates = [u1, u2].filter((r) => r.status === 200);
    const conflictUpdates = [u1, u2].filter((r) => r.status === 409);
    assert.equal(okUpdates.length, 1);
    assert.equal(conflictUpdates.length, 1);
  });
});

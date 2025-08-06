import * as dao from "./dao.js";
import * as assignmentsDao from "../Assignments/dao.js";

export default function CourseRoutes(app) {
  // Get all courses
  app.get("/api/courses", (req, res) => {
    const courses = dao.findAllCourses();
    res.send(courses);
  });

  // Delete a course
  app.delete("/api/courses/:courseId", (req, res) => {
    const { courseId } = req.params;
    const status = dao.deleteCourse(courseId);
    res.send(status);
  });

  // Update a course
  app.put("/api/courses/:courseId", (req, res) => {
    const { courseId } = req.params;
    const courseUpdates = req.body;
    const status = dao.updateCourse(courseId, courseUpdates);
    res.send(status);
  });




// Add these routes to your existing CourseRoutes function:



// Get assignments for a course
app.get("/api/courses/:courseId/assignments", (req, res) => {
  const { courseId } = req.params;
  const assignments = assignmentsDao.findAssignmentsForCourse(courseId);
  res.json(assignments);
});



// Create assignment for a course
app.post("/api/courses/:courseId/assignments", (req, res) => {
  const { courseId } = req.params;
  const assignment = {
  ...req.body,
  course: courseId,
  };
  const newAssignment = assignmentsDao.createAssignment(assignment);
  res.send(newAssignment);
});
}

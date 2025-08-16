import * as dao from "./dao.js";

export default function EnrollmentRoutes(app) {
  // Get all enrollments
  const findAllEnrollments = async (req, res) => {
    const enrollments = await dao.findAllEnrollments(); // ADD BACK await for MongoDB
    res.json(enrollments);
  };

  // Get enrollments for a specific user
  const findEnrollmentsForUser = async (req, res) => {
    let { userId } = req.params;
    if (userId === "current") {
      const currentUser = req.session["currentUser"];
      if (!currentUser) {
        res.sendStatus(401);
        return;
      }
      userId = currentUser._id;
    }
    const enrollments = await dao.findEnrollmentsForUser(userId); // ADD BACK await
    res.json(enrollments);
  };

  // Enroll user in course
  const enrollUserInCourse = async (req, res) => {
    let { userId, courseId } = req.params;
    if (userId === "current") {
      const currentUser = req.session["currentUser"];
      if (!currentUser) {
        res.sendStatus(401);
        return;
      }
      userId = currentUser._id;
    }
    
    try {
      const enrollment = await dao.enrollUserInCourse(userId, courseId); // ADD BACK await
      res.json(enrollment);
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  };

  // Unenroll user from course
  const unenrollUserFromCourse = async (req, res) => {
    let { userId, courseId } = req.params;
    if (userId === "current") {
      const currentUser = req.session["currentUser"];
      if (!currentUser) {
        res.sendStatus(401);
        return;
      }
      userId = currentUser._id;
    }

    try {
      const result = await dao.unenrollUserFromCourse(userId, courseId); // ADD BACK await
      res.json(result);
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  };

  // Check if user is enrolled in course
  const checkEnrollment = async (req, res) => {
    let { userId, courseId } = req.params;
    if (userId === "current") {
      const currentUser = req.session["currentUser"];
      if (!currentUser) {
        res.sendStatus(401);
        return;
      }
      userId = currentUser._id;
    }

    const isEnrolled = await dao.isUserEnrolledInCourse(userId, courseId); // ADD BACK await
    res.json({ enrolled: !!isEnrolled }); // Convert to boolean
  };

  // Define routes
  app.get("/api/enrollments", findAllEnrollments);
  app.get("/api/users/:userId/enrollments", findEnrollmentsForUser);
  app.post("/api/users/:userId/enrollments/:courseId", enrollUserInCourse);
  app.delete("/api/users/:userId/enrollments/:courseId", unenrollUserFromCourse);
  app.get("/api/users/:userId/enrollments/:courseId", checkEnrollment);
}
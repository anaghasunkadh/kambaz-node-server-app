import * as dao from "./dao.js";
import * as modulesDao from "../Modules/dao.js";
import * as assignmentsDao from "../Assignments/dao.js";
import * as enrollmentDao from "../Enrollments/dao.js";


export default function CourseRoutes(app) {
    app.get("/api/courses", async (req, res) => {
        const courses = await dao.findAllCourses();
        res.send(courses);
    });

    app.get("/api/users/current/courses", (req, res) => {
        const currentUser = req.session["currentUser"];
        if (!currentUser) {
            res.status(401).json({ message: "Not logged in" });
            return;
        }
        const enrolledCourses = enrollmentDao.findCoursesForEnrolledUser(currentUser._id);
        res.json(enrolledCourses);
    });

    app.post("/api/courses", async (req, res) => {
        const currentUser = req.session["currentUser"];
        if (!currentUser || currentUser.role !== "FACULTY") {
            res.status(403).json({ message: "Only faculty can create courses" });
            return;
        }
        const course = await dao.createCourse(req.body);
        res.json(course);
    });

    app.put("/api/courses/:courseId", async (req, res) => {
        const currentUser = req.session["currentUser"];
        if (!currentUser || currentUser.role !== "FACULTY") {
            res.status(403).json({ message: "Only faculty can update courses" });
            return;
        }
        const { courseId } = req.params;
        const status = await dao.updateCourse(courseId, req.body);
        res.send(status);
    });

    app.delete("/api/courses/:courseId", async (req, res) => {
        const currentUser = req.session["currentUser"];


        const { courseId } = req.params;
        const status = await dao.deleteCourse(courseId);

        if (status) {
            res.status(200).json({ message: "Course deleted successfully" });
        } else {
            res.status(404).json({ message: "Course not found" });
        }
    });


    app.get("/api/courses/:courseId", (req, res) => {
        const { courseId } = req.params;
        const course = dao.findCourseById(courseId);
        if (course) {
            res.json(course);
        } else {
            res.status(404).json({ message: "Course not found" });
        }
    });

    // app.get("/api/courses/:courseId/modules", async (req, res) => {
    //     try {
    //         const { courseId } = req.params;

    //         const modules = await modulesDao.findModulesForCourse(courseId);

    //         res.json(modules);
    //     } catch (error) {
    //         console.error("Error fetching modules:", error);
    //         res.status(500).json({ error: "Failed to fetch modules" });
    //     }
    // });

    // app.post("/api/courses/:courseId/modules", async (req, res) => {
    //     const { courseId } = req.params;
    //     const module = {
    //         ...req.body,
    //         course: courseId,
    //     };
    //     const newModule = await modulesDao.createModule(module);
    //     res.send(newModule);
    // });

    // app.get("/api/courses/:courseId/assignments", (req, res) => {
    //     const { courseId } = req.params;
    //     const assignments = assignmentsDao.findAssignmentsForCourse(courseId);
    //     res.json(assignments);
    // });

    // app.post("/api/courses/:courseId/assignments", (req, res) => {
    //     const { courseId } = req.params;
    //     const assignment = {
    //         ...req.body,
    //         course: courseId,
    //     };
    //     const newAssignment = assignmentsDao.createAssignment(assignment);
    //     res.json(newAssignment);
    // });

    // app.get("/api/users/current/courses", (req, res) => {
    //     const currentUser = req.session["currentUser"];
    //     if (!currentUser) {
    //         res.status(401).json({ message: "Not logged in" });
    //         return;
    //     }
    //     const enrolledCourses = dao.findCoursesForEnrolledUser(currentUser._id);
    //     res.json(enrolledCourses);
    // });

    // ADD THESE MISSING ROUTES:

    // Enroll current user in a course
    app.post("/api/users/current/courses/:courseId", (req, res) => {
        const currentUser = req.session["currentUser"];
        if (!currentUser) {
            res.status(401).json({ message: "Not logged in" });
            return;
        }
        const { courseId } = req.params;
        enrollmentDao.enrollUserInCourse(currentUser._id, courseId);
        res.json({ success: true, message: "Enrolled successfully" });
    });

    // Unenroll current user from a course (DELETE or PUT)
    app.delete("/api/users/current/courses/:courseId", (req, res) => {
        const currentUser = req.session["currentUser"];
        if (!currentUser) {
            res.status(401).json({ message: "Not logged in" });
            return;
        }
        const { courseId } = req.params;
        enrollmentDao.unenrollUserFromCourse(currentUser._id, courseId);
        res.json({ success: true, message: "Unenrolled successfully" });
    });

    // If you specifically need PUT for unenrolling:
    app.put("/api/users/current/courses/:courseId", (req, res) => {
        const currentUser = req.session["currentUser"];
        if (!currentUser) {
            res.status(401).json({ message: "Not logged in" });
            return;
        }
        const { courseId } = req.params;

        // Check if enrolling or unenrolling based on request body
        if (req.body.action === "unenroll") {
            enrollmentDao.unenrollUserFromCourse(currentUser._id, courseId);
            res.json({ success: true, message: "Unenrolled successfully" });
        } else {
            enrollmentDao.enrollUserInCourse(currentUser._id, courseId);
            res.json({ success: true, message: "Enrolled successfully" });
        }
    });


}
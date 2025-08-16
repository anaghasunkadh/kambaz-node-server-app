import * as assignmentsDao from "./dao.js";
import Database from "../Database/index.js";
import AssignmentModel from "./model.js";

export default function AssignmentRoutes(app) {

    app.get("/api/courses/:courseId/assignments", async (req, res) => {
        try {
            const { courseId } = req.params;
            const assignments = await assignmentsDao.findAssignmentsForCourse(courseId);
            res.json(assignments);
        } catch (error) {
            console.error("Error fetching assignments:", error);
            res.status(500).json({ error: "Failed to fetch assignments" });
        }
    });

    app.get("/api/assignments/:assignmentId", async (req, res) => {
        try {
            const { assignmentId } = req.params;
            const assignment = await assignmentsDao.findAssignmentById(assignmentId);
            if (assignment) {
                res.json(assignment);
            } else {
                res.status(404).json({ message: "Assignment not found" });
            }
        } catch (error) {
            console.error("Error fetching assignment:", error);
            res.status(500).json({ error: "Failed to fetch assignment" });
        }
    });

    app.post("/api/courses/:courseId/assignments", async (req, res) => {
        try {
            const { courseId } = req.params;
            const assignmentData = { ...req.body, course: courseId };
            const newAssignment = await assignmentsDao.createAssignment(assignmentData);
            res.status(201).json(newAssignment);
        } catch (error) {
            console.error("Error creating assignment:", error);
            res.status(500).json({ error: "Failed to create assignment" });
        }
    });

    app.put("/api/assignments/:assignmentId", async (req, res) => {
        try {
            const { assignmentId } = req.params;

            if (!assignmentId) {
                return res.status(400).json({
                    success: false,
                    message: "Assignment ID is required"
                });
            }

            const result = await assignmentsDao.updateAssignment(assignmentId, req.body);

            if (result.success) {
                res.json(result);
            } else {
                res.status(404).json(result);
            }
        } catch (error) {
            console.error("Error updating assignment:", error);
            res.status(500).json({ error: "Failed to update assignment" });
        }
    });

    app.delete("/api/assignments/:assignmentId", async (req, res) => {
        try {
            const { assignmentId } = req.params;

            if (!assignmentId) {
                return res.status(400).json({
                    success: false,
                    message: "Assignment ID is required"
                });
            }

            const result = await assignmentsDao.deleteAssignment(assignmentId);

            if (result.success) {
                res.json(result);
            } else {
                res.status(404).json(result);
            }
        } catch (error) {
            console.error("Error deleting assignment:", error);
            res.status(500).json({ error: "Failed to delete assignment" });
        }
    });

    app.get("/api/assignments", async (req, res) => {
        try {
            const allAssignments = await assignmentsDao.findAllAssignments();
            res.json(allAssignments);
        } catch (error) {
            console.error("Error fetching all assignments:", error);
            res.status(500).json({ error: "Failed to fetch assignments" });
        }
    });

    app.get("/api/debug/assignments", (req, res) => {
        res.json({
            assignmentsData: Database.Assignments,
            type: typeof Database.Assignments,
            isArray: Array.isArray(Database.Assignments),
            length: Database.Assignments?.length
        });
    });

    app.get("/api/debug/mongodb-assignments", async (req, res) => {
        try {
            const allDocs = await AssignmentModel.find({});
            res.json({
                message: "Raw MongoDB assignments",
                count: allDocs.length,
                documents: allDocs
            });
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    });
}
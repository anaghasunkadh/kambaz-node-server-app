import Database from "../Database/index.js";
import { v4 as uuidv4 } from "uuid";
import AssignmentModel from "./model.js";

export async function findAssignmentsForCourse(courseId) {
    try {
        // Get all assignments from MongoDB (including the existing static ones)
        const allAssignments = await AssignmentModel.find({ course: courseId });
        
        // Return all assignments from MongoDB
        return allAssignments;
    } catch (error) {
        console.error("Error fetching assignments:", error);
        return [];
    }
}

export async function createAssignment(assignment) {
    try {
        const newAssignment = {
            ...assignment,
            _id: uuidv4(),
            course: assignment.course,
            createdAt: new Date(),
            updatedAt: new Date()
        };
        
        const createdAssignment = await AssignmentModel.create(newAssignment);
        return createdAssignment;
    } catch (error) {
        console.error("Error creating assignment:", error);
        throw error;
    }
}

export async function updateAssignment(assignmentId, updatedData) {
    try {
        // Update MongoDB assignment
        const result = await AssignmentModel.updateOne(
            { _id: assignmentId },
            { 
                $set: { 
                    ...updatedData, 
                    updatedAt: new Date() 
                } 
            }
        );
        
        if (result.matchedCount > 0) {
            return { success: true, message: "Assignment updated successfully" };
        } else {
            return { success: false, message: "Assignment not found" };
        }
    } catch (error) {
        console.error("Error updating assignment:", error);
        return { success: false, message: "Failed to update assignment" };
    }
}

export async function deleteAssignment(assignmentId) {
    try {
        // Delete MongoDB assignment
        const result = await AssignmentModel.deleteOne({ _id: assignmentId });
        
        if (result.deletedCount > 0) {
            return { success: true, message: "Assignment deleted successfully" };
        } else {
            return { success: false, message: "Assignment not found" };
        }
    } catch (error) {
        console.error("Error deleting assignment:", error);
        return { success: false, message: "Failed to delete assignment" };
    }
}

export async function findAssignmentById(assignmentId) {
    try {
        // Get assignment from MongoDB
        const assignment = await AssignmentModel.findOne({ _id: assignmentId });
        return assignment;
    } catch (error) {
        console.error("Error finding assignment by ID:", error);
        return null;
    }
}

export async function findAllAssignments() {
    try {
        // Get all assignments from MongoDB (including the existing static ones)
        const allAssignments = await AssignmentModel.find({});
        
        return allAssignments;
    } catch (error) {
        console.error("Error fetching all assignments:", error);
        return [];
    }
}
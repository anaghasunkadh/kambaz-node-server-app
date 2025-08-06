import Database from "../Database/index.js";
import { v4 as uuidv4 } from "uuid";

export function findAssignmentsForCourse(courseId) {
  const { Assignments } = Database;
  return Assignments.filter((assignment) => assignment.course === courseId);
}

export function findAssignmentById(assignmentId) {
  const { Assignments } = Database;
  return Assignments.find((assignment) => assignment._id === assignmentId);
}

export function createAssignment(assignment) {
  const newAssignment = { ...assignment, _id: uuidv4() };
  Database.Assignments = [...Database.Assignments, newAssignment];
  return newAssignment;
}

export function updateAssignment(assignmentId, assignmentUpdates) {
  const { Assignments } = Database;
  const assignment = Assignments.find((assignment) => assignment._id === assignmentId);
  if (assignment) {
    Object.assign(assignment, assignmentUpdates);
    return assignment;
  }
  return null;
}

export function deleteAssignment(assignmentId) {
  const { Assignments } = Database;
  Database.Assignments = Assignments.filter((assignment) => assignment._id !== assignmentId);
  return { status: "deleted" };
}
import Database from "../Database/index.js";
import { v4 as uuidv4 } from "uuid";

export function enrollUserInCourse(userId, courseId) {
  const { Enrollments } = Database;
  
  const existingEnrollment = Enrollments.find(
    (enrollment) => enrollment.user === userId && enrollment.course === courseId
  );
  
  if (existingEnrollment) {
    return existingEnrollment;
  }

  const newEnrollment = { 
    _id: uuidv4(), 
    user: userId, 
    course: courseId 
  };
  
  Enrollments.push(newEnrollment);
  return newEnrollment;
}

export function findAllEnrollments() {
  return Database.Enrollments;
}

export function findEnrollmentsForUser(userId) {
  const { Enrollments } = Database;
  return Enrollments.filter((enrollment) => enrollment.user === userId);
}

export function findEnrollmentsForCourse(courseId) {
  const { Enrollments } = Database;
  return Enrollments.filter((enrollment) => enrollment.course === courseId);
}

export function unenrollUserFromCourse(userId, courseId) {
  const { Enrollments } = Database;
  const initialLength = Enrollments.length;
  
  Database.Enrollments = Enrollments.filter(
    (enrollment) => !(enrollment.user === userId && enrollment.course === courseId)
  );
  
  const wasRemoved = Database.Enrollments.length < initialLength;
  return { success: wasRemoved };
}

export function isUserEnrolledInCourse(userId, courseId) {
  const { Enrollments } = Database;
  return Enrollments.some(
    (enrollment) => enrollment.user === userId && enrollment.course === courseId
  );
}
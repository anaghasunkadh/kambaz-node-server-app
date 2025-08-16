import Database from "../Database/index.js";
import { v4 as uuidv4 } from "uuid";
import model from "./model.js";

export async function findModulesForCourse(courseId) {
    let staticModules = [];
    if (Database.Modules && Database.Modules.length > 0) {
        const courseModules = Database.Modules[0][courseId];
        if (courseModules && Array.isArray(courseModules)) {
            staticModules = courseModules.map(module => ({
                _id: module.title || `static-${courseId}-${module.title}`,
                name: module.title,
                title: module.title,
                lessons: module.lessons || [],
                course: courseId,
                isStatic: true
            }));
        }
    }
    const mongoModules = await model.find({ course: courseId });

    return [...staticModules, ...mongoModules];
}

export function createModule(module) {

    const newModule = {
        ...module,
        _id: uuidv4(),
        course: module.course
    };
    return model.create(newModule);
}

export function deleteModule(moduleId) {
    return model.deleteOne({ _id: moduleId });

}


export function updateModule(moduleId, updatedData) {
    return model.updateOne({ _id: moduleId }, { $set: updatedData });
}
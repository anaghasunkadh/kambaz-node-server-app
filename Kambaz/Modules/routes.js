import * as dao from "./dao.js";

export default function ModuleRoutes(app) {
  // Create module
  app.post("/api/courses/:courseId/modules", (req, res) => {
    console.log("Creating module for course:", req.params.courseId);
    const { courseId } = req.params;
    const module = {
      ...req.body,
      course: courseId,
    };
    const newModule = dao.createModule(module);
    console.log("Module created:", newModule);
    res.send(newModule);
  });

  // Get modules for course
  app.get("/api/courses/:courseId/modules", (req, res) => {
    console.log("Getting modules for course:", req.params.courseId);
    const { courseId } = req.params;
    const modules = dao.findModulesForCourse(courseId);
    console.log("Found modules:", modules.length);
    res.json(modules);
  });

  // Delete module - FIXED URL
  app.delete("/api/courses/:courseId/modules/:moduleId", (req, res) => {
    console.log("Deleting module:", req.params.moduleId);
    const { moduleId } = req.params;
    const result = dao.deleteModule(moduleId);
    console.log("Delete result:", result);
    res.sendStatus(204);
  });

  // Update module - FIXED URL
  app.put("/api/courses/:courseId/modules/:moduleId", (req, res) => {
    console.log("Updating module:", req.params.moduleId);
    const { moduleId } = req.params;
    const moduleUpdates = req.body;
    const status = dao.updateModule(moduleId, moduleUpdates);
    console.log("Update result:", status);
    res.send(status);
  });
}
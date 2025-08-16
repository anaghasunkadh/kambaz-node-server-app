import * as modulesDao from "./dao.js";
import Database from "../Database/index.js";
import model from "./model.js";
export default function ModuleRoutes(app) {


    app.get("/api/debug/modules", (req, res) => {
        res.json({
            modulesData: Database.Modules,
            type: typeof Database.Modules,
            isArray: Array.isArray(Database.Modules),
            length: Database.Modules?.length
        });
    });

    app.get("/api/debug/mongodb-modules", async (req, res) => {
        try {
            const allDocs = await model.find({});
            res.json({
                message: "Raw MongoDB documents",
                count: allDocs.length,
                documents: allDocs,
                courseId: req.query.courseId || "none"
            });
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    });

    app.get("/api/debug/course-modules/:courseId", async (req, res) => {
        try {
            const { courseId } = req.params;

            // Test both queries
            const newStructureModules = await model.find({ course: courseId });
            const oldStructureModules = await model.find({ [courseId]: { $exists: true } });

            res.json({
                courseId,
                newStructureQuery: { course: courseId },
                newStructureResults: newStructureModules,
                oldStructureQuery: { [courseId]: { $exists: true } },
                oldStructureResults: oldStructureModules,
                newStructureCount: newStructureModules.length,
                oldStructureCount: oldStructureModules.length
            });
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    });

    app.get("/api/modules", async (req, res) => {
        try {
            // Get existing modules from static Database
            let allModules = [];
            if (Database.Modules && Database.Modules.length > 0) {
                Object.keys(Database.Modules[0]).forEach(courseId => {
                    const courseModules = Database.Modules[0][courseId];
                    if (courseModules && Array.isArray(courseModules)) {
                        const courseStaticModules = courseModules.map(module => ({
                            _id: module.title || `static-${courseId}-${module.title}`,
                            name: module.title,
                            title: module.title,
                            lessons: module.lessons || [],
                            course: courseId,
                            isStatic: true
                        }));
                        allModules.push(...courseStaticModules);
                    }
                });
            }

            // Get new modules from MongoDB
            const mongoModules = await model.find({});
            allModules.push(...mongoModules);

            res.json(allModules);
        } catch (error) {
            console.error("Error fetching all modules:", error);
            res.status(500).json({ error: "Failed to fetch modules" });
        }
    });

    app.get("/api/courses/:courseId/modules", async (req, res) => {
        try {
            const { courseId } = req.params;
            const modules = await modulesDao.findModulesForCourse(courseId);
            res.json(modules);
        } catch (error) {
            console.error("Error fetching modules:", error);
            res.status(500).json({ error: "Failed to fetch modules" });
        }
    });

    app.post("/api/courses/:courseId/modules", async (req, res) => {
        const { courseId } = req.params;
        const module = {
            ...req.body,
            course: courseId,
        };
        const newModule = await modulesDao.createModule(module);
        res.send(newModule);
    });

    app.delete("/api/modules/:moduleId", async (req, res) => {

        const { moduleId } = req.params;

        if (!moduleId) {
            return res.status(400).json({
                success: false,
                message: "Module ID is required"
            });
        }

        const status = await modulesDao.deleteModule(moduleId);

        if (status.success) {
            res.json(status);
        } else {
            res.status(404).json(status);
        }
    });


    app.put("/api/modules/:moduleId", async (req, res) => {

        const { moduleId } = req.params;

        if (!moduleId) {
            return res.status(400).json({
                success: false,
                message: "Module ID is required"
            });
        }

        const status = await modulesDao.updateModule(moduleId, req.body);

        if (status.success) {
            res.json(status);
        } else {
            res.status(404).json(status);
        }
    });
}
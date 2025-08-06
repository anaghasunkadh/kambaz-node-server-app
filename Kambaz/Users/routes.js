import * as dao from "./dao.js";
import * as courseDao from "../Courses/dao.js";  
import * as enrollmentsDao from "../Enrollments/dao.js"; 
import * as modulesDao from "../Modules/dao.js";

export default function UserRoutes(app) {
  app.get("/api/courses/:courseId/modules", (req, res) => {
    const { courseId } = req.params;
    const modules = modulesDao.findModulesForCourse(courseId);
    res.json(modules);
    });
  const createUser = (req, res) => {
    const newUser = dao.createUser(req.body);
    res.json(newUser);
  };
  

  const deleteUser = (req, res) => {
    const { userId } = req.params;
    dao.deleteUser(userId);
    res.sendStatus(204);
  };
  // Add this function inside your UserRoutes function
const createCourse = (req, res) => {
  const currentUser = req.session["currentUser"];
  if (!currentUser) {
    res.sendStatus(401);
    return;
  }
  const newCourse = courseDao.createCourse(req.body);
  enrollmentsDao.enrollUserInCourse(currentUser._id, newCourse._id);
  res.json(newCourse);
};

// And add this route mapping
app.post("/api/users/current/courses", createCourse);

  const findAllUsers = (req, res) => {
    const users = dao.findAllUsers();
    res.json(users);
  };

  const findUserById = (req, res) => {
    const { userId } = req.params;
    const user = dao.findUserById(userId);
    res.json(user);
  };

  const updateUser = (req, res) => {
    const userId = req.params.userId;
    const userUpdates = req.body;
    dao.updateUser(userId, userUpdates);
    const currentUser = dao.findUserById(userId);
    req.session["currentUser"] = currentUser;
    res.json(currentUser);
  };

  const signup = (req, res) => {
    console.log("Signup request received:", req.body);
    const user = dao.findUserByUsername(req.body.username);
    if (user) {
      res.status(400).json({ message: "Username already in use" });
      return;
    }
    const currentUser = dao.createUser(req.body);
    req.session["currentUser"] = currentUser;
    console.log("User created:", currentUser);
    res.json(currentUser);
  };

  const signin = (req, res) => {
    const { username, password } = req.body;
    const currentUser = dao.findUserByCredentials(username, password);
    if (currentUser) {
      req.session["currentUser"] = currentUser;
      res.json(currentUser);
    } else {
      res.status(401).json({ message: "Unable to login. Try again later." });
    }
  };
  const findCoursesForEnrolledUser = (req, res) => {
    let { userId } = req.params;
    if (userId === "current") {
      const currentUser = req.session["currentUser"];
      if (!currentUser) {
        res.sendStatus(401);
        return;
      }
      userId = currentUser._id;
    }
    const courses = courseDao.findCoursesForEnrolledUser(userId);
    res.json(courses);
  };
  app.get("/api/users/:userId/courses", findCoursesForEnrolledUser);


  
  const signout = (req, res) => {
  console.log("=== SIGNOUT REQUEST ===");
  try {
    req.session.destroy((err) => {
      if (err) {
        console.error("Session destroy error:", err);
        return res.status(500).json({ message: "Could not log out" });
      }
      console.log("Session destroyed successfully");
      res.sendStatus(200);
    });
  } catch (error) {
    console.error("Signout error:", error);
    res.status(500).json({ message: "Signout failed" });
  }
};


  // const profile = async (req, res) => {
  //       const currentUser = req.session["currentUser"];
  //       if (!currentUser) {
  //           res.status(401).json({ message: "Unauthorized" });
  //           return;
  //       }
  //       res.json(currentUser);
  //   };
const profile = (req, res) => {
  console.log("=== PROFILE REQUEST ===");
  console.log("Session ID:", req.sessionID);
  console.log("Session data:", req.session);
  
  const currentUser = req.session["currentUser"];
  if (!currentUser) {
    console.log("No user in session");
    res.sendStatus(401);
    return;
  }
  
  console.log("Found user in session:", currentUser);
  res.json(currentUser);
};

  // Route mappings
  app.post("/api/users", createUser);
  app.get("/api/users", findAllUsers);
  app.get("/api/users/:userId", findUserById);
  app.put("/api/users/:userId", updateUser);
  app.delete("/api/users/:userId", deleteUser);
  app.post("/api/users/signup", signup);
  app.post("/api/users/signin", signin);
  app.post("/api/users/signout", signout);
  app.post("/api/users/profile", profile);
  app.post("/api/courses/:courseId/modules", (req, res) => {
  const { courseId } = req.params;
  const module = {
    ...req.body,
    course: courseId,
  };
  const newModule = modulesDao.createModule(module);
  res.send(newModule);
});
// Add this route
app.delete("/api/courses/:courseId/modules/:moduleId", (req, res) => {
  const { moduleId } = req.params;
  modulesDao.deleteModule(moduleId);
  res.sendStatus(204);
});
// Add this route
app.put("/api/courses/:courseId/modules/:moduleId", (req, res) => {
  const { moduleId } = req.params;
  const moduleUpdates = req.body;
  const status = modulesDao.updateModule(moduleId, moduleUpdates);
  res.send(status);
});
}
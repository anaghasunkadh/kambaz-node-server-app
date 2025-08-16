import * as dao from "./dao.js";
import * as courseDao from "../Courses/dao.js";  
import * as enrollmentsDao from "../Enrollments/dao.js"; 
import * as modulesDao from "../Modules/dao.js";

export default function UserRoutes(app) {
  app.get("/api/courses/:courseId/modules", async (req, res) => {
    const { courseId } = req.params;
    const modules = await modulesDao.findModulesForCourse(courseId);
    res.json(modules);
  });

  const createUser = async (req, res) => {
    const user = await dao.createUser(req.body);
    res.json(user);
  };

  app.post("/api/users", createUser);
  const findCoursesForUser = async (req, res) => {
  const currentUser = req.session["currentUser"];
  if (!currentUser) {
    res.sendStatus(401);
    return;
  }
  if (currentUser.role === "ADMIN") {
    const courses = await courseDao.findAllCourses();
    res.json(courses);
    return;
  }
  let { uid } = req.params;
  if (uid === "current") {
    uid = currentUser._id;
  }
  const courses = await enrollmentsDao.findCoursesForUser(uid);
  res.json(courses);
};

const enrollUserInCourse = async (req, res) => {
  let { uid, cid } = req.params;
  if (uid === "current") {
    const currentUser = req.session["currentUser"];
    uid = currentUser._id;
  }
  const status = await enrollmentsDao.enrollUserInCourse(uid, cid);
  res.send(status);
};

const unenrollUserFromCourse = async (req, res) => {
  let { uid, cid } = req.params;
  if (uid === "current") {
    const currentUser = req.session["currentUser"];
    uid = currentUser._id;
  }
  const status = await enrollmentsDao.unenrollUserFromCourse(uid, cid);
  res.send(status);
};

  
  

  // Add this function inside your UserRoutes function
  const createCourse = async (req, res) => {
    const currentUser = req.session["currentUser"];
    if (!currentUser) {
      res.sendStatus(401);
      return;
    }
    const newCourse = await courseDao.createCourse(req.body);
    await enrollmentsDao.enrollUserInCourse(currentUser._id, newCourse._id);
    res.json(newCourse);
  };

  // And add this route mapping
  app.post("/api/users/current/courses", createCourse);

  const findAllUsers = async (req, res) => {
     const { role,name } = req.query;
    if (role) {
      const users = await dao.findUsersByRole(role);
      res.json(users);
      return;
    }
     if (name) {
      const users = await dao.findUsersByPartialName(name);
      res.json(users);
      return;
    }

    const users = await dao.findAllUsers();
    res.json(users);
  };


  const findUserById = async (req, res) => {
    const user = await dao.findUserById(req.params.userId);
    res.json(user);
  };

  const updateUser = async (req, res) => {
    const { userId } = req.params;
    const userUpdates = req.body;
    await dao.updateUser(userId, userUpdates);
    const currentUser = req.session["currentUser"];
    if (currentUser && currentUser._id === userId) {
      req.session["currentUser"] = { ...currentUser, ...userUpdates };
    }
    res.json(currentUser);
  };

  app.put("/api/users/:userId", updateUser)

  const signup = async (req, res) => {
    console.log("Signup request received:", req.body);
    const user = await dao.findUserByUsername(req.body.username);
    if (user) {
      res.status(400).json({ message: "Username already in use" });
      return;
    }
    const currentUser = await dao.createUser(req.body);
    req.session["currentUser"] = currentUser;
    console.log("User created:", currentUser);
    res.json(currentUser);
  };

  const signin = async (req, res) => {
    const { username, password } = req.body;
    const currentUser = await dao.findUserByCredentials(username, password);
    if (currentUser) {
      req.session["currentUser"] = currentUser;
      res.json(currentUser);
    } else {
      res.status(401).json({ message: "Unable to login. Try again later." });
    }
  };
  const deleteUser = async (req, res) => {
  const status = await dao.deleteUser(req.params.userId);
  res.json(status);
};

app.delete("/api/users/:userId", deleteUser);

  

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
  app.get("/api/users/:uid/courses", findCoursesForUser);
app.post("/api/users/:uid/courses/:cid", enrollUserInCourse);
app.delete("/api/users/:uid/courses/:cid", unenrollUserFromCourse);

  
  app.post("/api/courses/:courseId/modules", async (req, res) => {
    const { courseId } = req.params;
    const module = {
      ...req.body,
      course: courseId,
    };
    const newModule = await modulesDao.createModule(module);
    res.send(newModule);
  });

  // Add this route
  app.delete("/api/courses/:courseId/modules/:moduleId", async (req, res) => {
    const { moduleId } = req.params;
    await modulesDao.deleteModule(moduleId);
    res.sendStatus(204);
  });

  // Add this route
  app.put("/api/courses/:courseId/modules/:moduleId", async (req, res) => {
    const { moduleId } = req.params;
    const moduleUpdates = req.body;
    const status = await modulesDao.updateModule(moduleId, moduleUpdates);
    res.send(status);
  });
}
import { Router } from "express";
import { googleLogin, logout, getUser, refresh } from "../controllers/auth.controller.js";
import { validate } from "../middlewares/validate.js";
import { loginSchema } from "../validators/auth.validator.js";
import { authenticate } from "../middlewares/auth.middleware.js";

const router = Router();

router.post(
    "/login",
    validate(loginSchema), 
    googleLogin
);

router.get(
    "/me",
    authenticate,
    getUser
);

router.post("/refresh", refresh);

router.post(
    "/logout", 
    authenticate,
    logout
);

export default router;
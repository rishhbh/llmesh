import { Router } from "express";
import { googleLogin, logout } from "../controllers/auth.controller.js";
import { validate } from "../middlewares/validate.js";
import { loginSchema } from "../validators/authValidator.js";

const router = Router();

router.post(
    "/login",
    validate(loginSchema), 
    googleLogin
);

router.post("/logout", logout);

export default router;
import { Router } from "express";
import { addCredential } from "../controllers/provider.controller.js";
import { providerSchema } from "../validators/provider.validator.js";
import { authenticate } from "../middlewares/auth.middleware.js";
import { validate } from "../middlewares/validate.js";

const router = Router();

router.post(
    "/credentials",
    authenticate,
    validate(providerSchema),
    addCredential
);

export default router;
import { Router } from "express";
import { addCredential, getCredentials, deleteCredentials } from "../controllers/provider.controller.js";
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

router.get(
    "/credentials",
    authenticate,
    getCredentials
);

router.delete(
    "/credentials/:id",
    authenticate,
    deleteCredentials
);

export default router;
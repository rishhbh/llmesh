import { Router } from "express";
import { 
    addCredential, 
    getCredentials, 
    deleteCredentials, 
    getCredential ,
    updateCredentials
} from "../controllers/provider.controller.js";
import { providerSchema, updateSchema } from "../validators/provider.validator.js";
import { authenticate } from "../middlewares/auth.middleware.js";
import { validate } from "../middlewares/validate.js";


const router = Router();

router.post(
    "/credentials",
    authenticate,
    validate(providerSchema),
    addCredential
);

router.patch(
    "/credentials/:id",
    authenticate,
    validate(updateSchema),
    updateCredentials
);

router.get(
    "/credentials",
    authenticate,
    getCredentials
);

router.get(
    "/credentials/:id",
    authenticate,
    getCredential
);

router.delete(
    "/credentials/:id",
    authenticate,
    deleteCredentials
);

export default router;
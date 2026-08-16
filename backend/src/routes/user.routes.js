import { Router } from "express";
import { registerUser, loginUser, logoutUser, refreshAccessToken, getCurrentUser, changeCurrentPassword, updateAccountDetails, getAllSupportEngineers, createSupportEngineer, createAdmin  } from "../controllers/auth.controller.js";
import { verifyJWT } from "../middleware/auth.middleware.js";
const router = Router();

router.route("/register").post(registerUser);

router.route("/login").post(loginUser);
router.route("/logout").post(verifyJWT, logoutUser);
router.route("/refresh-token").post(refreshAccessToken);
router.route("/current-user").get(verifyJWT, getCurrentUser);
router.route("/change-password").post(verifyJWT, changeCurrentPassword);
router.route("/update-account").patch(verifyJWT,updateAccountDetails);
router.route("/support-engineers")
      .get(verifyJWT, getAllSupportEngineers)
      .post(verifyJWT, createSupportEngineer);

router.route("/admins")
    .post(verifyJWT, createAdmin);


export default router;
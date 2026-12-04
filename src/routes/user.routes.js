import { Router } from "express";
import { 
    loginUser, 
    logoutUser, 
    registerUser, 
    refreshAccessToken, 
    changeCurrentPassword,
    getCurrentUser, 
    updateAccountDetails,
    updateUserAvatar, 
    updateUserCoverImage, 
    getUserChannelProfile,
    getWatchHistory } from "../controllers/user.controller.js";
import { upload } from "../middlewares/multer.middleware.js";
import { verifyJWT } from "../middlewares/auth.middleware.js";
const router = Router()

// POST submits new account details and avatar/cover files to create an account.
router.route("/register").post(
    upload.fields([
        { name: "avatar", maxCount: 1 },
        { name: "coverImage", maxCount: 1 }
    ]),
    registerUser
)

// POST submits credentials and starts a login session by issuing auth cookies.
router.route("/login").post(loginUser)

// These routes require an access token, except refresh-token, which uses a refresh token.
// POST performs the logout action: revoke the saved refresh token and clear auth cookies.
router.route("/logout").post(verifyJWT, logoutUser)

// POST submits a refresh token to request a new access token when the old one expires.
router.route("/refresh-token").post(refreshAccessToken)

// POST submits the old and new passwords as an authenticated password-change action.
router.route("/change-password").post(verifyJWT, changeCurrentPassword)

// GET reads the authenticated user's own profile; it does not change server state.
router.route("/current-user").get(verifyJWT, getCurrentUser)

// PATCH partially changes account fields rather than creating a new account.
router.route("/update-account").patch(verifyJWT, updateAccountDetails)

// PATCH replaces one profile image; Multer reads the uploaded file before the controller.
router.route("/avatar").patch(verifyJWT, upload.single("avatar"), updateUserAvatar)
router.route("/cover-image").patch(verifyJWT, upload.single("coverImage"), updateUserCoverImage)

// GET reads a channel profile; JWT lets the response reflect this viewer's subscription.
router.route("/c/:username").get(verifyJWT, getUserChannelProfile)

// GET reads the authenticated user's watch history without modifying it.
router.route("/history").get(verifyJWT, getWatchHistory)

//ALSO, REVISE JWT AND MIDDLEWARES
//unerstand the backend prooperly like how the button is working linked in this site, also how will you add frontend here? also i wanna run this site and see it on client side as well. 





export default router;

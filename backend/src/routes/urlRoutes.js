const express = require("express");
const router = express.Router();
const { createShortUrl, redirectUrl } = require("../controllers/urlController");
const { verifyToken } = require("../middleware/authMiddleware");

router.post("/shorten", verifyToken, createShortUrl);

module.exports = router;

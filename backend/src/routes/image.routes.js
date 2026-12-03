import { Router } from "express";
import multer from "multer";
import {
  uploadImage,
  downloadImageById,
} from "../controllers/image.controller.js";

const router = Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (_req, file, callback) => {
    const allowedImageTypes = new Set([
      "image/jpeg",
      "image/jpg",
      "image/png",
      "image/webp",
      "image/gif",
      "image/avif",
    ]);
    if (!allowedImageTypes.has(file.mimetype)) {
      return callback(
        new Error("Unsupported image type. Use JPG, PNG, WEBP, GIF, or AVIF.")
      );
    }
    return callback(null, true);
  },
});

const uploadSingleImage = (req, res, next) =>
  upload.single("file")(req, res, (error) => {
    if (error) {
      return res.status(400).json({ message: error.message });
    }
    return next();
  });

router.post("/", uploadSingleImage, uploadImage);
router.get("/:id", downloadImageById);

export default router;

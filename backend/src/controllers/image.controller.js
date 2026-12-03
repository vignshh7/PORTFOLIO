import mongoose from "mongoose";

const BUCKET_NAME = "images";

const getBucket = () =>
  new mongoose.mongo.GridFSBucket(mongoose.connection.db, {
    bucketName: BUCKET_NAME,
  });

const uploadImage = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "Image file is required." });
    }

    const bucket = getBucket();
    const uploadStream = bucket.openUploadStream(req.file.originalname, {
      contentType: req.file.mimetype,
      metadata: {
        kind: "project-cover",
        contentType: req.file.mimetype,
      },
    });

    uploadStream.on("error", (error) => {
      console.error(error);
      return res.status(500).json({ message: "Image upload failed." });
    });

    uploadStream.on("finish", () => {
      const fileId = uploadStream.id;
      return res.status(201).json({
        fileId,
        filename: req.file.originalname,
        url: `/api/v1/images/${fileId}`,
      });
    });

    uploadStream.end(req.file.buffer);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Internal server error." });
  }
};

const downloadImageById = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: "Invalid image id." });
    }

    const bucket = getBucket();
    const fileId = new mongoose.Types.ObjectId(req.params.id);
    const files = await bucket.find({ _id: fileId }).toArray();

    if (!files.length) {
      return res.status(404).json({ message: "Image not found." });
    }

    const file = files[0];
    const contentType =
      file.contentType ||
      file.metadata?.contentType ||
      (file.filename?.toLowerCase().endsWith(".png")
        ? "image/png"
        : file.filename?.toLowerCase().match(/\.jpe?g$/)
          ? "image/jpeg"
          : "application/octet-stream");
    res.setHeader("Content-Type", contentType);
    res.setHeader("Cache-Control", "public, max-age=31536000, immutable");

    const downloadStream = bucket.openDownloadStream(file._id);
    downloadStream.on("error", (error) => {
      console.error(error);
      res.status(500).json({ message: "Failed to load image." });
    });

    return downloadStream.pipe(res);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Invalid image id." });
  }
};

export { uploadImage, downloadImageById };

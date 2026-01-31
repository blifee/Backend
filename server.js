import express from "express";
import mongoose from "mongoose";
import multer from "multer";
import cors from "cors";
import fs from "fs";

const app = express();
app.use(cors());
app.use(express.json());

// 📦 MongoDB connection
mongoose
  .connect(
    "mongodb+srv://Gallery123:Gallery123@gallery.pbk2eqr.mongodb.net/?appName=Gallery",
    {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    }
  )
  .then(() => console.log("✅ MongoDB connected"))
  .catch((err) => console.log(err));

// 🧱 Schema
const imageSchema = new mongoose.Schema({
  name: String,
  image: Buffer,
  contentType: String,
});
const Image = mongoose.model("Image", imageSchema);

// 📤 Multer setup (temporary storage)
const storage = multer.memoryStorage();
const upload = multer({ storage });

// 🧩 Upload API
app.post("/upload", upload.single("image"), async (req, res) => {
  try {
    const newImage = new Image({
      name: req.file.originalname,
      image: req.file.buffer,
      contentType: req.file.mimetype,
    });
    await newImage.save();
    res.json({ message: "Image uploaded successfully!" });
  } catch (error) {
    res.status(500).json({ error: "Failed to upload image" });
  }
});

// 📥 Get all images
app.get("/images", async (req, res) => {
  const images = await Image.find();
  const formatted = images.map((img) => ({
    _id: img._id,
    name: img.name,
    src: `data:${img.contentType};base64,${img.image.toString("base64")}`,
  }));
  res.json(formatted);
});

app.listen(5000, () => console.log("🚀 Server running on port 5000"));

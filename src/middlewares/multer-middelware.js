
import multer from "multer"
import axios from "axios"
import FormData from "form-data"
const UPLOAD_API_URL = "https://client1.appsstaging.com:3019/upload";
// console.log("UPLOAD_API_TOKEN:", process.env.UPLOAD_API_TOKEN);
const apiStorage = {
  _handleFile: (req, file, cb) => {
    const formData = new FormData();
    formData.append("projectName", "Clapcorp");
    formData.append("file", file.stream, {
      filename: file.originalname,
      contentType: file.mimetype,
    });

    axios
      .post(UPLOAD_API_URL, formData, {
        headers: {
          ...formData.getHeaders(),
          Authorization: `Bearer ${process.env.UPLOAD_API_TOKEN}`,
        },
        maxContentLength: Infinity,
        maxBodyLength: Infinity,
        timeout: 60000,
      })
      .then((response) => {
        const data = response.data.data;

        cb(null, {
          filename: data.originalName,
          mimetype: file.mimetype,
          size: data.size || 0,
          location: data.url,
          key: data.fileKey,
        });
      })
      .catch((error) => {
        console.error("API Upload Error:", error.message);
        cb(error);
      });
  },

  _removeFile: (req, file, cb) => {
    cb(null);
  },
};

const upload = multer({
  storage: apiStorage,
  limits: { fileSize: 50 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowed = ["image/jpeg", "image/jpg", "image/png", "image/webp"];
    if (allowed.includes(file.mimetype)) cb(null, true);
    else cb(new Error("Only image files are allowed"), false);
  },
});

export const uploadSingle = (field) => upload.single(field);
export const uploadMultiple = (field, max = 10) => upload.array(field, max);
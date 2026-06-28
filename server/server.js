const express = require("express");
const cors = require("cors");
const multer = require("multer");
const { spawn } = require("child_process");

const app = express();

app.use(cors());
app.use(express.json());

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "./uploads");
  },

  filename: (req, file, cb) => {
    cb(null, file.originalname);
  },
});

const upload = multer({ storage });

let uploadedPDF = "";
app.post("/upload", upload.single("pdf"), (req, res) => {
  uploadedPDF = req.file.path;

  res.json({ success: true });
});

app.post("/chat", (req, res) => {
  const question = req.body.question;

  const python = spawn("python", ["app.py", uploadedPDF, question]);

  let answer = "";

  python.stdout.on("data", (data) => {
    console.log(data);
    answer += data.toString();
  });

  python.stderr.on("data", (err) => {
    console.log(err.toString());
  });

  python.on("close", () => {
    res.json({ answer });
  });
});

app.listen(3001, () => {
  console.log("Server Running at PORT 3001");
});

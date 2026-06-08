const multer = require("multer");
const path = require("path");

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const ext = path.extname(file.originalname);

    if (ext === ".pdf") {
      cb(null, "uploads/pdfs");
    } else if (
      ext === ".ppt" ||
      ext === ".pptx"
    ) {
      cb(null, "uploads/ppts");
    } else {
      cb(new Error("Invalid file type"));
    }
  },

  filename: (req, file, cb) => {
    cb(
      null,
      Date.now() + "-" + file.originalname
    );
  },
});

const upload = multer({
  storage,
});

module.exports = upload;
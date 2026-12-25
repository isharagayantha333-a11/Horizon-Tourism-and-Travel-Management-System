const multer = require('multer');
const path = require('path');

// Set storage engine
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const dest = path.resolve(__dirname, '../../backend/public/uploads/reels');
    console.log('Multer destination:', dest);
    cb(null, dest);
  },
  filename: function (req, file, cb) {
    const fname = `reel-${Date.now()}${path.extname(file.originalname)}`;
    console.log('Multer filename:', fname);
    cb(null, fname);
  }
});

// Check file type
function checkFileType(file, cb) {
  // Allowed ext
  const filetypes = /mp4|mov|avi|wmv|mkv|webm/;
  // Check ext
  const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
  // Check mime
  const mimetype = filetypes.test(file.mimetype);

  if (mimetype && extname) {
    return cb(null, true);
  } else {
    cb(new Error('Videos Only!'));
  }
}

// Init upload
const upload = multer({
  storage: storage,
  limits: { fileSize: 100000000 }, // 100MB limit
  fileFilter: function (req, file, cb) {
    checkFileType(file, cb);
  }
});

module.exports = upload;

const express = require('express');
const multer = require('multer');
const AWS = require('aws-sdk');
require('dotenv').config();

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage() });

const s3 = new AWS.S3({
  region: process.env.AWS_REGION,
});

router.post('/', upload.single('file'), async (req, res) => {
  const file = req.file;
  const email = req.body.email || 'anonymous'; // 👈 get email from form
  const safeEmail = email.replace(/[^a-zA-Z0-9]/g, '_'); // remove special chars
  const fileName = `${Date.now()}_${file.originalname}`;
  const params = {
    Bucket: process.env.S3_BUCKET_NAME,
    Key: `uploads/${safeEmail}/${fileName}`,
    Body: file.buffer,
    ContentType: file.mimetype,
    // ACL: 'public-read', // or private
  };

  try {
    const data = await s3.upload(params).promise();
    res.json({ url: data.Location });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Upload failed' });
  }
});

router.delete('/', async (req, res) => {
  const url = req.query.url;

  if (!url) {
    return res.status(400).json({ error: 'Missing media URL' });
  }

  let key;
  try {
    const parsedUrl = new URL(url);
    key = decodeURIComponent(parsedUrl.pathname).slice(1); // removes the initial '/'
  } catch (err) {
    return res.status(400).json({ error: 'Invalid URL format' });
  }

  const params = {
    Bucket: process.env.S3_BUCKET_NAME,
    Key: key,
  };

  try {
    await s3.deleteObject(params).promise();
    res.status(200).json({ message: 'Media deleted successfully' });
  } catch (err) {
    console.error('S3 delete error:', err);
    res.status(500).json({ error: 'Media deletion failed' });
  }
});


module.exports = router;

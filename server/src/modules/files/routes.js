const express = require('express');
const { ok } = require('../../common/response');

const router = express.Router();

router.post('/upload-token', (req, res) => {
  const { fileName, fileType } = req.body;

  res.json(
    ok({
      fileName,
      fileType,
      uploadUrl: 'https://mock-cos.example.com/upload',
      method: 'PUT',
      headers: {
        Authorization: 'mock-upload-token'
      }
    })
  );
});

router.post('/complete', (req, res) => {
  const { reportId, fileType, fileUrl, fileName, pageIndex } = req.body;

  res.json(
    ok({
      id: 5001,
      reportId,
      fileType,
      fileUrl,
      fileName,
      pageIndex,
      ocrStatus: 'pending'
    }, 'file saved')
  );
});

module.exports = router;

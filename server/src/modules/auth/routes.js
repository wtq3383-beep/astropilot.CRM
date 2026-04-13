const express = require('express');
const { ok } = require('../../common/response');

const router = express.Router();

router.post('/wechat-login', (req, res) => {
  res.json(
    ok({
      token: 'mock-jwt-token',
      user: {
        id: 1,
        nickname: '健档用户'
      }
    })
  );
});

module.exports = router;

var express = require('express');
var router = express.Router();
var userSchema = require('../models/users.model');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const tokenMiddleware = require('../middleware/token.middleware');
const checkAdminMiddleware = require('../middleware/checkadmin.middleware');

// POST /api/v1/login

router.post('/login', async function(req, res, next) {
  try {
    let { username, password } = req.body;
    let user = await userSchema.findOne({ username });
    if (!user) {
      return res.status(400).send({ status: 400, message: "ไม่พบผู้ใช้งาน"});
    }

    let isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) return res.status(400).send({ status: 400, message: "รหัสผ่านไม่ถูกต้อง กรุณาลองใหม่อีกครั้ง"});
    
    if (!user.isApproved) {
      return res.status(401).send({ status: 401, message: "บัญชีผู้ใช้ของคุณยังไม่ได้รับการอนุมัติ กรุณาติดต่อผู้ดูแลระบบ"});
    }

    let token = jwt.sign({ 
      id: user._id, 
      role: user.role }, 
      process.env.JWT_SECRET, { expiresIn: '1h' });

    res.status(200).send({ 
      status: 200,
      message: "เข้าสู่ระบบสำเร็จ",
      token 
    });

  } catch (error) {
    res.status(500).send(error.message);
  }
});

// POST /api/v1/register

router.post('/register', async function(req, res, next) {
  try {
    let { username, password } = req.body;
    let existingUser = await userSchema.findOne({ username });
    if (existingUser) {
      return res.status(400).send({ status: 400, message: "ชื่อผู้ใช้งานนี้มีอยู่แล้ว"});
    }
    let newUser = new userSchema({ 
      username, 
      password: await bcrypt.hash(password, 10)
    });
    await newUser.save();

    res.status(201).send({ 
      status: 201,
      message: "สมัครสมาชิกสำเร็จ รอการอนุมัติจากผู้ดูแลระบบ"});

  } catch (error) {
    res.status(500).send(error.message);
  }
});

// GET /api/v1/users 

router.get('/users', tokenMiddleware, checkAdminMiddleware,  async function(req, res, next) {
  try {
    let users = await userSchema.find({});
    if(users.length === 0) {
      return res.status(200).send({ 
        status: 200,
        message: `ค้นหาผู้ใช้สำเร็จ มีผู้ใช้ทั้งหมด ${users.length} คน`,
        users: users[0] ?? []
      });
    } else if (users.length == 1) {
      res.status(200).send({
        status: 200,
        message: `ค้นหาผู้ใช้สำเร็จ มีผู้ใช้ทั้งหมด ${users.length} คน`,
        users: users
        });
    } else {
      res.status(200).send({
        status: 200,
        message: `ค้นหาผู้ใช้สำเร็จ มีผู้ใช้ทั้งหมด ${users.length} รายการ`,
        users
        });
    }
  } catch (error) {
    res.status(500).send(error.message);
  }
});

// UPDATE /api/v1/users/approve/:id

router.put('/users/approve/:id', tokenMiddleware, checkAdminMiddleware, async function(req, res, next) {
  try {
    let { id } = req.params
    let { username, role, isApproved} = req.body;
    let user = await userSchema.findByIdAndUpdate(id, {username, role, isApproved}, {new: true})

    if (!user) {
      return res.status(404).send({ status: 404, message: "ไม่พบผู้ใช้งาน"});
    }

    res.status(200).send({ 
      status: 200,
      message: `เเก้ไขข้อมูลผู้ใช้ ${user.username} สำเร็จ`});
  } catch (error) {
    res.status(500).send({
      status: 500,
      message: error.message
    });
  }
});





module.exports = router;

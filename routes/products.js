var express = require('express');
var router = express.Router();

var productSchema = require('../models/product.model');

const multer = require('multer')
const tokenMiddleware = require('../middleware/token.middleware') 
const checkAdminMiddleware = require('../middleware/checkadmin.middleware');

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, './public/images/product')
  },
  filename: function (req, file, cb) {
    cb(null, new Date().getTime() + "_" + file.originalname)
  }
})


const upload = multer({ storage: storage })

// GET /api/v1/products รายการสินค้าทั้งหมด
router.get('/', async function(req, res, next) {
  try {
let products = await productSchema.find({}).select('-__v');  
    
    if(products.length === 0){
      return res.status(200).send({ 
        status: 200,
        message: `ค้นหาสินค้าสำเร็จ มีสินค้าทั้งหมด ${products.length} รายการ`,
        products: []
      });
    } else if (products.length == 1) {
      res.status(200).send({
        status: 200,
        message: `ค้นหาสินค้าสำเร็จ มีสินค้าทั้งหมด ${products.length} รายการ`,
        products: products
        });
    } else {
      res.status(200).send({
        status: 200,
        message: `ค้นหาสินค้าสำเร็จ มีสินค้าทั้งหมด ${products.length} รายการ`,
        products: products
      });
    }
  } catch (error) {
    res.status(500).send({
        status: 500,
        message: error.message
    });
  }
});

// get /api/v1/products/:id ดูรายละเอียดสินค้าตาม id
router.get('/:id', async function(req, res, next) {
  try {
    let { id } = req.params;
    let product = await productSchema.findById(id);
    if (!product) {
      return  res.status(404).send({ 
        status: 404,
        message: "ไม่พบสินค้าที่ต้องการ"});
    }
    res.status(200).send({ 
      status: 200,
      message: `ค้นหาสินค้า ${product.name} สำเร็จ`,
      product
    });
  } catch (error) {
    res.status(500).send({
        status: 500,
        message: error.message
    });
  }
});

// POST /api/v1/products เพิ่มสินค้าใหม่
router.post('/', tokenMiddleware, checkAdminMiddleware, upload.single('image'), async function(req, res, next) {
  try {
    let { name, price, stock, description } =  req.body;

    let product = new productSchema({
      name,
      description,
      image: req.file ? req.file.filename : null,
      price,
      stock
    });

    await product.save();

    res.status(201).send({
        status: 201,
        message: `เพิ่มสินค้า ${ product.name } เข้าสู่ระบบแล้ว`,
        product
    });
  } catch (error) {
    res.status(500).send({
        status: 500,
        message: error.message
    });
  }
});

//PUT /api/v1/products/:id แก้ไขข้อมูลสินค้า
router.put('/:id', tokenMiddleware, checkAdminMiddleware, upload.single('image'), async function(req, res, next) {
  try {
    let { id } = req.params;
    let { name, price, image, stock, description } = req.body;

    let product = await productSchema.findByIdAndUpdate(id, {
      name,
      price,
      image: req.file ? req.file.filename : null,
      stock,
      description
    }, { new: true });

    if (!product) {
      return res.status(400).send({
        status: 400,
        message: "ไม่พบสินค้าที่ต้องการ"
      });
    }

    res.status(200).send({
        status: 200,
        message: `แก้ไขสินค้า ${ product.name } เรียบร้อย`,
        product
    });
  } catch (error) {
    res.status(500).send({
        status: 500,
        message: error.message
    });
  }
});

// DELETE /api/v1/products/:id ลบสินค้าตาม id
router.delete('/:id', tokenMiddleware, checkAdminMiddleware, async function(req, res, next) {
  try {
    let { id } = req.params;
    let product = await productSchema.findByIdAndDelete(id);
    if (!product) {
      return res.status(400).send({ 
        status: 400,
        message: "ไม่พบสินค้าที่ต้องการลบ"});
    }
    res.status(200).send({ 
      status: 200,
      message: `ลบสินค้า ${product.name} สำเร็จ`,
      product
    });
  } catch (error) {
    res.status(500).send({
        status: 500,
        message: error.message
    });
  }
});

module.exports = router;


var express = require('express');
var router = express.Router();

var userSchema = require('../models/users.model')
var productSchema = require('../models/product.model') 
var orderSchema = require('../models/order.model') 

const tokenMiddleware = require('../middleware/token.middleware')
const checkAdminMiddleware = require('../middleware/checkadmin.middleware');

// GET /api/v1/orders/users/:userID ดูคำสั่งซื้อของผู้ใช้ตาม userID
router.get('/users/:userID',tokenMiddleware, async function(req, res, next) {
    
    try {
        let { userID } = req.params;
        
        const loginUserID = req.user.id;
        if (userID !== loginUserID) {
            return res.status(401).send({
                status: 401,
                message: "การเข้าถึงถูกระงับ : ไม่สามารถดูคำสั่งซื้อของผู้อื่นได้"
            });
        }
        let orders = await orderSchema.find({ userID: userID }).select('-__v');    
        
        if(!orders){
            return res.status(400).send({ 
                status: 400,
                message: "ไม่พบคำสั่งซื้อ"});
        }
        
        if(orders.length === 0){
          return res.status(200).send({ 
            status: 200,
            message: `ค้นหาคำสั่งซื้อสำเร็จ มีคำสั่งซื้อทั้งหมด ${orders.length} รายการ`,
            orders: []
          });
        }
        else if (orders.length == 1) {  
            res.status(200).send({
            status: 200,
            message: `ค้นหาคำสั่งซื้อสำเร็จ มีคำสั่งซื้อทั้งหมด ${orders.length} รายการ`,
            orders: orders
            });
        }
        else {
            res.status(200).send({
            status: 200,
            message: `ค้นหาคำสั่งซื้อสำเร็จ มีคำสั่งซื้อทั้งหมด ${orders.length} รายการ`,
            orders: orders
          });
        }
        } catch (error) {
            res.status(500).send({
                status: 500,
                message: error.message
            });
    }
});

// POST /api/v1/orders/:userID/:productID สร้างคำสั่งซื้อใหม่
router.post('/:userID/:productID', tokenMiddleware, async function(req, res, next) {
    try {
        let { userID, productID } = req.params;
        let { stock } = req.body;

        let user =  await userSchema.findById(userID);

        let product = await productSchema.findById(productID);

        let order = new orderSchema({
            productName: product.name,
            productID: productID,
            stock: stock,
            username: user.username,
            userID: userID
        });

        if(!product){
            return res.status(400).send({ 
                status: 400,
                message: "ไม่พบสินค้าที่ต้องการสั่งซื้อ"});
        }
        if(stock > product.stock){
            return res.status(400).send({ 
                status: 400,
                message: `ไม่สำเร็จเนื่องจากสินค้าเหลือจำนวน ${product.stock} ชิ้น`});
        } else if (product.stock == 0){
            return res.status(400).send({ 
                status: 400,
                message: "สินค้าหมดสต็อก ไม่สามารถสั่งซื้อได้"});
        } else {
            product.stock -= stock;
        }
        await product.save();
        await order.save();

        res.status(201).send({
            status: 201,
            message: `บันทึก order สินค้า ${product.name} จำนวน ${stock} เข้าสู่ระบบแล้ว`,
            order: order
        });
    } catch (error) {
        res.status(500).send({
            status: 500,
            message: error.message
        });
    }
});

// GET  /api/v1/orders ดูคำสั่งซื้อทั้งหมด (สำหรับแอดมิน)
router.get('/', tokenMiddleware, checkAdminMiddleware, async function(req, res, next) {
    try {
        let orders = await orderSchema.find({}).select('-__v'); 
        if(orders.length === 0){
          return res.status(200).send({ 
            status: 200,
            message: `ค้นหาคำสั่งซื้อสำเร็จ มีคำสั่งซื้อทั้งหมด ${orders.length} รายการ`,
            orders: []
          });
        }
        else if (orders.length == 1) {  
            res.status(200).send({
            status: 200,
            message: `ค้นหาคำสั่งซื้อสำเร็จ มีคำสั่งซื้อทั้งหมด ${orders.length} รายการ`,
            orders: orders
            });
        }
        else {
            res.status(200).send({
            status: 200,
            message: `ค้นหาคำสั่งซื้อสำเร็จ มีคำสั่งซื้อทั้งหมด ${orders.length} รายการ`,
            orders: orders
          });
        }
    } catch (error) {
        res.status(500).send({
            status: 500,
            message: error.message
        });
    }
});

// GET /api/v1/orders/products/:id ดูคำสั่งซื้อของสินค้า (สำหรับแอดมิน)
router.get('/products/:id', tokenMiddleware, checkAdminMiddleware, async (req, res) => {
  try {
    const { id } = req.params;

    const orders = await orderSchema.find({ productID: id }).select('-__v');

    return res.status(200).send({
      status: 200,
      message: `ค้นหาคำสั่งซื้อสำเร็จ มีคำสั่งซื้อทั้งหมด ${orders.length} รายการ`,
      orders
    });
  } catch (error) {
    return res.status(500).send({ status: 500, message: error.message });
  }
});

// DELETE /api/v1/orders/:id ลบคำสั่งซื้อโดยใช้ id
router.delete('/:id', tokenMiddleware, checkAdminMiddleware, async function(req, res, next) {
    try {
        let { id } = req.params;
        let order = await orderSchema.findByIdAndDelete(id);

        if (!order) {
            return res.status(400).send({
                status: 400,
                message: "ไม่พบคำสั่งซื้อที่ต้องการลบ"
            });
        }

        res.status(200).send({
            status: 200,
            message: `ลบคำสั่งซื้อสินค้า ${order.productName} สำเร็จ`
        });
    } catch (error) {
        res.status(500).send({
            status: 500,
            message: error.message
        });
    }
});

module.exports = router;
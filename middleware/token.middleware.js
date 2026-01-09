const jwt = require('jsonwebtoken');

module.exports = function (req, res, next) {
    try {
        if (!req.headers.authorization) {
            return res.status(401).json({ 
                status: 401,
                message: "ไม่ได้รับอนุญาต Unauthorized" });
        }

        let token = req.headers.authorization.split('Bearer ')[1];

        const secretKey = process.env.JWT_SECRET;

        const decoded = jwt.verify(token, secretKey);

        req.user = decoded;
        
        return next();
    } catch (error) {
        return res.status(401).json({ 
                status: 401,
                message: "ไม่ได้รับอนุญาต Token ไม่ถูกต้องหรือหมดอายุ" });
    }
}
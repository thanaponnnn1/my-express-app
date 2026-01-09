module.exports = (req, res, next) => {

    if (req.user && req.user.role === 'admin') {

        next();

    } else {

        res.status(401).send({ 
            status: 401,
            message: 'การเข้าถึงถูกระงับ : สำหรับผู้ดูแลระบบเท่านั้น '})
    }
}

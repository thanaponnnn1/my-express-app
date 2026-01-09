/* C:\thanapon\nodejs1\my-express-app\db.js */
const mongoose = require('mongoose');

main().catch(err => console.log(err));

async function main() {
    console.log(process.env.DB_HOST);
    // เปลี่ยน ' เป็น ` (Backtick) เพื่อให้ Template Literal ทำงาน
    await mongoose.connect(`mongodb://${process.env.DB_HOST}:${process.env.DB_PORT}/${process.env.DB_NAME}`);
    console.log("Connected to MongoDB");
}
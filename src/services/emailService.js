const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
    host: "smtp.gmail.com",
    port: 465,
    secure: true,

    auth: {
        user: process.env.EMAIL_USER.trim(),
        pass: process.env.EMAIL_PASS.trim()
    }
});

const verifyEmailConnection = async () => {
    await transporter.verify();
    console.log("Gmail connection successful");
};

const sendEmail = async (to, subject, html) => {
    return transporter.sendMail({
        from: {
            name: process.env.EMAIL_FROM,
            address: process.env.EMAIL_USER
        },
        to,
        subject,
        html
    });
};

module.exports = {
    sendEmail,
    verifyEmailConnection
};
const controller = {}
const models = require("../models")
const User = models.User;
const { Op, where } = require("sequelize");
const jwt = require('jsonwebtoken');
// const SECRET_KEY = "dominic"

let bcrypt = require('bcryptjs');

controller.getUserByEmail = async (email) => {
    return await User.findOne({
        where: { username: email }
    });
}

controller.createUser = async (user) => {
    const salt = bcrypt.genSaltSync(10);
    user.password = bcrypt.hashSync(user.password, salt);
    return await User.create(user);
}

controller.comparePassword = (password, hash) => {
    // Load hash from your password DB
    return bcrypt.compareSync(password, hash);

}
controller.isLoggedIn = (req, res, next) => {
    if (req.session?.user) {
        next();
    } else {
        // Redirect về login và lưu returnUrl để quay lại trang hiện tại sau khi đăng nhập
        res.redirect(`/user/login?returnUrl=${req.originalUrl}`);
        // res.redirect(`/user/login?returnUrl=${encodeURIComponent(req.originalUrl)}`);
    }
}
controller.createJWT = (email) => {
    return jwt.sign(
        { email },
        process.env.JWT_SECRET_KEY,
        { expiresIn: "30m" }
    );
}
controller.verifyJWT = (token) => {
    try {
        jwt.verify(token, process.env.JWT_SECRET_KEY);
        return true;
    } catch (err) {
        return false;
    }
}
controller.decodeJWT = (token) => {
    return jwt.decode(token);
}
controller.sendResetPasswordMail = (user, host, url) => {
    const Mailjet = require('node-mailjet');
    const mailjet = Mailjet.apiConnect(
        process.env.MJ_APIKEY_PUBLIC,
        process.env.MJ_APIKEY_PRIVATE,
    );

    const request = mailjet
        .post('send', { version: 'v3.1' })
        .request({
            Messages: [
                {
                    From: {
                        Email: "nguyenvandat0611@gmail.com",
                        Name: "Aroma shop"
                    },
                    To: [
                        {
                            Email: user.username,
                            Name: user.fullname
                        }
                    ],
                    Subject: "Reset Password",
                    // TextPart: "Dear passenger 1, welcome to Mailjet! May the delivery force be with you!",
                    HTMLPart: `
                        <p>Hi ${user.fullname},</p>

                        <p>You recently requested to reset the password for your ${host} account. Click the button below to proceed.</p><br>

                        <p><a href="${url}">Reset Password</a></p><br>

                        <p>If you did not request a password reset, please ignore this email or reply to let us know. This password reset link is only valid for the next 30 minutes.</p><br>

                        <p>Thanks,</p>
                        <p>Aroma Shop</p>`
                }
            ]
        })

    return request;
}
controller.updatePassword = async (user) => {
    const salt = bcrypt.genSaltSync(10);
    user.password = bcrypt.hashSync(user.password, salt);
    return await User.update(
        { password: user.password },
        {
            where: { id: user.id }
        });
}
module.exports = controller
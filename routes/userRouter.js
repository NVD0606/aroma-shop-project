const express = require("express");
const router = express.Router();
const models = require("../models")
const userController = require("../controllers/userController");
const e = require("express");
// const { use } = require("react");
const { body, validationResult } = require('express-validator');

function getErrorMessage(errors) {
    let message = '';
    for (let i = 0; i < errors.length; i++) {
        message += `<p>${errors[i].msg}</p>`
    }
    return message;
}
router.get("/login", (req, res) => {
    try {
        req.session.returnUrl = req.query.returnUrl
        return res.render('login', {
            banner: 'Login Page'
        });
    } catch (err) {
        next(err);
    }
})
router.get("/logout", (req, res, next) => {
    try {
        req.session.destroy(err => {
            if (err) {
                next(err)
            } else {
                return res.redirect('login')
            }
        })
    } catch (err) {
        next(err);
    }
})

router.post("/login",
    body('username').isEmail().withMessage('Username must be an email address.'),
    body('password').notEmpty().withMessage('Password must be not empty!')
    , async (req, res, next) => {
        // Finds the validation errors in this request and wraps them in an object with handy functions
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.render('login', {
                banner: 'Login Page',
                message: getErrorMessage(errors.array()),
                type: 'alert-danger'
            })
            // return res.status(400).json({ errors: errors.array() });
        }
        try {
            let email = req.body.username;
            let password = req.body.password;
            let keepLoggedIn = req.body.keepLoggedIn;
            const foundUser = await userController.getUserByEmail(email);
            if (foundUser) {
                const isMacth = userController.comparePassword(password, foundUser.password);
                if (isMacth) {
                    req.session.user = foundUser;
                    if (keepLoggedIn) {
                        req.session.cookie.maxAge = 30 * 24 * 60 * 60 * 3000;
                    }
                    if (req.session.returnUrl) {
                        return res.redirect(req.session.returnUrl);
                    }
                    return res.redirect('/');
                } else {
                    return res.render('login', {
                        banner: 'Login Page',
                        message: 'Incorrect password!',
                        type: 'alert-danger'
                    })
                }
            } else {
                return res.render('login', {
                    banner: 'Login Page',
                    message: 'Email does not exists',
                    type: 'alert-danger'
                })
            }

        } catch (err) {
            next(err);
        }
    })
router.get("/register", async (req, res) => {
    try {
        return res.render('register', {
            banner: 'Register Page'
        });
    } catch (err) {
        next(err);
    }
})
router.post("/register",
    body('fullname').notEmpty().withMessage('Fullname must be not empty!'),
    body('username').isEmail().withMessage('Username must be an email address.'),
    body('password').notEmpty().withMessage('Password must be not empty!'),
    // body('password').matches(/(?=.*\d)(?=.*[a-z])(?=.*[A-Z]).{8,}/).withMessage('Must contain at least one  number and one uppercase and lowercase letter, and at least 8 or more characters'),
    body('confirmPassword').custom((value, { req }) => {
        if (value != req.body.password) {
            throw Error('Confirm password does not match.')
        }
        return true;
    })
    , async (req, res, next) => {
        // Finds the validation errors in this request and wraps them in an object with handy functions
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.render('register', {
                banner: 'Register Page',
                message: getErrorMessage(errors.array()),
                type: 'alert-danger'
            })
            // return res.status(400).json({ errors: errors.array() });
        }
        try {
            let user = {
                fullname: req.body.fullname,
                username: req.body.username,
                password: req.body.password
            }

            // let confirmPassword = req.body.confirmPassword
            let keepLoggedIn = (req.body.keepLoggedIn != undefined);

            // Kiem tra password match
            // if (user.password != confirmPassword) {
            //     return res.render('register', {
            //         banner: 'Register Page',
            //         message: 'Confirm password does not match!!!',
            //         type: 'alert-danger'
            //     })
            // }

            // Kiem tra user ton tai va tao tai khoan
            let foundUser = await userController.getUserByEmail(user.username);
            if (foundUser) {
                return res.render('register', {
                    banner: 'Register Page',
                    message: `Email ${user.username} exists!!! Please choose another email address.`,
                    type: 'alert-danger'
                })
            } else {
                let userCreated = await userController.createUser(user)
                if (keepLoggedIn) {
                    // Luu thong tin user vao session
                    req.session.user = userCreated;
                    req.session.cookie.maxAge = 30 * 24 * 60 * 60 * 3000;
                    return res.redirect('/');
                } else {
                    return res.render('login', {
                        banner: 'Login Page',
                        message: 'You have registered, now please login!',
                        type: 'alert-primary'
                    });
                }
            }
        } catch (err) {
            next(err);
        }
    })

router.get('/forgot', (req, res, next) => {
    res.render("forgot", {
        banner: "Forgot Password",

        message: "Enter your email and we'll send the instructions"
    })
})

router.post('/forgot',
    body('username').isEmail().withMessage('Username must be an email address.'),
    async (req, res, next) => {
        let banner = "Forgot Password";

        let email = req.body.username;

        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.render('forgot', {
                banner,
                email,
                message: getErrorMessage(errors.array()),
                type: 'alert-danger'
            })
            // return res.status(400).json({ errors: errors.array() });
        }
        try {
            const user = await userController.getUserByEmail(email);
            if (user) {
                let token = userController.createJWT(email);
                let host = req.header('host');
                // let url = `${req.protocol}://${host}/user/reset?u=${email}&t=${token}`
                let url = `${req.protocol}://${host}/user/reset?t=${token}`

                try {
                    const result = await userController.sendResetPasswordMail(user, host, url);
                    // console.log(result.body);
                    return res.render('forgot', {
                        banner,
                        done: true,
                        type: "alert-success",
                        message: "",
                        email: email
                    });
                } catch (err) {
                    // console.log(err.statusCode);
                    return res.render('forgot', {
                        banner,
                        done: false,
                        type: "alert-danger",
                        message: `An error occurred when trying to send to your mail. Please try again!`,
                        email: email
                    });
                }
            } else {
                return res.render('forgot', {
                    banner,
                    done: false,
                    type: "alert-danger",
                    message: `The email <strong>${email}</strong> is not registered yet. Please try another email or <a href='/user/register'>sign up.</a>`,
                    email: email
                })
            }
        } catch (err) {
            next(err);
        }
    })
/*
router.get('/reset', (req, res, next) => {
    let email = req.query.u;
    let token = req.query.t;

    if (!email || !token) {
        res.redirect('/user/forgot')
    }
    let isVerify = userController.verifyJWT(token);
    if (isVerify) {
        res.render('reset', {
            email,
            message: "Please enter your new password."
        })
    } else {
        res.render('forgot', {
            message: "Your link is expired. Enter your email and we'll send the instructions",
            type: "alert-danger"
        })
    }
})
    */
router.get('/reset', (req, res, next) => {
    let token = req.query.t;

    // console.log(decode.email)
    if (!token) {
        res.redirect('/user/forgot')
    }
    let isVerify = userController.verifyJWT(token);
    if (isVerify) {
        const decode = userController.decodeJWT(token);
        res.render('reset', {
            banner: 'Reset Password Page',
            email: decode.email,
            message: "Please enter your new password."
        })
    } else {
        res.render('forgot', {
            banner: "Forgot Password",
            message: "Your link is expired. Enter your email and we'll send the instructions",
            type: "alert-danger"
        })
    }
})
router.post('/reset',
    body('username').isEmail().withMessage('Username must be an email address.'),
    body('password').notEmpty().withMessage('Password must be not empty!'),
    body('confirmPassword').custom((value, { req }) => {
        if (value != req.body.password) {
            throw Error('Confirm password does not match.')
        }
        return true;
    })
    , async (req, res, next) => {
        let email = req.body.username;
        // Finds the validation errors in this request and wraps them in an object with handy functions
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.render('reset', {
                banner: 'Reset Password Page',
                email,
                message: getErrorMessage(errors.array()),
                type: 'alert-danger'
            })
            // return res.status(400).json({ errors: errors.array() });
        }
        // let email = req.body.email;
        let password = req.body.password;
        // let confirmPassword = req.body.confirmPassword;
        // if (password != confirmPassword) {
        //     return res.render('reset', {
        //         banner: 'Reset Password Page',
        //         email,
        //         message: "Confirm password does not match!!!",
        //         type: "alert-danger"
        //     })
        // }
        try {
            const user = await userController.getUserByEmail(email);
            if (user) {
                user.password = password;
                await userController.updatePassword(user);
                res.render('reset', {
                    banner: 'Reset Password Page',
                    done: true,
                    message: `Your password has been updated!. <a href="/user/login">Click here</a> to login.`,
                    type: "alert-success"
                })
            } else {
                res.redirect('/user/forgot')
            }
        } catch (err) {
            next(err);
        }
    })



module.exports = router;
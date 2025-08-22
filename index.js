const express = require('express');
const app = express();
const PORT = process.env.PORT || 5000;
const path = require('path');

require('dotenv').config();
const config = require('./config/config.js');
const env = process.env.NODE_ENV || 'development';
const dbConfig = config[env];

const models = require("./models")

// Serve static files from the 'public' directory
app.use(express.static(path.join(__dirname, 'public')));

// Body parser
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

// Cookie parser
let cookieParser = require('cookie-parser');
app.use(cookieParser())

// Session
let session = require("express-session");
app.use(session({
    // cookie: { httpOnly: true, maxAge: 30 * 24 * 60 * 60 * 3000 },
    cookie: { httpOnly: true, maxAge: null },
    secret: 'S3cr3t',
    resave: false,
    saveUninitialized: false
}))

// Cart controller
let Cart = require("./controllers/cartController")
app.use((req, res, next) => {
    // Khởi tạo giỏ hàng từ session hoặc tạo mới nếu chưa có
    let cart = new Cart(req.session.cart || {});
    req.session.cart = cart;
    res.locals.totalQuantity = cart.totalQuantity;

    // Thiết lập thông tin đăng nhập cho view
    res.locals.username = req.session.user?.username || 'Guest';
    res.locals.fullname = req.session.user?.fullname || 'Anonymous';
    res.locals.isLoggedIn = !!req.session.user;


    next();
})


// Set up Handlebars view engine
const exphbs = require('express-handlebars');
const helper = require('./controllers/helper')
const paginateHelper = require('express-handlebars-paginate')
app.engine('hbs', exphbs.engine({
    extname: 'hbs',
    defaultLayout: 'layout',
    layoutsDir: path.join(__dirname, 'views', 'layouts'),
    partialsDir: path.join(__dirname, 'views', 'partials'),
    runtimeOptions: {
        allowProtoPropertiesByDefault: true
    },
    helpers: {
        createStarList: helper.createStarlist,
        createStar: helper.createStar,
        createPagination: paginateHelper.createPagination
    }

}));
app.set('view engine', 'hbs');
app.set('views', path.join(__dirname, 'views'));

// Url for sync DB
app.get("/sync", (req, res) => {
    models.sequelize.sync({ force: true }).then(() => {
        res.send("Database sync complete");
    })
})


app.use("/", require("./routes/indexRouter"))
app.use("/products", require("./routes/productRouter"))

app.use("/cart", require("./routes/cartRouter"))
app.use("/comments", require("./routes/commentRouter"))
app.use("/reviews", require("./routes/reviewRouter"));
app.use("/user", require("./routes/userRouter"));




app.get('/:page', (req, res) => {
    let page = req.params.page;
    let banners = {
        blog: "Our blog",
        category: "Shop Category",
        cart: "Shopping Cart",
        checkout: "Product Checkout",
        confirmation: "Order Confirmation",
        contact: "Contact Us",
        login: "Login / Register",
        register: "Register",
        "single-blog": "Blog Details",
        "single-product": "Shop Single",
        "tracking-order": "Order Tracking"
    }
    res.render(page, { banner: banners[page] });
})




app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
    console.log('NODE_ENV =', process.env.NODE_ENV);
    console.log(`Database info:`);
    console.log(`  Host: ${dbConfig.host}`);
    console.log(`  Database: ${dbConfig.database}`);
    console.log(`  Username: ${dbConfig.username}`);
    console.log(`  Dialect: ${dbConfig.dialect}`);
});
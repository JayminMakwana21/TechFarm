const mongoose = require('mongoose');
var express = require("express");
mongoose.set('strictQuery', true);
var app = express();
var cors = require("cors");
const multer = require('multer');
const bodyParser = require("body-parser");
app.use("/public", express.static("public"));
app.use(cors());
app.use(express.json());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
const path = require("path");
const { Collection, MongoClient } = require('mongodb');
const { error } = require('console');
const { url } = require('inspector');
const { response } = require('express');
const nodemailer = require('nodemailer');



/* Connection to Database*/
mongoose.connect('mongodb://127.0.0.1:27017/final_year_tech_farm', {

})
    .then(() => {
        console.log("Sucessfully Connect to MongoDB.");
    })
    .catch((err) => {
        console.error("Connection err", err);
        process.exit();
    })
/* end of Connection to */

const ProductSchema = new mongoose.Schema({
    title: String,
    description: String,
    extra_description: String,
    subtitle: String,
    sub_description: String,
    image_file: String,
    upload_date: String,
    price: { type: Number, min: [0, 'Price cannot be negative.'] },
    quantity: {
        type: Number,
        min: [0, 'Quantity cannot be negative.'],
        validate: { validator: Number.isInteger, message: '{VALUE} is not an integer value for quantity.' }
    },
    type: { type: String, enum: ['product', 'equipment'], required: true }
});

const Product = mongoose.model('Product', ProductSchema);


const MyDataSchema = new mongoose.Schema({
    u_firstname: String,
    u_lastname: String,
    u_mob: Number,
    u_dob: Date,
    u_gender: String,
    u_email: { type: String, unique: true, required: true },
    u_password: String,
    u_profile_pic: String,
    reg_date: { type: Date, default: Date.now },
    shippingAddresses: [{
        p_name: String,
        p_mob: String,
        p_pincode: String,
        p_houseno: String,
        p_setarea: String,
        p_setlamdmark: String,
        p_setstate: String,
        p_setdistrict: String,
    }],
    defaultShippingAddress: mongoose.Schema.Types.ObjectId
})

const MyDataSchema1 = new mongoose.Schema({
    post_title: String,
    post_decrisption: String,
    post_extradecrisption: String,

    post_subtitle: String,
    post_subdecrisption: String,
    post_file: String,
    postpdffile:String,
    post_upload_date: String,
    post_type: String,

})

const MyDataSchema2 = new mongoose.Schema({
    cartemail: String,
    product_id: String,
    productcurentval: Number,
    productinitval: Number,
    productqty: Number,
    product_title:String,
    product_image:String,

})

const MyDataSchema3 = new mongoose.Schema({

    order_id: String,
    product_id: String,
    product_title:String,
    number_of_products: Number,
    price_of_product: Number,
    purchase_date: String,
    u_email:String,
    post_img:String,
    p_name:String,
    p_mob:String,
    p_pincode:String,
    p_houseno:String,
    p_setarea:String,
    p_setlamdmark:String,
    p_setstate:String,
    p_setdistrict:String,
   

})



const MyDataSchema4 = new mongoose.Schema({
  product_id: String,
    u_email: String,
    u_firstname: String,
    reviews: String,
    upload_date: String,
  

})


const MyDataSchema5 = new mongoose.Schema({
    equipment_title: String,
    equipment_decrisption: String,
    equipment_price: Number,
    qeuipment_file: String,

})

const MyDataSchema6 = new mongoose.Schema({
    Payment_id: Number,
    Payment_type: String,
    Payment_Price: Number,
    Product_id: Number,
    payment_date: Date,

})

const MyDataSchema7 = new mongoose.Schema({
    Review_id: Number,
    u_id: Number,
    Review_decrisption: String,
    Review_responce: String,
    date_of_Review: Date,
    date_of_Responce: Date,

})
const MyDataSchema8 = new mongoose.Schema({

    setnamecontact: String,
    setemailcontact: String,
    setphonecontact: String,
    setsubjectcontact: String,
    setmessagecontact: String,
    status: { type: String, default: 'pending' }
})

const Registration = mongoose.model('Registration', MyDataSchema);

const create_post = mongoose.model('create_post', MyDataSchema1);
const cart = mongoose.model('Cart', MyDataSchema2);
const payment = mongoose.model('payment', MyDataSchema3);
const review = mongoose.model('review', MyDataSchema4);
const equipment = mongoose.model('equipment', MyDataSchema5);
const products = mongoose.model('products', MyDataSchema6);
const subsidies = mongoose.model('subsidies', MyDataSchema7);


const Contactus = mongoose.model('Contactus', MyDataSchema8)

async function populateMissingProductDetails(items) {
    const productIdsToFetch = new Set();
    items.forEach(item => {
        // Only fetch if title or image is missing, and a product_id exists.
        if ((!item.product_title || !item.post_img) && item.product_id) {
            productIdsToFetch.add(item.product_id.toString());
        }
    });

    if (productIdsToFetch.size === 0) {
        return items;
    }

    const productDetailsMap = new Map();
    const idsArray = Array.from(productIdsToFetch);

    // 1. Fetch from Products collection (which covers products and equipment)
    const products = await Product.find({ '_id': { $in: idsArray } }).lean();
    products.forEach(p => {
        productDetailsMap.set(p._id.toString(), {
            title: p.title,
            image: p.image_file
        });
    });

    // 2. For remaining IDs, check create_posts collection (for other post types)
    const remainingIds = idsArray.filter(id => !productDetailsMap.has(id));
    if (remainingIds.length > 0) {
        const posts = await create_post.find({ '_id': { $in: remainingIds } }).lean();
        posts.forEach(p => {
            productDetailsMap.set(p._id.toString(), {
                title: p.post_title,
                image: p.post_file
            });
        });
    }

    // 3. Populate the original items
    return items.map(item => {
        if (item.product_id && productDetailsMap.has(item.product_id.toString())) {
            const details = productDetailsMap.get(item.product_id.toString());
            // Create a new object to avoid mutating the original
            const populatedItem = { ...item }; 
            populatedItem.product_title = populatedItem.product_title || details.title;
            populatedItem.post_img = populatedItem.post_img || details.image;
            return populatedItem;
        }
        return item;
    });
}

const storage = multer.diskStorage({
    destination: path.join(__dirname, './public/'),
    filename: function (req, file, callback) {
        callback(null, Date.now() + '-' + path.extname(file.originalname))
    }
});

const upload = multer({ storage: storage });

app.post('/api/upload_profile_picture', upload.single('profile_pic'), async (req, res) => {
    const { u_email } = req.body;
    const file = req.file;

    if (!u_email || !file) {
        return res.status(400).send({ message: 'Email and file are required.' });
    }

    try {
        const updatedUser = await Registration.findOneAndUpdate(
            { u_email: u_email },
            { $set: { u_profile_pic: file.filename } },
            { new: true } // Return the updated document
        );

        if (!updatedUser) {
            return res.status(404).send({ message: 'User not found.' });
        }

        res.send({
            message: 'Profile picture updated successfully.',
            user: updatedUser // Send back the updated user object
        });
    } catch (error) {
        console.error("Error uploading profile picture:", error);
        res.status(500).send({ message: 'Error updating profile picture.' });
    }
});

///////////////////////STATIC  ENTRY///////////////////

// const myregister = new  Registration({u_firstname : 'admin',u_lastname : 'admin' , u_mob : '1111111' ,u_email : 'admin1@.com' , u_password : 'admin'});
//  myregister.save();
///////////////////////REGISTRATON USER///////////////////


app.post('/api/registration1', async (req, resp) => {
    const { u_firstname, u_lastname, u_gender, u_mob, u_dob, u_email, u_password } = req.body;

    try {
        const check = await Registration.findOne({ u_email: u_email });
        if (check) {
            return resp.status(409).send({ msg: "User with this email already exists." });
        } else {
            // Passwords should be hashed before saving. Storing plain text is a security risk.
            const newUser = new Registration({
                u_firstname,
                u_lastname,
                u_gender,
                u_mob,
                u_dob,
                u_email,
                u_password: u_password
                // reg_date will be added by default via the schema
            });
            await newUser.save();
            resp.status(201).send({ msg: "Registration successful!" });
        }
    } catch (e) {
        console.error("Registration error:", e);
        resp.status(500).send({ msg: "An error occurred during registration." });
    }
});

///////////////////////LOGIN USER///////////////////
app.post('/api/loginuser', async (req, resp) => {
    const { u_email, u_password } = req.body;

    try {
        // WARNING: Comparing plaintext passwords is a major security vulnerability.
        // Use a library like bcrypt to hash passwords during registration and compare hashes during login.
        const user = await Registration.findOne({ u_email: u_email, u_password: u_password }).select('-u_password');

        if (user) {
            resp.send([user]); // Frontend expects an array
        } else {
            resp.send({ msg: "Invalid email or password." });
        }
    } catch (e) {
        console.error("User login error:", e);
        resp.status(500).send({ msg: "An error occurred during login." });
    }
});

///////////////////////LOGIN ADMIN///////////////////
app.post('/api/loginadmin', async (req, resp) => {
    const { u_email, u_password } = req.body;

    try {
        if (u_email === "admin1@123.com" && u_password === "Admin@123") {
            const adminUser = await Registration.findOne({ u_email: u_email }).select('-u_password');
            if (adminUser) {
                // The frontend expects an array, so we wrap the user object in an array.
                resp.send([adminUser]);
            } else {
                // This case handles if the admin user is not in the database.
                resp.send({ msg: "Admin credentials correct, but user not found in database." });
            }
        } else {
            resp.send({ msg: "Invalid admin credentials." });
        }
    } catch (e) {
        console.error("Admin login error:", e);
        resp.status(500).send({ msg: "An error occurred during admin login." });
    }
});
///////////////////////PROFILE CHANGE PASSWORD///////////////////
app.post('/api/change_password', async (req, resp) => {
    const { u_password, u_email, new_pass } = req.body;

    try {
        // WARNING: Insecure password handling.
        const user = await Registration.findOne({ u_email: u_email, u_password: u_password });

        if (user) {
            user.u_password = new_pass;
            await user.save();
            resp.send({}); // Send empty object for success, as per frontend logic
        } else {
            resp.send({ msg: "Incorrect current password." });
        }
    } catch (e) {
        console.error("Password change error:", e);
        resp.status(500).send({ msg: "An error occurred while changing password." });
    }
});

///////////////////////PROFILE UPDATE  USER DATA///////////////////
app.post('/api/update_profile', (req, resp) => {
    var _id = req.body._id
    console.log(_id);
    var new_name = req.body.new_name
    console.log(new_name);
    var new_dob = req.body.new_dob
    console.log(new_dob)
    var u_mob = req.body.new_phone
    console.log(u_mob)

    var u_password = req.body.pass1
    console.log(u_password)

    try {
        let updateprofilee = Registration.findOne({ _id: _id, u_password: u_password })
        if (updateprofilee.length > 0) {
            let updateOne = new Registration({ _id: _id, u_password: u_password }, {
                $set: {
                    u_firstname: new_name, u_mob: u_mob, u_email: u_email
                }
            })
            resp.send(updt);
        }
        else {
            resp.send({ msg: "Password is incorrect enter valid password" })
        }
    }

    catch {
        resp.json("noexists");
    }
})

///////////////////////CONTACT US///////////////////
app.post('/api/Contact_submit', (req, resp) => {
    
    var setnamecontact = req.body.setnamecontact;
   
    var setemailcontact = req.body.setemailcontact;

    var setphonecontact = req.body.setphonecontact;
    var setsubjectcontact = req.body.setsubjectcontact;
    var setmessagecontact = req.body.setmessagecontact;

    const insert = new Contactus({
        setnamecontact: setnamecontact,
        setemailcontact: setemailcontact,
        setphonecontact: setphonecontact, 
        setsubjectcontact: setsubjectcontact, setmessagecontact: setmessagecontact
    })
    insert.save(function (err, res) {
        if (err) throw err;
        resp.send({ message: "Done !!!" })
    })

})
///////////////////Alll post//////////////////


app.get("/api/allpostlist",(req,resp)=>{
  create_post.find().then(data=>{
    resp.send(data);
  })

})

////////////////////////////////////////////////Search bar//////////////////////////////////////////////////////////////////////////////

app.post("/api/findword", async(req,resp)=>{
  
    
    var srch = req.body.srch;
    // var MongoClient = require('mongodb').MongoClient;
    // var url = "mongodb://localhost:27017/final_year_tech_farm";
    // const mongodb=require('mongodb');
    // const ObjectID = require('mongodb').ObjectId;
    // const client= new MongoClient(url);
    // client.connect();

    // var db = client.db('final_year_tech_farm');
    // db.collection("create_posts").find({"post_title":/varun/}).pretty()
    // const serah=new RegExp(searchword,"i");
   


    const search= new RegExp(srch,"i");
   
  let srchword =await create_post.find({post_title:search})
       
        if(srchword){
           console.log(srchword)
            resp.send(srchword);
        }
        else{
            resp.send({msg:"Search Not Found"})
        }
})




//////////////////////////////////////////////////////////Upload_Agriculture/////////////////////////////////////////////////////////////

 var upload1=multer({storage:storage});
 var multi=upload1.fields([{name:'rp_image'}]);


app.post("/api/upload_agriculture",multi,(req,resp)=>{
    console.log("Agriculture upload request received");
    var a = req.body.A_title;
    var b = req.body.A_description;
    
    // Handle optional file upload
    let fn = null;
    if (req.files && req.files.rp_image && req.files.rp_image[0]) {
        const c = req.files.rp_image[0];
        fn = c.filename;
    }

    var d = req.body.upload_date;
    var e = req.body.type;
    var f = req.body.A_subtitle;
    var g = req.body.A_subdescription;
    console.log("Filename:", fn);

    const insert = new create_post({ post_title:a,post_decrisption:b,post_file:fn,post_upload_date:d,post_type:e,post_subtitle:f,post_subdecrisption:g});
     
    insert.save(function (err) {
      if (err) {
        console.error("Error saving post:", err);
        return resp.status(500).send({ message: "Error saving to database." });
      }
      resp.send({message:"Done!!!!"});
    });
});


app.get('/api/mainpost',(req,resp)=>{
    
    var _id = req.query._id
    // console.log(_id)
    create_post.find({_id:_id}).then(data =>{
        resp.send(data)
    })

    
})




//////////////////////////////////////////////////////////Manage_Agriculture/////////////////////////////////////////////////////////////


app.get('/api/agriculture_fetch', (req,resp)=>{
 
    create_post.find({post_type:0})
    .then(data => {
       
        resp.send(data);
     })
     
});



app.post('/api/get_agriculture_fetch', (req, res) => {
const ObjectID = require('mongodb').ObjectId;
console.log("Agricutlure");
var id = req.body.id;
console.log(id);
create_post.find({"_id": new ObjectID(id.toString())}).then(data => {
 console.log(data);
 console.log("1");
 res.json(data);
}).catch(error => {
   console.log("exit");
   console.log(error);
 
 res.status(500).send('Error retrieving data from database');
});
});



app.post('/api/updated_agriculture', (req, res) => {

const ObjectID = require('mongodb').ObjectId;
var id = req.body.id;
var post_title1 = req.body.post_title1;
var post_description1 = req.body.post_description1;
var post_description_etc= req.body.post_description_etc;
var post_subtitle1 = req.body.post_subtitle1;
var post_subdescription1 = req.body.post_subdescription1;

console.log(id);

create_post.updateOne({"_id": new ObjectID(id.toString())},{$set:{post_title:post_title1,post_decrisption:post_description1,post_extradecrisption:post_description_etc,post_subtitle:post_subtitle1,post_subdescription:post_subdescription1}},

(err, result)=> {

if(err)throw err;

console.log(result);
res.send('');
}             
);

});


app.post('/api/delete_button', async (req, resp) => {
    // This endpoint is redundant. Consider using the RESTful DELETE endpoints like /api/posts/:id
    const { id } = req.body;
    if (!id) {
        return resp.status(400).send({ message: 'ID is required.' });
    }
    try {
        await create_post.findByIdAndDelete(id);
        resp.send({ message: 'Post deleted successfully.' });
    } catch (error) {
        console.error("Error in /api/delete_button:", error);
        resp.status(500).send({ message: 'Error deleting post.' });
    }
});





//////////////////////////////////////////////////////////Upload_Fruit/////////////////////////////////////////////////////////////


    var upload2=multer({storage:storage});
    var multi=upload2.fields([{name:'F_image'}]);

    app.post("/api/upload_fruit",multi,(req,resp)=>{
        console.log("Fruit upload request received");
        var a = req.body.F_title;
        var b = req.body.F_description;

        // Handle optional file upload
        let fn = null;
        if (req.files && req.files.F_image && req.files.F_image[0]) {
            const c = req.files.F_image[0];
            fn = c.filename;
        }

        var d = req.body.upload_date;
        var e = req.body.type;
        var f = req.body.F_subtitle;
        var g = req.body.F_subdescription;
        console.log("Filename:", fn);

        const insert = new create_post({ post_title:a,post_decrisption:b,post_file:fn,post_upload_date:d,post_type:e,post_subtitle:f,post_subdecrisption:g});
         
        insert.save(function (err) {
            if (err) return resp.status(500).send({ message: "Error saving to database." });
            resp.send({message:"Done!!!!"});
        });
    });


//////////////////////////////////////////////////////////Manage_Fruit/////////////////////////////////////////////////////////////


app.get('/api/fruit_fetch', (req,resp)=>{
 
    create_post.find({post_type:1})
    .then(data => {
       
        resp.send(data);
     })
     
});


app.post('/api/get_fruit_fetch', (req, res) => {
    const ObjectID = require('mongodb').ObjectId;
    console.log("Fruit");
    var id = req.body.id;
    console.log(id);
    create_post.find({"_id": new ObjectID(id.toString())}).then(data => {
      console.log(data);
      console.log("1");
      res.json(data);
    }).catch(error => {
        console.log("exit");
        console.log(error);
      
      res.status(500).send('Error retrieving data from database');
    });
  });



  app.post('/api/updated_fruit', (req, res) => {
    
    const ObjectID = require('mongodb').ObjectId;
    var id = req.body.id;
    var post_title1 = req.body.post_title1;
    var post_description1 = req.body.post_description1;
    
    console.log(id);
    
    create_post.updateOne({"_id": new ObjectID(id.toString())},{$set:{post_title:post_title1,post_decrisption:post_description1}},
     
    (err, result)=> {
    
     if(err)throw err;
     
     console.log(result);
     res.send('');
     }             
    );
   
 });


//////////////////////////////////////////////////////////Upload_Vegetable/////////////////////////////////////////////////////////////




var upload3=multer({storage:storage});
var multi=upload3.fields([{name:'V_image'}]);

app.post("/api/upload_vegetable",multi,(req,resp)=>{

    console.log("Vegetable upload request received");
    var a = req.body.V_title;
    var b = req.body.V_description;

    // Handle optional file upload
    let fn = null;
    if (req.files && req.files.V_image && req.files.V_image[0]) {
        const c = req.files.V_image[0];
        fn = c.filename;
    }

    var d = req.body.upload_date;
    var e = req.body.type;
    var f = req.body.V_subtitle;
    var g = req.body.V_subdescription;
    console.log(fn);

    const insert = new create_post({ post_title:a,post_decrisption:b,post_file:fn,post_upload_date:d,post_type:e,post_subtitle:f,post_subdecrisption:g});
     
    insert.save(function (err) {
        if (err) return resp.status(500).send({ message: "Error saving to database." });
        resp.send({message:"Done!!!!"});
    });
});


//////////////////////////////////////////////////////////Manage_vegetable/////////////////////////////////////////////////////////////


app.get('/api/vegetable_fetch', (req,resp)=>{
 
    create_post.find({post_type:2})
    .then(data => {
       
        resp.send(data);
     })
     
});



app.post('/api/get_vegetable_fetch', (req, res) => {
    const ObjectID = require('mongodb').ObjectId;
    console.log("Vegetable");
    var id = req.body.id;
    console.log(id);
    create_post.find({"_id": new ObjectID(id.toString())}).then(data => {
      console.log(data);
      console.log("1");
      res.json(data);
    }).catch(error => {
        console.log("exit");
        console.log(error);
      
      res.status(500).send('Error retrieving data from database');
    });
  });



  app.post('/api/updated_vegetable', (req, res) => {
    
    const ObjectID = require('mongodb').ObjectId;
    var id = req.body.id;
    var post_title1 = req.body.post_title1;
    var post_description1 = req.body.post_description1;
    var post_subtitle1 = req.body.post_subtitle1;
    var post_subdescription1 = req.body.post_subdescription1;
    
    console.log(id);
    
    create_post.updateOne({"_id": new ObjectID(id.toString())},{$set:{post_title:post_title1,post_decrisption:post_description1,post_subtitle:post_subtitle1,post_subdescription:post_subdescription1}},
     
    (err, result)=> {
    
     if(err)throw err;
     
     console.log(result);
     res.send('');
     }             
    );
   
 });


    //////////////////////////////////////////////////////////Upload_Gardening/////////////////////////////////////////////////////////////



    var upload4=multer({storage:storage});
    var multi=upload4.fields([{name:'G_image'}]);
    
    app.post("/api/upload_gardening",multi,(req,resp)=>{
        console.log("Gardening upload request received");
        var a = req.body.G_title;
        var b = req.body.G_description;

        // Handle optional file upload
        let fn = null;
        if (req.files && req.files.G_image && req.files.G_image[0]) {
            const c = req.files.G_image[0];
            fn = c.filename;
        }

        var d = req.body.upload_date;
        var e = req.body.type;
        var f = req.body.G_subtitle;
        var g = req.body.G_subdescription;
        console.log(fn);
    
        const insert = new create_post({ post_title:a,post_decrisption:b,post_file:fn,post_upload_date:d,post_type:e,post_subtitle:f,post_subdecrisption:g});
         
        insert.save(function (err) {
            if (err) return resp.status(500).send({ message: "Error saving to database." });
            resp.send({message:"Done!!!!"});
        });
    });

  //////////////////////////////////////////////////////////Manage_Gardening/////////////////////////////////////////////////////////////


  app.get('/api/gardening_fetch', (req,resp)=>{
 
    create_post.find({post_type:3})
    .then(data => {
       
        resp.send(data);
     })
     
});


app.post('/api/get_gardening_fetch', (req, res) => {
    const ObjectID = require('mongodb').ObjectId;
    console.log("Gardening");
    var id = req.body.id;
    console.log(id);
    create_post.find({"_id": new ObjectID(id.toString())}).then(data => {
      console.log(data);
      console.log("1");
      res.json(data);
    }).catch(error => {
        console.log("exit");
        console.log(error);
      
      res.status(500).send('Error retrieving data from database');
    });
  });



  app.post('/api/updated_gardening', (req, res) => {
    
    const ObjectID = require('mongodb').ObjectId;
    var id = req.body.id;
    var post_title1 = req.body.post_title1;
    var post_description1 = req.body.post_description1;
    var post_subtitle1 = req.body.post_subtitle1;
    var post_subdescription1 = req.body.post_subdescription1;
    
    console.log(id);
    
    create_post.updateOne({"_id": new ObjectID(id.toString())},{$set:{post_title:post_title1,post_decrisption:post_description1,post_subtitle:post_subtitle1,post_subdescription:post_subdescription1}},
     
    (err, result)=> {
    
     if(err)throw err;
     
     console.log(result);
     res.send('');
     }             
    );
   
 });

//////////////////////////////////////////////////////////Upload_Fertilizer/////////////////////////////////////////////////////////////


var upload5=multer({storage:storage});
var multi=upload5.fields([{name:'Fe_image'}]);


app.post("/api/upload_fertilizer",multi,(req,resp)=>{
    console.log("Fertilizer upload request received");
    var a = req.body.Fe_title;
    var b = req.body.Fe_description;

    // Handle optional file upload
    let fn = null;
    if (req.files && req.files.Fe_image && req.files.Fe_image[0]) {
        const c = req.files.Fe_image[0];
        fn = c.filename;
    }

    var d = req.body.upload_date;
    var e = req.body.type;
    var f = req.body.Fe_subtitle;
    var g = req.body.Fe_subdescription;
    console.log("Filename:", fn);

    const insert = new create_post({ post_title:a,post_decrisption:b,post_file:fn,post_upload_date:d,post_type:e,post_subtitle:f,post_subdecrisption:g});
    
    insert.save(function (err) {
        if (err) return resp.status(500).send({ message: "Error saving to database." });
        resp.send({message:"Done!!!!"});
    });
});


//////////////////////////////////////////////////////////Manage_Fertilizer/////////////////////////////////////////////////////////////

app.get('/api/fertilizer_fetch', (req,resp)=>{
 
    create_post.find({post_type:4})
    .then(data => {
       
        resp.send(data);
     })
     
});


app.post('/api/get_fertilizer_fetch', (req, res) => {
    const ObjectID = require('mongodb').ObjectId;
    console.log("Fertilizer");
    var id = req.body.id;
    console.log(id);
    create_post.find({"_id": new ObjectID(id.toString())}).then(data => {
      console.log(data);
      console.log("1");
      res.json(data);
    }).catch(error => {
        console.log("exit");
        console.log(error);
      
      res.status(500).send('Error retrieving data from database');
    });
  });



  app.post('/api/updated_fertilizer', (req, res) => {
    
    const ObjectID = require('mongodb').ObjectId;
    var id = req.body.id;
    var post_title1 = req.body.post_title1;
    var post_description1 = req.body.post_description1;
    var post_subtitle1 = req.body.post_subtitle1;
    var post_subdescription1 = req.body.post_subdescription1;
    
    console.log(id);
    
    create_post.updateOne({"_id": new ObjectID(id.toString())},{$set:{post_title:post_title1,post_decrisption:post_description1,post_subtitle:post_subtitle1,post_subdescription:post_subdescription1}},
     
    (err, result)=> {
    
     if(err)throw err;
     
     console.log(result);
     res.send('');
     }             
    );
   
 });


//////////////////////////////////////////////////////////Upload_Disease/////////////////////////////////////////////////////////////



 var upload6=multer({storage:storage});
 var multi=upload6.fields([{name:'D_image'}]);


app.post("/api/upload_disease",multi,(req,resp)=>{
    
    console.log("Disease upload request received");
    var a = req.body.D_title;
    var b = req.body.D_description;
    var bb= req.body.D_extradescription;

    let fn = null;
    if (req.files && req.files.D_image && req.files.D_image[0]) {
        const c = req.files.D_image[0];
        fn = c.filename;
    }

    var d = req.body.upload_date;
    var e = req.body.type;
    var f = req.body.D_subtitle;
    var g = req.body.D_subdescription;
    console.log(fn);

    const insert = new create_post({ post_title:a,post_decrisption:b,post_extradecrisption:bb,post_file:fn,post_upload_date:d,post_type:e,post_subtitle:f,post_subdecrisption:g});
     
    insert.save(function (err) {
        if (err) {
            console.error("Error saving post:", err);
            return resp.status(500).send({ message: "Error saving to database." });
        }
        resp.send({message:"Done!!!!"});
    });
});

//////////////////////////////////////////////////////////Manage_Disease/////////////////////////////////////////////////////////////



app.get('/api/disease_fetch', (req,resp)=>{

    create_post.find({post_type:5})
    .then(data => {
       
        resp.send(data);
     })
     
});


app.post('/api/get_disease_fetch', (req, res) => {
    const ObjectID = require('mongodb').ObjectId;
    console.log("Diease");
    var id = req.body.id;
    console.log(id);
    create_post.find({"_id": new ObjectID(id.toString())}).then(data => {
      console.log(data);
      console.log("1");
      res.json(data);
    }).catch(error => {
        console.log("exit");
        console.log(error);
      
      res.status(500).send('Error retrieving data from database');
    });
  });



  app.post('/api/updated_disease', (req, res) => {
    
    const ObjectID = require('mongodb').ObjectId;
    var id = req.body.id;
    var post_title1 = req.body.post_title1;
    var post_description1 = req.body.post_description1;
    var post_description_etc= req.body.post_description_etc;
    var post_subtitle1 = req.body.post_subtitle1;
    var post_subdescription1 = req.body.post_subdescription1;
    
    console.log(id);
    
    create_post.updateOne({"_id": new ObjectID(id.toString())},{$set:{post_title:post_title1,post_decrisption:post_description1,post_extradecrisption:post_description_etc,post_subtitle:post_subtitle1,post_subdescription:post_subdescription1}},
     
    (err, result)=> {
    
     if(err)throw err;
     
     console.log(result);
     res.send('');
     }             
    );
   
 });


app.post('/api/delete_button', (req,resp)=>{ 
var a = req.body.id;
var MongoClient = require('mongodb').MongoClient;
var url = "mongodb://127.0.0.1:27017/final_year_tech_farm";
const mongodb=require('mongodb');
const ObjectID = require('mongodb').ObjectId;
const client= new MongoClient(url);// filepath: d:\FinalYearProject-TECH-FARM-main\server\main.js
mongoose.set('strictQuery', true);
// ...existing code...
client.connect();

var dbo = client.db('final_year_tech_farm');
dbo.collection("create_posts").deleteOne({"_id":new mongodb.ObjectId(a.toString())}, function(err, obj) {
if (err) throw err;
 client.close();
});

});

//////////////////////////////////////////////////////////Upload_Product/////////////////////////////////////////////////////////////



var upload7=multer({storage:storage});
var multi=upload7.fields([{name:'P_image'}]);


app.post("/api/upload_product",multi,(req,resp)=>{
    console.log("Product upload request received");
    const { P_title, P_description, P_price, P_quantity, P_subtitle, P_subdescription, P_extradescription, upload_date } = req.body;

    if (parseFloat(P_price) < 0 || parseInt(P_quantity, 10) < 0) {
        return resp.status(400).send({ message: "Price and quantity cannot be negative." });
    }

    let fn = null;
    if (req.files && req.files.P_image && req.files.P_image[0]) {
        fn = req.files.P_image[0].filename;
    }

    const newProduct = new Product({
        title: P_title,
        description: P_description,
        extra_description: P_extradescription,
        price: P_price,
        quantity: P_quantity,
        subtitle: P_subtitle,
        sub_description: P_subdescription,
        image_file: fn,
        upload_date: upload_date,
        type: 'product'
    });
    
    newProduct.save()
        .then(() => resp.send({message:"Product uploaded successfully!"}))
        .catch(err => {
            console.error("Error saving product:", err);
            return resp.status(500).send({ message: "Error saving to database." });
        });
});
//////////////////////////////////////////////////////////Manage_Product/////////////////////////////////////////////////////////////


app.get('/api/product_fetch', (req,resp)=>{
    Product.find({type: 'product'})
        .then(data => {
            resp.send(data);
        })
        .catch(err => resp.status(500).send(err));
});


app.post('/api/get_product_fetch', (req, res) => {
  Product.findById(req.body.id).then(item => {
    res.json([item]); // Keep array for frontend compatibility
  }).catch(error => {
    res.status(500).send('Error retrieving data from database');
  });
});



app.post('/api/updated_product', (req, res) => {
  const { id, title, description, price, quantity, subtitle, subdescription, extradescription } = req.body;

  if (parseFloat(price) < 0 || parseInt(quantity, 10) < 0) {
    return res.status(400).send({ message: "Price and quantity cannot be negative." });
  }

  Product.findByIdAndUpdate(id, {
    $set: {
        title: title,
        description: description,
        extra_description: extradescription,
        price: price,
        quantity: quantity,
        subtitle: subtitle,
        sub_description: subdescription
    }
  }, { new: true })
  .then(() => res.send({ message: 'Product updated successfully.' }))
  .catch(err => res.status(500).send({ message: 'Error updating product.' }));
});


   //////////////////////////////////////////////////////////Upload_Equipment/////////////////////////////////////////////////////////////



 var upload8=multer({storage:storage});
 var multi=upload8.fields([{name:'E_image'}]);


app.post("/api/upload_equipment",multi,(req,resp)=>{
    console.log("Equipment upload request received");
    const { E_title, E_description, E_price, E_quantity, E_subtitle, E_subdescription, upload_date, type } = req.body;

    if (parseFloat(E_price) < 0 || parseInt(E_quantity, 10) < 0) {
        return resp.status(400).send({ message: "Price and quantity cannot be negative." });
    }

    let fn = null;
    if (req.files && req.files.E_image && req.files.E_image[0]) {
        fn = req.files.E_image[0].filename;
    }

    const newEquipment = new Product({
        title: E_title,
        description: E_description,
        price: E_price,
        quantity: E_quantity,
        subtitle: E_subtitle,
        sub_description: E_subdescription,
        image_file: fn,
        upload_date: upload_date,
        type: 'equipment'
    });
    
    newEquipment.save()
        .then(() => resp.send({message:"Equipment uploaded successfully!"}))
        .catch(err => {
            console.error("Error saving equipment:", err);
            return resp.status(500).send({ message: "Error saving to database." });
        });
});
//////////////////////////////////////////////////////////Manage_Equipment/////////////////////////////////////////////////////////////



app.get('/api/equipment_fetch', (req,resp)=>{
    Product.find({type: 'equipment'})
        .then(data => {
            resp.send(data);
        })
        .catch(err => resp.status(500).send(err));
});



app.post('/api/get_equipment_fetch', (req, res) => {
    Product.findById(req.body.id).then(item => {
        res.json([item]);
    }).catch(error => {
        res.status(500).send('Error retrieving data from database');
    });
});



app.post('/api/updated_equipment', (req, res) => {
    const { id, post_title1, post_description1, post_price1, post_quantity1, post_subtitle1, post_subdescription1 } = req.body;

    if (parseFloat(post_price1) < 0 || parseInt(post_quantity1, 10) < 0) {
        return res.status(400).send({ message: "Price and quantity cannot be negative." });
    }

    Product.findByIdAndUpdate(id, {
        $set: {
            title: post_title1,
            description: post_description1,
            price: post_price1,
            quantity: post_quantity1,
            subtitle: post_subtitle1,
            sub_description: post_subdescription1
        }
    }, { new: true })
    .then(() => res.send({ message: 'Equipment updated successfully.' }))
    .catch(err => res.status(500).send({ message: 'Error updating equipment.' }));
});

app.delete('/api/products/:id', (req, res) => {
    Product.findByIdAndDelete(req.params.id)
        .then(result => {
            if (!result) { return res.status(404).send({ message: 'Product not found.' }); }
            res.send({ message: 'Product deleted successfully.' });
        })
        .catch(error => {
            console.error("Error deleting product:", error);
            res.status(500).send({ message: 'Error deleting product.' });
        });
});

app.delete('/api/posts/:id', (req, res) => {
    create_post.findByIdAndDelete(req.params.id)
        .then(result => {
            if (!result) { return res.status(404).send({ message: 'Post not found.' }); }
            res.send({ message: 'Post deleted successfully.' });
        })
        .catch(error => {
            console.error("Error deleting post:", error);
            res.status(500).send({ message: 'Error deleting post.' });
        });
});

app.delete('/api/support/:id', (req, res) => {
    Contactus.findByIdAndDelete(req.params.id)
        .then(result => {
            if (!result) {
                return res.status(404).send({ message: 'Query not found.' });
            }
            res.send({ message: 'Query deleted successfully.' });
        })
        .catch(error => {
            res.status(500).send({ message: 'Error deleting query.' });
        });
});


    ////////////////////////productEquipmentmain list /////////////////////////////// 




      //////////////////////////////////////////////////////////Upload_Scheme/////////////////////////////////////////////////////////////



 var upload9=multer({storage:storage});
 var multi=upload9.fields([{name:'Sc_image'},{name:'Sc_pdffile'}]);


app.post("/api/upload_scheme",multi,(req,resp)=>{
    console.log("Scheme upload request received");
    var a = req.body.Sc_title;
    var b = req.body.Sc_description;
    var bb= req.body.Sc_extradescription;

    let fn = null;
    if (req.files && req.files.Sc_image && req.files.Sc_image[0]) {
        const c = req.files.Sc_image[0];
        fn = c.filename;
    }

    let pfi = null;
    if (req.files && req.files.Sc_pdffile && req.files.Sc_pdffile[0]) {
        const pd = req.files.Sc_pdffile[0];
        pfi = pd.filename;
    }

    var d = req.body.upload_date;
    var e = req.body.type;
    var f = req.body.Sc_subtitle;
    var g = req.body.Sc_subdescription;
    console.log(fn);

    const insert = new create_post({ post_title:a,post_decrisption:b,post_extradecrisption:bb,post_file:fn, postpdffile:pfi,post_upload_date:d,post_type:e,post_subtitle:f,post_subdecrisption:g});
    insert.save(function (err) {
        if (err) {
            console.error("Error saving post:", err);
            return resp.status(500).send({ message: "Error saving to database." });
        }
        resp.send({message:"Done!!!!"});
    });
});
//////////////////////////////////////////////////////////Manage_Scheme/////////////////////////////////////////////////////////////


app.get('/api/scheme_fetch', (req,resp)=>{
 
    create_post.find({post_type:8})
    .then(data => {
       
        resp.send(data);
     })
     
});


app.post('/api/get_scheme_fetch', (req, res) => {
    const ObjectID = require('mongodb').ObjectId;
    console.log("Scheme");
    var id = req.body.id;
    console.log(id);
    create_post.find({"_id": new ObjectID(id.toString())}).then(data => {
      console.log(data);
      console.log("1");
      res.json(data);
    }).catch(error => {
        console.log("exit");
        console.log(error);
      
      res.status(500).send('Error retrieving data from database');
    });
  });



  app.post('/api/updated_scheme', (req, res) => {
    
    const ObjectID = require('mongodb').ObjectId;
    var id = req.body.id;
    var post_title1 = req.body.post_title1;
    var post_description1 = req.body.post_description1;
    var post_description_etc= req.body.post_description_etc;
    var post_subtitle1 = req.body.post_subtitle1;
    var post_subdescription1 = req.body.post_subdescription1;
    
    console.log(id);
    
    create_post.updateOne({"_id": new ObjectID(id.toString())},{$set:{post_title:post_title1,post_decrisption:post_description1,post_extradecrisption:post_description_etc,post_subtitle:post_subtitle1,post_subdescription:post_subdescription1}},
     
    (err, result)=> {
    
     if(err)throw err;
     
     console.log(result);
     res.send('');
     }             
    );
   
 });


    //////////////////////////////////////////////////////////Upload_Subside/////////////////////////////////////////////////////////////



 var upload10=multer({storage:storage});
 var multi=upload10.fields([{name:'Su_image'},{name:'Su_pdffile'} ]);



app.post("/api/upload_subside",multi,(req,resp)=>{
    console.log("Subside upload request received");
    var a = req.body.Su_title;
    var b = req.body.Su_description;
    var bb= req.body.Su_extradescription;

    let fn = null;
    if (req.files && req.files.Su_image && req.files.Su_image[0]) {
        const c = req.files.Su_image[0];
        fn = c.filename;
    }

    let pfi = null;
    if (req.files && req.files.Su_pdffile && req.files.Su_pdffile[0]) {
        const pd = req.files.Su_pdffile[0];
        pfi = pd.filename;
    }

    var d = req.body.upload_date;
    var e = req.body.type;
    var f = req.body.Su_subtitle;
    var g = req.body.Su_subdescription;
    console.log(fn);

    const insert = new create_post({ post_title:a,post_decrisption:b,post_extradecrisption:bb,post_file:fn,postpdffile:pfi,post_upload_date:d,post_type:e,post_subtitle:f,post_subdecrisption:g});
    insert.save(function (err) {
        if (err) {
            console.error("Error saving post:", err);
            return resp.status(500).send({ message: "Error saving to database." });
        }
        resp.send({message:"Done!!!!"});
    });
});

//////////////////////////////////////////////////////////Manage_Subside/////////////////////////////////////////////////////////////



app.get('/api/subside_fetch', (req,resp)=>{
 
    create_post.find({post_type:9})
    .then(data => {
       
        resp.send(data);
     })
     
});



app.post('/api/get_subside_fetch', (req, res) => {
    const ObjectID = require('mongodb').ObjectId;
    console.log("subside");
    var id = req.body.id;
    console.log(id);
    create_post.find({"_id": new ObjectID(id.toString())}).then(data => {
      console.log(data);
      console.log("1");
      res.json(data);
    }).catch(error => {
        console.log("exit");
        console.log(error);
      
      res.status(500).send('Error retrieving data from database');
    });
  });



  app.post('/api/updated_subside', (req, res) => {
    
    const ObjectID = require('mongodb').ObjectId;
    var id = req.body.id;
    var post_title1 = req.body.post_title1;
    var post_description1 = req.body.post_description1;
    var post_description_etc= req.body.post_description_etc;
    var post_subtitle1 = req.body.post_subtitle1;
    var post_subdescription1 = req.body.post_subdescription1;
    
    console.log(id);
    
    create_post.updateOne({"_id": new ObjectID(id.toString())},{$set:{post_title:post_title1,post_decrisption:post_description1,post_extradecrisption:post_description_etc,post_subtitle:post_subtitle1,post_subdescription:post_subdescription1}},
     
    (err, result)=> {
    
     if(err)throw err;
     
     console.log(result);
     res.send('');
     }             
    );
   
 });

////////////////////////////////////////////////////////////Payment/////////////////////////////////////////////////////////////////////////



app.get('/api/payment_info', async (req, resp) => {
    try {
        // Use .lean() to get plain JavaScript objects that can be modified
        const payments = await payment.find({}).lean();
        const populatedPayments = await populateMissingProductDetails(payments);
        resp.send(populatedPayments);
    } catch (error) {
        console.error("Error fetching payment info:", error);
        resp.status(500).send({ message: 'Error fetching payment information.' });
    }
});



//Forgot Password
app.post('/api/forgot_password', async (req, resp) => {
    const { u_email } = req.body;

    try {
        const user = await Registration.findOne({ u_email: u_email });
        if (!user) {
            return resp.send({ message: "Email not found" });
        }

        // WARNING: Sending plaintext passwords in email is a major security risk.
        // Passwords should be hashed, and a reset link should be sent instead.
        const pwd = user.u_password;
        const nam = user.u_firstname;

        const smtpTransport = nodemailer.createTransport({
            host: "smtp.gmail.com",
            port: 587,
            secure: false,
            auth: {
                user: "techfarm@gmail.com", // Should be stored in environment variables
                pass: "oqbuwpswuawsnslg",   // Should be stored in environment variables
            },
        });
        const message = {
            from: "techfarm@gmail.com",
            to: u_email,
            subject: "Your Tech-Farm Password",
            text: `Hello ${nam},\n\nYour password is: ${pwd}\n\nPlease change your password after logging in.\n\nRegards,\nTech-Farm Team`,
        };

        smtpTransport.sendMail(message, (error, info) => {
            if (error) {
                console.error("Forgot password email error:", error);
                return resp.status(500).send({ message: "Could not send password email." });
            }
            resp.send({ message: "Your password has been sent to your email address." });
        });
    } catch (e) {
        console.error("Forgot password error:", e);
        resp.status(500).send({ message: "An error occurred." });
    }
});


var imgg=multer({storage:storage});
var multi=upload2.fields([{name:'post_file'}]);

app.post('/api/addtocart', multi ,async(req, resp) => {
    var _id = req.body._id;
    var u_email= req.body.u_email;
    var initval = req.body.initval;
    var num =req.body.num
    var currentval=req.body.currentval
    var post_title =req.body.post_title
    var product_image = req.body.product_image

    try {
        const check = await cart.findOne({ product_id: _id, cartemail: u_email });
        if (check) {
            return resp.send({ msg: "Product is already in the cart." });
        }

        const insert = new cart({
            cartemail: u_email, product_id: _id, productinitval: initval,
            productqty: num, productcurentval: currentval, product_title: post_title, product_image: product_image
        });
        await insert.save();
        resp.status(201).send({ message: "Product added to cart!" });
    } catch (e) {
        console.error("Add to cart error:", e);
        resp.status(500).send({ msg: "Could not add product to cart." });
    }
});


app.get('/api/cartlist', (req,resp)=>{
    
    var u_email = req.query.u_email;
 console.log(u_email)
//   var br=cart.aggregate([{
//     $lookup:{
//         from:"create_post",
//         localField:"product_id",
//         foreignField:"_id",
//         as:"result"
//     }
//   },
//   {
//     $replaceRoot: { newRoot: { $mergeObjects: [ { $arrayElemAt: [ "$result", 0 ] }, "$$ROOT" ] } }
//  },
//  { $project: { result: 0 } }
// ])
//    console.log(br)

    cart.find({cartemail:u_email.toString()})
    .then(data => {
       console.log(data)
        resp.send(data);
     })
     
});

app.get('/api/savecart', (req,resp)=>{
    var u_email= req.body.u_email;
  var currentval= req.body.currentval
  var initval=req.body.initval
  var num =req.body.num

   
       cart.updateOne({u_email:u_email,productcurentval:currentval, productinitval: initval,productqty: num})
       .then(data => {
          
           resp.send(data);
        })
        
   });


   
app.post('/api/removecart', (req,resp)=>{
    // The frontend sends the cart item's _id in the `product_id` field.
    const cartItemId = req.body.product_id;
    if (!cartItemId) {
        return resp.status(400).send({ message: "Cart item ID is required." });
    }
    cart.findByIdAndDelete(cartItemId)
        .then(() => resp.send({ message: "Item removed successfully." }))
        .catch(err => {
            console.error("Remove from cart error:", err);
            resp.status(500).send({ message: "Error removing item from cart." });
        });
});

   app.post('/api/verify', async (req, resp) => {
    const { items, u_email, p_name, p_mob, p_pincode, p_houseno, p_setarea, p_setlamdmark, p_setstate, p_setdistrict } = req.body;
    const order_id = `ORD-${Date.now()}-${Math.random().toString(36).substr(2, 5).toUpperCase()}`;
    const purchase_date = `${new Date().getDate()}/${new Date().getMonth() + 1}/${new Date().getFullYear()}`;

    if (!items || items.length === 0) {
        return resp.status(400).send({ success: false, message: 'No items in order.' });
    }

    try {
        const productIds = items.map(item => item.product_id || item._id);
        
        // Fetch details for all products in the order in a single query
        const productsFromDb = await Product.find({ '_id': { $in: productIds } }).lean();
        const productMap = new Map(productsFromDb.map(p => [p._id.toString(), p]));

        const orderItems = items.map(item => {
            const productId = (item.product_id || item._id).toString();
            const productDetails = productMap.get(productId);

            if (!productDetails) {
                console.warn(`Product with ID ${productId} not found during order creation. Skipping.`);
                return null;
            }

            return {
                order_id: order_id,
                product_id: productId,
                product_title: productDetails.title,
                number_of_products: item.quantity || item.productqty,
                price_of_product: productDetails.price, // Always use the price from the DB for security
                purchase_date: purchase_date,
                u_email: u_email,
                post_img: productDetails.image_file,
                p_name, p_mob, p_pincode, p_houseno, p_setarea, p_setlamdmark, p_setstate, p_setdistrict
            };
        }).filter(Boolean); // Remove nulls for products that were not found

        if (orderItems.length === 0 && items.length > 0) {
            return resp.status(404).send({ success: false, message: 'None of the items in the order could be found.' });
        }
        
        if (orderItems.length > 0) {
            await payment.insertMany(orderItems);
        }

        if (items.some(item => item.cartemail)) {
            const cartItemIds = items.map(item => item._id).filter(id => id);
            await cart.deleteMany({ u_email: u_email, _id: { $in: cartItemIds } });
        }

        resp.send({ success: true, message: "Order placed successfully!" });
    } catch (err) {
        console.error("Error processing order:", err);
        resp.status(500).send({ success: false, message: "Failed to process order." });
    }
});

////////////////////////////////////////////////////////////Support/////////////////////////////////////////////////////////////////////////

app.get('/api/support_fetch', (req,resp)=>{
  // Fetches only pending queries
  Contactus.find({ status: 'pending' })
  .then(data => {
     
      resp.send(data);
   })
   
});

app.get('/api/support_fetch/resolved', (req,resp)=>{
  // Fetches only resolved queries
  Contactus.find({ status: 'resolved' })
  .then(data => {
      resp.send(data);
   })
});

app.post('/api/support_resolve', (req, res) => {
    const { id } = req.body;

    if (!id) {
        return res.status(400).send({ message: 'ID is required.' });
    }

    // Using `updateOne` is a robust way to handle this. Mongoose will handle casting the
    // string ID to an ObjectId.
    Contactus.updateOne({ _id: id }, { $set: { status: 'resolved' } })
        .then(result => {
            if (result.matchedCount === 0) {
                return res.status(404).send({ message: 'Query not found.' });
            }
            res.send({ message: 'Query has been marked as resolved.' });
        })
        .catch(error => {
            console.error("Error resolving support query:", error);
            res.status(500).send({ message: 'Error updating query status.' });
        });
});

//////////////////////////ADD REVIEW///////////////////////////

app.get('/api/review_fetch', (req, res) => {
    review.find({})
        .sort({ upload_date: -1 }) // Optional: sort by newest first
        .then(data => {
            res.send(data);
        })
        .catch(error => {
            console.error("Error fetching reviews:", error);
            res.status(500).send({ message: 'Error fetching reviews.' });
        });
});

app.post("/api/addreview",(req,resp)=>{
  console.log('hoiii')
  var _id =req.body._id
  console.log(_id)
 var u_email= req.body.u_email;
 var u_firstname= req.body.u_firstname;
 var reviews = req.body.reviews;
 var upload_date= req.body.upload_date;
const insert = new review({
  product_id:_id,
  u_email:u_email , u_firstname:u_firstname , reviews:reviews, upload_date:upload_date
});
insert.save(function(err){
  if (err) throw (err)
  resp.send({message:"Done!!!!!"});
})
})

app.get("/api/showreview",(req, resp)=>{
var _id = req.query._id
console.log(_id)
review.find({product_id:_id.toString()}).then(data =>{
  console.log(data)
  resp.send(data)
})
})

app.get('/api/recipt', async (req, resp) => {
  const { orderId } = req.query;
  if (!orderId) {
    return resp.status(400).send({ message: 'Order ID is required.' });
  }

  try {
    const items = await payment.find({ order_id: orderId }).lean(); // Use .lean() for plain JS objects
    if (!items || items.length === 0) {
      return resp.status(404).send({ message: 'Order not found.' });
    }

    // --- Fallback logic for orders that may not have product_title or post_img ---
    const idsToFetch = new Set();
    items.forEach(item => {
        if ((!item.product_title || !item.post_img) && item.product_id) {
            idsToFetch.add(item.product_id);
        }
    });

    let itemDetailsMap = new Map();
    if (idsToFetch.size > 0) {
        const idsArray = Array.from(idsToFetch);

        // 1. Fetch from Products collection
        const products = await Product.find({ '_id': { $in: idsArray } }).lean();
        products.forEach(p => {
            itemDetailsMap.set(p._id.toString(), {
                title: p.title,
                image_file: p.image_file
            });
        });

        // 2. For remaining IDs, check create_posts collection
        const remainingIds = idsArray.filter(id => !itemDetailsMap.has(id));
        if (remainingIds.length > 0) {
            const posts = await create_post.find({ '_id': { $in: remainingIds } }).lean();
            posts.forEach(p => {
                itemDetailsMap.set(p._id.toString(), {
                    title: p.post_title,
                    image_file: p.post_file
                });
            });
        }
    }

    const populatedItems = items.map(item => {
        if ((!item.product_title || !item.post_img) && item.product_id && itemDetailsMap.has(item.product_id)) {
            const itemDetails = itemDetailsMap.get(item.product_id);
            return {
                ...item,
                product_title: item.product_title || itemDetails.title,
                post_img: item.post_img || itemDetails.image_file,
            };
        }
        return item;
    });
    // --- End of fallback logic ---

    const total_price = populatedItems.reduce((sum, item) => sum + (item.price_of_product * item.number_of_products), 0);
    
    // Assuming shipping details are the same for all items in an order
    const { p_name, purchase_date, p_houseno, p_setarea, p_setdistrict, p_setstate, p_pincode, u_email } = populatedItems[0];

    const orderDetails = {
        order_id: orderId,
        purchase_date,
        p_name,
        p_houseno,
        p_setarea,
        p_setdistrict,
        p_setstate,
        p_pincode,
        u_email,
        items: populatedItems,
        total_price
    };

    resp.send(orderDetails);
  } catch (error) {
    console.error("Error fetching receipt details:", error);
    resp.status(500).send({ message: 'Error fetching receipt details.' });
  }
})

app.get('/api/myorders', async (req, resp) => {
    const { u_email } = req.query;
    if (!u_email) {
        return resp.status(400).send([]);
    }

    try {
        // Fetch all order items for the user, sort by date descending
        const orderItems = await payment.find({ u_email: u_email.toString() }).sort({ _id: -1 }).lean();

        if (!orderItems || orderItems.length === 0) {
            return resp.send([]);
        }

        // --- Fallback for old orders that may not have product_title or post_img ---
        const productIdsToFetch = new Set();
        orderItems.forEach(item => {
            if ((!item.product_title || !item.post_img) && item.product_id) {
                productIdsToFetch.add(item.product_id);
            }
        });

        let productDetailsMap = new Map();
        if (productIdsToFetch.size > 0) {
            const products = await Product.find({
                '_id': { $in: Array.from(productIdsToFetch) }
            }).lean();
            
            products.forEach(p => {
                productDetailsMap.set(p._id.toString(), {
                    title: p.title,
                    image_file: p.image_file
                });
            });
        }

        const populatedItems = orderItems.map(item => {
            if ((!item.product_title || !item.post_img) && item.product_id && productDetailsMap.has(item.product_id)) {
                const productDetails = productDetailsMap.get(item.product_id);
                return {
                    ...item,
                    product_title: item.product_title || productDetails.title,
                    post_img: item.post_img || productDetails.image_file,
                };
            }
            return item;
        });
        // --- End of fallback logic ---

        // Group items by order_id
        const ordersMap = populatedItems.reduce((acc, item) => {
            const orderId = item.order_id;
            if (!orderId) return acc;

            if (!acc[orderId]) {
                acc[orderId] = {
                    order_id: orderId,
                    purchase_date: item.purchase_date,
                    status: item.status,
                    items: [],
                };
            }

            acc[orderId].items.push(item);
            return acc;
        }, {});

        // Convert map to array and calculate total price for each order
        const groupedOrders = Object.values(ordersMap).map(order => ({
            ...order,
            total_price: order.items.reduce((sum, item) => sum + (item.price_of_product * item.number_of_products), 0),
        }));

        resp.send(groupedOrders);
    } catch (error) {
        console.error("Error fetching my orders:", error);
        resp.status(500).send([]);
    }
});

app.get('/api/get-addresses', async (req, res) => {
    const { u_email } = req.query;
    if (!u_email) {
        return res.status(400).send({ message: 'Email is required.' });
    }
    try {
        const user = await Registration.findOne({ u_email: u_email });
        if (user) {
            res.send({
                addresses: user.shippingAddresses || [],
                defaultAddressId: user.defaultShippingAddress
            });
        } else {
            res.send({ addresses: [], defaultAddressId: null });
        }
    } catch (error) {
        console.error("Error fetching address:", error);
        res.status(500).send({ message: 'Error fetching address.' });
    }
});

app.post('/api/add-address', async (req, res) => {
    const { u_email, address } = req.body;
    if (!u_email || !address) {
        return res.status(400).send({ success: false, message: 'Email and address are required.' });
    }
    try {
        const user = await Registration.findOne({ u_email: u_email });
        if (!user) {
            return res.status(404).send({ success: false, message: 'User not found.' });
        }
        user.shippingAddresses.push(address);
        await user.save();
        // The newly added address will have an _id. We can return it.
        const newAddress = user.shippingAddresses[user.shippingAddresses.length - 1];
        res.send({ success: true, message: 'Address added successfully.', newAddress: newAddress });
    } catch (error) {
        console.error("Error adding address:", error);
        res.status(500).send({ success: false, message: 'Error adding address.' });
    }
});

app.post('/api/delete-address', async (req, res) => {
    const { u_email, addressId } = req.body;
    if (!u_email || !addressId) {
        return res.status(400).send({ success: false, message: 'Email and address ID are required.' });
    }
    try {
        const user = await Registration.findOne({ u_email: u_email });
        if (!user) {
            return res.status(404).send({ success: false, message: 'User not found.' });
        }
        // If the deleted address was the default, clear the default.
        if (user.defaultShippingAddress && user.defaultShippingAddress.toString() === addressId) {
            user.defaultShippingAddress = undefined;
        }
        // Mongoose's pull method removes items from an array by _id
        user.shippingAddresses.pull({ _id: addressId });
        await user.save();
        res.send({ success: true, message: 'Address deleted successfully.', addresses: user.shippingAddresses, defaultAddressId: user.defaultShippingAddress });
    } catch (error) {
        console.error("Error deleting address:", error);
        res.status(500).send({ success: false, message: 'Error deleting address.' });
    }
});

app.post('/api/set-default-address', async (req, res) => {
    const { u_email, addressId } = req.body;
    if (!u_email || !addressId) {
        return res.status(400).send({ success: false, message: 'Email and address ID are required.' });
    }
    try {
        await Registration.updateOne(
            { u_email: u_email },
            { $set: { defaultShippingAddress: addressId } }
        );
        res.send({ success: true, message: 'Default address updated.' });
    } catch (error) {
        console.error("Error setting default address:", error);
        res.status(500).send({ success: false, message: 'Error setting default address.' });
    }
});
// Example for your server's API router file
// GET endpoint to fetch all users
app.get('/api/users_fetch', async (req, res) => {
  try {
    // Fetches all documents from the 'registrations' collection, excluding passwords.
    // The user model is `Registration`.
    // The .sort() will order users by registration date, newest first.
    const users = await Registration.find({}).select('-u_password').sort({ reg_date: -1 });
    res.json(users);
  } catch (error) {
    console.error('Error fetching users:', error);
    res.status(500).json({ message: 'Server error while fetching users' });
  }
});
app.listen(1137);

console.log("connected");
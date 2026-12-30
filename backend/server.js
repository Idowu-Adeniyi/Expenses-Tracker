import "dotenv/config";
import pool from "./db.js";
import express from "express";
import path from "path";
import cors from "cors";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import multer from "multer";
import multerS3 from "multer-s3";
import {S3Client} from "@aws-sdk/client-s3";
import {Resend} from "resend";
import swaggerUi from "swagger-ui-express";
import swaggerDocument from "./swagger.json" with { type: "json" };


const app = express();
const resend = new Resend(process.env.API_KEY);

app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerDocument));
app.use(express.json());
app.use(cors());
// app.use(cors({
//   origin: "http://my-expense-tracker-frontend-app.s3-website-us-east-1.amazonaws.com",
//   methods: ["GET", "POST", "PUT", "DELETE"],
//   allowedHeaders: ["Content-Type"]
// }));
app.use("/uploads", express.static(path.resolve("uploads"))); // Local static files
const PORT = process.env.PORT || 3000;

// AWS S3 Bucket storage config
// const s3 = new S3Client({region: process.env.AWS_REGION});

// const upload = multer({
//   storage: multerS3({
//     s3:s3,
//     bucket:process.env.AWS_S3_BUCKET,
//     key:(req, file, cb) =>{
//       cb(null, `avatars/${Date.now()}-${file.originalname}`);
//     },
//   }),
// });


//Local Disk Storage Photo Config
const upload = multer({
  storage: multer.diskStorage({
    destination: (req, file, cb) => cb(null, "uploads/"),
    filename: (req, file, cb) => {
      const uniqueName = `${Date.now()}-${file.originalname}`;
      // Sets re.file.location automatically 
      file.location = `http://localhost:3000/uploads/${uniqueName}`;
      cb(null, uniqueName);
    }
  })
})

// Test the database connection on startup
pool.query("SELECT NOW()", (err, res) => {
  if (err) {
    console.error("Database connection failed:", err.message);
  } else {
    console.log("Database connected successfully at:", res.rows[0].now);
  }
});


//Test route
app.get("/", (req, res) => {
  res.send("Hello World");
});

// Register user 
app.post("/api/register", async (req, res) => {
  const {username, password, confirmpassword} = req.body;

  // validate user
    if (!username || username.trim() == "" ||!password || password.trim() == "") {
      return res.status(400).json({ message: "Fields cannot be empty"});
    }
    if(password !== confirmpassword){
      return res.status(400).json({message: "Passwords do not match"})
    }
  try {
    const saltRounds = 10;
    const passwordHash = await bcrypt.hash(password, saltRounds)
    
    const user = await pool.query("INSERT INTO users (username, password_hash) VALUES ($1, $2) RETURNING *", [username, passwordHash]);

    // Destructure out the password_hash, and gather everything else into 'safeUser'
    const { password_hash, ...safeUser } = user.rows[0];

    return res.status(201).json({
      message: "User registered successfully",
      user: safeUser // Automatically contains only id and username
    });

  }catch(error){
    console.error(error.message)
    if(error.code === '23505'){
      return res.status(409).json({message: "Username already taken"})
    }
    return res.status(500).json({ message: "Database or server error" })
  }
})


// Login User
app.post("/api/login", async (req, res) =>{
  const {username, password} = req.body;
  // validate username and password
  if(!username || !password){
    return res.status(400).json({message: "Invalid username or password!"})
  }
  // Check if user fields are empty 
  if(username.trim()==="" || password.trim()===""){
    return res.status(400).json({message: "Fields cannot be empty!"});
  }
  try{
    const result = await pool.query("SELECT * FROM users WHERE username = $1",[username]);

    if(result.rows.length === 0){
      return res.status(401).json({message:"Invalid username or password."})
    }
    // If user found
    const user = result.rows[0];

    // Compare password 
    const isMatch = await bcrypt.compare(password, user.password_hash);

    if(!isMatch){
      return res.status(401).json({message:"Invalid username or password."});
    }
    // User Token
    const token = jwt.sign(
      {id: user.id, username: user.username},
      process.env.JWT_SECRET,
      {expiresIn: "1h"}
    );

    const {password_hash, ...safeUser} = user;
    // If user exists
    return res.status(200).json({ 
      message: "Login successful!",
      token: token,
      user: safeUser 
    });

  }catch(error){
    console.error(error.message)
    return res.status(500).json({message:"Server error!"})
  }
})


// CREATE A NEW EXPENSE
app.post("/api/expenses", async (req, res) => {
  try {
    const { description, amount, category, date, user_id } = req.body;

    // Validate inputs
    if (!description || !amount || !date ||!category || description.trim() === "" || date.trim() === "" || category.trim() === "") {
      return res.status(400).json({ message: "Fields cannot be empty or contain only spaces." });
    }

    // Convert the input to a strict number
    const parsedAmount = Number(amount);

    // Verify if amount is number
    if (isNaN(parsedAmount) || parsedAmount <= 0) {
      return res.status(400).json({ message: "Amount must be a valid number greater than 0" });
    }

    const newExpense = await pool.query(
      "INSERT INTO expenses (description, amount, date, category, user_id) VALUES ($1, $2, $3, $4, $5) RETURNING *", 
      [description, amount, date, category, user_id]
    );
    return res.status(201).json(newExpense.rows[0]);

  } catch(error) {
    console.error(error.message);
    res.status(500).json({ message: "Server error" });
  }
});

// READ ALL POSTS FROM USER
app.get("/api/expenses/user/:userId", async (req, res) => {
  try {
    const {userId} = req.params;

    const allExpenses = await pool.query("SELECT * FROM expenses WHERE user_id = $1 ORDER BY date DESC, id DESC", [userId]);
    return res.status(200).json(allExpenses.rows);

  } catch(error) {
    console.error(error.message);
    res.status(500).json({ message: "Server Error" });
  }
});

// GET EXPENSE BY ID
app.get("/api/expenses/:id", async (req, res) => {
  try {
    const { id } = req.params;

    // Validate id
    if (isNaN(id)) {
      return res.status(400).json({ message: "Invalid ID format, must be a number" });
    }
    
    // Query database
    const expense = await pool.query("SELECT * FROM expenses WHERE id = $1", [id]);
       
    // Validate
    if (expense.rows.length === 0) {
      return res.status(404).json({ message: "Expense not found" });
    }
    
    // Success if all validations pass
    return res.status(200).json(expense.rows[0]);
        
  } catch(error) {
    console.error(error.message);
    res.status(500).json({ message: "Server Error" });
  }
});


// UPDATE EXPENSE
app.put("/api/expenses/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { description, amount, category, date} = req.body;
    
    // Validate id
    if (isNaN(id)) {
      return res.status(400).json({ message: "Invalid ID format, must be a number" });
    }

    if (!description || !amount || !category || !date || description.trim() === "" || category.trim() === "" || date.trim() === "") {
      return res.status(400).json({ message: "Invalid input fields. All fields are required." });
    }
    
    // Query database
    const updateExpense = await pool.query(
      "UPDATE expenses SET description = $1, amount = $2, category = $3, date = $4 WHERE id = $5 RETURNING *", 
      [description, amount, category, date, id]
    );

    // Validate if it exists
    if (updateExpense.rows.length === 0) {
      return res.status(404).json({ message: "Expense not found" });
    }
    
    // Success if found
    return res.status(200).json(updateExpense.rows[0]);

  } catch(error) {
    console.error(error.message);
    res.status(500).json({ message: "Server Error" });
  }
});


// GET BUDGET
app.get("/api/users/:userId/budget", async (req, res) => {
  const {userId} = req.params;
 
// Check if ID is not a number
  if(isNaN(userId)){
   return res.status(400).json({message: "Invalid ID format, must be a number"})  
  }

  try{
    const budgetResult = await pool.query("SELECT monthly_budget FROM users WHERE id = $1", [userId]);
     // Check if user does not exist
    if(budgetResult.rows.length === 0){
      return res.status(404).json({message: "No user found!"})
    }
    // If succeeds
    return res.status(200).json(budgetResult.rows[0]);

  }catch(error){
    console.error(error.message);
    res.status(500).json({message: "Server Error"});
  }
})



// UPDATE A BUDGET
app.patch("/api/users/:userId/budget", async (req, res) => {
  const {userId} = req.params;
  const {monthlyBudget} = req.body;

  // Check if its not a number
  if(isNaN(userId)){
   return res.status(400).json({message: "Invalid ID format, must be a number"})  
  }

  try{
    const result = await pool.query("UPDATE users SET monthly_budget = $1 WHERE id = $2 RETURNING monthly_budget", [monthlyBudget, userId]);

    // Check if user does not exist
    if (result.rows.length === 0){
      return res.status(404).json({message: "No user found!"})
    }
    // Success if found
    res.status(200).json(result.rows[0]);

  }catch(error){
    console.error(error.message);
    res.status(500).json({message: "Server Error"});
  }
})



// GET PROFILE
app.get("/api/users/:userId/profile", async(req, res) => {
  const {userId} = req.params;

  if(isNaN(userId)){
    return res.status(400).json({message: "Invalid ID format must be a number"});
  }

  try{
    const profileResult = await pool.query("SELECT first_name, last_name, username, email, phone, avatar_url, created_at, account_status FROM users WHERE id = $1",[userId]);

     // Check if user does not exist
    if(profileResult.rows.length === 0){
      return res.status(404).json({message: "User not found"});
    }
    // If succeeds
    return res.status(200).json(profileResult.rows[0]);

  }catch(error){
    console.error(error.message);
    return res.status(500).json({message:"Server Error"});
  }
})


// UPDATE PROFILE
app.patch("/api/users/:userId/profile", async (req, res) => {
  const {userId} = req.params;
  const {firstName, lastName, email, phone, avatarUrl} = req.body;

  if(isNaN(userId)){
    return res.status(400).json({message: "Invalid ID format must be a number"})
  }
  // Validiate Input fields
  if(!firstName?.trim() || !lastName?.trim() || !email?.trim() ){
    return res.status(400).json({message: "Invalid input fields. All fields are required."})
  }
  // Convert blank phone to null for multiple users without a phone
  const cleanPhone = phone?.trim() ? phone.trim() : null;

  // Query the database 
  try{
    const updateProfileResult = await pool.query("UPDATE users SET first_name = $1, last_name = $2, email = $3, phone = $4, avatar_url = $5 WHERE id = $6 RETURNING id, username, first_name, last_name, email, phone, avatar_url, created_at, account_status", [firstName,lastName, email, cleanPhone, avatarUrl, userId])

    // Check if row is empty
    if(updateProfileResult.rows.length === 0) {
      return res.status(404).json({message: "User not found!"})
    }
    // If succeeds
    return res.status(200).json(updateProfileResult.rows[0]);

  }catch(error){
    if(error.code === "23505"){
      return res.status(409).json({message: "Email or phone number is already in use."})
    }
    console.error(error.message)
    return res.status(500).json({message: "Server Error"});
  }
})


//Profile Image route 
app.patch("/api/users/:userId/avatar", upload.single("avatar"), async(req, res) => {
  const {userId} = req.params;

  if(isNaN(userId)){
    return res.status(400).json({message: "Invalid ID format must be a number"});
  }

  if(!req.file){
    return res.status(400).json({message: "Please select an image file"});
  }

  try{
    // multer-s3 automatically puts the permanent S3 URL inside re.file.location
    const avatarUrl = req.file.location
    const result = await pool.query("UPDATE users SET avatar_url = $1 WHERE id = $2 RETURNING avatar_url", [avatarUrl, userId]);

    //Check if row is empty
    if(result.rows.length === 0){
      return res.status(404).json({message: "User not found"});
    }

      return res.status(200).json({avatarUrl: result.rows[0].avatar_url}); // gives you Json Object

  }catch(error){
    console.error(error.message);
    return res.status(500).json({message: "Server Error"});
  }
})


// CONTACT US Resend Mailer
app.post("/api/users/contact", async (req, res) => {
  const {fullName, email, message} = req.body;

  if(!fullName?.trim() || !email?.trim() || !message?.trim()){
    return res.status(400).json({message: "All fields are required!"});
  }

  try{
    const resendPayload = await resend.emails.send({
      from: "ExpenseTracker <onboarding@resend.dev>",
      to: "adeniyi.idowu50@gmail.com",
      replyTo: email.trim(),
      subject: `Support message from ${fullName.trim()}`,
      text: `From ${fullName.trim()} (${email.trim()})\n\n${message.trim()}`,
    });

    if(resendPayload.error){
      console.error("Resend error:", resendPayload.error);
      return res.status(500).json({message: "Failed to send email"})
    }
    // If succeed
    return res.status(200).json({message: "Message sent successfully!"})

  }catch(error){
    console.error(error.message);
    return res.status(500).json({message: "Server Error"})
  } 
})

// DELETE EXPENSE
app.delete("/api/expenses/:id", async (req, res) => {
  try {
    const { id } = req.params;
    
    // Validate id
    if (isNaN(id)) {
      return res.status(400).json({ message: "Invalid format ID, must be a number" });
    }
    
    // Query database
    const deleteExpense = await pool.query("DELETE FROM expenses WHERE id = $1 RETURNING *", [id]);

    // Check if row exists
    if (deleteExpense.rows.length === 0) {
      return res.status(404).json({ message: "Expense not found" });
    }

    // Return success if found
    res.status(200).json(deleteExpense.rows[0]);

  } catch(error) {
    console.error(error.message);
    res.status(500).json({ message: "Internal server error occurred while deleting" });
  }
});

// SERVER LISTENER
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});

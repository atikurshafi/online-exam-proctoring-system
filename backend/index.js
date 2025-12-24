const express = require('express')
const app = express()
var cors = require('cors')
const port =  5000;
app.use(express.json());
require('dotenv').config();

app.use(cors({
    origin:[
        "http://localhost:5173"
    ],
    credentials: true
}));


const { MongoClient, ServerApiVersion, ObjectId } = require('mongodb');
const uri = `mongodb+srv://mazenulkhan_db_user:a7D9KjEVEB6JUlK7@cluster0.k4lyftt.mongodb.net/?appName=Cluster0`;

// Create a MongoClient with a MongoClientOptions object to set the Stable API version
const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  }
});

async function run() {
  try {
    const database = client.db("OnlineExam");
    const usersCollection = database.collection("users");
    const courseCollection = database.collection('Courses')
    const courseContentCollection = database.collection('courseContent')
    const allResultCollection = database.collection('resultCollection')
    // Login endpoint - check email and password against MongoDB
    app.post("/login", async (req, res) => {
        try {
            const { email, password } = req.body;
            
            if (!email || !password) {
                return res.status(400).json({ message: "Email and password are required" });
            }

            // Find user by email (case-insensitive email matching)
            const user = await usersCollection.findOne({ 
                email: { $regex: new RegExp(`^${email}$`, 'i') } 
            });
            
            if (!user) {
                console.log(`Login failed: User not found for email: ${email}`);
                return res.status(401).json({ message: "Invalid login credentials" });
            }

            // Compare passwords (handle both string and quoted string cases)
            let storedPassword = user.password;
            
            // Remove quotes if password is stored with quotes (e.g., "12345" or '12345')
            if (typeof storedPassword === 'string') {
                // Remove double quotes
                if (storedPassword.startsWith('"') && storedPassword.endsWith('"')) {
                    storedPassword = storedPassword.slice(1, -1);
                }
                // Remove single quotes
                if (storedPassword.startsWith("'") && storedPassword.endsWith("'")) {
                    storedPassword = storedPassword.slice(1, -1);
                }
            }

            // Compare the passwords (trim whitespace as well)
            const storedPasswordTrimmed = String(storedPassword).trim();
            const inputPasswordTrimmed = String(password).trim();
            
            if (storedPasswordTrimmed !== inputPasswordTrimmed) {
                console.log(`Login failed: Password mismatch for email: ${email}`);
                return res.status(401).json({ message: "Invalid login credentials" });
            }

            // Return user data (excluding password for security)
            const { password: _, ...userWithoutPassword } = user;
            console.log(`Login successful for email: ${email}`);
            res.status(200).json({ 
                message: "Login successful", 
                user: userWithoutPassword 
            });
        } catch (error) {
            console.error("Login error:", error);
            res.status(500).json({ message: "Server error during login" });
        }
    });

    // get users from database
    app.get("/getUsers", async (req, res) => {
        const result = await usersCollection.find().toArray();
        res.send(result);
    });
    app.get("/getAllCourses", async (req, res) => {
        const result = await courseCollection.find().toArray();
        res.send(result);
    });
    app.get("/getCourseDetails/:id", async (req, res) => {
        const newId= req.params.id;
        const query = { _id: new ObjectId(newId)}
        const result = await courseCollection.findOne(query)
        res.send(result);
    });
    app.get("/getCourseContents/:id", async (req, res) => {
        const newId= req.params.id;
        const query = { courseId: newId}
        const result = await courseContentCollection.findOne(query)
        res.send(result);
    });
    app.post('/addCourseContent/:id', async (req, res) => {
      const { lectures } = req.body;
      const courseId = req.params.id; // `courseId` where lectures will be added
    
      try {
        // Check and update or insert new course content
        const course = await courseContentCollection.findOneAndUpdate(
          { courseId }, // Find the document with the matching `courseId`
          { $push: { lectures: { $each: lectures } } }, // Append new lectures to the `lectures` array
          { new: true, upsert: true } // Create a new document if not found and return the updated document
        );
    
        res.status(201).json({
          message: "Content added successfully",
          course,
        });
      } catch (error) {
        console.error("Error saving course content:", error);
        res.status(500).json({ message: "Error saving course content", error });
      }
    });
    app.post('/createQuiz/:id', async (req, res) => {
      const { id } = req.params; 
      const { quizName, quizQuestions } = req.body;
    
      const newQuiz = {
        quizName,
        quizQuestions,
      };
    
      try {
        const course = await courseContentCollection.findOneAndUpdate(
          { courseId: id }, // Match the document by courseId
          { $push: { quizes: newQuiz } }, // Directly push the object
          { new: true, upsert: true } // Return the updated document and create it if not found
        );
    
        res.status(201).json({
          message: "Quiz added successfully",
          course,
        });
      } catch (error) {
        console.error("Error saving Quiz:", error);
        res.status(500).json({ message: "Error saving Quiz", error });
      }
    });
    
    
    // Use this function to calculate Euclidean distance between two descriptors
  function calculateDistance(descriptor1, descriptor2) {
    return Math.sqrt(descriptor1.reduce((acc, val, i) => acc + Math.pow(val - descriptor2[i], 2), 0));
  }

  app.post('/addUser', async (req, res) => {
    const person = req.body;
    const { email, descriptor } = person;

    // Check if email already exists
    const emailQuery = { email: email };
    const existingUser = await usersCollection.findOne(emailQuery);
    if (existingUser) {
        return res.send({ message: 'User already exists', insertedId: null });
    }

    // Check if face descriptor matches any existing descriptors
    const tolerance = 0.4; // Adjust this as needed
    const allUsers = await usersCollection.find().toArray();

    const isDuplicate = allUsers.some(user => {
        if (user.descriptor) {
            const distance = calculateDistance(user.descriptor, descriptor);
            return distance < tolerance;
        }
        return false;
    });

    if (isDuplicate) {
        return res.send({ message: 'You are previously registered', insertedId: null });
    }

    // Save new user if no duplicate found
    const result = await usersCollection.insertOne(person);
    res.send(result);
  });

  app.post('/verifyFace', async (req, res) => {
    try {
      const { email, descriptor } = req.body;
      const emailQuery = { email: email };
      const userData = await usersCollection.findOne(emailQuery);
      const tolerance = 0.4;
  
      if (!userData || !userData.descriptor) {
        return res.status(404).json({ message: 'User data not found', match: null });
      }
  
      const distance = calculateDistance(userData.descriptor, descriptor);
      const isSimilarFace = distance < tolerance;
  
      if (isSimilarFace) {
        return res.json({ message: 'Student is attending exam', match: true });
      } else {
        return res.json({ message: 'Wrong person attending exam', match: null });
      }
    } catch (error) {
      console.error('Error verifying face:', error);
      res.status(500).json({ message: 'Server error', error: error.message });
    }
  });
  
  app.post('/addSubmission/:email', async (req, res) => {
    try {
      const { courseId, quizName, answers, score, cheatingDetected, examStatus } = req.body;
      const email = req.params.email;
  
      // Determine exam status: 'completed' (normal completion) or 'cheating_detected'
      const status = cheatingDetected ? 'cheating_detected' : (examStatus || 'completed');
  
      // Step 1: Check if the result already exists in 'allResults' and update or insert
      let result = await allResultCollection.findOne({ courseId, quizName, email });

    if (result) {
      // Update the existing document
      await allResultCollection.updateOne(
        { _id: result._id },
        { $set: { answers, score, examStatus: status, cheatingDetected: cheatingDetected || false, submittedAt: new Date() } }
      );
      result.examStatus = status;
      result.cheatingDetected = cheatingDetected || false;
    } else {
      // Insert a new document
      const newResult = { 
        courseId, 
        quizName, 
        answers, 
        score, 
        email, 
        examStatus: status,
        cheatingDetected: cheatingDetected || false,
        submittedAt: new Date()
      };
      const insertResult = await allResultCollection.insertOne(newResult);
      result = { ...newResult, _id: insertResult.insertedId };
    }

    // Step 2: Update the user's results field in 'userCollection'
    let user = await usersCollection.findOne({ email });

    if (!user) {
      // If user does not exist, create a new user with the result ID
      await usersCollection.insertOne({ email, results: [result._id] });
    } else {
      // Ensure the 'results' field exists
      if (!Array.isArray(user.results)) {
        user.results = [];
      }

      // Check if the result ID is already in the user's results
      if (!user.results.some(id => id.equals(result._id))) {
        await usersCollection.updateOne(
          { email },
          { $push: { results: result._id } }
        );
      }
    }

    
  
      // Send a success response with the result document
      res.status(200).json({ message: 'Result submitted successfully', result });
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: 'An error occurred', error });
    }
  });



  app.get(`/getUserFaceData/:email`,async(req,res)=>{
    const {email}=req.params;
    const emailQuery = { email: email };
    const existingUser = await usersCollection.findOne(emailQuery);
    res.send(existingUser)

  })

  app.post('/addCourse',async(req,res)=>{
    const result = await courseCollection.insertOne(req.body);
    res.send(result);
  })
    console.log("Pinged your deployment. You successfully connected to MongoDB!");
  } finally {
    
  }
}
run().catch(console.dir);


app.get('/', (req, res) => {
  res.send('Proctor X server is running...')
})

app.listen(port, () => {
  console.log(`Example app listening on port ${port}`)
})
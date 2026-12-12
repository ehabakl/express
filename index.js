// 1. What is the Node.js Event Loop?

// The Event Loop is a mechanism in Node.js that allows it to handle multiple tasks without 
// waiting for each task to finish. It checks if the call stack is empty and then moves waiting 
// callbacks to be executed. This helps Node.js handle asynchronous operations.

// 2. What is Libuv and What Role Does It Play in Node.js?

// Libuv is a library used by Node.js to handle asynchronous operations.
//  It manages the Event Loop and Thread Pool, and helps Node.js deal with tasks like file operations,
//  timers, and networking without blocking the main thread.

// 3. How Does Node.js Handle Asynchronous Operations Under the Hood?

// When Node.js starts an asynchronous operation, it doesn't wait for it to finish. 
// Instead, it continues executing other code. When the operation is completed, 
// its callback is placed in a queue to be executed later by the Event Loop.

// 4. What is the Difference Between the Call Stack, Event Queue, and Event Loop in Node.js?
// - Call Stack: Where JavaScript code is executed, one function at a time.
// - Event Queue: Where callbacks wait until they are ready to be executed.
// - Event Loop: Checks the Call Stack and moves callbacks from the queues to the Call Stack when it is ready.
// 5. What is the Node.js Thread Pool and How to Set the Thread Pool Size?

// The Thread Pool is a group of background threads used by Node.js to handle some tasks, such as file system operations, DNS lookups, and certain encryption tasks. By default, it has 4 threads.

// We can change its size using the UV_THREADPOOL_SIZE environment variable before starting Node.js.


const express = require("express");
const { readFile } = require("node:fs");
const fs = require("node:fs/promises");
const { constants } = require("node:module");
const { json } = require("node:stream/consumers");

const app = express();

app.use(express.json());

app.post("/user", (req, res) => {

    const user = req.body;

    fs.readFile("./users.json", "utf8", (err, data) => {

        if (err) {
            return res.status(500).send("Error reading file");
        }

        const users = JSON.parse(data);
        if(users.find( usr => usr.email == user.email)){
            console.log('user email found')
            return res.status(401).send("email already exist")

        }
        // for(i=0 ; i < users.length ; i++){
        //     if(users[i].email == user.email){
        //         return res.status(401).send("email already exist")
        //     }
        // }

        users.push(user);

        fs.writeFile("./users.json", JSON.stringify(users, null, 2), (err) => {

            if (err) {
                return res.status(500).send("Error saving user");
            }

            res.status(200).send("User saved successfully");

        });

    });

});
app.patch("/user/:id", async (req, res) => {

    try {
        // 1. Get the ID from params
        const id = Number(req.params.id);

        // 2. Read the JSON file
        const data = await fs.readFile("./users.json");

        const users = JSON.parse(data);

        // 3. Find the user
        const user = users.find(u => u.id === id);

        if (!user) {
            return res.status(404).send("User not found");
        }

        // 4. Update the user's properties
        const { name, age, email } = req.body;

        if (name !== undefined) user.name = name;
        if (age !== undefined) user.age = age;
        if (email !== undefined) user.email = email;

        // 5. Save the updated users
        await fs.writeFile("./users.json", JSON.stringify(users, null, 2));

        res.status(200).json({
            message: "User updated successfully",
            user: user
        });

    } catch (err) {
        res.status(500).send("Server error");
    }

});

app.delete("/user{/:id}", async (req, res) => {

    try {

        // 1. Get ID from params or request body
        const id = req.params.id || req.body.id;

        if (!id) {
            return res.status(400).send("User ID is required");
        }

        // 2. Read users.json
        const data = await fs.readFile("./users.json", "utf8");

        const users = JSON.parse(data);

        // 3. Find user index
        const userIndex = users.findIndex(user => user.id == id);

        if (userIndex === -1) {
            return res.status(404).send("User not found");
        }

        // 4. Delete user
        users.splice(userIndex, 1);

        // 5. Save updated users to file
        await fs.writeFile("./users.json", JSON.stringify(users, null, 2));

        res.status(200).json({
            message: "User deleted successfully"
        });

    } catch (err) {
        res.status(500).send("Server error");
    }

});

app.get("/user/getByName", async (req, res) => {

    try {

        // 1. Get name from query parameter
        const name = req.query.name;

        if (!name) {
            return res.status(400).send("Name is required");
        }

        // 2. Read users.json
        const data = await fs.readFile("./users.json", "utf8");

        const users = JSON.parse(data);

        // 3. Find user by name
        const user = users.find(u => u.name.toLowerCase() === name.toLowerCase());

        // 4. Check if user exists
        if (!user) {
            return res.status(404).send("User not found");
        }

        // 5. Return user
        res.status(200).json({
            message: "User found successfully",
            user: user
        });

    } catch (err) {
        res.status(500).send("Server error");
    }

});

app.get("/user", async(req,res) =>{
    try {
        const data = await fs.readFile("./users.json" , "utf-8")
        const users = JSON.parse(data)
        res.status(200).json({
            users: users
        });

    } catch (error) {
        res.status(500).send("Server error");
    }
})

app.get("/user/filter" , async (req , res) => {


    try {
    const minAge = req.body.age
    const data =  await  fs.readFile("./users.json" , "utf-8")
    const users = JSON.parse(data)
    const usersMatchMinAge = users.filter((usrs) => usrs.age < minAge )
    console.log()

    res.status(200).json({
        usersMatchMinAge: usersMatchMinAge
    })

    } catch (error) {
        
    }
    
})

app.get("/user/:id" , async (req ,res) => {

    try {
        const id = Number(req.params.id);
        const data = await fs.readFile("./users.json" , "utf-8")
        const users = JSON.parse(data)
        const userFound = users.find((usr) => usr.id == id)

        if(!userFound){
            return res.status(400).json({
              userFound :   "user not found"
            })
        }
        res.status(200).json({
            userFound:  userFound
        })
    } 
    catch (error) {
       console.log(error)
    }
})



app.listen(3000, () => {
    console.log("Server running on port 3000");
});


//bonus
var longestCommonPrefix = function(strs) {

    // Step 1: Find the shortest string
    let shortestString = strs[0];

    for (let j = 1; j < strs.length; j++) {
        if (strs[j].length < shortestString.length) {
            shortestString = strs[j];
        }
    }

    // Step 2: Check whether all strings start with it
    for (let i = 0; i < strs.length; i++) {

        while (!strs[i].startsWith(shortestString)) {

            // Remove the last character
            shortestString = shortestString.slice(0, -1);

            // No common prefix
            if (shortestString === "") {
                return "there is no prefix";
            }
        }
    }

    // Step 3: Return the common prefix
    return shortestString;
};


console.log(longestCommonPrefix(["flower", "flow", "floght" ])); 
// "fl"

console.log(longestCommonPrefix(["dog", "racecar", "car"])); 
// ""

const axios = require('axios');
const Task = require('../Models/TaskModel');

// ✅ Create Task: frontend -> express -> save in mongo -> async call to Flask
const createTask = async (req, res) => {
    try {
        const { user_input } = req.body;
        if (!user_input) {
            return res.status(400).json({ error: "Missing 'user_input' field" });
        }

        // Step 1: Save task immediately in MongoDB with pending status
        const task = new Task({
            title: user_input,
            description: user_input,
            status: "pending"
        });
        await task.save();

        // Step 2: Call Flask asynchronously (do not block response)
        axios.post("http://127.0.0.1:5000/create-task", { user_input })
            .then(async (flaskRes) => {
                const flaskData = flaskRes.data;

                // Step 3: Update task in DB with actual data from Flask
                await Task.findByIdAndUpdate(task._id, {
                    ...flaskData,
                    status: flaskData.status || "pending"
                });

                // Step 4: If action is "remind" and notifyAfterMinutes exists, schedule completion
                if (flaskData.action === "remind" && flaskData.notifyAfterMinutes) {
                    setTimeout(async () => {
                        await Task.findByIdAndUpdate(task._id, { 
                            status: "completed", 
                            lastUpdated: new Date() 
                        });
                        console.log(`Task ${task._id} marked as completed`);
                    }, flaskData.notifyAfterMinutes * 60 * 1000); // convert minutes → ms
                }
            })
            .catch(err => console.error("❌ Error calling Flask API:", err.message));

        // Step 5: Respond immediately to frontend
        res.status(201).json(task);

    } catch (error) {
        console.error("❌ Error creating task:", error.message);
        res.status(500).json({ error: "Failed to create task" });
    }
}

// ✅ Get Tasks (with optional status filter)
const getTasks = async (req, res) => {
    try {
        const { status } = req.query; // optional query ?status=pending
        let filter = {};
        if (status) filter.status = status;

        const tasks = await Task.find(filter).sort({ lastUpdated: -1 }); // fixed typo: lastUpdates -> lastUpdated
        res.json(tasks);

    } catch (error) {
        console.error("❌ Error fetching tasks:", error.message);
        res.status(500).json({ error: "Failed to fetch tasks" });
    }
}

module.exports = { createTask, getTasks };

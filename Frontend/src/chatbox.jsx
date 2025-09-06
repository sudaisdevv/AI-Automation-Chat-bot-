import React, { useEffect, useState } from "react";
import axios from "axios";

function Chatbox() {
    const [userInput, setUserInput] = useState("");
    const [tasks, setTasks] = useState([]);
    const [prevTasks, setPrevTasks] = useState([]);
    const [loading, setLoading] = useState(false);
    const [toastMessage, setToastMessage] = useState("");

    const backendUrl = "http://localhost:3000/api/tasks";
    const audioSrc = "/new-notification-022-370046.mp3";

    // Unlock audio on first user interaction
    const unlockAudio = () => {
        const audio = new Audio(audioSrc);
        audio.play().then(() => {
            audio.pause();
            audio.currentTime = 0;
            console.log("🔊 Audio unlocked");
        }).catch(() => {
            console.log("⚠️ Audio still blocked until user interacts");
        });
    };

    // Show toast fallback
    const showToast = (message) => {
        setToastMessage(message);
        setTimeout(() => setToastMessage(""), 4000);
    };

    // Trigger notification + sound
    const notifyTaskCompletion = (task) => {
        const message = `Your task "${task.title}" is completed.`;

        if (!("Notification" in window)) {
            showToast(message);
        } else if (Notification.permission === "granted") {
            try {
                new Notification("✅ Task Completed!", {
                    body: message,
                    icon: "https://cdn-icons-png.flaticon.com/512/190/190411.png", // fallback icon
                });
            } catch (err) {
                console.warn("🔕 Notification failed:", err);
                showToast(message);
            }
        } else {
            console.warn("🔕 Notification not shown, permission =", Notification.permission);
            showToast(message);
        }

        const audio = new Audio(audioSrc);
        audio.play().catch(err => console.log("🎵 Audio play blocked:", err));
    };

    // Fetch tasks and compare status
    const fetchTasks = async () => {
        try {
            const response = await axios.get(backendUrl);
            const newTasks = response.data;

            // Compare with previous state BEFORE updating
            prevTasks.forEach((prevTask) => {
                const updatedTask = newTasks.find((t) => t._id === prevTask._id);
                if (updatedTask && prevTask.status === "pending" && updatedTask.status === "completed") {
                    console.log("🔔 Task just completed:", updatedTask.title);
                    notifyTaskCompletion(updatedTask);
                }
            });

            setTasks(newTasks);
            setPrevTasks(newTasks);
        } catch (error) {
            console.error("Error fetching tasks:", error);
        }
    };

    useEffect(() => {
        // Preload audio
        const preloadAudio = new Audio(audioSrc);
        preloadAudio.load();

        fetchTasks();
        const interval = setInterval(fetchTasks, 5000);
        return () => clearInterval(interval);
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!userInput) return;

        if ("Notification" in window && Notification.permission === "default") {
            const permission = await Notification.requestPermission();
            console.log("🔔 Permission set to:", permission);
        }

        unlockAudio();

        setLoading(true);
        try {
            const res = await axios.post(backendUrl, { user_input: userInput });
            console.log("Task created:", res.data);
            setUserInput("");
            fetchTasks();
        } catch (err) {
            console.error("Error creating task:", err);
            alert("Failed to create task: " + err.message);
        }
        setLoading(false);
    };

    return (
        <div className="p-8 font-sans bg-gray-50 min-h-screen text-black relative">
            <h1 className="text-3xl font-bold mb-6 text-blue-700">🚀 AI Reminder App</h1>

            <form onSubmit={handleSubmit} className="flex flex-wrap items-center gap-4 mb-6">
                <input
                    type="text"              
                    value={userInput}
                    onChange={(e) => setUserInput(e.target.value)}
                    placeholder="Enter your task"
                    className="flex-grow px-4 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 text-white"
                />
                <button
                    type="submit"
                    disabled={loading}
                    onClick={unlockAudio}
                    className={`px-6 py-2 rounded-md text-white font-medium transition ${
                        loading ? "bg-blue-300 cursor-not-allowed" : "bg-blue-600 hover:bg-blue-700"
                    }`}
                >
                    {loading ? "Creating..." : "Create Task"}
                </button>
            </form>

            <div className="overflow-x-auto">
                <table className="min-w-full bg-white border border-gray-200 shadow-sm rounded-md text-black">
                    <thead className="bg-gray-100">
                        <tr>
                            <th className="text-left px-4 py-2 border-b">Title</th>
                            <th className="text-left px-4 py-2 border-b">Description</th>
                            <th className="text-left px-4 py-2 border-b">Status</th>
                            <th className="text-left px-4 py-2 border-b">Last Updated</th>
                        </tr>
                    </thead>
                    <tbody>
                        {tasks.length === 0 ? (
                            <tr>
                                <td colSpan="4" className="text-center px-4 py-6 text-black">
                                    No tasks yet
                                </td>
                            </tr>
                        ) : (
                            tasks.map((task) => (
                                <tr key={task._id} className="hover:bg-gray-50">
                                    <td className="px-4 py-2 border-b">{task.title}</td>
                                    <td className="px-4 py-2 border-b">{task.description}</td>
                                    <td className={`px-4 py-2 border-b font-semibold ${
                                        task.status === "pending" ? "text-yellow-500" : "text-green-600"
                                    }`}>
                                        {task.status}
                                    </td>
                                    <td className="px-4 py-2 border-b">
                                        {new Date(task.lastUpdated).toLocaleString()}
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {/* Toast Notification */}
            {toastMessage && (
                <div className="fixed bottom-6 right-6 bg-blue-600 text-white px-4 py-2 rounded shadow-lg animate-fade-in">
                    {toastMessage}
                </div>
            )}
        </div>
    );
}

export default Chatbox;
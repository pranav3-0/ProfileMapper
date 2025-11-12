import express from "express";
import cors from "cors";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(cors());
app.use(express.json());

// File path for persistent storage
const PROFILES_FILE = path.join(__dirname, "data", "profiles.json");

// Ensure data directory exists
const dataDir = path.dirname(PROFILES_FILE);
if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
}

// Load profiles from file or use default
function loadProfiles() {
    try {
        if (fs.existsSync(PROFILES_FILE)) {
            const data = fs.readFileSync(PROFILES_FILE, "utf8");
            const parsed = JSON.parse(data);
            return Array.isArray(parsed) ? parsed : parsed.profiles || [];
        }
    } catch (error) {
        console.error("Error loading profiles:", error);
    }
    // Default profiles if file doesn't exist
    return [{
        id: 1,
        name: "Pranav Suryawanshi",
        description: "Frontend Developer passionate about maps & data.",
        photo: "https://via.placeholder.com/150",
        latitude: 19.076,
        longitude: 72.8777,
        address: "Mumbai, Maharashtra, India",
        contact: "pranav@example.com",
        interests: ["Web Development", "Maps", "Data Visualization", "React"]
    },
    {
        id: 2,
        name: "Aarav Mehta",
        description: "UI/UX designer who loves React.",
        photo: "https://via.placeholder.com/150",
        latitude: 28.6139,
        longitude: 77.209,
        address: "New Delhi, India",
        contact: "aarav@example.com",
        interests: ["UI/UX Design", "React", "Figma", "User Research"]
    }];
}

// Save profiles to file
function saveProfiles() {
    try {
        fs.writeFileSync(PROFILES_FILE, JSON.stringify(profiles, null, 2), "utf8");
        console.log("✅ Profiles saved to file");
    } catch (error) {
        console.error("Error saving profiles:", error);
    }
}

// Load profiles on startup
let profiles = loadProfiles();
console.log(`✅ Loaded ${profiles.length} profiles from storage`);

// Function to read API key from .enc file
function getApiKey() {
    try {
        // Try multiple possible locations for the .enc file
        const possiblePaths = [
            path.join(__dirname, ".enc"),
            path.join(__dirname, "api.enc"),
            path.join(__dirname, "google-maps-api.enc"),
            path.join(process.cwd(), ".enc"),
            path.join(process.cwd(), "api.enc"),
            path.join(process.cwd(), "google-maps-api.enc"),
        ];

        for (const filePath of possiblePaths) {
            if (fs.existsSync(filePath)) {
                const content = fs.readFileSync(filePath, "utf8");
                // Remove comments (lines starting with #) and get the first non-empty line
                const lines = content.split('\n').map(line => line.trim()).filter(line => line && !line.startsWith('#'));
                if (lines.length > 0) {
                    const apiKey = lines[0];
                    if (apiKey) {
                        console.log(`✅ API key loaded from: ${filePath}`);
                        return apiKey;
                    }
                }
            }
        }
        console.error("❌ API key not found. Please create a .enc file in the project root with your Google Maps API key.");
        return null;
    } catch (error) {
        console.error("Error reading API key:", error);
        return null;
    }
}

// Test endpoint to verify server is running
app.get("/api/test", (req, res) => {
    res.json({ message: "Server is running!", timestamp: new Date().toISOString() });
});

// Route to get API key
app.get("/api/google-maps-key", (req, res) => {
    console.log("API key request received");
    const apiKey = getApiKey();
    if (apiKey) {
        console.log("API key found, sending response");
        res.json({ apiKey });
    } else {
        console.log("API key not found");
        res.status(404).json({ error: "API key not found. Please ensure .enc file exists with your Google Maps API key." });
    }
});

// Geocoding endpoint (server-side to avoid CORS issues)
app.get("/api/geocode", async (req, res) => {
    try {
        const { address } = req.query;
        
        if (!address) {
            return res.status(400).json({ error: "Address parameter is required" });
        }

        const apiKey = getApiKey();
        if (!apiKey) {
            return res.status(500).json({ error: "Google Maps API key not configured" });
        }

        const geocodeUrl = `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(address)}&key=${apiKey}`;
        
        console.log("Geocoding address:", address);
        const response = await fetch(geocodeUrl);
        const data = await response.json();

        if (data.status === "OK" && data.results && data.results.length > 0) {
            const location = data.results[0].geometry.location;
            res.json({
                success: true,
                latitude: location.lat,
                longitude: location.lng,
                formattedAddress: data.results[0].formatted_address
            });
        } else if (data.status === "ZERO_RESULTS") {
            res.status(404).json({ error: `No results found for address: "${address}". Please try a more specific address.` });
        } else if (data.status === "REQUEST_DENIED") {
            res.status(403).json({ error: "Geocoding API request denied. Please ensure the Geocoding API is enabled in your Google Cloud Console and the API key has proper permissions." });
        } else if (data.status === "OVER_QUERY_LIMIT") {
            res.status(429).json({ error: "Geocoding API quota exceeded. Please try again later." });
        } else {
            res.status(400).json({ 
                error: data.error_message || `Geocoding failed with status: ${data.status}` 
            });
        }
    } catch (error) {
        console.error("Geocoding error:", error);
        res.status(500).json({ error: "Internal server error during geocoding" });
    }
});

// Routes
app.get("/profiles", (req, res) => {
    res.json(profiles);
});

app.get("/profiles/:id", (req, res) => {
    const id = parseInt(req.params.id);
    const profile = profiles.find(p => p.id === id);
    if (profile) {
        res.json(profile);
    } else {
        res.status(404).json({ error: "Profile not found" });
    }
});

// Create a new profile
app.post("/profiles", (req, res) => {
    const newProfile = {
        id: profiles.length > 0 ? Math.max(...profiles.map(p => p.id)) + 1 : 1,
        ...req.body
    };
    profiles.push(newProfile);
    saveProfiles();
    res.status(201).json(newProfile);
});

// Update a profile
app.put("/profiles/:id", (req, res) => {
    const id = parseInt(req.params.id);
    const index = profiles.findIndex(p => p.id === id);
    if (index !== -1) {
        profiles[index] = { ...profiles[index], ...req.body, id };
        saveProfiles();
        res.json(profiles[index]);
    } else {
        res.status(404).json({ error: "Profile not found" });
    }
});

// Delete a profile
app.delete("/profiles/:id", (req, res) => {
    const id = parseInt(req.params.id);
    const index = profiles.findIndex(p => p.id === id);
    if (index !== -1) {
        profiles.splice(index, 1);
        saveProfiles();
        res.json({ message: "Profile deleted successfully" });
    } else {
        res.status(404).json({ error: "Profile not found" });
    }
});

app.listen(4000, () => console.log("✅ Server running on http://localhost:4000"));
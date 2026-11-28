// ========================================
// DRESSAURA BACKEND
// ========================================

// ENVIRONMENT VARIABLES
require("dotenv").config();

// IMPORTS
const express = require("express");
const cors = require("cors");
const multer = require("multer");
const path = require("path");

const { GoogleGenAI } = require("@google/genai");

// DATABASE
const db = require("./database/db");

// EXPRESS APP
const app = express();

const PORT = process.env.PORT || 5000;

// MULTER CONFIGURATION
const upload = multer({
    storage: multer.memoryStorage()
});

// ========================================
// MIDDLEWARE
// ========================================

app.use(cors());

app.use(express.json({
    limit: "10mb"
}));

app.use(express.urlencoded({
    extended: true,
    limit: "10mb"
}));

// ========================================
// GEMINI AI SETUP
// ========================================

const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY
});

// ========================================
// HOME / SERVER TEST
// ========================================

app.get("/", (req, res) => {
    res.json({
        success: true,
        message: "Dressaura Backend is Running!"
    });
});
// ========================================
// VIRTUAL TRY-ON API
// ========================================

app.post(
    "/api/tryon",
    upload.fields([
        { name: "person" },
        { name: "garment" }
    ]),
    async (req, res) => {

        try {
            // Connect to Hugging Face model
            const { Client, handle_file } =
                await import("@gradio/client");

            const client = await Client.connect(
                "yisol/IDM-VTON",
                {
                    hf_token: process.env.HF_TOKEN
                }
            );

            // Get uploaded images
            if (
                !req.files ||
                !req.files.person ||
                !req.files.garment
            ) {
                return res.status(400).json({
                    success: false,
                    error: "Please upload both person and garment images."
                });
            }

            const personFile = req.files.person[0];
            const garmentFile = req.files.garment[0];

            // Send images to AI model
            const result = await client.predict("/tryon", {
                dict: {
                    background: handle_file(
                        new Blob(
                            [personFile.buffer],
                            { type: personFile.mimetype }
                        )
                    ),
                    layers: [],
                    composite: null
                },

                garm_img: handle_file(
                    new Blob(
                        [garmentFile.buffer],
                        { type: garmentFile.mimetype }
                    )
                ),

                garment_des: req.body.description || "a garment",
                is_checked: true,
                is_checked_crop: false,
                denoise_steps: 30,
                seed: 42
            });

            console.log(
                "TRY-ON RESULT:",
                JSON.stringify(result.data, null, 2)
            );

            const first = result.data[0];

            const imageUrl =
                first?.url || first?.path || first;

            if (!imageUrl || typeof imageUrl !== "string") {
                return res.status(500).json({
                    success: false,
                    error: "The model returned no image."
                });
            }

            res.json({
                success: true,
                imageUrl
            });

        } catch (error) {

            console.error("TRY-ON ERROR:", error);

            res.status(500).json({
                success: false,
                error: "Try-on failed: " + error.message
            });
        }
    }
);
// ========================================
// SIGNUP API
// ========================================

app.post("/api/signup", async (req, res) => {

    const { name, email, password } = req.body;

    if (!name || !email || !password) {
        return res.status(400).json({
            success: false,
            message: "Please fill all required fields."
        });
    }

    try {

        // Check whether email already exists
        const existingUser = await db.query(
            "SELECT id FROM users WHERE email = $1",
            [email]
        );

        if (existingUser.rows.length > 0) {
            return res.status(409).json({
                success: false,
                message: "An account with this email already exists."
            });
        }

        // Create new account
        const result = await db.query(
            `INSERT INTO users (name, email, password)
             VALUES ($1, $2, $3)
             RETURNING id`,
            [name, email, password]
        );

        res.status(201).json({
            success: true,
            message: "Account created successfully!",
            userId: result.rows[0].id
        });

    } catch (error) {

        console.error("Signup error:", error);

        res.status(500).json({
            success: false,
            message: "Could not create account."
        });
    }
});


// ========================================
// LOGIN API
// ========================================

app.post("/api/login", async (req, res) => {

    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({
            success: false,
            message: "Please enter your email and password."
        });
    }

    try {

        // Find matching user
        const result = await db.query(
            `SELECT id, name, email
             FROM users
             WHERE email = $1 AND password = $2`,
            [email, password]
        );

        const user = result.rows[0];

        if (!user) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password."
            });
        }

        res.json({
            success: true,
            message: "Login successful!",
            user: user
        });

    } catch (error) {

        console.error("Login error:", error);

        res.status(500).json({
            success: false,
            message: "Could not log in."
        });
    }
});
// ========================================
// ADD CLOTHING TO WARDROBE
// ========================================

app.post("/api/wardrobe", async (req, res) => {

    const {
        userId,
        image,
        category,
        occasion,
        time
    } = req.body;

    if (!userId || !image) {
        return res.status(400).json({
            success: false,
            message: "User and clothing image are required."
        });
    }

    try {

        // Check user
        const user = await db.query(
            "SELECT id FROM users WHERE id = $1",
            [userId]
        );

        if (user.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: "User not found."
            });
        }

        // Save clothing
        const result = await db.query(
            `INSERT INTO wardrobe
            (user_id, image, category, occasion, time)
            VALUES ($1, $2, $3, $4, $5)
            RETURNING id`,
            [
                userId,
                image,
                category || null,
                occasion || null,
                time || null
            ]
        );

        res.status(201).json({
            success: true,
            message: "Clothing added to your wardrobe successfully!",
            wardrobeId: result.rows[0].id
        });

    } catch (error) {

        console.error("Wardrobe save error:", error);

        res.status(500).json({
            success: false,
            message: "Could not save clothing to wardrobe."
        });
    }
});


// ========================================
// GET USER'S WARDROBE
// ========================================

app.get("/api/wardrobe/:userId", async (req, res) => {

    const userId = req.params.userId;

    try {

        const result = await db.query(
            `SELECT
                id,
                image,
                category,
                occasion,
                time,
                created_at
             FROM wardrobe
             WHERE user_id = $1
             ORDER BY created_at DESC`,
            [userId]
        );

        res.json({
            success: true,
            wardrobe: result.rows
        });

    } catch (error) {

        console.error("Wardrobe fetch error:", error);

        res.status(500).json({
            success: false,
            message: "Could not load wardrobe."
        });
    }
});


// ========================================
// TEST WARDROBE DATABASE
// ========================================

app.get("/api/test-wardrobe", async (req, res) => {

    try {

        const result = await db.query(
            `SELECT id, user_id, category, created_at
             FROM wardrobe
             ORDER BY created_at DESC`
        );

        console.log(
            "Database wardrobe records:",
            result.rows
        );

        res.json({
            success: true,
            total: result.rows.length,
            items: result.rows
        });

    } catch (error) {

        console.error("Database test error:", error);

        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});


// ========================================
// DELETE OUTFIT FROM WARDROBE
// ========================================

app.delete("/api/wardrobe/:id", async (req, res) => {

    const outfitId = req.params.id;
    const userId = req.query.userId;

    if (!userId) {
        return res.status(400).json({
            success: false,
            message: "User ID is required."
        });
    }

    try {

        const result = await db.query(
            `DELETE FROM wardrobe
             WHERE id = $1 AND user_id = $2`,
            [outfitId, userId]
        );

        if (result.rowCount === 0) {
            return res.status(404).json({
                success: false,
                message: "Outfit not found."
            });
        }

        res.json({
            success: true,
            message: "Outfit deleted successfully!"
        });

    } catch (error) {

        console.error("Delete outfit error:", error);

        res.status(500).json({
            success: false,
            message: "Could not delete outfit."
        });
    }
});
// ========================================
// TEST GEMINI CONNECTION
// ========================================

app.get("/api/test-gemini", async (req, res) => {

    try {

        console.log("Testing Gemini connection...");

        const response = await ai.models.generateContent({
            model: "gemini-3.5-flash-lite",
            contents: "Reply with exactly: Dressaura Gemini connection successful."
        });

        res.json({
            success: true,
            message: response.text
        });

    } catch (error) {

        console.error("Gemini Error:", error);

        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});


// ========================================
// AI OUTFIT ANALYSIS - GEMINI
// ========================================

// ==========================================
// DRESSAURA — AI OUTFIT ANALYSIS
// ==========================================

app.post("/api/analyze", async (req, res) => {

    try {

        const {
            image,
            category,
            skinTone,
            time,
            occasion,
            style
        } = req.body;


        // 1. VALIDATE IMAGE

        if (!image) {

            return res.status(400).json({
                success: false,
                message: "Please upload an outfit image."
            });

        }


        // 2. EXTRACT IMAGE DATA

        const matches = image.match(
            /^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/
        );

        if (!matches) {

            return res.status(400).json({
                success: false,
                message: "Invalid image format."
            });

        }

        const mimeType = matches[1];
        const base64Image = matches[2];


        // 3. CREATE AI PROMPT

        const prompt = `
You are Dressaura, an expert AI fashion stylist.

Analyze the uploaded clothing item carefully.

USER PREFERENCES:

Category: ${category || "Not specified"}
Skin Tone: ${skinTone || "Not specified"}
Time: ${time || "Not specified"}
Occasion: ${occasion || "Not specified"}
Preferred Style: ${style || "Not specified"}

IMPORTANT INSTRUCTIONS:

1. Examine the actual clothing visible in the image.
2. Give an honest and realistic fashion assessment.
3. Consider color coordination, design, fit (only if visible), fabric appearance and styling.
4. Consider the user's skin tone and selected occasion where relevant.
5. Do not invent clothing details that cannot be seen.
6. Do not give generic praise.
7. Provide a clear overall verdict.
8. If the image is unclear, mention that limitation.

RETURN ONLY VALID JSON.

Use exactly this structure:

{
  "verdict": "Overall outfit verdict in 2-3 sentences",
  "rating": "A score out of 10",
  "why": "Detailed explanation of the outfit analysis",
  "bestFor": [
    "Suitable occasion 1",
    "Suitable occasion 2",
    "Suitable occasion 3"
  ],
  "notFor": [
    "Less suitable occasion 1",
    "Less suitable occasion 2"
  ],
  "suggestions": [
    "Practical styling suggestion 1",
    "Practical styling suggestion 2",
    "Practical styling suggestion 3"
  ]
}
`;


        // 4. SEND IMAGE TO GEMINI

        const response = await ai.models.generateContent({

            model: "gemini-3.5-flash-lite",

            contents: [

                {
                    inlineData: {
                        mimeType: mimeType,
                        data: base64Image
                    }
                },

                {
                    text: prompt
                }

            ]

        });


        // 5. EXTRACT AI RESPONSE

        let resultText = response.text;

        if (!resultText) {

            throw new Error("Gemini returned an empty response.");

        }

        resultText = resultText.trim();


        // Remove Markdown code fences if present

        resultText = resultText
            .replace(/^```json\s*/i, "")
            .replace(/^```\s*/i, "")
            .replace(/\s*```$/, "");


        // 6. CONVERT RESPONSE INTO JSON

        const result = JSON.parse(resultText);


        // 7. VALIDATE REQUIRED FIELDS

        if (
            !result.verdict ||
            !result.why ||
            !Array.isArray(result.bestFor) ||
            !Array.isArray(result.notFor) ||
            !Array.isArray(result.suggestions)
        ) {

            throw new Error("Gemini returned an incomplete analysis.");

        }


        // 8. SEND RESULT TO FRONTEND

        res.json({

            success: true,

            result: result

        });


    } catch (error) {

        console.error("DRESSAURA AI ANALYSIS ERROR:", error);

        res.status(500).json({

            success: false,

            message: "Dressaura could not analyze this outfit.",

            error: error.message

        });

    }

});
app.post("/api/ask", async (req, res) => {

    const {
        question,
        image,
        category,
        skinTone,
        time,
        occasion,
        style
    } = req.body;

    if (!question) {
        return res.status(400).json({
            success: false,
            message: "Please enter a question."
        });
    }

    if (!image) {
        return res.status(400).json({
            success: false,
            message: "No outfit image was provided."
        });
    }

    try {

        console.log("Dressaura question:", question);

        // Extract image
        const matches = image.match(
            /^data:(.+);base64,(.+)$/
        );

        if (!matches) {
            return res.status(400).json({
                success: false,
                message: "Invalid image format."
            });
        }

        const mimeType = matches[1];
        const base64Image = matches[2];

        // Dressaura chat prompt
        const prompt = `
You are Dressaura, an AI fashion stylist.

The user is asking a follow-up question about
the outfit shown in the uploaded image.

USER'S QUESTION:

${question}

OUTFIT INFORMATION:

Category:
${category || "Not provided"}

Skin tone / undertone:
${skinTone || "Not provided"}

Time:
${time || "Not provided"}

Occasion:
${occasion || "Not provided"}

Preferred style:
${style || "Not provided"}

INSTRUCTIONS:

- Answer specifically about the uploaded outfit.
- Consider the occasion and time.
- Consider the user's preferred style.
- Give practical fashion advice.
- Be honest if something may not work.
- Suggest alternatives when useful.
- Keep the answer conversational and concise.
- Do not judge attractiveness.
- Do not judge body shape.
- Do not give percentage scores.
- Return only the natural-language answer.
`;

        // Send image and question to Gemini
        const response = await ai.models.generateContent({

            model: "gemini-3.5-flash-lite",

            contents: [
                {
                    inlineData: {
                        mimeType: mimeType,
                        data: base64Image
                    }
                },
                {
                    text: prompt
                }
            ]
        });

        // Get answer
        const answer = response.text.trim();

        console.log("Dressaura answer:", answer);

        res.json({
            success: true,
            answer: answer
        });

    } catch (error) {

        console.error("Dressaura chat error:", error);

        res.status(500).json({
            success: false,
            message: "Dressaura could not answer right now.",
            error: error.message
        });
    }
});
// ========================================
// INITIALIZE NEON DATABASE
// ========================================

async function startServer() {

    try {

        console.log("Connecting to Neon database...");

        // Create database tables if they don't exist
        await db.init();

        console.log("Neon database connected successfully!");

        // Start Express server
        app.listen(PORT, () => {

            console.log(
                `Dressaura Backend running on port ${PORT}`
            );

        });

    } catch (error) {

        console.error(
            "Failed to start Dressaura:",
            error
        );

        process.exit(1);
    }
}

// ========================================
// START APPLICATION
// ========================================

startServer();
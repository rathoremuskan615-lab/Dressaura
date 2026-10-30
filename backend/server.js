require("dotenv").config();

const { GoogleGenAI } = require("@google/genai");
const express = require("express");
const cors = require("cors");

const db = require("./database/db");

const app = express();

const PORT = 5000;


// ========================================
// GEMINI SETUP
// ========================================

const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY
});


// ========================================
// MIDDLEWARE
// ========================================

app.use(cors());

app.use(
    express.json({
        limit: "10mb"
    })
);


// ========================================
// HOME / SERVER TEST
// ========================================

app.get("/", (req, res) => {

    res.json({
        message: "Dressaura Backend is Running!"
    });

});


// ========================================
// SIGNUP
// ========================================

app.post("/api/signup", (req, res) => {

    const {
        name,
        email,
        password
    } = req.body;


    if (!name || !email || !password) {

        return res.status(400).json({
            message: "Please fill all required fields."
        });

    }


    try {

        const existingUser = db
            .prepare(
                "SELECT id FROM users WHERE email = ?"
            )
            .get(email);


        if (existingUser) {

            return res.status(409).json({
                message:
                    "An account with this email already exists."
            });

        }


        const result = db
            .prepare(`
                INSERT INTO users
                (
                    name,
                    email,
                    password
                )
                VALUES (?, ?, ?)
            `)
            .run(
                name,
                email,
                password
            );


        res.status(201).json({

            success: true,

            message:
                "Account created successfully!",

            userId:
                result.lastInsertRowid

        });


    } catch (error) {

        console.error(
            "Signup error:",
            error
        );


        res.status(500).json({

            message:
                "Could not create account."

        });

    }

});


// ========================================
// LOGIN
// ========================================

app.post("/api/login", (req, res) => {

    const {
        email,
        password
    } = req.body;


    if (!email || !password) {

        return res.status(400).json({

            message:
                "Please enter your email and password."

        });

    }


    try {

        const user = db
            .prepare(`
                SELECT
                    id,
                    name,
                    email
                FROM users
                WHERE email = ?
                AND password = ?
            `)
            .get(
                email,
                password
            );


        if (!user) {

            return res.status(401).json({

                message:
                    "Invalid email or password."

            });

        }


        res.json({

            success: true,

            message:
                "Login successful!",

            user: user

        });


    } catch (error) {

        console.error(
            "Login error:",
            error
        );


        res.status(500).json({

            message:
                "Could not log in."

        });

    }

});


// ========================================
// ADD CLOTHING TO WARDROBE
// ========================================

app.post("/api/wardrobe", (req, res) => {

    const {
        userId,
        image,
        category,
        occasion,
        time
    } = req.body;


    if (!userId || !image) {

        return res.status(400).json({

            message:
                "User and clothing image are required."

        });

    }


    try {

        const user = db
            .prepare(
                "SELECT id FROM users WHERE id = ?"
            )
            .get(userId);


        if (!user) {

            return res.status(404).json({

                message:
                    "User not found."

            });

        }


        const result = db
            .prepare(`
                INSERT INTO wardrobe
                (
                    user_id,
                    image,
                    category,
                    occasion,
                    time
                )
                VALUES (?, ?, ?, ?, ?)
            `)
            .run(

                userId,

                image,

                category || null,

                occasion || null,

                time || null

            );


        res.status(201).json({

            success: true,

            message:
                "Clothing added to your wardrobe successfully!",

            wardrobeId:
                result.lastInsertRowid

        });


    } catch (error) {

        console.error(
            "Wardrobe save error:",
            error
        );


        res.status(500).json({

            message:
                "Could not save clothing to wardrobe."

        });

    }

});


// ========================================
// GET USER'S WARDROBE
// ========================================

app.get(
    "/api/wardrobe/:userId",
    (req, res) => {

        const userId =
            req.params.userId;


        try {

            const wardrobe = db
                .prepare(`
                    SELECT
                        id,
                        image,
                        category,
                        occasion,
                        time,
                        created_at
                    FROM wardrobe
                    WHERE user_id = ?
                    ORDER BY created_at DESC
                `)
                .all(userId);


            res.json({

                success: true,

                wardrobe:
                    wardrobe

            });


        } catch (error) {

            console.error(
                "Wardrobe fetch error:",
                error
            );


            res.status(500).json({

                message:
                    "Could not load wardrobe."

            });

        }

    }
);


// ========================================
// TEST GEMINI CONNECTION
// ========================================

app.get(
    "/api/test-gemini",
    async (req, res) => {

        try {

            console.log(
                "Testing Gemini connection..."
            );


            const response =
                await ai.models.generateContent({

                    model:
                        "gemini-3.5-flash-lite",

                    contents:
                        "Reply with exactly: Dressaura Gemini connection successful."

                });


            res.json({

                success: true,

                message:
                    response.text

            });


        } catch (error) {

            console.error(
                "Gemini Error:",
                error
            );


            res.status(500).json({

                success: false,

                error:
                    error.message

            });

        }

    }
);


// ========================================
// AI OUTFIT ANALYSIS - GEMINI
// ========================================

app.post(
    "/api/analyze",
    async (req, res) => {

        const {
            image,
            category,
            skinTone,
            time,
            occasion,
            style
        } = req.body;


        // ----------------------------------------
        // CHECK IMAGE
        // ----------------------------------------

        if (!image) {

            return res.status(400).json({

                success: false,

                message:
                    "No image received"

            });

        }


        try {

            console.log(
                "Sending outfit to Gemini..."
            );


            // ----------------------------------------
            // EXTRACT IMAGE INFORMATION
            // ----------------------------------------

            const matches =
                image.match(
                    /^data:(.+);base64,(.+)$/
                );


            if (!matches) {

                return res.status(400).json({

                    success: false,

                    message:
                        "Invalid image format"

                });

            }


            const mimeType =
                matches[1];

            const base64Image =
                matches[2];


            // ----------------------------------------
            // GEMINI PROMPT
            // ----------------------------------------

            const prompt = `

You are Dressaura, an AI fashion stylist.

Analyze the uploaded clothing/outfit image and provide practical,
honest styling advice.

User information:

Skin tone / undertone:
${skinTone || "Not provided"}

Time:
${time || "Not provided"}

Occasion:
${occasion || "Not provided"}

Preferred style:
${style || "Not provided"}

Clothing category:
${category || "Not provided"}


Analyze:

1. Whether the outfit is suitable for the selected occasion.
2. Whether the colors work well together.
3. Whether the outfit is appropriate for the selected time.
4. Whether it matches the selected style.
5. What could be improved.

Do not judge attractiveness.

Do not judge body shape.

Do not give a percentage score.

Return ONLY valid JSON.

Use exactly this structure:

{
    "verdict": "Short overall recommendation",
    "why": "Explain the reasoning in 2-4 sentences.",
    "bestFor": [
        "situation 1",
        "situation 2",
        "situation 3"
    ],
    "notFor": [
        "situation 1",
        "situation 2"
    ],
    "suggestions": [
        "styling suggestion 1",
        "styling suggestion 2",
        "styling suggestion 3"
    ]
}

`;


            // ----------------------------------------
            // SEND IMAGE + PROMPT TO GEMINI
            // ----------------------------------------

            const response =
                await ai.models.generateContent({

                    model:
                        "gemini-3.5-flash-lite",

                    contents: [

                        {
                            inlineData: {

                                mimeType:
                                    mimeType,

                                data:
                                    base64Image

                            }

                        },

                        {
                            text:
                                prompt
                        }

                    ]

                });


            // ----------------------------------------
            // GET GEMINI RESPONSE
            // ----------------------------------------

            let resultText =
                response.text.trim();


            console.log(
                "Gemini raw response:"
            );

            console.log(
                resultText
            );


            // ----------------------------------------
            // REMOVE MARKDOWN CODE FENCES
            // ----------------------------------------

            resultText =
                resultText
                    .replace(
                        /^```json\s*/i,
                        ""
                    )
                    .replace(
                        /^```\s*/i,
                        ""
                    )
                    .replace(
                        /\s*```$/i,
                        ""
                    )
                    .trim();


            // ----------------------------------------
            // CONVERT JSON TEXT
            // ----------------------------------------

            const result =
                JSON.parse(resultText);


            console.log(
                "Gemini outfit analysis successful"
            );


            // ----------------------------------------
            // SEND RESULT TO FRONTEND
            // ----------------------------------------

            res.json({

                success: true,

                result:
                    result

            });


        } catch (error) {

            console.error(
                "Gemini outfit analysis error:",
                error
            );


            res.status(500).json({

                success: false,

                message:
                    "Gemini could not analyze the outfit.",

                error:
                    error.message

            });

        }

    }
);


// ========================================
// ASK DRESSAURA - FOLLOW-UP AI CHAT
// ========================================

app.post(
    "/api/ask",
    async (req, res) => {

        const {
            question,
            image,
            category,
            skinTone,
            time,
            occasion,
            style
        } = req.body;


        // ----------------------------------------
        // CHECK QUESTION
        // ----------------------------------------

        if (!question) {

            return res.status(400).json({

                success: false,

                message:
                    "Please enter a question."

            });

        }


        // ----------------------------------------
        // CHECK IMAGE
        // ----------------------------------------

        if (!image) {

            return res.status(400).json({

                success: false,

                message:
                    "No outfit image was provided."

            });

        }


        try {

            console.log(
                "Dressaura question:",
                question
            );


            // ----------------------------------------
            // EXTRACT IMAGE
            // ----------------------------------------

            const matches =
                image.match(
                    /^data:(.+);base64,(.+)$/
                );


            if (!matches) {

                return res.status(400).json({

                    success: false,

                    message:
                        "Invalid image format."

                });

            }


            const mimeType =
                matches[1];

            const base64Image =
                matches[2];


            // ----------------------------------------
            // DRESSAURA CHAT PROMPT
            // ----------------------------------------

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


            // ----------------------------------------
            // SEND IMAGE + QUESTION TO GEMINI
            // ----------------------------------------

            const response =
                await ai.models.generateContent({

                    model:
                        "gemini-3.5-flash-lite",

                    contents: [

                        {
                            inlineData: {

                                mimeType:
                                    mimeType,

                                data:
                                    base64Image

                            }

                        },

                        {
                            text:
                                prompt

                        }

                    ]

                });


            // ----------------------------------------
            // GET ANSWER
            // ----------------------------------------

            const answer =
                response.text.trim();


            console.log(
                "Dressaura answer:",
                answer
            );


            // ----------------------------------------
            // SEND ANSWER TO FRONTEND
            // ----------------------------------------

            res.json({

                success: true,

                answer:
                    answer

            });


        } catch (error) {

            console.error(
                "Dressaura chat error:",
                error
            );


            res.status(500).json({

                success: false,

                message:
                    "Dressaura could not answer right now.",

                error:
                    error.message

            });

        }

    }
);


// ========================================
// START SERVER
// ========================================

app.listen(
    PORT,
    () => {

        console.log(
            `Dressaura Backend running at http://localhost:${PORT}`
        );

    }
);
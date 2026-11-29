// ========================================
// DRESSAURA — AI STYLE REPORT
// ========================================


// ========================================
// CONFIGURATION
// ========================================

const API = "https://dressaura-backend.onrender.com";


// ========================================
// GET DATA FROM LOCAL STORAGE
// ========================================

const image = localStorage.getItem("uploadedImage") || "";
const category = localStorage.getItem("category") || "";
const skinTone = localStorage.getItem("skinTone") || "";
const time = localStorage.getItem("time") || "";
const occasion = localStorage.getItem("occasion") || "";
const style = localStorage.getItem("style") || "";


// ========================================
// GET HTML ELEMENTS
// ========================================

const previewImage = document.getElementById("previewImage");
const verdict = document.getElementById("verdict");
const rating = document.getElementById("rating");
const why = document.getElementById("why");

const bestFor = document.getElementById("bestFor");
const notFor = document.getElementById("notFor");
const suggestions = document.getElementById("suggestions");

const saveButton = document.getElementById("save");

const chatInput = document.getElementById("chatInput");
const askButton = document.getElementById("askButton");
const chatMessages = document.getElementById("chatMessages");


// ========================================
// DISPLAY IMAGE
// ========================================

if (image && previewImage) {

    previewImage.src = image;

} else if (verdict) {

    verdict.textContent = "No outfit image was found.";

}


// ========================================
// HELPER: DISPLAY LIST
// ========================================

function displayList(element, items) {

    if (!element) return;

    element.replaceChildren();

    if (!Array.isArray(items) || items.length === 0) {

        const li = document.createElement("li");

        li.textContent = "No information available.";

        element.appendChild(li);

        return;
    }

    items.forEach(item => {

        const li = document.createElement("li");

        li.textContent = String(item);

        element.appendChild(li);

    });

}


// ========================================
// HELPER: READ BACKEND RESPONSE
// ========================================

async function readResponse(response) {

    const text = await response.text();

    let data;

    try {

        data = JSON.parse(text);

    } catch {

        throw new Error(
            "The backend returned an invalid response."
        );

    }

    if (!response.ok) {

        throw new Error(
            data.error ||
            data.message ||
            `Request failed with status ${response.status}`
        );

    }

    return data;

}


// ========================================
// ANALYZE OUTFIT WITH GEMINI
// ========================================

async function analyzeOutfit() {

    try {

        verdict.textContent =
            "Dressaura is analyzing your outfit...";

        why.textContent =
            "Please wait while Gemini analyzes your outfit.";

        if (rating) rating.textContent = "";

        displayList(bestFor, []);
        displayList(notFor, []);
        displayList(suggestions, []);


        // CHECK IMAGE

        if (!image || !image.startsWith("data:image/")) {

            throw new Error(
                "Uploaded outfit image is missing or invalid."
            );

        }


        // SEND REQUEST

        const response = await fetch(`${API}/api/analyze`, {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({

                image: image,
                category: category,
                skinTone: skinTone,
                time: time,
                occasion: occasion,
                style: style

            })

        });


        // GET RESPONSE

        const data = await readResponse(response);

        console.log("Dressaura Analysis Response:", data);


        if (!data.success || !data.result) {

            throw new Error(
                data.message || "AI analysis was unsuccessful."
            );

        }


        const result = data.result;


        // DISPLAY OVERALL VERDICT

        verdict.textContent =
            result.verdict || "No verdict received.";


        // DISPLAY RATING

        if (rating) {

            rating.textContent = result.rating
                ? `Style Rating: ${result.rating}`
                : "";

        }


        // DISPLAY EXPLANATION

        why.textContent =
            result.why || "No explanation received.";


        // DISPLAY SUITABLE OCCASIONS

        displayList(bestFor, result.bestFor);


        // DISPLAY UNSUITABLE OCCASIONS

        displayList(notFor, result.notFor);


        // DISPLAY SUGGESTIONS

        displayList(suggestions, result.suggestions);


        console.log("Dressaura AI Analysis Completed.");

    }

    catch (error) {

        console.error("AI Analysis Error:", error);

        verdict.textContent =
            "Unable to analyze your outfit.";

        why.textContent =
            error.message || "Something went wrong.";

    }

}


// ========================================
// START ANALYSIS
// ========================================

if (image) {

    analyzeOutfit();

} else {

    verdict.textContent = "No outfit image found.";

    why.textContent =
        "Please return to the upload page and select an outfit.";

}


// ========================================
// SAVE OUTFIT TO WARDROBE
// ========================================

if (saveButton) {

    saveButton.addEventListener("click", async function () {

        const userId = localStorage.getItem("userId");


        // CHECK LOGIN

        if (!userId) {

            alert("Please login before saving your outfit.");

            return;

        }


        // CHECK IMAGE AND CATEGORY

        if (!image || !category) {

            alert("Outfit image or category is missing.");

            return;

        }


        saveButton.disabled = true;

        saveButton.textContent = "Saving...";


        try {

            const response = await fetch(`${API}/api/wardrobe`, {

                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({

                    userId: userId,
                    image: image,
                    category: category,
                    occasion: occasion,
                    time: time

                })

            });


            const data = await readResponse(response);

            console.log("Wardrobe Save Response:", data);


            if (!data.success) {

                throw new Error(
                    data.message || "Unable to save outfit."
                );

            }


            alert("Outfit successfully saved to your wardrobe!");


            // CLEAR TEMPORARY OUTFIT DATA

            localStorage.removeItem("uploadedImage");

            localStorage.removeItem("category");


            // REDIRECT

            window.location.href = "wardrobe.html";


        }

        catch (error) {

            console.error("Save Outfit Error:", error);

            alert(error.message);

            saveButton.disabled = false;

            saveButton.innerHTML =
                "<span>♡</span> Save to Wardrobe";

        }

    });

}


// ========================================
// ADD CHAT MESSAGE
// ========================================

function addChatMessage(message, type) {

    if (!chatMessages) return;

    const messageDiv = document.createElement("div");

    messageDiv.classList.add(
        "chat-message",
        type === "user" ? "user-message" : "ai-message"
    );

    messageDiv.textContent = message;

    chatMessages.appendChild(messageDiv);

    chatMessages.scrollTop =
        chatMessages.scrollHeight;

}


// ========================================
// ASK DRESSAURA
// ========================================

async function askDressauraQuestion() {

    const question = chatInput.value.trim();

    if (!question) return;


    if (!image) {

        addChatMessage(
            "Please upload an outfit first.",
            "ai"
        );

        return;

    }


    addChatMessage(question, "user");

    chatInput.value = "";

    askButton.disabled = true;

    askButton.textContent = "Thinking...";


    try {

        const response = await fetch(`${API}/api/ask`, {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({

                question: question,
                image: image,
                category: category,
                skinTone: skinTone,
                time: time,
                occasion: occasion,
                style: style

            })

        });


        const data = await readResponse(response);

        console.log("Dressaura Chat Response:", data);


        if (!data.success) {

            throw new Error(
                data.message || "Unable to get an answer."
            );

        }


        addChatMessage(
            data.answer || "No answer received.",
            "ai"
        );

    }

    catch (error) {

        console.error("Chat Error:", error);

        addChatMessage(
            error.message,
            "ai"
        );

    }

    finally {

        askButton.disabled = false;

        askButton.textContent = "Ask";

        chatInput.focus();

    }

}


// ========================================
// CHAT BUTTON
// ========================================

if (askButton && chatInput) {

    askButton.addEventListener(
        "click",
        askDressauraQuestion
    );


    // ENTER KEY

    chatInput.addEventListener("keydown", function (event) {

        if (event.key === "Enter") {

            event.preventDefault();

            askDressauraQuestion();

        }

    });

}


// ========================================
// OPTIONAL VIRTUAL TRY-ON
// ========================================

const tryonButton = document.getElementById("tryonBtn");

if (tryonButton) {

    tryonButton.addEventListener("click", async function () {

        const person =
            document.getElementById("personPhoto")?.files[0];

        const garment =
            document.getElementById("garmentPhoto")?.files[0];

        const status =
            document.getElementById("tryonStatus");

        const resultImage =
            document.getElementById("tryonResult");


        if (!person || !garment) {

            if (status) {
                status.textContent =
                    "Please select both photos.";
            }

            return;

        }


        const formData = new FormData();

        formData.append("person", person);

        formData.append("garment", garment);


        try {

            tryonButton.disabled = true;

            if (resultImage) {
                resultImage.style.display = "none";
            }

            if (status) {
                status.textContent =
                    "Generating virtual try-on...";
            }


            const response = await fetch(`${API}/api/tryon`, {

                method: "POST",

                body: formData

            });


            const data = await readResponse(response);


            if (resultImage && data.imageUrl) {

                resultImage.src = data.imageUrl;

                resultImage.style.display = "block";

            }

            if (status) {
                status.textContent = "Virtual try-on completed!";
            }

        }

        catch (error) {

            console.error("Virtual Try-On Error:", error);

            if (status) {
                status.textContent = error.message;
            }

        }

        finally {

            tryonButton.disabled = false;

        }

    });

}


// ========================================
// CONNECTION MESSAGE
// ========================================

console.log(
    "Dressaura Style Report JavaScript Connected Successfully!"
);
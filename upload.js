/* =====================================================
   DRESSAURA — UPLOAD CLOTHES
   FIXED VERSION
===================================================== */


// ================= ELEMENTS =================

const imageUpload = document.getElementById("imageUpload");
const preview = document.getElementById("preview");
const uploadArea = document.getElementById("uploadArea");

const saveBtn = document.getElementById("saveBtn");
const styleBtn = document.getElementById("styleBtn");
const message = document.getElementById("message");

const categoryButtons = document.querySelectorAll(".category-btn");


// ================= INITIAL STATE =================

// Clear previous upload whenever a fresh upload page loads.

localStorage.removeItem("uploadedImage");
localStorage.removeItem("category");

let imageData = "";
let selectedCategory = "";


// ================= DISPLAY IMAGE =================

function displayImage(data) {

    imageData = data;

    preview.src = data;
    preview.style.display = "block";

    uploadArea.classList.add("has-image");

    // Preserve image for the next pages.
    localStorage.setItem("uploadedImage", data);

}


// ================= SELECT IMAGE =================

imageUpload.addEventListener("change", function () {

    const file = this.files[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {

        message.textContent = "Please select a valid image.";

        return;
    }

    const reader = new FileReader();

    reader.onload = function (event) {

        displayImage(event.target.result);

        message.textContent = "";

    };

    reader.onerror = function () {

        message.textContent = "Could not read the selected image.";

    };

    reader.readAsDataURL(file);

});


// ================= PASTE IMAGE =================

document.addEventListener("paste", function (event) {

    const items = event.clipboardData.items;

    for (const item of items) {

        if (item.type.startsWith("image/")) {

            const file = item.getAsFile();

            if (!file) continue;

            const reader = new FileReader();

            reader.onload = function (event) {

                displayImage(event.target.result);

                message.textContent = "";

            };

            reader.readAsDataURL(file);

            break;

        }

    }

});


// ================= CATEGORY SELECTION =================

categoryButtons.forEach(button => {

    button.addEventListener("click", function () {

        categoryButtons.forEach(btn => {

            btn.classList.remove("selected");

        });

        this.classList.add("selected");

        selectedCategory = this.dataset.category;

        localStorage.setItem("category", selectedCategory);

        message.textContent = "";

    });

});


// =====================================================
// ADD TO MY WARDROBE
// =====================================================

saveBtn.addEventListener("click", async function () {

    message.textContent = "";

    const userId = localStorage.getItem("userId");


    // CHECK LOGIN

    if (!userId) {

        message.textContent = "Please login before adding clothes.";

        return;

    }


    // CHECK IMAGE

    if (!imageData) {

        message.textContent = "Please upload an image first.";

        return;

    }


    // CHECK CATEGORY

    if (!selectedCategory) {

        message.textContent = "Please select a category.";

        return;

    }


    // DISABLE BUTTON

    saveBtn.disabled = true;

    saveBtn.querySelector("span").textContent = "Saving...";


    try {

        const response = await fetch(
            "https://dressaura-backend.onrender.com/api/wardrobe",
            {

                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({

                    userId: userId,

                    image: imageData,

                    category: selectedCategory

                })

            }
        );


        const data = await response.json();

        console.log("Wardrobe save response:", data);


        if (!response.ok || !data.success) {

            throw new Error(
                data.message || "Could not save clothing."
            );

        }


        // SUCCESS

        message.textContent =
            "✓ Outfit successfully added to your wardrobe!";


        saveBtn.querySelector("span").textContent = "Added ✓";


        // CLEAR TEMPORARY DATA

        localStorage.removeItem("uploadedImage");
        localStorage.removeItem("category");


        // REDIRECT

        setTimeout(() => {

            window.location.href = "wardrobe.html";

        }, 1000);


    } catch (error) {

        console.error("WARDROBE SAVE ERROR:", error);

        message.textContent =
            error.message || "Could not connect to Dressaura backend.";

        saveBtn.disabled = false;

        saveBtn.querySelector("span").textContent =
            "Add to My Wardrobe";

    }

});


// =====================================================
// ASK DRESSAURA
// =====================================================

styleBtn.addEventListener("click", function () {

    if (!imageData) {

        message.textContent = "Please upload an image first.";

        return;

    }


    if (!selectedCategory) {

        message.textContent = "Please select a category.";

        return;

    }


    // PRESERVE DATA FOR AI ANALYSIS

    localStorage.setItem("uploadedImage", imageData);

    localStorage.setItem("category", selectedCategory);


    // OPEN OCCASION PAGE

    window.location.href = "occasion.html";

});


console.log("Dressaura Upload JavaScript Connected Successfully!");

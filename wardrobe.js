/* =====================================================
   DRESSAURA — SMART VIRTUAL WARDROBE
===================================================== */

const box = document.getElementById("wardrobeBox");
const emptyState = document.getElementById("emptyState");

const itemCount = document.getElementById("itemCount");
const categoryCount = document.getElementById("categoryCount");
const statusText = document.getElementById("statusText");

let wardrobeItems = [];
let currentFilter = "All";


// =====================================================
// LOAD USER WARDROBE
// =====================================================

async function loadWardrobe() {

    const userId = localStorage.getItem("userId");

    if (!userId) {

        showEmptyState();

        statusText.textContent = "LOGIN";

        return;
    }

    try {

        const response = await fetch(
            `https://dressaura-backend.onrender.com/api/wardrobe/${encodeURIComponent(userId)}`
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Could not load wardrobe.");
        }

        wardrobeItems = data.wardrobe || [];

        updateStats();

        if (wardrobeItems.length === 0) {

            showEmptyState();

            statusText.textContent = "READY";

            return;
        }

        emptyState.style.display = "none";
        box.style.display = "grid";

        statusText.textContent = "AI READY";

        renderWardrobe();

    } catch (error) {

        console.error("Wardrobe loading error:", error);

        showError("Could not connect to Dressaura backend.");

        statusText.textContent = "OFFLINE";
    }
}


// =====================================================
// UPDATE STATISTICS
// =====================================================

function updateStats() {

    itemCount.textContent = wardrobeItems.length;

    const categories = new Set(
        wardrobeItems
            .map(item => item.category)
            .filter(Boolean)
    );

    categoryCount.textContent = categories.size;
}


// =====================================================
// RENDER WARDROBE
// =====================================================

function renderWardrobe() {

    const filteredItems = currentFilter === "All"
        ? wardrobeItems
        : wardrobeItems.filter(item =>
            item.category &&
            item.category.toLowerCase() === currentFilter.toLowerCase()
        );

    if (filteredItems.length === 0) {

        box.innerHTML = `
            <div class="error-message">
                No ${currentFilter.toLowerCase()}
                items in your wardrobe yet.
            </div>
        `;

        return;
    }

    box.innerHTML = filteredItems.map(item => {

        const category = item.category || "Clothing";

        const occasion = item.occasion || "Any occasion";

        const time = item.time || "Any time";

        return `

            <article class="cloth-card">

                <div class="cloth-image">

                    <img
                        src="${item.image}"
                        alt="${category}"
                    >

                </div>

                <div class="cloth-info">

                    <p class="cloth-category">
                        ${category}
                    </p>

                    <h3>
                        ${getItemTitle(category)}
                    </h3>

                    <div class="cloth-details">

                        <span>${occasion}</span>

                        <span>${time}</span>

                    </div>

                    <button
                        type="button"
                        class="delete-outfit-btn"
                        data-id="${item.id}"
                    >
                        🗑 Delete Outfit
                    </button>

                </div>

            </article>

        `;

    }).join("");

}


// =====================================================
// DELETE OUTFIT
// =====================================================

box.addEventListener("click", async function(event) {

    const deleteButton = event.target.closest(
        ".delete-outfit-btn"
    );

    if (!deleteButton) return;

    const outfitId = deleteButton.dataset.id;

    const userId = localStorage.getItem("userId");

    if (!userId) {

        alert("Please login first.");

        return;
    }

    const confirmed = confirm(
        "Are you sure you want to delete this outfit?"
    );

    if (!confirmed) return;

    deleteButton.disabled = true;

    deleteButton.textContent = "Deleting...";

    try {

        const response = await fetch(
            `https://dressaura-backend.onrender.com/api/wardrobe/${encodeURIComponent(outfitId)}?userId=${encodeURIComponent(userId)}`,
            {
                method: "DELETE"
            }
        );

        const data = await response.json();

        if (!response.ok || !data.success) {

            throw new Error(
                data.message || "Could not delete outfit."
            );
        }

        alert("Outfit deleted successfully!");

        await loadWardrobe();

    } catch (error) {

        console.error("Delete error:", error);

        alert(error.message);

        deleteButton.disabled = false;

        deleteButton.textContent = "🗑 Delete Outfit";
    }

});


// =====================================================
// CLOTHING TITLE
// =====================================================

function getItemTitle(category) {

    const names = {

        Top: "Your Top",

        Bottom: "Your Bottom",

        Full: "One-Piece Look",

        Shoes: "Your Shoes",

        Accessories: "Your Accessory"

    };

    return names[category] || "Clothing Piece";
}


// =====================================================
// EMPTY STATE
// =====================================================

function showEmptyState() {

    box.style.display = "none";

    emptyState.style.display = "grid";
}


// =====================================================
// ERROR
// =====================================================

function showError(message) {

    emptyState.style.display = "none";

    box.style.display = "grid";

    const errorBox = document.createElement("div");

    errorBox.className = "error-message";

    errorBox.textContent = message;

    box.replaceChildren(errorBox);
}


// =====================================================
// CATEGORY FILTERS
// =====================================================

const filters = document.querySelectorAll(".filter");

filters.forEach(filter => {

    filter.addEventListener("click", function() {

        filters.forEach(button => {

            button.classList.remove("active");

        });

        this.classList.add("active");

        currentFilter = this.dataset.filter;

        renderWardrobe();

    });

});


// =====================================================
// CREATE AI LOOK
// =====================================================

document.getElementById("styleBtn").addEventListener(
    "click",
    function() {

        window.location.href = "occasion.html";

    }
);


// =====================================================
// SURPRISE MY OUTFIT
// =====================================================

const surpriseBtn = document.getElementById("surpriseBtn");

const surpriseResult = document.getElementById("surpriseResult");


surpriseBtn.addEventListener("click", async function() {

    const userId = localStorage.getItem("userId");

    if (!userId) {

        surpriseResult.classList.add("show");

        surpriseResult.textContent =
            "Please login to use Surprise My Outfit.";

        return;
    }

    try {

        const response = await fetch(
            `https://dressaura-backend.onrender.com/api/wardrobe/${encodeURIComponent(userId)}`
        );

        const data = await response.json();

        if (!response.ok || !data.wardrobe) {

            throw new Error("Could not load wardrobe.");

        }

        if (data.wardrobe.length === 0) {

            surpriseResult.classList.add("show");

            surpriseResult.textContent =
                "Add some clothes to your wardrobe first!";

            return;
        }

        const randomItem = data.wardrobe[
            Math.floor(Math.random() * data.wardrobe.length)
        ];

        const category = randomItem.category || "Clothing";

        surpriseResult.classList.add("show");

        surpriseResult.innerHTML = "";

        const image = document.createElement("img");

        image.src = randomItem.image;

        image.alt = "Dressaura outfit suggestion";

        const details = document.createElement("div");

        const heading = document.createElement("h2");

        heading.textContent = "Try this one!";

        const title = document.createElement("h3");

        title.textContent = getItemTitle(category);

        const occasion = document.createElement("p");

        occasion.textContent =
            "Occasion: " + (randomItem.occasion || "Any occasion");

        const time = document.createElement("p");

        time.textContent =
            "Time: " + (randomItem.time || "Any time");

        details.append(
            heading,
            title,
            occasion,
            time
        );

        surpriseResult.append(image, details);

        surpriseResult.scrollIntoView({
            behavior: "smooth",
            block: "center"
        });

    } catch (error) {

        console.error("Surprise outfit error:", error);

        surpriseResult.classList.add("show");

        surpriseResult.textContent =
            "Could not connect to Dressaura backend.";

    }

});


// =====================================================
// LOAD PAGE
// =====================================================

loadWardrobe();

console.log("Dressaura Smart Wardrobe Loaded!");
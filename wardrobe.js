/* =====================================================
   DRESSAURA — VIRTUAL WARDROBE
===================================================== */

const box =
    document.getElementById("wardrobeBox");

const emptyState =
    document.getElementById("emptyState");

const itemCount =
    document.getElementById("itemCount");

const categoryCount =
    document.getElementById("categoryCount");

const statusText =
    document.getElementById("statusText");

let wardrobeItems = [];

let currentFilter = "All";


/* =====================================================
   LOAD USER'S WARDROBE
===================================================== */

async function loadWardrobe() {

    const userId =
        localStorage.getItem("userId");


    /* --------------------------------
       USER NOT LOGGED IN
    -------------------------------- */

    if (!userId) {

        showEmptyState();

        statusText.textContent =
            "LOGIN";

        return;

    }


    try {

        const response = await fetch(
            `http://localhost:5000/api/wardrobe/${userId}`
        );


        const data =
            await response.json();


        if (!response.ok) {

            showError(
                data.message ||
                "Could not load your wardrobe."
            );

            return;

        }


        wardrobeItems =
            data.wardrobe || [];


        /* --------------------------------
           UPDATE STATISTICS
        -------------------------------- */

        updateStats();


        /* --------------------------------
           EMPTY WARDROBE
        -------------------------------- */

        if (wardrobeItems.length === 0) {

            showEmptyState();

            statusText.textContent =
                "READY";

            return;

        }


        emptyState.style.display =
            "none";

        box.style.display =
            "grid";

        statusText.textContent =
            "AI READY";


        renderWardrobe();

    }


    catch (error) {

        console.error(
            "Wardrobe loading error:",
            error
        );


        showError(
            "Could not connect to Dressaura backend."
        );

        statusText.textContent =
            "OFFLINE";

    }

}


/* =====================================================
   UPDATE STATISTICS
===================================================== */

function updateStats() {

    itemCount.textContent =
        wardrobeItems.length;


    const categories =
        new Set(
            wardrobeItems
                .map(item => item.category)
                .filter(Boolean)
        );


    categoryCount.textContent =
        categories.size;

}


/* =====================================================
   RENDER WARDROBE
===================================================== */

function renderWardrobe() {

    const filteredItems =
        currentFilter === "All"
            ? wardrobeItems
            : wardrobeItems.filter(
                item =>
                    item.category &&
                    item.category.toLowerCase() ===
                    currentFilter.toLowerCase()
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


    box.innerHTML =
        filteredItems.map(item => {

            const category =
                item.category ||
                "Clothing";


            const occasion =
                item.occasion ||
                "Any occasion";


            const time =
                item.time ||
                "Any time";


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

                            <span>
                                ${occasion}
                            </span>

                            <span>
                                ${time}
                            </span>

                        </div>

                    </div>

                </article>

            `;

        }).join("");

}


/* =====================================================
   CLOTHING TITLE
===================================================== */

function getItemTitle(category) {

    const names = {

        Top:
            "Your Top",

        Bottom:
            "Your Bottom",

        Full:
            "One-Piece Look",

        Shoes:
            "Your Shoes",

        Accessories:
            "Your Accessory"

    };


    return names[category] ||
        "Clothing Piece";

}


/* =====================================================
   EMPTY STATE
===================================================== */

function showEmptyState() {

    box.style.display =
        "none";

    emptyState.style.display =
        "grid";

}


/* =====================================================
   ERROR
===================================================== */

function showError(message) {

    emptyState.style.display =
        "none";

    box.style.display =
        "grid";


    box.innerHTML = `

        <div class="error-message">

            ${message}

        </div>

    `;

}


/* =====================================================
   CATEGORY FILTERS
===================================================== */

const filters =
    document.querySelectorAll(".filter");


filters.forEach(filter => {

    filter.addEventListener(
        "click",
        function () {


            filters.forEach(button => {

                button.classList.remove(
                    "active"
                );

            });


            this.classList.add("active");


            currentFilter =
                this.dataset.filter;


            renderWardrobe();

        }
    );

});


/* =====================================================
   CREATE AI LOOK
===================================================== */

document
    .getElementById("styleBtn")
    .addEventListener(
        "click",
        function () {

            window.location.href =
                "occasion.html";

        }
    );


/* =====================================================
   SURPRISE MY OUTFIT
===================================================== */

const surpriseBtn =
    document.getElementById(
        "surpriseBtn"
    );


const surpriseResult =
    document.getElementById(
        "surpriseResult"
    );


surpriseBtn.addEventListener(
    "click",
    async function () {


        const userId =
            localStorage.getItem(
                "userId"
            );


        if (!userId) {

            surpriseResult.classList.add(
                "show"
            );


            surpriseResult.innerHTML = `

                <div>

                    <h2>
                        Login required.
                    </h2>

                    <p>
                        Login to let Dressaura
                        choose something from
                        your wardrobe.
                    </p>

                </div>

            `;

            return;

        }


        try {

            const response =
                await fetch(
                    `http://localhost:5000/api/wardrobe/${userId}`
                );


            const data =
                await response.json();


            if (
                !response.ok ||
                !data.wardrobe
            ) {

                throw new Error(
                    "Could not load wardrobe."
                );

            }


            if (
                data.wardrobe.length === 0
            ) {

                surpriseResult.classList.add(
                    "show"
                );


                surpriseResult.innerHTML = `

                    <div>

                        <h2>
                            Nothing to surprise you with yet.
                        </h2>

                        <p>
                            Add a few clothes to your
                            wardrobe first.
                        </p>

                    </div>

                `;

                return;

            }


            /* -----------------------------
               RANDOM ITEM
            ----------------------------- */

            const randomItem =
                data.wardrobe[
                    Math.floor(
                        Math.random() *
                        data.wardrobe.length
                    )
                ];


            const category =
                randomItem.category ||
                "Clothing";


            surpriseResult.classList.add(
                "show"
            );


            surpriseResult.innerHTML = `

                <img
                    src="${randomItem.image}"
                    alt="Dressaura pick"
                >


                <div>

                    <p class="section-label">
                        ✦ DRESSAURA PICK
                    </p>

                    <h2>
                        Try this one.
                    </h2>

                    <h3>
                        ${getItemTitle(category)}
                    </h3>

                    <p>
                        Occasion:
                        ${randomItem.occasion || "Any occasion"}
                    </p>

                    <p>
                        Time:
                        ${randomItem.time || "Any time"}
                    </p>

                </div>

            `;


            surpriseResult.scrollIntoView({
                behavior: "smooth",
                block: "center"
            });

        }


        catch (error) {

            console.error(
                "Surprise outfit error:",
                error
            );


            surpriseResult.classList.add(
                "show"
            );


            surpriseResult.innerHTML = `

                <div>

                    <h2>
                        Something went wrong.
                    </h2>

                    <p>
                        Could not connect to
                        Dressaura backend.
                    </p>

                </div>

            `;

        }

    }
);


/* =====================================================
   LOAD PAGE
===================================================== */

loadWardrobe();
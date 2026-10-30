/* =====================================================
   DRESSAURA — OCCASION PAGE
===================================================== */


/* =====================================================
   SELECT SKIN TONE
===================================================== */

function selectSkin(value) {

    localStorage.setItem(
        "skinTone",
        value
    );


    const cards =
        document.querySelectorAll(
            ".skin-cards .card"
        );


    cards.forEach(card => {

        card.classList.remove("selected");

    });


    const selectedCard =
        document.querySelector(
            `.skin-cards .card[data-value="${value}"]`
        );


    if (selectedCard) {

        selectedCard.classList.add("selected");

    }

}


/* =====================================================
   SELECT TIME
===================================================== */

function selectTime(value) {

    localStorage.setItem(
        "time",
        value
    );


    const cards =
        document.querySelectorAll(
            ".time-cards .card"
        );


    cards.forEach(card => {

        card.classList.remove("selected");

    });


    const selectedCard =
        document.querySelector(
            `.time-cards .card[data-value="${value}"]`
        );


    if (selectedCard) {

        selectedCard.classList.add("selected");

    }

}


/* =====================================================
   SELECT OCCASION
===================================================== */

function selectOccasion(value) {

    localStorage.setItem(
        "occasion",
        value
    );


    const cards =
        document.querySelectorAll(
            ".occasion-cards .card"
        );


    cards.forEach(card => {

        card.classList.remove("selected");

    });


    const selectedCard =
        document.querySelector(
            `.occasion-cards .card[data-value="${value}"]`
        );


    if (selectedCard) {

        selectedCard.classList.add("selected");

    }

}


/* =====================================================
   RESTORE SAVED SELECTIONS
===================================================== */

window.addEventListener(
    "DOMContentLoaded",
    function () {


        const savedSkin =
            localStorage.getItem("skinTone");


        const savedTime =
            localStorage.getItem("time");


        const savedOccasion =
            localStorage.getItem("occasion");


        if (savedSkin) {

            const card =
                document.querySelector(
                    `.skin-cards .card[data-value="${savedSkin}"]`
                );


            if (card) {

                card.classList.add("selected");

            }

        }


        if (savedTime) {

            const card =
                document.querySelector(
                    `.time-cards .card[data-value="${savedTime}"]`
                );


            if (card) {

                card.classList.add("selected");

            }

        }


        if (savedOccasion) {

            const card =
                document.querySelector(
                    `.occasion-cards .card[data-value="${savedOccasion}"]`
                );


            if (card) {

                card.classList.add("selected");

            }

        }

    }
);


/* =====================================================
   GET AI SUGGESTION
===================================================== */

document
    .getElementById("continue")
    .addEventListener(
        "click",
        function () {


            const skinTone =
                localStorage.getItem("skinTone");


            const time =
                localStorage.getItem("time");


            const occasion =
                localStorage.getItem("occasion");


            const message =
                document.getElementById("message");


            /* -------------------------------
               CHECK SKIN
            -------------------------------- */

            if (!skinTone) {

                message.textContent =
                    "Please choose your skin tone, or select Not sure.";

                return;

            }


            /* -------------------------------
               CHECK TIME
            -------------------------------- */

            if (!time) {

                message.textContent =
                    "Please choose when you're dressing.";

                return;

            }


            /* -------------------------------
               CHECK OCCASION
            -------------------------------- */

            if (!occasion) {

                message.textContent =
                    "Please choose an occasion.";

                return;

            }


            /* -------------------------------
               EVERYTHING SELECTED
            -------------------------------- */

            message.textContent =
                "Preparing your style suggestion...";


            setTimeout(function () {

                window.location.href =
                    "suggestion.html";

            }, 300);

        }
    );
/* =====================================================
   DRESSAURA STYLE QUIZ
===================================================== */


/* =====================================================
   OPTION SELECTION
===================================================== */

function setupOptions(selector, storageKey) {

    const options =
        document.querySelectorAll(selector);


    options.forEach(option => {

        option.addEventListener("click", function () {

            options.forEach(item => {

                item.classList.remove("selected");

            });


            this.classList.add("selected");


            localStorage.setItem(
                storageKey,
                this.dataset.value
            );

        });

    });

}


/* =====================================================
   SETUP QUESTIONS
===================================================== */

setupOptions(
    ".skin-option",
    "skinTone"
);


setupOptions(
    ".time-option",
    "time"
);


setupOptions(
    ".occasion-option",
    "occasion"
);


/* =====================================================
   RESTORE PREVIOUS ANSWERS
===================================================== */

function restoreSelection(
    selector,
    storageKey
) {

    const savedValue =
        localStorage.getItem(storageKey);


    if (!savedValue) return;


    const options =
        document.querySelectorAll(selector);


    options.forEach(option => {

        if (
            option.dataset.value === savedValue
        ) {

            option.classList.add("selected");

        }

    });

}


restoreSelection(
    ".skin-option",
    "skinTone"
);


restoreSelection(
    ".time-option",
    "time"
);


restoreSelection(
    ".occasion-option",
    "occasion"
);


/* =====================================================
   GET AI SUGGESTIONS
===================================================== */

const getSuggestions =
    document.getElementById("getSuggestions");


getSuggestions.addEventListener(
    "click",
    function () {

        const skinTone =
            localStorage.getItem("skinTone");

        const time =
            localStorage.getItem("time");

        const occasion =
            localStorage.getItem("occasion");


        /* -------------------------------
           CHECK SKIN TONE
        -------------------------------- */

        if (!skinTone) {

            alert(
                "Please choose your skin tone or select 'Not sure'."
            );

            return;

        }


        /* -------------------------------
           CHECK TIME
        -------------------------------- */

        if (!time) {

            alert(
                "Please choose when you are dressing."
            );

            return;

        }


        /* -------------------------------
           CHECK OCCASION
        -------------------------------- */

        if (!occasion) {

            alert(
                "Please choose the occasion."
            );

            return;

        }


        /* -------------------------------
           GO TO SUGGESTION PAGE
        -------------------------------- */

        window.location.href =
            "suggestion.html";

    }
);
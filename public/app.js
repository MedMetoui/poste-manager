// --------------------------------
// Navigation
// --------------------------------

const menuButtons =
document.querySelectorAll(".menu-btn");

const tabs =
document.querySelectorAll(".tab");

menuButtons.forEach(button => {

    button.addEventListener("click", () => {

        menuButtons.forEach(b =>
            b.classList.remove("active")
        );

        tabs.forEach(tab =>
            tab.classList.remove("active")
        );

        button.classList.add("active");

        document
            .getElementById(
                button.dataset.tab
            )
            .classList
            .add("active");

    });

});

// --------------------------------
// DOM
// --------------------------------

const trackingInput =
document.getElementById("trackingInput");

const trackBtn =
document.getElementById("trackBtn");

const resultDiv =
document.getElementById("result");

const pdfInput =
document.getElementById("pdfInput");

const pdfBtn =
document.getElementById("pdfBtn");

const pdfViewer =
document.getElementById("pdfViewer");

const historyList =
document.getElementById("historyList");

// --------------------------------
// History
// --------------------------------

function getHistory() {

    return JSON.parse(
        localStorage.getItem("myshipHistory")
        || "[]"
    );

}

function saveHistory(number) {

    let history = getHistory();

    history =
    history.filter(item =>
        item !== number
    );

    history.unshift(number);

    history =
    history.slice(0, 20);

    localStorage.setItem(
        "myshipHistory",
        JSON.stringify(history)
    );

    renderHistory();

}

function renderHistory() {

    historyList.innerHTML = "";

    const history =
    getHistory();

    if(history.length === 0){

        historyList.innerHTML =
        "<p>Aucun historique</p>";

        return;
    }

    history.forEach(item => {

        const div =
        document.createElement("div");

        div.className =
        "history-item";

        div.innerHTML =
        item;

        div.onclick = () => {

            trackingInput.value =
            item;

            loadTracking(item);

        };

        historyList.appendChild(div);

    });

}

renderHistory();

// --------------------------------
// Tracking
// --------------------------------

async function loadTracking(number){

    try{

        resultDiv.innerHTML =
        "Chargement...";

        const response =
        await fetch(
            "/api/track?num=" +
            encodeURIComponent(number)
        );

        const text =
        await response.text();

        let formatted;

        try{

            formatted =
            JSON.stringify(
                JSON.parse(text),
                null,
                2
            );

        }
        catch{

            formatted =
            text;

        }

        resultDiv.innerHTML =
        `<pre>${formatted}</pre>`;

        saveHistory(number);

    }
    catch(error){

        resultDiv.innerHTML =
        `
        <div style="color:red">
        ${error.message}
        </div>
        `;

    }

}

// --------------------------------
// Search click
// --------------------------------

trackBtn.addEventListener(
"click",
() => {

    const num =
    trackingInput.value.trim();

    if(!num){

        alert(
        "Veuillez saisir un numéro"
        );

        return;
    }

    loadTracking(num);

});

// --------------------------------
// ENTER key
// --------------------------------

trackingInput.addEventListener(
"keydown",
e => {

    if(e.key === "Enter"){

        trackBtn.click();

    }

});

// --------------------------------
// PDF Viewer
// --------------------------------

pdfBtn.addEventListener(
"click",
() => {

    const num =
    pdfInput.value.trim();

    if(!num){

        alert(
        "Veuillez saisir un numéro"
        );

        return;

    }

    saveHistory(num);

    pdfViewer.src =
    "/api/bordereau/" +
    encodeURIComponent(num);

});

// --------------------------------
// Auto load test
// --------------------------------

trackingInput.value =
"EI000601889TN";

pdfInput.value =
"EI004878108TN";
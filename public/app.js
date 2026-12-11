document.addEventListener("DOMContentLoaded", function () {



    // Navigation Dashboard



    const buttons = document.querySelectorAll(".menu-btn");



    buttons.forEach(button => {



        button.addEventListener("click", function () {



            document.querySelectorAll(".menu-btn")

                .forEach(btn => btn.classList.remove("active"));



            document.querySelectorAll(".page")

                .forEach(page => page.classList.remove("active"));



            button.classList.add("active");



            const targetPage =

                button.getAttribute("data-page");



            document.getElementById(targetPage)

                .classList.add("active");



        });



    });



    // Historique



    const HISTORY_KEY = "poste-history";



    function getHistory() {



        return JSON.parse(

            localStorage.getItem(HISTORY_KEY) || "[]"

        );



    }



    function saveHistory(type, value) {



        let history = getHistory();



        history.unshift({

            type: type,

            value: value,

            date: new Date().toLocaleString()

        });



        history = history.slice(0, 20);



        localStorage.setItem(

            HISTORY_KEY,

            JSON.stringify(history)

        );



        renderHistory();



    }



    function renderHistory() {



        const container =

            document.getElementById("historyList");



        if (!container) return;



        const history = getHistory();



        container.innerHTML = "";



        if (history.length === 0) {



            container.innerHTML =

                "<p>Aucun historique</p>";



            return;



        }



        history.forEach(item => {



            const div =

                document.createElement("div");



            div.className =

                "history-item";



            div.innerHTML = `

                <strong>${item.value}</strong>

                <br>

                <small>${item.typ

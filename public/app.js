document.addEventListener("DOMContentLoaded", () => {



    // ==============================

    // Navigation

    // ==============================



    document.querySelectorAll(".nav-link")

        .forEach(btn => {



            btn.addEventListener("click", () => {



                document.querySelectorAll(".nav-link")

                    .forEach(x => x.classList.remove("active"));



                document.querySelectorAll(".page")

                    .forEach(x => x.classList.remove("active"));



                btn.classList.add("active");



                const target = btn.dataset.page;



                document

                    .getElementById(target)

                    .classList

                    .add("active");



            });



        });



    // ==============================

    // History

    // ==============================



    const HISTORY_KEY = "poste-history";



    function getHistory() {

        return JSON.parse(

            localStorage.getItem(HISTORY_KEY) || "[]"

        );

    }



    function saveHistory(type, value) {



        let history = getHistory();



        history.unshift({

            type,

            value,

            date: new Date().toLocaleString()

        });



        history = history.slice(0, 20);



        localStorage.setItem(

            HISTORY_KEY,

            JSON.stringify(history)

        );



        renderHistory();

        updateDashboardStats();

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

                "his

const express = require("express");

const path = require("path");



const app = express();



app.use(express.json());

app.use(express.static(path.join(__dirname, "public")));



const API_BASE = "https://myship.poste.tn/brp-v4/api/ipost";



app.get("/", (req, res) => {

  res.sendFile(path.join(__dirname, "public", "index.html"));

});



/*

 * Tracking

 */

app.get("/api/track", async (req, res) => {



  const num = req.query.num;



  if (!num) {

    return res.status(400).json({

      error: "Tracking number required"

    });

  }



  try {



    const response = await fetch(

      `${API_BASE}/track?num=${encodeURIComponent(num)}`,

      {

        headers: {

          Authorization: `Token ${process.env.POSTE_API_KEY}`,

          Accept: "application/json"

        }

      }

    );



    const data = await response.text();



    res.status(response.status).send(data);



  } catch (err) {



    res.status(500).json({

      error: err.message

    });



  }

});



/*

 * Bordereau PDF

 */

app.get("/api/bordereau/:num", async (req, res) => {



  try {



    const response = await fetch(

      `${API_BASE}/bordereauPiece/${req.params.num}`,

      {

        headers: {

          Authorization: `Token ${process.env.POSTE_API_KEY}`

        }

      }

    );



    const buffer = Buffer.from(

      await response.arrayBuffer()

    );



    res.setHeader(

      "Content-Type",

      response.headers.get("content-type") ||

      "application/pdf"

    );



    res.send(buffer);



  } catch (err) {



    res.status(500).json({

      error: err.message

    });



  }

});



const PORT = process.env.PORT || 3000;



app.listen(PORT, () => {

  console.log("Running on port " + PORT);

});

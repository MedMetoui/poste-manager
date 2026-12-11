const express = require("express");

const path = require("path");



const {

  getTracking,

  getBordereauPdf,

  createShipment

} = require("./services/posteApi");



const app = express();



app.use(express.json());



app.use(

  express.static(

    path.join(__dirname, "public")

  )

);



app.get("/", (req, res) => {



  res.sendFile(

    path.join(

      __dirname,

      "public",

      "index.html"

    )

  );



});



/*

 * TRACKING

 */



app.get(

  "/api/track",

  async (req, res) => {



    try {



      const number =

        req.query.num;



      if (!number) {



        return res

          .status(400)

          .json({

            error:

              "Tracking number required"

          });



      }



      const response =

        await getTracking(number);



      const text =

        await response.text();



      res

        .status(response.status)

        .send(text);



    }

    catch (error) {



      console.error(error);



      res

        .status(500)

        .json({

          error:

            error.message

        });



    }



  }

);



/*

 * PDF

 */



app.get(

  "/api/bordereau/:num",

  async (req, res) => {



    try {



      const response =

        await getBordereauPdf(

          req.params.num

        );



      const buffer =

        Buffer.from(

          await response.arrayBuffer()

        );



      res.setHeader(

        "Content-Type",

        response.headers.get(

          "content-type"

        ) || "application/pdf"

      );



      res.send(buffer);



    }

    catch (error) {



      console.error(error);



      res.status(500).json({

        error: error.message

      });



    }



  }

);



/*

 * CREATE SHIPMENT

 */



app.post(

  "/api/shipment",

  async (req, res) => {



    try {



      const response =

        await createShipment(

          req.body

        );



      const text =

        await response.text();



      res

        .status(response.status)

    

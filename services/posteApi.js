const API_BASE =

  "https://myship.poste.tn/brp-v4/api/ipost";



const API_KEY =

  process.env.POSTE_API_KEY;



/*

 * Generic Request

 */

async function request(endpoint, options = {}) {



  console.log("Calling:", API_BASE + endpoint);



  const response = await fetch(

    API_BASE + endpoint,

    {

      ...options,

      headers: {

        Authorization: API_KEY,

        Accept: "application/json",

        ...(options.body

          ? {

              "Content-Type":

                "application/json"

            }

          : {}),

        ...(options.headers || {})

      }

    }

  );



  console.log(

    "Response Status:",

    response.status

  );



  return response;

}



/*

 * Tracking

 */

async function getTracking(number) {



  return request(

    "/track?num=" +

    encodeURIComponent(number)

  );



}



/*

 * PDF

 */

async function getBordereauPdf(number) {



  return request(

    "/bordereauPiece/" +

    encodeURIComponent(number)

  );



}



/*

 * Create Shipment

 */

async function createShipment(payload) {



  return request(

    "/shipment",

    {

      method: "POST",

      body: JSON.stringify(payload)

    }

  );



}



module.exports = {

  getTracking,

  getBordereauPdf,

  createShipment

};

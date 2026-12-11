const API_BASE =

"https://myship.poste.tn/brp-v4/api/ipost";



const TOKEN =

process.env.POSTE_API_KEY;



/*

 * Generic Request

 */

async function request(

    endpoint,

    options = {}

) {



    const response = await fetch(

        API_BASE + endpoint,

        {

            ...options,



            headers: {

                Authorization:

                    `Token ${TOKEN}`,



                Accept:

                    "application/json",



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



    return response;

}



/*

 * Tracking

 */

async function getTracking(

    trackingNumber

) {



    return request(

        "/track?num=" +

        encodeURIComponent(

            trackingNumber

        )

    );



}



/*

 * PDF Bordereau

 */

async function getBordereauPdf(

    trackingNumber

) {



    return request(

        "/bordereauPiece/" +

        encodeURIComponent(

            trackingNumber

        )

    );



}



/*

 * Create Shipment

 */

async function createShipment(

    shipmentData

) {



    return request(

        "/shipment",

        {

            method: "POST",



            body: JSON.stringify(

                shipmentData

            )

        }

    );



}



module.exports = {



    getTracking,



    getBordereauPdf,



    createShipment



};

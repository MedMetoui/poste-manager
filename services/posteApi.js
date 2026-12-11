
const axios = require('axios');

async function testPosteConnection() {
  try {
    const response = await axios.get(
      'https://myship.poste.tn/brp-v4/api/ipost/track',
      {
        params: { num: 'EI004878108TN' },
        headers: {
          Authorization: process.env.POSTE_API_TOKEN,
          Accept: 'application/json'
        },
        timeout: 15000
      }
    );

    console.log('POSTE TEST SUCCESS:', response.status);
    console.log(response.data);

  } catch (error) {
    console.error('POSTE TEST FAILED:', {
      message: error.message,
      code: error.code,
      status: error.response?.status,
      response: error.response?.data
    });
  }
}

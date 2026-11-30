const { httpGet } = require('./mock-http-interface');

/**
 * Returns whether an HTTP response completed with status 200.
 * 
 * @param {unknown} response
 * @returns {boolean}
 */
const isResponseOk = (response) => (
  typeof response === 'object' &&
  response !== null &&
  'status' in response &&
  typeof response.status === 'number' &&
  response.status === 200
)

/**
 * Parses the JSON body of an HTTP response.
 * 
 * @param {{ body: string }} response
 * @returns {{ message: string }}
 */
const getResponseBody = (response) => {
  return JSON.parse(response.body);
}

/**
 * Extracts a readable message from an unknown thrown value.
 * 
 * @param {unknown} error
 * @returns {string}
 */
const getErrorMessage = (error) => {
  if (typeof error === 'string') return error;
  if (error instanceof Error) return error.message;
  if (error && 'message' in error && typeof error.message === 'string') return error.message;
  return 'Unknown error';
}

/**
 * Requests each URL and returns one result per URL, in the same order.
 * A status 200 response becomes `{ 'Arnie Quote': message }`.
 * Any other outcome becomes `{ 'FAILURE': message }`.
 *
 * @param {GetArnieQuotesInput} urls URLs to request with `httpGet`.
 * @returns {ArnieQuoteResponse} Quote or failure for each URL.
 */
const getArnieQuotes = async (urls) => {
  const responses = await Promise.allSettled(urls.map(httpGet));

  return responses.map((response) => {
    try {
      if (response.status === 'rejected') return { 'FAILURE': getErrorMessage(response.reason) };

      if (!isResponseOk(response.value)) return { 'FAILURE': getResponseBody(response.value).message };

      return { 'Arnie Quote': getResponseBody(response.value).message };
    } catch (error) {
      return { 'FAILURE': getErrorMessage(error) };
    }
  })
};

module.exports = {
  getArnieQuotes,
};

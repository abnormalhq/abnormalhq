/** Test-only boundary for Worker entry tests. OpenNext is generated after tests, not checked in. */
const handler = {
  fetch(): Promise<Response> {
    throw new Error("Unexpected request to OpenNext");
  },
};
export default handler;

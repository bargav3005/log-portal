const { createClient } = require('@libsql/client');
async function test() {
  try {
    const c = createClient({ url: 'file:./dev.db' });
    console.log("Client created!");
    const res = await c.execute("SELECT 1;");
    console.log("Query success!", res);
  } catch (e) {
    console.log("Error during execute:");
    console.log(e);
  }
}
test();

export async function POST() {
  return Response.json({ error: "Manage offers in the dashboard." }, { status: 405 });
}

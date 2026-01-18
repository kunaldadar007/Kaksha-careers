import sql from "@/app/api/utils/sql";

// GET all counseling requests
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status");

    let query = "SELECT * FROM counseling_requests";
    let params = [];

    if (status) {
      query += " WHERE status = $1";
      params.push(status);
    }

    query += " ORDER BY created_at DESC";

    const requests = await sql(query, params);
    return Response.json(requests);
  } catch (error) {
    console.error("Error fetching counseling requests:", error);
    return Response.json(
      { error: "Failed to fetch requests" },
      { status: 500 },
    );
  }
}

// POST - Create a new counseling request
export async function POST(request) {
  try {
    const body = await request.json();
    const { name, email, phone, message } = body;

    if (!name || !email || !message) {
      return Response.json(
        { error: "Name, email, and message are required" },
        { status: 400 },
      );
    }

    const result = await sql(
      "INSERT INTO counseling_requests (name, email, phone, message) VALUES ($1, $2, $3, $4) RETURNING *",
      [name, email, phone || null, message],
    );

    return Response.json(result[0]);
  } catch (error) {
    console.error("Error creating counseling request:", error);
    return Response.json(
      { error: "Failed to create request" },
      { status: 500 },
    );
  }
}

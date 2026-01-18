import sql from "@/app/api/utils/sql";

// GET all careers
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search");

    let query = "SELECT * FROM careers";
    let params = [];

    if (search) {
      query +=
        " WHERE LOWER(title) LIKE LOWER($1) OR LOWER(description) LIKE LOWER($1)";
      params.push(`%${search}%`);
    }

    query += " ORDER BY updated_at DESC";

    const careers = await sql(query, params);
    return Response.json(careers);
  } catch (error) {
    console.error("Error fetching careers:", error);
    return Response.json({ error: "Failed to fetch careers" }, { status: 500 });
  }
}

// POST - Create a new career
export async function POST(request) {
  try {
    const body = await request.json();
    const { title, description, requirements, salary_range } = body;

    if (!title || !description) {
      return Response.json(
        { error: "Title and description are required" },
        { status: 400 },
      );
    }

    const result = await sql(
      "INSERT INTO careers (title, description, requirements, salary_range) VALUES ($1, $2, $3, $4) RETURNING *",
      [title, description, requirements || null, salary_range || null],
    );

    return Response.json(result[0]);
  } catch (error) {
    console.error("Error creating career:", error);
    return Response.json({ error: "Failed to create career" }, { status: 500 });
  }
}

import sql from "@/app/api/utils/sql";

// GET all courses
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search");

    let query = "SELECT * FROM courses";
    let params = [];

    if (search) {
      query +=
        " WHERE LOWER(title) LIKE LOWER($1) OR LOWER(description) LIKE LOWER($1)";
      params.push(`%${search}%`);
    }

    query += " ORDER BY updated_at DESC";

    const courses = await sql(query, params);
    return Response.json(courses);
  } catch (error) {
    console.error("Error fetching courses:", error);
    return Response.json({ error: "Failed to fetch courses" }, { status: 500 });
  }
}

// POST - Create a new course
export async function POST(request) {
  try {
    const body = await request.json();
    const { title, description, duration, level } = body;

    if (!title || !description) {
      return Response.json(
        { error: "Title and description are required" },
        { status: 400 },
      );
    }

    const result = await sql(
      "INSERT INTO courses (title, description, duration, level) VALUES ($1, $2, $3, $4) RETURNING *",
      [title, description, duration || null, level || null],
    );

    return Response.json(result[0]);
  } catch (error) {
    console.error("Error creating course:", error);
    return Response.json({ error: "Failed to create course" }, { status: 500 });
  }
}

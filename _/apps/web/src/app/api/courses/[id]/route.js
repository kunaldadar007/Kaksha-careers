import sql from "@/app/api/utils/sql";

// GET single course
export async function GET(request, { params }) {
  try {
    const { id } = params;
    const result = await sql("SELECT * FROM courses WHERE id = $1", [id]);

    if (result.length === 0) {
      return Response.json({ error: "Course not found" }, { status: 404 });
    }

    return Response.json(result[0]);
  } catch (error) {
    console.error("Error fetching course:", error);
    return Response.json({ error: "Failed to fetch course" }, { status: 500 });
  }
}

// PUT - Update a course
export async function PUT(request, { params }) {
  try {
    const { id } = params;
    const body = await request.json();
    const { title, description, duration, level } = body;

    let setClauses = [];
    let values = [];
    let paramIndex = 1;

    if (title !== undefined) {
      setClauses.push(`title = $${paramIndex++}`);
      values.push(title);
    }
    if (description !== undefined) {
      setClauses.push(`description = $${paramIndex++}`);
      values.push(description);
    }
    if (duration !== undefined) {
      setClauses.push(`duration = $${paramIndex++}`);
      values.push(duration);
    }
    if (level !== undefined) {
      setClauses.push(`level = $${paramIndex++}`);
      values.push(level);
    }

    setClauses.push(`updated_at = NOW()`);

    if (setClauses.length === 1) {
      return Response.json({ error: "No fields to update" }, { status: 400 });
    }

    values.push(id);
    const query = `UPDATE courses SET ${setClauses.join(", ")} WHERE id = $${paramIndex} RETURNING *`;

    const result = await sql(query, values);

    if (result.length === 0) {
      return Response.json({ error: "Course not found" }, { status: 404 });
    }

    return Response.json(result[0]);
  } catch (error) {
    console.error("Error updating course:", error);
    return Response.json({ error: "Failed to update course" }, { status: 500 });
  }
}

// DELETE a course
export async function DELETE(request, { params }) {
  try {
    const { id } = params;
    const result = await sql("DELETE FROM courses WHERE id = $1 RETURNING *", [
      id,
    ]);

    if (result.length === 0) {
      return Response.json({ error: "Course not found" }, { status: 404 });
    }

    return Response.json({ message: "Course deleted successfully" });
  } catch (error) {
    console.error("Error deleting course:", error);
    return Response.json({ error: "Failed to delete course" }, { status: 500 });
  }
}

import sql from "@/app/api/utils/sql";

// GET single career
export async function GET(request, { params }) {
  try {
    const { id } = params;
    const result = await sql("SELECT * FROM careers WHERE id = $1", [id]);

    if (result.length === 0) {
      return Response.json({ error: "Career not found" }, { status: 404 });
    }

    return Response.json(result[0]);
  } catch (error) {
    console.error("Error fetching career:", error);
    return Response.json({ error: "Failed to fetch career" }, { status: 500 });
  }
}

// PUT - Update a career
export async function PUT(request, { params }) {
  try {
    const { id } = params;
    const body = await request.json();
    const { title, description, requirements, salary_range } = body;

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
    if (requirements !== undefined) {
      setClauses.push(`requirements = $${paramIndex++}`);
      values.push(requirements);
    }
    if (salary_range !== undefined) {
      setClauses.push(`salary_range = $${paramIndex++}`);
      values.push(salary_range);
    }

    setClauses.push(`updated_at = NOW()`);

    if (setClauses.length === 1) {
      return Response.json({ error: "No fields to update" }, { status: 400 });
    }

    values.push(id);
    const query = `UPDATE careers SET ${setClauses.join(", ")} WHERE id = $${paramIndex} RETURNING *`;

    const result = await sql(query, values);

    if (result.length === 0) {
      return Response.json({ error: "Career not found" }, { status: 404 });
    }

    return Response.json(result[0]);
  } catch (error) {
    console.error("Error updating career:", error);
    return Response.json({ error: "Failed to update career" }, { status: 500 });
  }
}

// DELETE a career
export async function DELETE(request, { params }) {
  try {
    const { id } = params;
    const result = await sql("DELETE FROM careers WHERE id = $1 RETURNING *", [
      id,
    ]);

    if (result.length === 0) {
      return Response.json({ error: "Career not found" }, { status: 404 });
    }

    return Response.json({ message: "Career deleted successfully" });
  } catch (error) {
    console.error("Error deleting career:", error);
    return Response.json({ error: "Failed to delete career" }, { status: 500 });
  }
}

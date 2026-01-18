import sql from "@/app/api/utils/sql";

// GET single counseling request
export async function GET(request, { params }) {
  try {
    const { id } = params;
    const result = await sql(
      "SELECT * FROM counseling_requests WHERE id = $1",
      [id],
    );

    if (result.length === 0) {
      return Response.json({ error: "Request not found" }, { status: 404 });
    }

    return Response.json(result[0]);
  } catch (error) {
    console.error("Error fetching counseling request:", error);
    return Response.json({ error: "Failed to fetch request" }, { status: 500 });
  }
}

// PUT - Update a counseling request (mainly for status updates)
export async function PUT(request, { params }) {
  try {
    const { id } = params;
    const body = await request.json();
    const { status, name, email, phone, message } = body;

    let setClauses = [];
    let values = [];
    let paramIndex = 1;

    if (status !== undefined) {
      setClauses.push(`status = $${paramIndex++}`);
      values.push(status);
    }
    if (name !== undefined) {
      setClauses.push(`name = $${paramIndex++}`);
      values.push(name);
    }
    if (email !== undefined) {
      setClauses.push(`email = $${paramIndex++}`);
      values.push(email);
    }
    if (phone !== undefined) {
      setClauses.push(`phone = $${paramIndex++}`);
      values.push(phone);
    }
    if (message !== undefined) {
      setClauses.push(`message = $${paramIndex++}`);
      values.push(message);
    }

    if (setClauses.length === 0) {
      return Response.json({ error: "No fields to update" }, { status: 400 });
    }

    values.push(id);
    const query = `UPDATE counseling_requests SET ${setClauses.join(", ")} WHERE id = $${paramIndex} RETURNING *`;

    const result = await sql(query, values);

    if (result.length === 0) {
      return Response.json({ error: "Request not found" }, { status: 404 });
    }

    return Response.json(result[0]);
  } catch (error) {
    console.error("Error updating counseling request:", error);
    return Response.json(
      { error: "Failed to update request" },
      { status: 500 },
    );
  }
}

// DELETE a counseling request
export async function DELETE(request, { params }) {
  try {
    const { id } = params;
    const result = await sql(
      "DELETE FROM counseling_requests WHERE id = $1 RETURNING *",
      [id],
    );

    if (result.length === 0) {
      return Response.json({ error: "Request not found" }, { status: 404 });
    }

    return Response.json({ message: "Request deleted successfully" });
  } catch (error) {
    console.error("Error deleting counseling request:", error);
    return Response.json(
      { error: "Failed to delete request" },
      { status: 500 },
    );
  }
}

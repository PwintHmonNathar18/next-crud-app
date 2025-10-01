import { connectDB } from "../../../lib/db";
import Item from "../../../models/Item";

export async function GET() {
  await connectDB();
  const items = await Item.find().sort({ createdAt: -1 }).lean();
  return Response.json(items);
}

export async function POST(request) {
  await connectDB();
  const body = await request.json();
  const { title, note } = body || {};
  if (!title || !title.trim()) {
    return new Response(JSON.stringify({ error: "Title is required" }), {
      status: 400
    });
  }
  const doc = await Item.create({ title: title.trim(), note: note || "" });
  return new Response(JSON.stringify(doc), { status: 201 });
}
